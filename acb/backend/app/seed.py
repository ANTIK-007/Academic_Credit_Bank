"""Creates the default Admin and (optionally) demo data on first run."""
import os
from .database import users, credits, transfers, next_seq
from .security import hash_password
from .utils import now_iso


def _user(role, name, email, pw, inst=None):
    from .routers.auth import make_user_id
    doc = {"user_id": make_user_id(role), "name": name, "email": email, "password": hash_password(pw), "role": role,
           "status": "Active", "institution_name": inst, "created_at": now_iso()}
    users.insert_one(doc)
    return doc


def seed():
    if users.count_documents({}) > 0:
        return
    _user("admin", "Registrar Admin", "admin@acb.edu", "Admin@123")
    if os.getenv("SEED_DEMO", "true").lower() != "true":
        return
    stu = _user("student", "Antik Mondal", "student@acb.edu", "Student@123")
    inst = _user("institution", "Registrar Office", "institution@acb.edu", "Inst@123", "Calcutta Institute of Technology")
    rec = [("CS101", "Programming Fundamentals", 4, "Sem 1", "2024-25", "A"), ("MA102", "Engineering Mathematics I", 4, "Sem 1", "2024-25", "B+"),
           ("PH103", "Applied Physics", 3, "Sem 2", "2024-25", "A"), ("CS201", "Data Structures", 4, "Sem 3", "2025-26", "A+")]
    for code, name, cr, sem, yr, gr in rec:
        credits.insert_one({"claim_id": f"REC-{next_seq('record'):05d}", "source": "institution", "student_id": stu["user_id"],
            "student_name": stu["name"], "student_email": stu["email"], "institution_id": inst["user_id"],
            "institution_name": inst["institution_name"], "course_code": code, "course_key": code, "course_name": name,
            "credits": float(cr), "semester": sem, "academic_year": yr, "grade": gr, "status": "Verified",
            "remarks": "Submitted directly by institution", "created_at": now_iso(), "verified_at": now_iso(), "verified_by": inst["user_id"]})
    for code, name, cr, org in [("NPTEL-ML", "Machine Learning (NPTEL)", 3, "NPTEL / IIT Madras"), ("COUR-UX", "UX Design Foundations", 2, "Coursera")]:
        credits.insert_one({"claim_id": f"ACB-2026-{next_seq('claim'):05d}", "source": "student", "student_id": stu["user_id"],
            "student_name": stu["name"], "student_email": stu["email"], "course_code": code, "course_key": code, "course_name": name,
            "credits": float(cr), "institution_name": org, "semester": "Online", "academic_year": "2025-26", "grade": None,
            "document_type": "Certificate", "document_name": "certificate.pdf", "document_path": None, "description": "Completed online course",
            "status": "Pending", "remarks": None, "created_at": now_iso()})
    transfers.insert_one({"request_id": f"TRF-{next_seq('transfer'):05d}", "student_id": stu["user_id"], "student_name": stu["name"],
        "type": "Redemption", "credits": 3.0, "target": "Open Elective Exemption", "details": "Semester 4 elective", "status": "Completed",
        "remarks": "Redemption processed successfully", "balance_after": 12.0, "created_at": now_iso()})
