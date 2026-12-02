"""FR-7 Record Institution Credits (Process 2.5)"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from ..database import users, credits, next_seq
from ..security import require
from ..utils import now_iso, clean, clean_many

router = APIRouter(prefix="/institution", tags=["Institution"])


class CreditRecordIn(BaseModel):
    student: str = Field(min_length=3, description="Student email or Student ID")
    course_code: str = Field(min_length=2, max_length=20)
    course_name: str = Field(min_length=2, max_length=120)
    credits: float = Field(gt=0, le=12)
    semester: str = Field(min_length=1, max_length=30)
    academic_year: str = Field(min_length=4, max_length=12)
    grade: Optional[str] = Field(default="", max_length=3)


@router.post("/credits", status_code=201)
def record_credits(body: CreditRecordIn, user: dict = Depends(require("institution"))):
    ident = body.student.strip()
    stu = users.find_one({"role": "student", "$or": [{"email": ident.lower()}, {"user_id": ident.upper()}]})
    if not stu:
        raise HTTPException(422, "No registered student matches that email or Student ID")
    key = body.course_code.strip().upper()
    dup = credits.find_one({"student_id": stu["user_id"], "course_key": key, "status": {"$ne": "Rejected"}})
    if dup:
        raise HTTPException(422, f"{key} is already recorded for this student ({dup['claim_id']})")
    doc = {
        "claim_id": f"REC-{next_seq('record'):05d}", "source": "institution", "student_id": stu["user_id"],
        "student_name": stu["name"], "student_email": stu["email"], "institution_id": user["user_id"],
        "institution_name": user.get("institution_name") or user["name"], "course_code": key, "course_key": key,
        "course_name": body.course_name.strip(), "credits": round(body.credits, 2), "semester": body.semester.strip(),
        "academic_year": body.academic_year.strip(), "grade": (body.grade or "").strip().upper() or None,
        "status": "Verified", "remarks": "Submitted directly by institution", "created_at": now_iso(),
        "verified_at": now_iso(), "verified_by": user["user_id"],
    }
    credits.insert_one(doc)
    return {"message": "Credit record submitted", "record_reference": doc["claim_id"], "record": clean(doc)}


@router.get("/credits")
def list_records(user: dict = Depends(require("institution"))):
    return clean_many(credits.find({"institution_id": user["user_id"]}).sort("created_at", -1))


@router.get("/summary")
def summary(user: dict = Depends(require("institution"))):
    recs = clean_many(credits.find({"institution_id": user["user_id"]}).sort("created_at", -1))
    return {
        "total_records": len(recs), "total_credits": round(sum(r["credits"] for r in recs), 2),
        "students": len({r["student_id"] for r in recs}), "recent": recs[:6],
    }
