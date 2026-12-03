"""MongoDB connection + collections.
D1 User Master  -> user_master
D2 Credit Master -> credit_master (claims + institution records)
"""
import logging
import os

from dotenv import load_dotenv
from pymongo import ASCENDING, MongoClient, ReturnDocument

load_dotenv()
logger = logging.getLogger("acb.database")

# The connection string comes from backend/.env (local) or Render's Environment tab (deployed).
# Never write the password in this file. Stray quotes/whitespace from copy-pasting are stripped.
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017").strip().strip("'\"")
DB_NAME = os.getenv("DB_NAME", "academic_credit_bank").strip() or "academic_credit_bank"
USE_MOCK = os.getenv("USE_MOCK_DB", "false").strip().lower() == "true"

if USE_MOCK:
    import mongomock
    client = mongomock.MongoClient()
else:
    opts = {"serverSelectionTimeoutMS": 10000, "appname": "academic-credit-bank"}
    if MONGO_URI.startswith("mongodb+srv://") or "tls=true" in MONGO_URI.lower():
        # Atlas needs TLS; use certifi's CA bundle so it works on hosts without system CAs (Render, macOS python.org builds).
        import certifi
        opts["tlsCAFile"] = certifi.where()
    client = MongoClient(MONGO_URI, **opts)

db = client[DB_NAME]
users = db["user_master"]        # D1
credits = db["credit_master"]    # D2
transfers = db["transfers"]      # Transfer / Redemption transactions
counters = db["counters"]        # sequence generator for IDs
documents = db["documents"]      # uploaded supporting documents (stored in MongoDB so they survive redeploys)


def next_seq(name: str) -> int:
    doc = counters.find_one_and_update(
        {"_id": name}, {"$inc": {"seq": 1}}, upsert=True, return_document=ReturnDocument.AFTER
    )
    return doc["seq"]


def init_indexes():
    users.create_index([("email", ASCENDING)], unique=True)
    users.create_index([("user_id", ASCENDING)], unique=True)
    credits.create_index([("claim_id", ASCENDING)], unique=True)
    credits.create_index([("student_id", ASCENDING), ("course_key", ASCENDING)])
    credits.create_index([("institution_id", ASCENDING)])
    credits.create_index([("status", ASCENDING), ("created_at", ASCENDING)])
    transfers.create_index([("request_id", ASCENDING)], unique=True)
    transfers.create_index([("student_id", ASCENDING)])
    documents.create_index([("name", ASCENDING)], unique=True)


def ping() -> bool:
    try:
        client.admin.command("ping")
        return True
    except Exception as e:  # shows the real reason in the terminal / Render log
        logger.error("MongoDB ping failed: %r", e)
        return False
