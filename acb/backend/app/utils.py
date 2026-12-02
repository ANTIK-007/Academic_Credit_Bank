import os
from datetime import datetime, timezone
from .database import credits, transfers

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def clean(doc):
    if doc is not None:
        doc.pop("_id", None)
        if doc.get("document_path"):
            doc["document_url"] = "/uploads/" + doc["document_path"]
    return doc


def clean_many(cursor):
    return [clean(d) for d in cursor]


def balance_for(student_id: str) -> dict:
    """FR-10 Update Credit Balance: balance = verified credits - completed transfers/redemptions."""
    earned = pending = 0.0
    for c in credits.find({"student_id": student_id}, {"credits": 1, "status": 1}):
        if c["status"] == "Verified":
            earned += c["credits"]
        elif c["status"] == "Pending":
            pending += c["credits"]
    redeemed = sum(t["credits"] for t in transfers.find({"student_id": student_id, "status": "Completed"}))
    return {
        "earned": round(earned, 2),
        "redeemed": round(redeemed, 2),
        "pending": round(pending, 2),
        "available": round(earned - redeemed, 2),
    }
