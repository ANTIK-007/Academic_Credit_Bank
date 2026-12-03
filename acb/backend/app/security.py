import hashlib
import hmac
import logging
import os
import secrets
import time

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .database import users

SECRET = os.getenv("JWT_SECRET", "").strip()
if len(SECRET) < 32 or SECRET.startswith("change-this"):
    logging.getLogger("acb.security").warning("JWT_SECRET is missing or weak. Set a long random JWT_SECRET in production.")
    SECRET = SECRET if len(SECRET) >= 32 else "dev-secret-change-me-please-32-bytes-minimum"
ALGO = "HS256"
EXPIRE_SECONDS = 8 * 3600
bearer = HTTPBearer(auto_error=False)


def hash_password(pw: str) -> str:
    salt = secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 120_000).hex()
    return f"{salt}${h}"


def verify_password(pw: str, stored: str) -> bool:
    try:
        salt, h = stored.split("$")
    except ValueError:
        return False
    check = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 120_000).hex()
    return hmac.compare_digest(check, h)


def create_token(user: dict) -> str:
    return jwt.encode({"sub": user["user_id"], "role": user["role"], "exp": int(time.time()) + EXPIRE_SECONDS}, SECRET, algorithm=ALGO)


def current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    if not creds:
        raise HTTPException(401, "Please log in to continue")
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=[ALGO])
    except jwt.PyJWTError:
        raise HTTPException(401, "Your session has expired. Please log in again")
    user = users.find_one({"user_id": payload["sub"]}, {"_id": 0, "password": 0})
    if not user or user.get("status") != "Active":
        raise HTTPException(401, "Account not found or disabled")
    return user


def require(*roles):
    def dep(user: dict = Depends(current_user)):
        if user["role"] not in roles:
            raise HTTPException(403, "Your role cannot access this feature")
        return user
    return dep
