from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Branch

router = APIRouter()


@router.get("/")
def get_branches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.query(Branch).order_by(Branch.revenue_pct.desc()).all()
    return {
        "data": [
            {
                "id": b.id,
                "name": b.name,
                "type": b.type,
                "area": b.area,
                "revenue_pct": b.revenue_pct,
            }
            for b in rows
        ]
    }
