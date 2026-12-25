from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Branch, UserRole

router = APIRouter()


def _user_dict(u: User) -> dict:
    return {
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "department": u.department,
        "branch": u.branch,
        "shift": u.shift,
        "monthly_salary": u.monthly_salary,
        "weekly_hours": u.weekly_hours,
        "employment_type": u.employment_type,
        "start_date": u.start_date.isoformat() if u.start_date else None,
        "certifications": u.certifications.split(",") if u.certifications else [],
        "is_active": u.is_active,
    }


@router.get("/list")
def get_employees(
    branch: str = Query(default=None),
    department: str = Query(default=None),
    employment_type: str = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(User).filter(User.is_active == True)
    if branch and branch != "all":
        q = q.filter(User.branch == branch)
    if department:
        q = q.filter(User.department == department)
    if employment_type:
        q = q.filter(User.employment_type == employment_type)

    employees = q.order_by(User.department, User.name).all()
    return {"total": len(employees), "data": [_user_dict(u) for u in employees]}


@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0
    full_time = db.query(func.count(User.id)).filter(User.employment_type == "full_time", User.is_active == True).scalar() or 0
    part_time = db.query(func.count(User.id)).filter(User.employment_type == "part_time", User.is_active == True).scalar() or 0

    depts = (
        db.query(User.department, func.count(User.id).label("count"))
        .filter(User.is_active == True)
        .group_by(User.department)
        .all()
    )

    return {
        "total": total,
        "full_time": full_time,
        "part_time": part_time,
        "departments": {d: c for d, c in depts},
    }


@router.get("/branches")
def get_branch_staffing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    branches = db.query(Branch).order_by(Branch.revenue_pct.desc()).all()
    result = []
    for b in branches:
        staff = db.query(User).filter(User.branch == b.id, User.is_active == True).all()
        baristas = sum(1 for u in staff if u.department == "barista")
        kitchen = sum(1 for u in staff if u.department == "kitchen")
        result.append({
            "id": b.id,
            "name": b.name,
            "type": b.type,
            "area": b.area,
            "revenue_pct": b.revenue_pct,
            "headcount": len(staff),
            "baristas": baristas,
            "kitchen": kitchen,
        })
    hq_staff = db.query(User).filter(User.branch == None, User.is_active == True).all()
    result.append({
        "id": "all",
        "name": "HQ / Float",
        "type": "hq",
        "area": "all",
        "revenue_pct": 0,
        "headcount": len(hq_staff),
        "baristas": sum(1 for u in hq_staff if u.department == "barista"),
        "kitchen": 0,
    })
    return {"data": result}
