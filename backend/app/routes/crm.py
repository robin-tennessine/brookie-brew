from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Member, MemberTier

router = APIRouter()

_TIER_STATS = [
    {"tier": "gold",   "count":  447, "pct": 15.7, "avg_spend": 38600, "avg_points": 1544, "min_spend": 20000},
    {"tier": "silver", "count":  900, "pct": 31.6, "avg_spend": 14200, "avg_points":  568, "min_spend":  8000},
    {"tier": "bronze", "count": 1500, "pct": 52.7, "avg_spend":  4800, "avg_points":  192, "min_spend":     0},
]

_LIFECYCLE = {
    "new":     {"count":   94, "pct":  3.3},
    "active":  {"count": 1850, "pct": 65.0},
    "at_risk": {"count":  700, "pct": 24.6},
    "churned": {"count":  203, "pct":  7.1},
}


@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(func.count(Member.id)).scalar() or 0
    gold = db.query(func.count(Member.id)).filter(Member.tier == MemberTier.gold).scalar() or 0
    silver = db.query(func.count(Member.id)).filter(Member.tier == MemberTier.silver).scalar() or 0
    bronze = db.query(func.count(Member.id)).filter(Member.tier == MemberTier.bronze).scalar() or 0
    new_this_month = db.query(func.count(Member.id)).filter(Member.lifecycle_status == "new").scalar() or 0

    # retention = (active + at_risk) / total
    non_churned = db.query(func.count(Member.id)).filter(
        Member.lifecycle_status.in_(["active", "at_risk", "new"])
    ).scalar() or 0
    retention = round(non_churned / total * 100, 1) if total else 0

    return {
        "total_members": total,
        "gold": gold,
        "silver": silver,
        "bronze": bronze,
        "new_this_month": new_this_month,
        "retention_rate": retention,
    }


@router.get("/members")
def get_members(
    tier: str = Query(default=None),
    lifecycle: str = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Member)
    if tier:
        try:
            q = q.filter(Member.tier == MemberTier[tier])
        except KeyError:
            pass
    if lifecycle:
        q = q.filter(Member.lifecycle_status == lifecycle)

    total = q.count()
    members = q.order_by(Member.total_spend.desc()).offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "data": [
            {
                "id": m.id,
                "name": m.name,
                "email": m.email,
                "phone": m.phone,
                "tier": m.tier,
                "points": m.points,
                "total_spend": m.total_spend,
                "visit_count": m.visit_count,
                "lifecycle_status": m.lifecycle_status,
                "joined_at": m.joined_at.isoformat() if m.joined_at else None,
                "last_visit": m.last_visit.isoformat() if m.last_visit else None,
            }
            for m in members
        ],
    }


@router.get("/tiers")
def get_tiers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {"data": _TIER_STATS}


@router.get("/lifecycle")
def get_lifecycle(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _LIFECYCLE
