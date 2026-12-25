from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Product, StockMovement, Supplier, StockStatus

router = APIRouter()


def _product_dict(p: Product) -> dict:
    return {
        "id": p.id,
        "sku": p.sku,
        "name": p.name,
        "category": p.category,
        "unit": p.unit,
        "stock_quantity": p.stock_quantity,
        "min_stock_level": p.min_stock_level,
        "reorder_qty": p.reorder_qty,
        "stock_status": p.stock_status,
        "cost_price": p.cost_price,
        "sell_price": p.sell_price,
        "supplier_id": p.supplier_id,
        "supplier_name": p.supplier.name if p.supplier else None,
        "location": p.location,
        "avg_daily_usage": p.avg_daily_usage,
        "lead_time_days": p.lead_time_days,
        "last_received": p.last_received.isoformat() if p.last_received else None,
        "expiry_date": p.expiry_date.isoformat() if p.expiry_date else None,
        "notes": p.notes,
    }


@router.get("/items")
def get_items(
    category: str = Query(default=None),
    status: str = Query(default=None),
    q: str = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=50, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Product).filter(Product.is_active == True)

    if category:
        query = query.filter(Product.category == category)
    if status:
        try:
            query = query.filter(Product.stock_status == StockStatus[status])
        except KeyError:
            pass
    if q:
        query = query.filter(Product.name.ilike(f"%{q}%"))

    total = query.count()
    items = query.order_by(Product.category, Product.name).offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "data": [_product_dict(p) for p in items],
    }


@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(func.count(Product.id)).filter(Product.is_active == True).scalar() or 0
    low = db.query(func.count(Product.id)).filter(Product.stock_status == StockStatus.low).scalar() or 0
    critical = db.query(func.count(Product.id)).filter(Product.stock_status == StockStatus.critical).scalar() or 0
    out = db.query(func.count(Product.id)).filter(Product.stock_status == StockStatus.out).scalar() or 0
    normal = db.query(func.count(Product.id)).filter(Product.stock_status == StockStatus.normal).scalar() or 0

    categories = (
        db.query(Product.category, func.count(Product.id).label("count"))
        .filter(Product.is_active == True)
        .group_by(Product.category)
        .all()
    )

    return {
        "total_skus": total,
        "normal": normal,
        "low": low,
        "critical": critical,
        "out_of_stock": out,
        "categories": [{"category": c, "count": n} for c, n in categories],
    }


@router.get("/movements")
def get_movements(
    limit: int = Query(default=20, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(StockMovement)
        .order_by(StockMovement.date.desc(), StockMovement.id.desc())
        .limit(limit)
        .all()
    )
    return {
        "data": [
            {
                "id": m.id,
                "item_id": m.item_id,
                "item_name": m.item_name,
                "type": m.type,
                "qty": m.qty,
                "date": m.date.isoformat() if m.date else None,
                "reason": m.reason,
                "user": m.user,
            }
            for m in rows
        ]
    }


@router.get("/suppliers")
def get_suppliers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.query(Supplier).order_by(Supplier.name).all()
    return {
        "data": [
            {
                "id": s.id,
                "name": s.name,
                "contact": s.contact,
                "phone": s.phone,
                "email": s.email,
                "lead_time_days": s.lead_time_days,
            }
            for s in rows
        ]
    }
