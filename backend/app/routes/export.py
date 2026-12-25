import csv
import io
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.routes.auth import get_current_user
from app.models.models import User, Member, Product, Sale, StockMovement, Supplier

router = APIRouter()


def _csv_stream(rows: list[dict], filename: str) -> StreamingResponse:
    buf = io.StringIO()
    buf.write('﻿')  # BOM for Excel UTF-8
    if rows:
        writer = csv.DictWriter(buf, fieldnames=rows[0].keys(), lineterminator='\r\n')
        writer.writeheader()
        writer.writerows(rows)
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type='text/csv; charset=utf-8',
        headers={'Content-Disposition': f'attachment; filename="{filename}"'},
    )


@router.get('/sales')
def export_sales(
    start_date: str | None = None,
    end_date:   str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from datetime import datetime, timezone
    q = db.query(Sale)
    if start_date:
        q = q.filter(Sale.created_at >= datetime.fromisoformat(start_date).replace(tzinfo=timezone.utc))
    if end_date:
        q = q.filter(Sale.created_at <= datetime.fromisoformat(end_date + 'T23:59:59').replace(tzinfo=timezone.utc))
    sales = q.order_by(Sale.created_at).all()
    members  = {m.id: m.name for m in db.query(Member).all()}
    cashiers = {u.id: u.name for u in db.query(User).all()}
    rows = [
        {
            'order_id':     s.id,
            'order_number': s.order_number,
            'sale_date':    s.created_at.strftime('%Y-%m-%d') if s.created_at else '',
            'sale_time':    s.created_at.strftime('%H:%M')    if s.created_at else '',
            'channel':      s.channel,
            'total_amount': int(s.total_amount) if s.total_amount == int(s.total_amount) else s.total_amount,
            'points_earned':s.points_earned,
            'member_id':    s.member_id    if s.member_id    else '',
            'member_name':  members.get(s.member_id, '')     if s.member_id    else '',
            'cashier_id':   s.cashier_id   if s.cashier_id   else '',
            'cashier_name': cashiers.get(s.cashier_id, '')   if s.cashier_id   else '',
        }
        for s in sales
    ]
    return _csv_stream(rows, 'brookie_brew_sales_transactions.csv')


@router.get('/members')
def export_members(
    start_date: str | None = None,
    end_date:   str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from datetime import date
    q = db.query(Member)
    if start_date:
        q = q.filter(Member.joined_at >= date.fromisoformat(start_date))
    if end_date:
        q = q.filter(Member.joined_at <= date.fromisoformat(end_date))
    rows = [
        {
            'member_id':       m.id,
            'name':            m.name,
            'email':           m.email,
            'phone':           m.phone or '',
            'tier':            m.tier.value,
            'points':          m.points,
            'total_spend':     m.total_spend,
            'visit_count':     m.visit_count,
            'lifecycle_status':m.lifecycle_status,
            'joined_at':       str(m.joined_at)  if m.joined_at  else '',
            'last_visit':      str(m.last_visit) if m.last_visit else '',
        }
        for m in q.order_by(Member.id).all()
    ]
    return _csv_stream(rows, 'brookie_brew_members.csv')


@router.get('/stock')
def export_stock(
    start_date: str | None = None,
    end_date:   str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from datetime import date
    suppliers = {s.id: s.name for s in db.query(Supplier).all()}
    q = db.query(Product)
    if start_date:
        q = q.filter(Product.last_received >= date.fromisoformat(start_date))
    if end_date:
        q = q.filter(Product.last_received <= date.fromisoformat(end_date))
    rows = [
        {
            'item_id':        p.id,
            'sku':            p.sku,
            'name':           p.name,
            'category':       p.category,
            'unit':           p.unit,
            'stock_quantity': p.stock_quantity,
            'min_stock_level':p.min_stock_level,
            'reorder_qty':    p.reorder_qty,
            'stock_status':   p.stock_status.value,
            'cost_price':     p.cost_price,
            'sell_price':     p.sell_price,
            'supplier_id':    p.supplier_id or '',
            'supplier_name':  suppliers.get(p.supplier_id, '') if p.supplier_id else '',
            'location':       p.location or '',
            'avg_daily_usage':p.avg_daily_usage,
            'lead_time_days': p.lead_time_days,
            'last_received':  str(p.last_received) if p.last_received else '',
            'expiry_date':    str(p.expiry_date)   if p.expiry_date   else '',
            'notes':          p.notes or '',
        }
        for p in q.order_by(Product.id).all()
    ]
    return _csv_stream(rows, 'brookie_brew_stock.csv')


@router.get('/movements')
def export_movements(
    start_date: str | None = None,
    end_date:   str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from datetime import date
    q = db.query(StockMovement)
    if start_date:
        q = q.filter(StockMovement.date >= date.fromisoformat(start_date))
    if end_date:
        q = q.filter(StockMovement.date <= date.fromisoformat(end_date))
    rows = [
        {
            'movement_id': m.id,
            'item_id':     m.item_id,
            'item_name':   m.item_name,
            'type':        m.type,
            'qty':         m.qty,
            'date':        str(m.date) if m.date else '',
            'reason':      m.reason or '',
            'user':        m.user or '',
        }
        for m in q.order_by(StockMovement.date.desc()).all()
    ]
    return _csv_stream(rows, 'brookie_brew_stock_movements.csv')


@router.get('/employees')
def export_employees(
    start_date: str | None = None,
    end_date:   str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from datetime import date
    q = db.query(User)
    if start_date:
        q = q.filter(User.start_date >= date.fromisoformat(start_date))
    if end_date:
        q = q.filter(User.start_date <= date.fromisoformat(end_date))
    rows = [
        {
            'employee_id':    u.id,
            'name':           u.name,
            'email':          u.email,
            'role':           u.role.value,
            'department':     u.department or '',
            'branch':         u.branch or 'all',
            'shift':          u.shift or '',
            'monthly_salary': u.monthly_salary or 0,
            'weekly_hours':   u.weekly_hours or 0,
            'employment_type':u.employment_type,
            'start_date':     str(u.start_date) if u.start_date else '',
            'certifications': u.certifications or '',
        }
        for u in q.order_by(User.id).all()
    ]
    return _csv_stream(rows, 'brookie_brew_employees.csv')
