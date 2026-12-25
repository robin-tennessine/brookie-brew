import random
from datetime import date, datetime, timezone
from passlib.context import CryptContext
from sqlalchemy import insert as sa_insert
from sqlalchemy.orm import Session
from app.models.models import (
    Branch, Supplier, User, Member, Product, Sale, StockMovement, MonthlyRevenue,
    UserRole, MemberTier, StockStatus,
)

_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _d(s: str) -> date:
    return date.fromisoformat(s)


_BRANCHES = [
    ("thonglor",     "Thonglor",       "standalone", "sukhumvit",     22),
    ("asok",         "Asok",           "standalone", "sukhumvit",     18),
    ("centralworld", "Central World",  "mall",       "siam",          16),
    ("siamparagon",  "Siam Paragon",   "mall",       "siam",          14),
    ("iconsiam",     "ICON SIAM",      "mall",       "riverside",     12),
    ("ari",          "Ari",            "standalone", "north",          8),
    ("silom",        "Silom",          "standalone", "silom_sathorn",  6),
    ("sathorn",      "Sathorn Kiosk",  "kiosk",      "silom_sathorn",  4),
]

_SUPPLIERS = [
    ("origin_co",   "Origin Coffee Co.",    "คุณปิยะ",     "081-234-5678", "orders@origincoffee.th", 3),
    ("dairy_fresh", "Dairy Fresh Bangkok",  "คุณสมศักดิ์",  "082-345-6789", "orders@dairyfresh.th",   1),
    ("bkk_syrup",   "Bangkok Syrup Supply", "คุณอรุณ",     "083-456-7890", "sales@bkksyrup.th",      2),
    ("food_pro",    "Food Pro Bangkok",     "คุณวรรณา",   "084-567-8901", "orders@foodpro.th",      1),
    ("brookie_hq",  "Brookie Central (HQ)", "คุณสมชาย",   "085-678-9012", "stock@brookie-brew.com", 5),
]

