"""Process 1.0 User Management  (FR-1 User Registration / Login)  -> D1 User Master"""
from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from pymongo.errors import DuplicateKeyError
from ..database import users, next_seq
from ..security import hash_password, verify_password, create_token, current_user
from ..utils import now_iso

router = APIRouter(prefix="/auth", tags=["Auth"])
PREFIX = {"student": ("STU", 4), "institution": ("INST", 3), "admin": ("ADM", 3)}


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=64)
    role: Literal["student", "institution"] = "student"
    institution_name: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str
    role: Optional[Literal["student", "institution", "admin"]] = None


def make_user_id(role: str) -> str:
    p, w = PREFIX[role]
    return f"{p}-{next_seq('user_' + role):0{w}d}"


@router.post("/register", status_code=201)
def register(body: RegisterIn):
    if body.role == "institution" and not (body.institution_name or "").strip():
        raise HTTPException(422, "Institution name is required for institution accounts")
    doc = {
        "user_id": make_user_id(body.role), "name": body.name.strip(), "email": body.email.lower(),
        "password": hash_password(body.password), "role": body.role, "status": "Active",
        "institution_name": (body.institution_name or "").strip() or None, "created_at": now_iso(),
    }
    try:
        users.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(409, "An account with this email already exists")
    doc.pop("_id"); doc.pop("password")
    return {"message": "Registration successful", "user": doc, "token": create_token(doc)}


@router.post("/login")
def login(body: LoginIn):
    user = users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(401, "Incorrect email or password")
    if body.role and body.role != user["role"]:
        raise HTTPException(401, f"This account is not registered as {body.role}")
    if user.get("status") != "Active":
        raise HTTPException(403, "This account is disabled")
    user.pop("_id"); user.pop("password")
    return {"token": create_token(user), "user": user}


@router.get("/me")
def me(user: dict = Depends(current_user)):
    return user
