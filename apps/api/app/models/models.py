from sqlalchemy import Column, Integer, String, Float, DateTime, Date, ForeignKey, Enum, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class UserRole(str, enum.Enum):
    admin = "admin"
    manager = "manager"
    barista = "barista"


class MemberTier(str, enum.Enum):
    bronze = "bronze"
    silver = "silver"
    gold = "gold"


class StockStatus(str, enum.Enum):
    normal = "normal"
    low = "low"
    critical = "critical"
    out = "out"


class Branch(Base):
    __tablename__ = "branches"
    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    type = Column(String)
    area = Column(String)
    revenue_pct = Column(Integer, default=0)


class Supplier(Base):
    __tablename__ = "suppliers"
    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    contact = Column(String)
    phone = Column(String)
    email = Column(String)
    lead_time_days = Column(Integer, default=3)


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.barista)
    department = Column(String, nullable=True)
    branch = Column(String, nullable=True)
    shift = Column(String, nullable=True)
    monthly_salary = Column(Float, nullable=True)
    weekly_hours = Column(Integer, nullable=True)
    employment_type = Column(String, default="full_time")
    start_date = Column(Date, nullable=True)
    certifications = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Member(Base):
    __tablename__ = "members"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String)
    hashed_password = Column(String, nullable=True)  # null = in-store/Line member, no website login yet
    tier = Column(Enum(MemberTier), default=MemberTier.bronze)
    points = Column(Integer, default=0)
    total_spend = Column(Float, default=0)
    visit_count = Column(Integer, default=0)
    lifecycle_status = Column(String, default="active")
    is_active = Column(Boolean, default=True)
    joined_at = Column(Date, nullable=True)
    last_visit = Column(Date, nullable=True)


class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    sku = Column(String, unique=True, index=True)
    category = Column(String)
    unit = Column(String, default="unit")
    cost_price = Column(Float, nullable=False)
    sell_price = Column(Float, default=0)
    stock_quantity = Column(Float, default=0)
    min_stock_level = Column(Float, default=10)
    reorder_qty = Column(Float, default=0)
    stock_status = Column(Enum(StockStatus), default=StockStatus.normal)
    supplier_id = Column(String, ForeignKey("suppliers.id"), nullable=True)
    location = Column(String, nullable=True)
    avg_daily_usage = Column(Float, default=0)
    lead_time_days = Column(Integer, default=1)
    last_received = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    notes = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    supplier = relationship("Supplier")


class Sale(Base):
    __tablename__ = "sales"
    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String, unique=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    cashier_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    channel = Column(String, default="in_store")
    total_amount = Column(Float, default=0)
    points_earned = Column(Integer, default=0)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    member = relationship("Member")
    cashier = relationship("User")


class StockMovement(Base):
    __tablename__ = "stock_movements"
    id = Column(Integer, primary_key=True)
    item_id = Column(Integer, ForeignKey("products.id"))
    item_name = Column(String)
    type = Column(String)
    qty = Column(Float)
    date = Column(Date)
    reason = Column(String)
    user = Column(String)
    item = relationship("Product")


class MonthlyRevenue(Base):
    __tablename__ = "monthly_revenue"
    id = Column(Integer, primary_key=True)
    year = Column(Integer, nullable=False)
    month_index = Column(Integer, nullable=False)
    month_label = Column(String, nullable=False)
    revenue = Column(Float, nullable=False)
    orders = Column(Integer, nullable=False)
