"""FR-8 Credit Verification (Process 3.0) | FR-10 Update balance | FR-11 Report Generation (Process 5.0)"""
import re
from collections import Counter, defaultdict
from datetime import datetime
from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from ..database import users, credits, transfers
from ..security import require
from ..utils import now_iso, clean, clean_many, balance_for

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/summary")
def summary(user: dict = Depends(require("admin"))):
    allc = clean_many(credits.find({}))
    status = Counter(c["status"] for c in allc)
    by_inst = defaultdict(float)
    for c in allc:
        if c["status"] == "Verified":
            by_inst[c.get("institution_name") or "Unknown"] += c["credits"]
    trs = list(transfers.find({}))
    return {
        "status": {k: status.get(k, 0) for k in ("Pending", "Verified", "Rejected")},
        "verified_credits": round(sum(c["credits"] for c in allc if c["status"] == "Verified"), 2),
        "students": users.count_documents({"role": "student"}),
        "institutions": users.count_documents({"role": "institution"}),
        "transfers": len(trs), "redeemed_credits": round(sum(t["credits"] for t in trs), 2),
        "by_institution": [{"name": k, "credits": round(v, 2)} for k, v in sorted(by_inst.items(), key=lambda x: -x[1])[:6]],
        "recent": sorted(allc, key=lambda c: c["created_at"], reverse=True)[:6],
    }


@router.get("/pending")
def pending(user: dict = Depends(require("admin"))):
    return clean_many(credits.find({"status": "Pending"}).sort("created_at", 1))


class VerifyIn(BaseModel):
    decision: Literal["approve", "reject"]
    remarks: str = ""


@router.post("/verify/{claim_id}")
def verify(claim_id: str, body: VerifyIn, user: dict = Depends(require("admin"))):
    c = credits.find_one({"claim_id": claim_id})
    if not c:
        raise HTTPException(404, "Claim not found")
    if c["status"] != "Pending":
        raise HTTPException(409, f"This claim is already {c['status']}")
    if body.decision == "reject" and not body.remarks.strip():
        raise HTTPException(422, "Please add remarks explaining the rejection")
    status = "Verified" if body.decision == "approve" else "Rejected"
    credits.update_one({"claim_id": claim_id}, {"$set": {
        "status": status, "remarks": body.remarks.strip() or "Approved by admin",
        "verified_by": user["user_id"], "verified_at": now_iso()}})
    return {"message": f"Claim {claim_id} {status.lower()}", "status": status, "student_balance": balance_for(c["student_id"])}


@router.get("/reports")
def report(report_type: Literal["credits", "transfers"] = "credits", status: Optional[str] = None,
           student: Optional[str] = None, institution: Optional[str] = None,
           date_from: Optional[str] = None, date_to: Optional[str] = None,
           user: dict = Depends(require("admin"))):
    q = {}
    if status and status != "all":
        q["status"] = status
    if student:
        rx = {"$regex": re.escape(student.strip()), "$options": "i"}
        q["$or"] = [{"student_name": rx}, {"student_id": rx}, {"student_email": rx}] if report_type == "credits" else [{"student_name": rx}, {"student_id": rx}]
    if institution and report_type == "credits":
        q["institution_name"] = {"$regex": re.escape(institution.strip()), "$options": "i"}
    rng = {}
    if date_from:
        rng["$gte"] = date_from
    if date_to:
        rng["$lte"] = date_to + "T23:59:59"
    if rng:
        q["created_at"] = rng
    coll = credits if report_type == "credits" else transfers
    records = clean_many(coll.find(q).sort("created_at", -1).limit(1000))
    if not records:
        raise HTTPException(404, "No records match these criteria. Try widening the filters")
    by_status = Counter(r["status"] for r in records)
    return {
        "report_id": "RPT-" + datetime.now().strftime("%Y%m%d-%H%M%S"), "generated_at": now_iso(),
        "report_type": report_type,
        "criteria": {"status": status, "student": student, "institution": institution, "date_from": date_from, "date_to": date_to},
        "records": records,
        "summary": {"total_records": len(records), "total_credits": round(sum(r["credits"] for r in records), 2), "by_status": dict(by_status)},
    }
