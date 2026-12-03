"""MongoDB connection + collections.
D1 User Master  -> user_master
D2 Credit Master -> credit_master (claims + institution records)
"""
import os
from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING, ReturnDocument

load_dotenv()

# The connection string comes from backend/.env (local) or Render's Environment tab (deployed).
# Never write the password in this file.
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://antikmondal123_db_user:<db_password>@cluster0.d2lfrhz.mongodb.net/")
DB_NAME = os.getenv("DB_NAME", "academic_credit_bank")
USE_MOCK = os.getenv("USE_MOCK_DB", "false").lower() == "true"

if USE_MOCK:
    import mongomock
    client = mongomock.MongoClient()
else:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=8000)

db = client[DB_NAME]
users = db["user_master"]        # D1
credits = db["credit_master"]    # D2
transfers = db["transfers"]      # Transfer / Redemption transactions
counters = db["counters"]        # sequence generator for IDs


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
    transfers.create_index([("request_id", ASCENDING)], unique=True)


def ping() -> bool:
    try:
        client.admin.command("ping")
        print("Connected to MongoDB successfully")
        return True
    except Exception as e:
        print("MONGO ERROR:", repr(e))   # shows the real reason in the terminal / Render log
        return False