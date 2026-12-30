import json
import hmac
import hashlib
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.models.models import Member, MemberTier, Sale

router = APIRouter()

POINTS_PER_BAHT = 0.1  # ฿10 = 1 point

TIER_THRESHOLDS = {
    MemberTier.silver: 8_000,
    MemberTier.gold: 20_000,
}


def _recalc_tier(member: Member) -> None:
    spend = member.total_spend or 0
    if spend >= TIER_THRESHOLDS[MemberTier.gold]:
        member.tier = MemberTier.gold
    elif spend >= TIER_THRESHOLDS[MemberTier.silver]:
        member.tier = MemberTier.silver
    else:
        member.tier = MemberTier.bronze


def _verify_stripe_signature(payload: bytes, sig_header: str, secret: str) -> bool:
    """Manually verify Stripe webhook signature without the stripe SDK."""
    try:
        pairs = {k: v for k, v in (p.split("=", 1) for p in sig_header.split(","))}
        timestamp = pairs.get("t", "")
        v1_sig = pairs.get("v1", "")
        signed = f"{timestamp}.".encode() + payload
        expected = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, v1_sig)
    except Exception:
        return False


@router.post("/stripe")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    if settings.STRIPE_WEBHOOK_SECRET:
        if not _verify_stripe_signature(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET):
            raise HTTPException(status_code=400, detail="Invalid signature")

    try:
        event = json.loads(payload)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid payload")

    if event.get("type") != "checkout.session.completed":
        return {"status": "ignored"}

    session = event["data"]["object"]
    member_email = (session.get("metadata") or {}).get("member_email")
    amount_total = session.get("amount_total", 0)  # satang

    if not member_email:
        return {"status": "no_member"}

    member = db.query(Member).filter(Member.email == member_email).first()
    if not member:
        return {"status": "member_not_found"}

    amount_baht = amount_total / 100
    points_earned = int(amount_baht * POINTS_PER_BAHT)

    member.points = (member.points or 0) + points_earned
    member.total_spend = (member.total_spend or 0) + amount_baht
    member.visit_count = (member.visit_count or 0) + 1
    member.last_visit = date.today()
    member.lifecycle_status = "active"
    _recalc_tier(member)

    order_num = f"WEB-{session['id'][:8].upper()}"
    sale = Sale(
        order_number=order_num,
        member_id=member.id,
        channel="online",
        total_amount=amount_baht,
        points_earned=points_earned,
    )
    db.add(sale)
    db.commit()

    return {"status": "ok", "points_earned": points_earned}