# (id, name, email, role, dept, branch, shift, salary, hours, type, start_date, certs)
_EMPLOYEES = [
    (1,  "สมชาย รักกาแฟ",      "admin@brookie-brew.com",    "admin",   "management", "all",          "morning",   55000, 40, "full_time", "2021-03-15", "food_handler,first_aid"),
    (2,  "วรรณา ชวนดื่ม",      "manager@brookie-brew.com",  "manager", "management", "all",          "morning",   48000, 40, "full_time", "2021-06-01", "food_handler,sca_barista,first_aid"),
    (3,  "ปิยะ แสงทอง",         "emp3@brookie-brew.com",     "manager", "management", "all",          "morning",   45000, 40, "full_time", "2022-01-10", "food_handler,sca_barista"),
    (4,  "ณัฐวุฒิ สุขสันต์",   "emp4@brookie-brew.com",     "barista", "barista",    "thonglor",     "morning",   24000, 40, "full_time", "2022-04-18", "food_handler,sca_barista,latte_art,brew_method"),
    (5,  "กัญญา มีน้ำใจ",       "emp5@brookie-brew.com",     "barista", "barista",    "thonglor",     "afternoon", 22000, 40, "full_time", "2022-07-01", "food_handler,sca_barista,latte_art"),
    (6,  "สุรชัย พรมมา",         "emp6@brookie-brew.com",     "barista", "barista",    "asok",         "morning",   23000, 40, "full_time", "2022-09-14", "food_handler,sca_barista,latte_art,brew_method"),
    (7,  "พรทิพย์ วงค์ดี",       "emp7@brookie-brew.com",     "barista", "barista",    "asok",         "afternoon", 20000, 40, "full_time", "2023-01-02", "food_handler,sca_barista"),
    (8,  "อนันต์ รุ่งเรือง",     "emp8@brookie-brew.com",     "barista", "barista",    "centralworld", "morning",   21000, 40, "full_time", "2023-02-20", "food_handler,sca_barista"),
    (9,  "ศิริพร บุญเรือง",      "emp9@brookie-brew.com",     "barista", "barista",    "centralworld", "afternoon", 20000, 40, "full_time", "2023-05-11", "food_handler,sca_barista"),
    (10, "ธีระ ประทุม",           "emp10@brookie-brew.com",    "barista", "barista",    "siamparagon",  "morning",   20000, 40, "full_time", "2023-08-07", "food_handler,sca_barista,brew_method"),
    (11, "จันทนา ศรีสุข",         "emp11@brookie-brew.com",    "barista", "barista",    "siamparagon",  "flex",      10000, 24, "part_time", "2024-01-15", "food_handler"),
    (12, "มณี ทองดี",             "emp12@brookie-brew.com",    "barista", "barista",    "iconsiam",     "flex",       9500, 20, "part_time", "2024-03-01", "food_handler"),
    (13, "วิภา ใจดี",             "emp13@brookie-brew.com",    "barista", "kitchen",    "thonglor",     "morning",   20000, 40, "full_time", "2022-06-20", "food_handler,first_aid"),
    (14, "ปรีชา สมาน",            "emp14@brookie-brew.com",    "barista", "kitchen",    "asok",         "morning",   19000, 40, "full_time", "2023-03-08", "food_handler"),
    (15, "รัตนา คำมา",            "emp15@brookie-brew.com",    "barista", "kitchen",    "centralworld", "flex",       9500, 20, "part_time", "2024-02-14", "food_handler"),
    (16, "สมหมาย ขำดี",           "emp16@brookie-brew.com",    "barista", "admin",      "all",          "morning",   22000, 40, "full_time", "2022-11-01", "food_handler"),
    (17, "ประภา เพ็ชร์สุวรรณ",   "emp17@brookie-brew.com",    "barista", "admin",      "all",          "morning",   20000, 40, "full_time", "2023-07-17", "food_handler"),
    (18, "ชาญชัย รุ่งโรจน์",     "emp18@brookie-brew.com",    "barista", "barista",    "ari",          "morning",   21000, 40, "full_time", "2022-11-10", "food_handler,sca_barista"),
    (19, "นิลุบล อ่อนสา",         "emp19@brookie-brew.com",    "barista", "barista",    "silom",        "afternoon", 19500, 40, "full_time", "2023-04-05", "food_handler,sca_barista"),
    (20, "ก้องไกร สุขดี",         "emp20@brookie-brew.com",    "barista", "barista",    "iconsiam",     "morning",   20000, 40, "full_time", "2022-12-28", "food_handler,sca_barista,latte_art"),
    (21, "พิมพ์ชนก ดีงาม",       "emp21@brookie-brew.com",    "barista", "barista",    "sathorn",      "flex",       9000, 20, "part_time", "2025-05-10", "food_handler"),
    (22, "ชลธิชา สุขสันต์",     "emp22@brookie-brew.com",    "barista", "kitchen",    "siamparagon",  "morning",   19000, 40, "full_time", "2026-01-10", "food_handler"),
    (23, "ศักดิ์ชัย พรมสาร",   "emp23@brookie-brew.com",    "barista", "barista",    "thonglor",     "split",     18500, 40, "full_time", "2026-10-15", "food_handler"),
    (24, "ปณิตา วงศ์สุวรรณ",     "emp24@brookie-brew.com",    "barista", "admin",      "all",          "morning",   18000, 40, "full_time", "2026-11-20", "food_handler"),
]

# (id, name, email, phone, tier, points, total_spend, visits, lifecycle, joined, last_visit)
_MEMBERS = [
    (1, "ณัฐพล วงศ์ไพบูลย์",  "natthaphon@example.com",  "+66-81-234-5678", "gold",   1928, 48200, 214, "active",  "2022-05-10", "2026-12-18"),
    (2, "สุภาวดี เจริญสุข",    "suphawadi@example.com",   "+66-82-234-5678", "gold",   1704, 42600, 189, "active",  "2021-11-20", "2026-12-15"),
    (3, "กฤษดา มีสุข",         "kritsada@example.com",    "+66-83-234-5678", "gold",   1592, 39800, 177, "active",  "2022-03-07", "2026-12-20"),
    (4, "พิมพ์ใจ รักไทย",      "phimchai@example.com",    "+66-84-234-5678", "gold",   1456, 36400, 162, "at_risk", "2022-08-14", "2026-10-02"),
    (5, "วิชัย ประดิษฐ์",      "wichai@example.com",      "+66-85-234-5678", "silver",  964, 24100, 107, "active",  "2023-01-25", "2026-12-10"),
    (6, "อรุณี สมบูรณ์",       "arunee@example.com",      "+66-86-234-5678", "silver",  872, 21800,  97, "active",  "2023-04-12", "2026-11-28"),
    (7, "ธนกร ศิริพงษ์",       "thanakorn@example.com",   "+66-87-234-5678", "silver",  784, 19600,  87, "at_risk", "2023-07-08", "2026-10-15"),
    (8, "ชลธิชา บุญมา",        "chonthicha@example.com",  "+66-88-234-5678", "silver",  728, 18200,  81, "active",  "2023-09-30", "2026-12-05"),
]

