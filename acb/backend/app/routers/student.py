"""Student side of Process 2.0 Credit Deposit & Tracking and Process 4.0 Credit Transfer & Redemption.
FR-2 Enter Claim | FR-3 Validate (2.2.1-2.2.4) | FR-4 Store | FR-5 Generate Claim ID | FR-6 Track
FR-9 Transfer / Redemption | FR-10 Update Credit Balance
"""
import os
import uuid
from datetime import datetime
from typing import Literal, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field
from bson.binary import Binary
from pymongo.errors import DuplicateKeyError
from ..database import credits, transfers, documents, next_seq
from ..security import require
from ..utils import now_iso, clean, clean_many, balance_for

router = APIRouter(prefix="/student", tags=["Student"])
ALLOWED_EXT = {".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}
MAX_BYTES = 2 * 1024 * 1024


@router.get("/summary")
def summary(user: dict = Depends(require("student"))):
    sid = user["user_id"]
    claims = clean_many(credits.find({"student_id": sid}).sort("created_at", -1))
    by = {"Pending": 0, "Verified": 0, "Rejected": 0}
    for c in claims:
        by[c["status"]] += 1
    return {
        "balance": balance_for(sid), "claims_by_status": by, "recent": claims[:5],
        "total_claims": len(claims), "transfers": transfers.count_documents({"student_id": sid}),
    }


@router.post("/claims", status_code=201)
async def submit_claim(
    course_code: str = Form(""), course_name: str = Form(""), credits_value: str = Form("", alias="credits"),
    institution_name: str = Form(""), semester: str = Form(""), academic_year: str = Form(""),
    grade: str = Form(""), document_type: str = Form(""), description: str = Form(""),
    document: Optional[UploadFile] = File(None), user: dict = Depends(require("student")),
):
    # ---- 2.1 Enter Credit Claim ------------------------------------------------
    steps = []
    # ---- 2.2.1 Check Mandatory Fields -------------------------------------------
    required = {"Course code": course_code, "Course name": course_name, "Credits": credits_value,
                "Institution": institution_name, "Semester": semester, "Academic year": academic_year,
                "Document type": document_type}
    missing = [k for k, v in required.items() if not v.strip()]
    credit_num = None
    problems = []
    if missing:
        problems.append("Missing: " + ", ".join(missing))
    if credits_value.strip():
        try:
            credit_num = float(credits_value)
            if not 0.5 <= credit_num <= 12:
                problems.append("Credits must be between 0.5 and 12")
        except ValueError:
            problems.append("Credits must be a number")
    steps.append({"id": "2.2.1", "name": "Check mandatory fields", "ok": not problems,
                  "message": "; ".join(problems) or "All required details are present"})

    # ---- 2.2.2 Verify Supporting Document ---------------------------------------
    content, doc_problem, ext = b"", None, ""
    if not document or not document.filename:
        doc_problem = "Attach a supporting document (PDF, PNG or JPG)"
    else:
        ext = os.path.splitext(document.filename)[1].lower()
        content = await document.read()
        if ext not in ALLOWED_EXT:
            doc_problem = "Unsupported file type. Use PDF, PNG or JPG"
        elif len(content) == 0:
            doc_problem = "The uploaded file is empty"
        elif len(content) > MAX_BYTES:
            doc_problem = "File is larger than 2 MB"
    steps.append({"id": "2.2.2", "name": "Verify supporting document", "ok": doc_problem is None,
                  "message": doc_problem or f"{document.filename} accepted"})

    # ---- 2.2.3 Check Duplicate Claim (reads D2 Credit Master) -------------------
    key = course_code.strip().upper()
    dup = credits.find_one({"student_id": user["user_id"], "course_key": key, "status": {"$ne": "Rejected"}}) if key else None
    steps.append({"id": "2.2.3", "name": "Check duplicate claim", "ok": dup is None,
                  "message": f"{key} is already recorded as {dup['claim_id']} ({dup['status']})" if dup else "No duplicate found in Credit Master"})

    # ---- 2.2.4 Generate Validation Result ---------------------------------------
    failed = [s for s in steps if not s["ok"]]
    if failed:
        raise HTTPException(422, {"message": failed[0]["message"], "steps": steps})

    # ---- 2.3 Store Claim --------------------------------------------------------
    fname = f"{uuid.uuid4().hex}{ext}"
    documents.insert_one({"name": fname, "content_type": ALLOWED_EXT[ext], "data": Binary(content), "created_at": now_iso()})
    # ---- 2.4 Generate Claim ID --------------------------------------------------
    claim_id = f"ACB-{datetime.now().year}-{next_seq('claim'):05d}"
    doc = {
        "claim_id": claim_id, "source": "student", "student_id": user["user_id"], "student_name": user["name"],
        "student_email": user["email"], "course_code": key, "course_key": key, "course_name": course_name.strip(),
        "credits": round(credit_num, 2), "institution_name": institution_name.strip(), "semester": semester.strip(),
        "academic_year": academic_year.strip(), "grade": grade.strip() or None, "document_type": document_type,
        "document_name": document.filename, "document_path": fname, "description": description.strip(),
        "status": "Pending", "remarks": None, "created_at": now_iso(),
    }
    try:
        credits.insert_one(doc)
    except DuplicateKeyError:
        documents.delete_one({"name": fname})
        raise HTTPException(500, "Could not generate a unique Claim ID. Please retry")
    steps.append({"id": "2.3", "name": "Store claim in Credit Master", "ok": True, "message": "Claim record saved"})
    steps.append({"id": "2.4", "name": "Generate Claim ID", "ok": True, "message": claim_id})
    return {"message": "Claim submitted successfully", "claim_id": claim_id, "steps": steps, "claim": clean(doc)}


@router.get("/claims")
def my_claims(status: Optional[str] = None, user: dict = Depends(require("student"))):
    q = {"student_id": user["user_id"]}
    if status:
        q["status"] = status
    return clean_many(credits.find(q).sort("created_at", -1))


@router.get("/claims/{claim_id}")
def track_claim(claim_id: str, user: dict = Depends(require("student"))):
    """FR-6 Track Claim Status"""
    c = credits.find_one({"claim_id": claim_id.strip().upper(), "student_id": user["user_id"]})
    if not c:
        raise HTTPException(404, "No record found for this Claim ID")
    clean(c)
    inst = c["source"] == "institution"
    tl = [{"label": "Recorded by institution" if inst else "Claim submitted", "detail": c["claim_id"], "at": c["created_at"], "state": "done"}]
    if not inst:
        tl.append({"label": "Validation passed", "detail": "Fields, document and duplicate checks", "at": c["created_at"], "state": "done"})
    if c["status"] == "Pending":
        tl.append({"label": "Awaiting admin verification", "detail": "An admin will review your claim", "at": None, "state": "current"})
    elif c["status"] == "Verified":
        tl.append({"label": "Verified", "detail": c.get("remarks") or "Credits added to your balance", "at": c.get("verified_at") or c["created_at"], "state": "done"})
    else:
        tl.append({"label": "Rejected", "detail": c.get("remarks") or "", "at": c.get("verified_at"), "state": "failed"})
    return {"claim": c, "timeline": tl, "balance": balance_for(user["user_id"])}


class TransferIn(BaseModel):
    type: Literal["Transfer", "Redemption"]
    credits: float = Field(gt=0, le=500)
    target: str = Field(min_length=2, max_length=120)
    details: Optional[str] = Field(default="", max_length=300)


@router.post("/transfers", status_code=201)
def create_transfer(body: TransferIn, user: dict = Depends(require("student"))):
    """FR-9 Credit Transfer / Redemption -> FR-10 Update Credit Balance"""
    sid = user["user_id"]
    bal = balance_for(sid)
    if body.credits > bal["available"]:
        raise HTTPException(400, f"Insufficient balance. You have {bal['available']} credits available")
    doc = {
        "request_id": f"TRF-{next_seq('transfer'):05d}", "student_id": sid, "student_name": user["name"],
        "type": body.type, "credits": round(body.credits, 2), "target": body.target.strip(),
        "details": (body.details or "").strip(), "status": "Completed",
        "remarks": f"{body.type} processed successfully", "created_at": now_iso(),
    }
    transfers.insert_one(doc)
    new_bal = balance_for(sid)
    doc["balance_after"] = new_bal["available"]
    transfers.update_one({"request_id": doc["request_id"]}, {"$set": {"balance_after": new_bal["available"]}})
    doc.pop("_id", None)
    return {"message": "Request completed", "transfer": doc, "balance": new_bal}


@router.get("/transfers")
def my_transfers(user: dict = Depends(require("student"))):
    return clean_many(transfers.find({"student_id": user["user_id"]}).sort("created_at", -1))
