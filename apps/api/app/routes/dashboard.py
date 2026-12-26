from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, extract
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Member, Product, Sale, MonthlyRevenue, Branch, StockStatus

router = APIRouter()


def _branch_scale(branch: str, db: Session) -> float:
    if not branch or branch == "all":
        return 1.0
    b = db.query(Branch).filter(Branch.id == branch).first()
    return (b.revenue_pct / 100.0) if b else 1.0


@router.get("/overview")
def get_overview(
    branch: str = Query(default="all"),
    year: int = Query(default=2026),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scale = _branch_scale(branch, db)

    # Revenue & orders: query real Sales records for the latest completed month
    rev_this = db.query(func.sum(Sale.total_amount)).filter(
        extract("year", Sale.created_at) == year,
        extract("month", Sale.created_at) == 12,
    ).scalar() or 0

    orders_this = db.query(func.count(Sale.id)).filter(
        extract("year", Sale.created_at) == year,
        extract("month", Sale.created_at) == 12,
    ).scalar() or 0

    # Previous month from MonthlyRevenue table
    prev = db.query(MonthlyRevenue).filter(
        MonthlyRevenue.year == year,
        MonthlyRevenue.month_index == 11,
    ).first()
    rev_prev = prev.revenue if prev else 4120000

    # Members: query real count
    total_members = db.query(func.count(Member.id)).scalar() or 0
    new_this_month = db.query(func.count(Member.id)).filter(
        Member.lifecycle_status == "new"
    ).scalar() or 0
    orders_today = db.query(func.count(Sale.id)).filter(
        extract("year", Sale.created_at) == year,
        extract("month", Sale.created_at) == 12,
        extract("day", Sale.created_at) == 24,
    ).scalar() or 0

    low_stock = db.query(func.count(Product.id)).filter(
        Product.stock_status.in_([StockStatus.low, StockStatus.critical])
    ).scalar() or 0

    total_employees = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0

    return {
        "revenue_this_month": round(rev_this * scale),
        "revenue_last_month": round(rev_prev * scale),
        "orders_this_month": round(orders_this * scale),
        "orders_today": round(orders_today * scale),
        "active_members": round(total_members * scale),
        "new_members_this_month": round(new_this_month * scale),
        "low_stock_count": low_stock,
        "total_employees": total_employees,
    }


@router.get("/revenue")
def get_revenue(
    year: int = Query(default=2026),
    branch: str = Query(default="all"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scale = _branch_scale(branch, db)
    rows = (
        db.query(MonthlyRevenue)
        .filter(MonthlyRevenue.year == year)
        .order_by(MonthlyRevenue.month_index)
        .all()
    )
    rows_ly = (
        db.query(MonthlyRevenue)
        .filter(MonthlyRevenue.year == year - 1)
        .order_by(MonthlyRevenue.month_index)
        .all()
    )
    ly_map = {r.month_index: r for r in rows_ly}
    return {
        "year": year,
        "data": [
            {
                "month": r.month_label,
                "revenue": round(r.revenue * scale),
                "orders": round(r.orders * scale),
                "revenue_ly": round(ly_map[r.month_index].revenue * scale) if r.month_index in ly_map else 0,
                "orders_ly": round(ly_map[r.month_index].orders * scale) if r.month_index in ly_map else 0,
            }
            for r in rows
        ],
    }
