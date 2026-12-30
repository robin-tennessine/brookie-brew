from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from pydantic import BaseModel
import jwt
from jwt import PyJWTError

from app.core.database import get_db
from app.core.config import settings
from app.models.models import Member, MemberTier
from app.routes.auth import hash_password, verify_password, create_access_token

router = APIRouter()
bearer_scheme = HTTPBearer(auto_error=False)


class RegisterRequest(BaseModel):
    name: str
    email: str
    phone: str = ""
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def get_current_member(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Member:
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        token_type: str = payload.get("type")
        if not email or token_type != "member":
            raise HTTPException(status_code=401, detail="Invalid token")
    except PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    member = db.query(Member).filter(Member.email == email).first()
    if not member:
        raise HTTPException(status_code=401, detail="Member not found")
    return member


def _member_out(m: Member) -> dict:
    spend = m.total_spend or 0
    if m.tier == MemberTier.gold:
        next_tier, spend_needed = None, 0
    elif m.tier == MemberTier.silver:
        next_tier, spend_needed = "Gold", max(0, 20000 - spend)
    else:
        next_tier, spend_needed = "Silver", max(0, 8000 - spend)

    return {
        "id": m.id,
        "name": m.name,
        "email": m.email,
        "phone": m.phone or "",
        "tier": m.tier,
        "points": m.points or 0,
        "total_spend": spend,
        "visit_count": m.visit_count or 0,
        "joined_at": m.joined_at.isoformat() if m.joined_at else None,
        "last_visit": m.last_visit.isoformat() if m.last_visit else None,
        "next_tier": next_tier,
        "spend_to_next_tier": spend_needed,
    }


@router.post("/register")
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(Member).filter(Member.email == body.email).first()
    if existing:
        if existing.hashed_password:
            raise HTTPException(status_code=400, detail="Email already registered")
        # CRM member without a website account — link it
        existing.hashed_password = hash_password(body.password)
        existing.name = body.name
        if body.phone:
            existing.phone = body.phone
        db.commit()
        db.refresh(existing)
    else:
        existing = Member(
            name=body.name,
            email=body.email,
            phone=body.phone,
            hashed_password=hash_password(body.password),
            joined_at=date.today(),
            last_visit=date.today(),
        )
        db.add(existing)
        db.commit()
        db.refresh(existing)

    token = create_access_token({"sub": existing.email, "type": "member"})
    return {"access_token": token, "token_type": "bearer", "member": _member_out(existing)}


@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    member = db.query(Member).filter(Member.email == body.email).first()
    if not member or not member.hashed_password or not verify_password(body.password, member.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid email or password")
    token = create_access_token({"sub": member.email, "type": "member"})
    return {"access_token": token, "token_type": "bearer", "member": _member_out(member)}


@router.get("/me")
def me(member: Member = Depends(get_current_member)):
    return _member_out(member)
