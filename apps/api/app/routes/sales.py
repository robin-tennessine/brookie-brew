from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, MonthlyRevenue, Branch

router = APIRouter()

_PRODUCTS = [
    {"name": "Espresso",         "group": "drinks",  "category": "espresso",    "revenue": 680000, "orders": 2840},
    {"name": "Latte",            "group": "drinks",  "category": "espresso",    "revenue": 590000, "orders": 1966},
    {"name": "Cold Brew",        "group": "drinks",  "category": "iced_cold",   "revenue": 510000, "orders": 1700},
    {"name": "Cappuccino",       "group": "drinks",  "category": "espresso",    "revenue": 420000, "orders": 1400},
    {"name": "Avocado Toast",    "group": "food",    "category": "brunch",      "revenue": 380000, "orders":  760},
    {"name": "Matcha Latte",     "group": "drinks",  "category": "matcha_tea",  "revenue": 380000, "orders": 1267},
    {"name": "Brookie Blend 250g","group":"merch",   "category":"retail_coffee","revenue": 380000, "orders":  760},
    {"name": "Flat White",       "group": "drinks",  "category": "espresso",    "revenue": 310000, "orders": 1033},
    {"name": "Brookie Tumbler",  "group": "merch",   "category": "drinkware",   "revenue": 290000, "orders":  580},
    {"name": "Americano",        "group": "drinks",  "category": "espresso",    "revenue": 260000, "orders": 1040},
    {"name": "Iced Latte",       "group": "drinks",  "category": "iced_cold",   "revenue": 480000, "orders": 1600},
    {"name": "Iced Americano",   "group": "drinks",  "category": "iced_cold",   "revenue": 320000, "orders": 1280},
    {"name": "Croissant",        "group": "bakery",  "category": "pastries",    "revenue": 320000, "orders": 1600},
    {"name": "Banana Bread",     "group": "bakery",  "category": "cakes_tarts", "revenue": 240000, "orders":  960},
    {"name": "Mango Smoothie",   "group": "drinks",  "category": "smoothies",   "revenue": 240000, "orders":  800},
    {"name": "Nitro Cold Brew",  "group": "drinks",  "category": "iced_cold",   "revenue": 240000, "orders":  686},
    {"name": "Coffee Frappe",    "group": "drinks",  "category": "frappe",      "revenue": 270000, "orders":  900},
    {"name": "Eggs Benedict",    "group": "food",    "category": "brunch",      "revenue": 290000, "orders":  580},
    {"name": "Chocolate Cookie", "group": "bakery",  "category": "cookies",     "revenue": 180000, "orders": 1200},
    {"name": "Tote Bag",         "group": "merch",   "category": "accessories", "revenue": 180000, "orders":  360},
]

_CHANNELS = [
    {
        "channel": "In-Store", "pct": 45, "revenue": 1728000,
        "sub": [{"label": "Walk-in", "pct": 70}, {"label": "Grab Dine-in", "pct": 22}, {"label": "App Dine-in", "pct": 8}],
    },
    {
        "channel": "Delivery", "pct": 35, "revenue": 1344000,
        "sub": [{"label": "Grab", "pct": 48}, {"label": "LINE MAN", "pct": 32}, {"label": "Shopee Food", "pct": 14}, {"label": "FoodPanda", "pct": 6}],
    },
    {
        "channel": "Online", "pct": 20, "revenue": 768000,
        "sub": [{"label": "TikTok Shop", "pct": 35}, {"label": "Shopee", "pct": 28}, {"label": "Lazada", "pct": 20}, {"label": "LINE Shopping", "pct": 10}, {"label": "Website", "pct": 7}],
    },
]

_PAYMENTS = [
    {"type": "QR Payment",      "key": "qr",      "pct": 38, "revenue": 1459200},
    {"type": "Cash",            "key": "cash",    "pct": 26, "revenue":  998400},
    {"type": "Credit / Debit",  "key": "card",    "pct": 22, "revenue":  844800},
    {"type": "E-Wallet",        "key": "ewallet", "pct": 10, "revenue":  384000},
    {"type": "Cash on Delivery","key": "cod",     "pct":  4, "revenue":  153600},
]

_ACQUISITION = [
    {"month": "ม.ค.",  "new": 68,  "churned": 12},
    {"month": "ก.พ.",  "new": 54,  "churned":  9},
    {"month": "มี.ค.", "new": 82,  "churned": 14},
    {"month": "เม.ย.","new": 76,  "churned": 11},
    {"month": "พ.ค.",  "new": 91,  "churned": 13},
    {"month": "มิ.ย.","new": 103, "churned": 16},
    {"month": "ก.ค.",  "new": 118, "churned": 18},
    {"month": "ส.ค.",  "new": 134, "churned": 20},
    {"month": "ก.ย.",  "new": 97,  "churned": 15},
    {"month": "ต.ค.",  "new": 88,  "churned": 12},
    {"month": "พ.ย.",  "new": 102, "churned": 14},
    {"month": "ธ.ค.",  "new": 94,  "churned": 11},
]


def _branch_scale(branch: str, db: Session) -> float:
    if not branch or branch == "all":
        return 1.0
    b = db.query(Branch).filter(Branch.id == branch).first()
    return (b.revenue_pct / 100.0) if b else 1.0


@router.get("/monthly")
def get_monthly(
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
    return {
        "data": [
            {"month": r.month_label, "revenue": round(r.revenue * scale), "orders": round(r.orders * scale)}
            for r in rows
        ]
    }


@router.get("/products")
def get_products(
    limit: int = Query(default=10),
    group: str = Query(default=None),
    category: str = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    items = _PRODUCTS
    if group:
        items = [p for p in items if p["group"] == group]
    if category:
        items = [p for p in items if p["category"] == category]
    items = sorted(items, key=lambda x: x["revenue"], reverse=True)[:limit]
    return {"data": items}


@router.get("/channels")
def get_channels(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {"data": _CHANNELS}


@router.get("/payments")
def get_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {"data": _PAYMENTS}


@router.get("/acquisition")
def get_acquisition(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {"data": _ACQUISITION}