# fmt: (id, sku, name, category, unit, stock, minLevel, reorderQty, status, costPrice, sellPrice,
#        supplier, location, leadTimeDays, lastReceived, expiryDate, avgDailyUsage, notes)
_PRODUCTS = [
    (1,  "CB-ETH-001", "Ethiopia Yirgacheffe",       "coffee_bean",     "kg",     42,   20,  30, "normal",   480,  820,  "origin_co",   "dry_storage",  3, "2026-12-10", None,          1.2,  "Light roast · single origin"),
    (2,  "CB-COL-002", "Colombia Huila",              "coffee_bean",     "kg",     38,   20,  25, "normal",   420,  760,  "origin_co",   "dry_storage",  3, "2026-12-08", None,          1.0,  ""),
    (3,  "CB-KEN-003", "Kenya AA",                    "coffee_bean",     "kg",     15,   20,  25, "low",      560,  940,  "origin_co",   "dry_storage",  5, "2026-11-28", None,          0.8,  ""),
    (4,  "CB-GUA-004", "Guatemala Antigua",           "coffee_bean",     "kg",     29,   15,  20, "normal",   400,  720,  "origin_co",   "dry_storage",  3, "2026-12-05", None,          0.9,  ""),
    (5,  "CB-BRD-005", "Brookie Blend",               "coffee_bean",     "kg",      8,   25,  40, "critical", 350,  640,  "origin_co",   "dry_storage",  2, "2026-12-01", None,          2.5,  "House blend — high demand"),
    (6,  "CB-BRZ-006", "Brazil Santos",               "coffee_bean",     "kg",     54,   20,  25, "normal",   320,  580,  "origin_co",   "dry_storage",  3, "2026-12-12", None,          0.7,  ""),
    (7,  "DY-WHL-001", "Whole Milk",                  "dairy",           "L",      24,   30,  40, "low",       38,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-21", "2026-12-28",  4.5,  ""),
    (8,  "DY-OAT-002", "Oat Milk",                    "dairy",           "L",       8,   15,  24, "low",       95,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-19", "2026-12-29",  2.2,  "Popular alt-milk"),
    (9,  "DY-SOY-003", "Soy Milk",                    "dairy",           "L",       6,   10,  16, "low",       72,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-18", "2026-12-27",  1.8,  ""),
    (10, "DY-ALM-004", "Almond Milk",                 "dairy",           "L",       0,    8,  12, "out",      110,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-15", None,          0.9,  ""),
    (11, "DY-CRM-005", "Heavy Cream",                 "dairy",           "L",       5,    4,   8, "normal",   120,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-20", "2026-12-30",  0.4,  "For pastry use"),
    (12, "SY-VAN-001", "Vanilla Syrup",               "syrups",          "btl",     3,    6,   8, "critical", 185,    0,  "bkk_syrup",   "bar",          2, "2026-12-10", "2027-06-10",  0.4,  "750ml bottle"),
    (13, "SY-CAR-002", "Caramel Syrup",               "syrups",          "btl",     7,    5,   8, "normal",   185,    0,  "bkk_syrup",   "bar",          2, "2026-12-14", "2027-06-14",  0.5,  "750ml bottle"),
    (14, "SY-HAZ-003", "Hazelnut Syrup",              "syrups",          "btl",     2,    4,   6, "critical", 195,    0,  "bkk_syrup",   "bar",          2, "2026-12-08", "2027-06-08",  0.3,  "750ml bottle"),
    (15, "SY-LAV-004", "Lavender Syrup",              "syrups",          "btl",     5,    3,   6, "normal",   220,    0,  "bkk_syrup",   "bar",          2, "2026-12-12", "2027-06-12",  0.15, "Seasonal"),
    (16, "SY-MAT-005", "Matcha Powder",               "syrups",          "kg",    1.2,   1,   2, "normal",  1200,    0,  "bkk_syrup",   "bar",          3, "2026-12-05", "2027-06-05",  0.08, "Ceremonial grade"),
    (17, "FD-FLR-001", "All-Purpose Flour",           "food_ingredients","kg",     22,   10,  20, "normal",    28,    0,  "food_pro",    "kitchen",      1, "2026-12-16", "2027-03-16",  0.8,  ""),
    (18, "FD-BTR-002", "Unsalted Butter",             "food_ingredients","kg",      4,    6,  10, "low",      220,    0,  "dairy_fresh", "cold_storage", 1, "2026-12-18", "2027-01-18",  0.6,  ""),
    (19, "FD-EGG-003", "Fresh Eggs",                  "food_ingredients","ลัง",    3,    2,   4, "normal",   140,    0,  "food_pro",    "cold_storage", 1, "2026-12-21", "2027-01-04",  0.3,  "30 eggs per tray"),
    (20, "FD-SUG-004", "Caster Sugar",                "food_ingredients","kg",     18,    8,  15, "normal",    32,    0,  "food_pro",    "kitchen",      1, "2026-12-10", "2027-12-10",  0.4,  ""),
    (21, "DP-HC8-001", "Hot Cup 8oz",                 "disposables",     "ชิ้น",  420,  300, 500, "normal",   3.5,    0,  "food_pro",    "bar",          2, "2026-12-14", None,          28,   ""),
    (22, "DP-HC12-002","Hot Cup 12oz",                "disposables",     "ชิ้น",  180,  300, 500, "low",      4.2,    0,  "food_pro",    "bar",          2, "2026-12-10", None,          42,   "Most popular size"),
    (23, "DP-CC16-003","Cold Cup 16oz",               "disposables",     "ชิ้น",  380,  200, 400, "normal",   4.8,    0,  "food_pro",    "bar",          2, "2026-12-16", None,          35,   ""),
    (24, "DP-LID-004", "Flat Lid (ร้อน)",             "disposables",     "ชิ้น",  620,  400, 600, "normal",   1.2,    0,  "food_pro",    "bar",          2, "2026-12-16", None,          30,   ""),
    (25, "DP-BAG-005", "Paper Bag Medium",            "disposables",     "ชิ้น",  120,  200, 400, "low",      5.5,    0,  "food_pro",    "bar",          2, "2026-12-08", None,          22,   ""),
    (26, "EQ-V60-001", "V60 Dripper Set",             "equipment",       "ชุด",    12,    8,   5, "normal",   480, 1200, "brookie_hq",  "bar",          5, "2026-11-15", None,           0,   "Retail sale"),
    (27, "EQ-FLT-002", "Filter Paper V60 (100pcs)",   "equipment",       "กล่อง",  18,   10,  12, "normal",    65,  150, "brookie_hq",  "bar",          3, "2026-12-05", None,          0.3,  ""),
    (28, "EQ-CLN-003", "Espresso Machine Cleaner",    "equipment",       "กล่อง",   4,    6,   8, "low",      280,    0,  "brookie_hq",  "dry_storage",  3, "2026-11-20", None,          0.2,  "Backflush tablets"),
    (29, "MC-CUP-001", "Brookie Ceramic Cup",         "merch",           "ชิ้น",   24,   30,  20, "low",      180,  450, "brookie_hq",  "dry_storage",  7, "2026-11-30", None,           0,   ""),
    (30, "MC-TBL-002", "Brookie Tumbler",             "merch",           "ชิ้น",    0,   20,  30, "out",      320,  790, "brookie_hq",  "dry_storage",  7, "2026-11-15", None,           0,   "Bestseller"),
    (31, "MC-BLN-003", "Brookie Blend 250g (retail)", "merch",           "ชิ้น",   38,   20,  25, "normal",   140,  380, "origin_co",   "dry_storage",  2, "2026-12-10", "2027-02-10",  1.8,  ""),
    (32, "SP-SAN-001", "Sanitizer Spray 500ml",       "supplies",        "ขวด",     2,    5,   8, "critical",  85,    0,  "food_pro",    "kitchen",      1, "2026-12-15", None,          0.1,  ""),
]

# (id, item_id, item_name, type, qty, date, reason, user)
_MOVEMENTS = [
    (1,   5, "Brookie Blend",       "out",        5,    "2026-12-23", "Daily use",          "ณัฐวุฒิ"),
    (2,   7, "Whole Milk",          "in",         20,   "2026-12-21", "Delivery received",  "วรรณา"),
    (3,  10, "Almond Milk",         "out",        3,    "2026-12-21", "Daily use",          "กัญญา"),
    (4,  12, "Vanilla Syrup",       "out",        1,    "2026-12-20", "Bar use",            "สุรชัย"),
    (5,   3, "Kenya AA",            "out",        3.2,  "2026-12-20", "Daily use",          "ณัฐวุฒิ"),
    (6,  30, "Brookie Tumbler",     "out",        3,    "2026-12-19", "Sold",               "วรรณา"),
    (7,  22, "Hot Cup 12oz",        "out",        150,  "2026-12-19", "Daily use",          "กัญญา"),
    (8,   5, "Brookie Blend",       "in",         10,   "2026-12-18", "Delivery received",  "วรรณา"),
    (9,   8, "Oat Milk",            "out",        4,    "2026-12-18", "Daily use",          "สุรชัย"),
    (10, 14, "Hazelnut Syrup",      "out",        1,    "2026-12-17", "Bar use",            "พรทิพย์"),
    (11, 18, "Unsalted Butter",     "out",        1.5,  "2026-12-17", "Kitchen use",        "วิภา"),
    (12, 25, "Paper Bag Medium",    "out",        80,   "2026-12-15", "Daily use",          "อนันต์"),
    (13, 32, "Sanitizer Spray",     "adjustment", -1,   "2026-12-14", "Expired / disposed", "วรรณา"),
    (14,  3, "Kenya AA",            "out",        5,    "2026-12-13", "Daily use",          "ธีระ"),
    (15,  9, "Soy Milk",            "in",         12,   "2026-12-12", "Delivery received",  "สุรชัย"),
    (16,  6, "Brazil Santos",       "in",         30,   "2026-12-12", "Delivery received",  "วรรณา"),
    (17,  1, "Ethiopia Yirgacheffe","in",         20,   "2026-12-10", "Delivery received",  "วรรณา"),
    (18, 29, "Brookie Ceramic Cup", "out",        3,    "2026-12-10", "Sold",               "กัญญา"),
]

_MONTHS_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]

_REV_2026 = [3200000, 2980000, 3540000, 3180000, 3720000, 4120000, 4350000, 4890000, 4210000, 3960000, 4120000, 3840000]
_ORD_2026 = [7100,    6600,    7850,    7050,    8260,    9140,    9650,    10850,   9340,    8790,    9140,    8420]
_REV_2025 = [2816000, 2622400, 3115200, 2798400, 3348000, 3708000, 3915000, 4401000, 3831100, 3603600, 3749200, 3494400]
_ORD_2025 = [6319,    5874,    6987,    6275,    7517,    8317,    8782,    9874,    8593,    8087,    8409,    7746]
_REV_2024 = [round(r * 0.875) for r in _REV_2025]
_ORD_2024 = [round(o * 0.875) for o in _ORD_2025]


def _status(s: str) -> StockStatus:
    return StockStatus[s]


def seed(db: Session) -> None:
    if db.query(User).count() > 0:
        return

    pw = _pwd.hash("demo")

    for bid, bname, btype, barea, bpct in _BRANCHES:
        db.add(Branch(id=bid, name=bname, type=btype, area=barea, revenue_pct=bpct))

    for sid, sname, scontact, sphone, semail, sltd in _SUPPLIERS:
        db.add(Supplier(id=sid, name=sname, contact=scontact, phone=sphone, email=semail, lead_time_days=sltd))

    for eid, ename, email, role, dept, branch, shift, salary, hours, etype, sdate, certs in _EMPLOYEES:
        db.add(User(
            id=eid, name=ename, email=email, hashed_password=pw,
            role=UserRole[role], department=dept,
            branch=branch if branch != "all" else None,
            shift=shift, monthly_salary=salary, weekly_hours=hours,
            employment_type=etype, start_date=_d(sdate), certifications=certs,
        ))

    for mid, mname, memail, mphone, mtier, mpoints, mspend, mvisits, mlife, mjoined, mlast in _MEMBERS:
        db.add(Member(
            id=mid, name=mname, email=memail, phone=mphone,
            tier=MemberTier[mtier], points=mpoints, total_spend=mspend,
            visit_count=mvisits, lifecycle_status=mlife,
            joined_at=_d(mjoined), last_visit=_d(mlast),
        ))

    for (pid, sku, pname, cat, unit, stock, minlv, reorder, pstatus,
         cost, sell, supp, loc, ltd, lastrecv, expiry, adu, notes) in _PRODUCTS:
        db.add(Product(
            id=pid, name=pname, sku=sku, category=cat, unit=unit,
            stock_quantity=stock, min_stock_level=minlv, reorder_qty=reorder,
            stock_status=_status(pstatus),
            cost_price=cost, sell_price=sell,
            supplier_id=supp, location=loc, lead_time_days=ltd,
            avg_daily_usage=adu, notes=notes,
            last_received=_d(lastrecv) if lastrecv else None,
            expiry_date=_d(expiry) if expiry else None,
        ))

    for year, rev_list, ord_list in [(2024, _REV_2024, _ORD_2024), (2025, _REV_2025, _ORD_2025), (2026, _REV_2026, _ORD_2026)]:
        for i, (m, r, o) in enumerate(zip(_MONTHS_TH, rev_list, ord_list), 1):
            db.add(MonthlyRevenue(year=year, month_index=i, month_label=m, revenue=r, orders=o))

    for mid, item_id, iname, mtype, qty, mdate, reason, muser in _MOVEMENTS:
        db.add(StockMovement(
            id=mid, item_id=item_id, item_name=iname, type=mtype,
            qty=qty, date=_d(mdate), reason=reason, user=muser,
        ))

    db.commit()
    _seed_members_bulk(db)
    _seed_sales_bulk(db)


# ── Thai name pool for generated members ──────────────────────────────────────

_MALE_NAMES = [
    "นัท", "กฤษณ์", "ชนาธิป", "เมธา", "อนุชา", "บุญชัย", "สุรศักดิ์",
    "ธีรพงษ์", "กฤตเมธ", "ศุภวิชญ์", "ณัฐพงษ์", "จิรายุ", "วัชระ", "คมสัน",
    "อนุรักษ์", "ภูมิพัฒน์", "สรวิชญ์", "อภิชาติ", "วรวุฒิ", "ชนินทร์",
    "พงศ์พันธุ์", "ชัยวัฒน์", "ปรีดา", "สมศักดิ์", "รุ่งโรจน์",
]
_FEMALE_NAMES = [
    "ชนิดา", "วิภาดา", "กัลยา", "นภาพร", "ภัทราวดี", "ณัฐิกา", "ปัทมา",
    "ศุภนิดา", "จุฑามาศ", "กมลวรรณ", "ทิพวรรณ", "สุดารัตน์", "เบญจมาศ",
    "นันทนา", "กนกพร", "สุนิสา", "พัชรา", "ชลธิชา", "มนัสนันท์", "อริสา",
    "ปาลิตา", "นภัสสร", "ชุติมา", "สุภัสสร", "รัชนีกร",
]
_LAST_NAMES = [
    "สงวนไว้", "หมั่นเพียร", "ทวีผล", "บุญมาก", "สันติสุข", "ประเสริฐ",
    "ชัยมงคล", "โกมล", "ทองแดง", "เรืองทอง", "สำเร็จ", "มั่นคง", "สุวรรณ",
    "ชื่นใจ", "พิทักษ์", "ดีใจ", "สุขใจ", "ศักดิ์สิทธิ์", "วรรณกร",
    "ไพรัตน์", "แก้วใจ", "ชูศรี", "ทองศรี", "บุญศรี", "พรพิทักษ์",
    "เทพประทาน", "ไชยวงศ์", "รัตนมงคล", "ศรีทอง", "บุณยรัตน์",
    "เกียรติกุล", "สิงห์ทอง", "นาคะ", "พันธ์ดี", "ชัยศรี",
]


def _seed_members_bulk(db: Session) -> None:
    if db.query(Member).count() > 8:
        return  # already seeded

    rng = random.Random(42)

    # target tier split matching frontend: gold 15.7%, silver 31.6%, bronze 52.7%
    # across the 192 generated members: 30 gold, 61 silver, 101 bronze
    tiers = ["gold"] * 30 + ["silver"] * 61 + ["bronze"] * 101
    rng.shuffle(tiers)

    # lifecycle weights: active 65%, at_risk 25%, churned 7%, new 3%
    lifecycles = ["active"] * 65 + ["at_risk"] * 25 + ["churned"] * 7 + ["new"] * 3

    names_used = set()

    def unique_name() -> str:
        for _ in range(100):
            fn = rng.choice(_MALE_NAMES + _FEMALE_NAMES)
            ln = rng.choice(_LAST_NAMES)
            full = f"{fn} {ln}"
            if full not in names_used:
                names_used.add(full)
                return full
        return f"สมาชิก {rng.randint(1000, 9999)}"

    rows = []
    for i, tier in enumerate(tiers, start=9):  # ids 9–200
        name = unique_name()
        lifecycle = rng.choice(lifecycles)

        if tier == "gold":
            spend = round(rng.uniform(20000, 48000) / 100) * 100
            points = int(spend // 25)
            visits = rng.randint(90, 220)
            join_year = rng.randint(2021, 2023)
        elif tier == "silver":
            spend = round(rng.uniform(8000, 20000) / 100) * 100
            points = int(spend // 25)
            visits = rng.randint(35, 110)
            join_year = rng.randint(2022, 2024)
        else:
            spend = round(rng.uniform(500, 8000) / 100) * 100
            points = int(spend // 25)
            visits = rng.randint(3, 50)
            join_year = rng.randint(2023, 2026)

        join_month = rng.randint(1, 12)
        join_day = rng.randint(1, 28)
        joined = date(join_year, join_month, join_day)

        if lifecycle == "active":
            last = date(2026, rng.randint(10, 12), rng.randint(1, 24))
        elif lifecycle == "new":
            last = date(2026, 12, rng.randint(1, 24))
        elif lifecycle == "at_risk":
            last = date(2026, rng.randint(7, 10), rng.randint(1, 28))
        else:  # churned
            last = date(rng.randint(2025, 2026), rng.randint(1, 6), rng.randint(1, 28))

        rows.append(Member(
            id=i, name=name, email=f"m{i}@example.com",
            phone=f"+66-{rng.randint(80,99)}-{rng.randint(100,999)}-{rng.randint(1000,9999)}",
            tier=MemberTier[tier], points=points, total_spend=float(spend),
            visit_count=visits, lifecycle_status=lifecycle,
            joined_at=joined, last_visit=last,
        ))

    db.bulk_save_objects(rows)
    db.commit()


# ── Dec 2026 sales (8 420 records → matches monthly KPI) ──────────────────────

# Hour weights mirror the traffic heatmap (07–20)
_HOUR_WEIGHTS = [5, 15, 20, 18, 12, 18, 16, 10, 12, 16, 14, 8, 6, 4]
_CHANNELS_POOL = ["in_store"] * 45 + ["delivery"] * 35 + ["online"] * 20


def _seed_sales_bulk(db: Session) -> None:
    if db.query(Sale).count() > 0:
        return

    rng = random.Random(123)
    target_revenue = 3_840_000
    target_orders = 8_420

    # cashier pool: employees 4-24 (non-management)
    cashier_ids = list(range(4, 25))
    # member pool: ids 1-200
    member_ids = list(range(1, 201))

    rows = []
    for i in range(target_orders):
        day = rng.randint(1, 24)
        hour = rng.choices(range(7, 21), weights=_HOUR_WEIGHTS)[0]
        minute = rng.randint(0, 59)
        channel = rng.choice(_CHANNELS_POOL)

        if channel == "in_store":
            amount = max(80, round(rng.gauss(420, 160) / 10) * 10)
        elif channel == "delivery":
            amount = max(200, round(rng.gauss(500, 180) / 10) * 10)
        else:
            amount = max(150, round(rng.gauss(450, 170) / 10) * 10)

        member_id = rng.choice(member_ids) if rng.random() < 0.25 else None

        rows.append({
            "order_number": f"BB-DEC26-{i + 1:05d}",
            "member_id": member_id,
            "cashier_id": rng.choice(cashier_ids),
            "channel": channel,
            "total_amount": float(amount),
            "points_earned": amount // 50,
            "notes": None,
            "created_at": datetime(2026, 12, day, hour, minute, tzinfo=timezone.utc),
        })

    # scale all amounts so SUM == target exactly
    raw_total = sum(r["total_amount"] for r in rows)
    factor = target_revenue / raw_total
    for r in rows:
        r["total_amount"] = round(r["total_amount"] * factor / 10) * 10

    # fix any rounding drift on the last record
    drift = target_revenue - sum(r["total_amount"] for r in rows)
    rows[-1]["total_amount"] += drift

    db.execute(sa_insert(Sale), rows)
    db.commit()
