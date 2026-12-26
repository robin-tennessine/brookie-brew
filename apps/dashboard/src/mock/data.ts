export const monthlySales = [
  { month: 'ม.ค.', revenue: 3200000, orders: 7100, revenueLY: 2816000, ordersLY: 6319 },
  { month: 'ก.พ.', revenue: 2980000, orders: 6600, revenueLY: 2622400, ordersLY: 5874 },
  { month: 'มี.ค.', revenue: 3540000, orders: 7850, revenueLY: 3115200, ordersLY: 6987 },
  { month: 'เม.ย.', revenue: 3180000, orders: 7050, revenueLY: 2798400, ordersLY: 6275 },
  { month: 'พ.ค.', revenue: 3720000, orders: 8260, revenueLY: 3348000, ordersLY: 7517 },
  { month: 'มิ.ย.', revenue: 4120000, orders: 9140, revenueLY: 3708000, ordersLY: 8317 },
  { month: 'ก.ค.', revenue: 4350000, orders: 9650, revenueLY: 3915000, ordersLY: 8782 },
  { month: 'ส.ค.', revenue: 4890000, orders: 10850, revenueLY: 4401000, ordersLY: 9874 },
  { month: 'ก.ย.', revenue: 4210000, orders: 9340, revenueLY: 3831100, ordersLY: 8593 },
  { month: 'ต.ค.', revenue: 3960000, orders: 8790, revenueLY: 3603600, ordersLY: 8087 },
  { month: 'พ.ย.', revenue: 4120000, orders: 9140, revenueLY: 3749200, ordersLY: 8409 },
  { month: 'ธ.ค.', revenue: 3840000, orders: 8420, revenueLY: 3494400, ordersLY: 7746 },
]

// group = top-level (drinks/food/bakery/merch)
// category = sub-level used for filtering
export const products = [
  // Drinks → Espresso (hot espresso-based)
  { name: 'Espresso',         group: 'drinks', category: 'espresso',   revenue: 680000, orders: 2840 },
  { name: 'Latte',            group: 'drinks', category: 'espresso',   revenue: 590000, orders: 1966 },
  { name: 'Cappuccino',       group: 'drinks', category: 'espresso',   revenue: 420000, orders: 1400 },
  { name: 'Flat White',       group: 'drinks', category: 'espresso',   revenue: 310000, orders: 1033 },
  { name: 'Americano',        group: 'drinks', category: 'espresso',   revenue: 260000, orders: 1040 },
  { name: 'Cortado',          group: 'drinks', category: 'espresso',   revenue: 190000, orders:  760 },
  { name: 'Macchiato',        group: 'drinks', category: 'espresso',   revenue: 148000, orders:  592 },
  // Drinks → Iced & Cold Brew
  { name: 'Cold Brew',        group: 'drinks', category: 'iced_cold',  revenue: 510000, orders: 1700 },
  { name: 'Iced Latte',       group: 'drinks', category: 'iced_cold',  revenue: 480000, orders: 1600 },
  { name: 'Iced Americano',   group: 'drinks', category: 'iced_cold',  revenue: 320000, orders: 1280 },
  { name: 'Nitro Cold Brew',  group: 'drinks', category: 'iced_cold',  revenue: 240000, orders:  686 },
  // Drinks → Matcha & Tea
  { name: 'Matcha Latte',     group: 'drinks', category: 'matcha_tea', revenue: 380000, orders: 1267 },
  { name: 'Iced Matcha',      group: 'drinks', category: 'matcha_tea', revenue: 280000, orders:  933 },
  { name: 'Earl Grey Tea',    group: 'drinks', category: 'matcha_tea', revenue: 120000, orders:  600 },
  { name: 'Chamomile Tea',    group: 'drinks', category: 'matcha_tea', revenue:  88000, orders:  440 },
  // Drinks → Frappe
  { name: 'Coffee Frappe',    group: 'drinks', category: 'frappe',     revenue: 270000, orders:  900 },
  { name: 'Matcha Frappe',    group: 'drinks', category: 'frappe',     revenue: 210000, orders:  700 },
  { name: 'Strawberry Frappe',group: 'drinks', category: 'frappe',     revenue: 165000, orders:  550 },
  // Drinks → Smoothies
  { name: 'Mango Smoothie',   group: 'drinks', category: 'smoothies',  revenue: 240000, orders:  800 },
  { name: 'Mixed Berry',      group: 'drinks', category: 'smoothies',  revenue: 210000, orders:  700 },
  { name: 'Avocado Blend',    group: 'drinks', category: 'smoothies',  revenue: 180000, orders:  600 },
  // Food → Brunch
  { name: 'Avocado Toast',      group: 'food',   category: 'brunch',        revenue: 380000, orders:  760 },
  { name: 'Eggs Benedict',      group: 'food',   category: 'brunch',        revenue: 290000, orders:  580 },
  { name: 'Shakshuka',          group: 'food',   category: 'brunch',        revenue: 185000, orders:  370 },
  { name: 'French Toast',       group: 'food',   category: 'brunch',        revenue: 160000, orders:  320 },
  // Food → Salads & Bowls
  { name: 'Granola Bowl',       group: 'food',   category: 'salads_bowls',  revenue: 210000, orders:  525 },
  { name: 'Açaí Bowl',          group: 'food',   category: 'salads_bowls',  revenue: 165000, orders:  412 },
  { name: 'Green Salad',        group: 'food',   category: 'salads_bowls',  revenue: 140000, orders:  350 },
  // Food → Sandwiches
  { name: 'Club Sandwich',      group: 'food',   category: 'sandwiches',    revenue: 195000, orders:  487 },
  { name: 'BLT Sandwich',       group: 'food',   category: 'sandwiches',    revenue: 155000, orders:  387 },
  // Bakery → Pastries
  { name: 'Croissant',          group: 'bakery', category: 'pastries',      revenue: 320000, orders: 1600 },
  { name: 'Cinnamon Roll',      group: 'bakery', category: 'pastries',      revenue: 195000, orders:  780 },
  { name: 'Pain au Chocolat',   group: 'bakery', category: 'pastries',      revenue: 165000, orders:  660 },
  // Bakery → Cakes & Tarts
  { name: 'Banana Bread',       group: 'bakery', category: 'cakes_tarts',   revenue: 240000, orders:  960 },
  { name: 'Almond Tart',        group: 'bakery', category: 'cakes_tarts',   revenue: 145000, orders:  580 },
  { name: 'Lemon Cake Slice',   group: 'bakery', category: 'cakes_tarts',   revenue: 128000, orders:  512 },
  // Bakery → Cookies
  { name: 'Chocolate Cookie',   group: 'bakery', category: 'cookies',       revenue: 180000, orders: 1200 },
  { name: 'Oat Cookie',         group: 'bakery', category: 'cookies',       revenue: 140000, orders:  933 },
  // Merchandise → Retail Coffee
  { name: 'Brookie Blend 250g', group: 'merch',  category: 'retail_coffee', revenue: 380000, orders:  760 },
  { name: 'Ethiopia Yirgacheffe 250g', group:'merch', category:'retail_coffee', revenue: 310000, orders: 620 },
  { name: 'Colombia Huila 250g',group: 'merch',  category: 'retail_coffee', revenue: 285000, orders:  570 },
  // Merchandise → Drinkware
  { name: 'Brookie Tumbler',    group: 'merch',  category: 'drinkware',     revenue: 290000, orders:  580 },
  { name: 'Ceramic Mug',        group: 'merch',  category: 'drinkware',     revenue: 220000, orders:  440 },
  // Merchandise → Apparel
  { name: 'T-Shirt',            group: 'merch',  category: 'apparel',       revenue: 150000, orders:  300 },
  { name: 'Cap',                group: 'merch',  category: 'apparel',       revenue: 120000, orders:  240 },
  // Merchandise → Accessories
  { name: 'Tote Bag',           group: 'merch',  category: 'accessories',   revenue: 180000, orders:  360 },
  { name: 'V60 Dripper Set',    group: 'merch',  category: 'accessories',   revenue: 160000, orders:  133 },
]

export const weeklyTraffic = [
  { day: 'Mon', orders: 198, pct: 11 },
  { day: 'Tue', orders: 213, pct: 12 },
  { day: 'Wed', orders: 228, pct: 13 },
  { day: 'Thu', orders: 251, pct: 14 },
  { day: 'Fri', orders: 318, pct: 18 },
  { day: 'Sat', orders: 302, pct: 17 },
  { day: 'Sun', orders: 269, pct: 15 },
]

export const topProducts = [
  { name: 'Espresso',         revenue: 680000, orders: 2840 },
  { name: 'Latte',            revenue: 590000, orders: 1966 },
  { name: 'Cold Brew',        revenue: 510000, orders: 1700 },
  { name: 'Cappuccino',       revenue: 420000, orders: 1400 },
  { name: 'Avocado Toast',    revenue: 380000, orders:  760 },
  { name: 'Flat White',       revenue: 310000, orders: 1033 },
  { name: 'Brookie Tumbler',  revenue: 290000, orders:  580 },
  { name: 'Americano',        revenue: 260000, orders: 1040 },
]

export const channelBreakdown = [
  {
    channel: 'In-Store', pct: 45, revenue: 1728000,
    sub: [{ label: 'Walk-in', pct: 70 }, { label: 'Grab Dine-in', pct: 22 }, { label: 'App Dine-in', pct: 8 }],
  },
  {
    channel: 'Delivery', pct: 35, revenue: 1344000,
    sub: [{ label: 'Grab', pct: 48 }, { label: 'LINE MAN', pct: 32 }, { label: 'Shopee Food', pct: 14 }, { label: 'FoodPanda', pct: 6 }],
  },
  {
    channel: 'Online', pct: 20, revenue: 768000,
    sub: [{ label: 'TikTok Shop', pct: 35 }, { label: 'Shopee', pct: 28 }, { label: 'Lazada', pct: 20 }, { label: 'LINE Shopping', pct: 10 }, { label: 'Website', pct: 7 }],
  },
]

export const paymentBreakdown = [
  { type: 'QR Payment',      key: 'qr',      pct: 38, revenue: 1459200 },
  { type: 'Cash',            key: 'cash',    pct: 26, revenue:  998400 },
  { type: 'Credit / Debit',  key: 'card',    pct: 22, revenue:  844800 },
  { type: 'E-Wallet',        key: 'ewallet', pct: 10, revenue:  384000 },
  { type: 'Cash on Delivery',key: 'cod',     pct:  4, revenue:  153600 },
]

export const branches = [
  { id: 'thonglor',     name: 'Thonglor',     type: 'standalone', area: 'sukhumvit',     revenuePct: 22 },
  { id: 'asok',         name: 'Asok',          type: 'standalone', area: 'sukhumvit',     revenuePct: 18 },
  { id: 'centralworld', name: 'Central World', type: 'mall',       area: 'siam',          revenuePct: 16 },
  { id: 'siamparagon',  name: 'Siam Paragon',  type: 'mall',       area: 'siam',          revenuePct: 14 },
  { id: 'iconsiam',     name: 'ICON SIAM',      type: 'mall',       area: 'riverside',     revenuePct: 12 },
  { id: 'ari',          name: 'Ari',           type: 'standalone', area: 'north',         revenuePct:  8 },
  { id: 'silom',        name: 'Silom',         type: 'standalone', area: 'silom_sathorn', revenuePct:  6 },
  { id: 'sathorn',      name: 'Sathorn Kiosk', type: 'kiosk',      area: 'silom_sathorn', revenuePct:  4 },
]

export const platformBreakdown = [
  { platform: 'Direct',      type: 'own',      pct: 52, revenue: 1996800, sub: null as { label: string; pct: number }[] | null },
  { platform: 'Brookie App', type: 'own',      pct: 13, revenue:  499200, sub: null },
  { platform: 'Grab',        type: 'platform', pct: 22, revenue:  844800, sub: [{ label: 'Delivery', pct: 56 }, { label: 'Dine-in', pct: 44 }] },
  { platform: 'LINE MAN',    type: 'platform', pct:  8, revenue:  307200, sub: null },
  { platform: 'Shopee Food', type: 'platform', pct:  4, revenue:  153600, sub: null },
  { platform: 'FoodPanda',   type: 'platform', pct:  1, revenue:   38400, sub: null },
]

export const fulfillmentBreakdown = [
  { type: 'Dine-in',  pct: 45, revenue: 1728000 },
  { type: 'Takeaway', pct: 20, revenue:  768000 },
  { type: 'Delivery', pct: 35, revenue: 1344000 },
]

export const memberAcquisition = [
  { month: 'ม.ค.', new: 68, churned: 12 },
  { month: 'ก.พ.', new: 54, churned: 9 },
  { month: 'มี.ค.', new: 82, churned: 14 },
  { month: 'เม.ย.', new: 76, churned: 11 },
  { month: 'พ.ค.', new: 91, churned: 13 },
  { month: 'มิ.ย.', new: 103, churned: 16 },
  { month: 'ก.ค.', new: 118, churned: 18 },
  { month: 'ส.ค.', new: 134, churned: 20 },
  { month: 'ก.ย.', new: 97, churned: 15 },
  { month: 'ต.ค.', new: 88, churned: 12 },
  { month: 'พ.ย.', new: 102, churned: 14 },
  { month: 'ธ.ค.', new: 94, churned: 11 },
]

export const topMembers = [
  { id: 1, name: 'ณัฐพล วงศ์ไพบูลย์',  tier: 'gold',   totalSpend: 48200, visits: 214, points: 1928, status: 'active',  joinDate: '2022-05-10', lastVisit: '2026-12-18' },
  { id: 2, name: 'สุภาวดี เจริญสุข',   tier: 'gold',   totalSpend: 42600, visits: 189, points: 1704, status: 'active',  joinDate: '2021-11-20', lastVisit: '2026-12-15' },
  { id: 3, name: 'กฤษดา มีสุข',        tier: 'gold',   totalSpend: 39800, visits: 177, points: 1592, status: 'active',  joinDate: '2022-03-07', lastVisit: '2026-12-20' },
  { id: 4, name: 'พิมพ์ใจ รักไทย',     tier: 'gold',   totalSpend: 36400, visits: 162, points: 1456, status: 'at_risk', joinDate: '2022-08-14', lastVisit: '2026-10-02' },
  { id: 5, name: 'วิชัย ประดิษฐ์',     tier: 'silver', totalSpend: 24100, visits: 107, points:  964, status: 'active',  joinDate: '2023-01-25', lastVisit: '2026-12-10' },
  { id: 6, name: 'อรุณี สมบูรณ์',      tier: 'silver', totalSpend: 21800, visits:  97, points:  872, status: 'active',  joinDate: '2023-04-12', lastVisit: '2026-11-28' },
  { id: 7, name: 'ธนกร ศิริพงษ์',      tier: 'silver', totalSpend: 19600, visits:  87, points:  784, status: 'at_risk', joinDate: '2023-07-08', lastVisit: '2026-10-15' },
  { id: 8, name: 'ชลธิชา บุญมา',       tier: 'silver', totalSpend: 18200, visits:  81, points:  728, status: 'active',  joinDate: '2023-09-30', lastVisit: '2026-12-05' },
]

export const crmTierStats = [
  { tier: 'gold',   count:  447, pct: 15.7, avgSpend: 38600, avgPoints: 1544, minSpend: 20000 },
  { tier: 'silver', count:  900, pct: 31.6, avgSpend: 14200, avgPoints:  568, minSpend:  8000 },
  { tier: 'bronze', count: 1500, pct: 52.7, avgSpend:  4800, avgPoints:  192, minSpend:     0 },
]

export const crmLifecycle = {
  new:     { count:   94, pct:  3.3 },
  active:  { count: 1850, pct: 65.0 },
  atRisk:  { count:  700, pct: 24.6 },
  churned: { count:  203, pct:  7.1 },
}

export const stockItems = [
  // Coffee Beans
  { id:  1, sku:'CB-ETH-001', name:'Ethiopia Yirgacheffe',       category:'coffee_bean',    unit:'kg',   stock:42,  minLevel:20,  reorderQty:30,  status:'normal',   costPrice:  480, sellPrice:  820, supplier:'origin_co',   location:'dry_storage', leadTimeDays:3, lastReceived:'2026-12-10', expiryDate:null,          avgDailyUsage:1.2, notes:'Light roast · single origin' },
  { id:  2, sku:'CB-COL-002', name:'Colombia Huila',              category:'coffee_bean',    unit:'kg',   stock:38,  minLevel:20,  reorderQty:25,  status:'normal',   costPrice:  420, sellPrice:  760, supplier:'origin_co',   location:'dry_storage', leadTimeDays:3, lastReceived:'2026-12-08', expiryDate:null,          avgDailyUsage:1.0, notes:'' },
  { id:  3, sku:'CB-KEN-003', name:'Kenya AA',                    category:'coffee_bean',    unit:'kg',   stock:15,  minLevel:20,  reorderQty:25,  status:'low',      costPrice:  560, sellPrice:  940, supplier:'origin_co',   location:'dry_storage', leadTimeDays:5, lastReceived:'2026-11-28', expiryDate:null,          avgDailyUsage:0.8, notes:'' },
  { id:  4, sku:'CB-GUA-004', name:'Guatemala Antigua',           category:'coffee_bean',    unit:'kg',   stock:29,  minLevel:15,  reorderQty:20,  status:'normal',   costPrice:  400, sellPrice:  720, supplier:'origin_co',   location:'dry_storage', leadTimeDays:3, lastReceived:'2026-12-05', expiryDate:null,          avgDailyUsage:0.9, notes:'' },
  { id:  5, sku:'CB-BRD-005', name:'Brookie Blend',               category:'coffee_bean',    unit:'kg',   stock:8,   minLevel:25,  reorderQty:40,  status:'critical', costPrice:  350, sellPrice:  640, supplier:'origin_co',   location:'dry_storage', leadTimeDays:2, lastReceived:'2026-12-01', expiryDate:null,          avgDailyUsage:2.5, notes:'House blend — high demand' },
  { id:  6, sku:'CB-BRZ-006', name:'Brazil Santos',               category:'coffee_bean',    unit:'kg',   stock:54,  minLevel:20,  reorderQty:25,  status:'normal',   costPrice:  320, sellPrice:  580, supplier:'origin_co',   location:'dry_storage', leadTimeDays:3, lastReceived:'2026-12-12', expiryDate:null,          avgDailyUsage:0.7, notes:'' },
  // Dairy
  { id:  7, sku:'DY-WHL-001', name:'Whole Milk',                  category:'dairy',          unit:'L',    stock:24,  minLevel:30,  reorderQty:40,  status:'low',      costPrice:   38, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-21', expiryDate:'2026-12-28', avgDailyUsage:4.5, notes:'' },
  { id:  8, sku:'DY-OAT-002', name:'Oat Milk',                    category:'dairy',          unit:'L',    stock:8,   minLevel:15,  reorderQty:24,  status:'low',      costPrice:   95, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-19', expiryDate:'2026-12-29', avgDailyUsage:2.2, notes:'Popular alt-milk' },
  { id:  9, sku:'DY-SOY-003', name:'Soy Milk',                    category:'dairy',          unit:'L',    stock:6,   minLevel:10,  reorderQty:16,  status:'low',      costPrice:   72, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-18', expiryDate:'2026-12-27', avgDailyUsage:1.8, notes:'' },
  { id: 10, sku:'DY-ALM-004', name:'Almond Milk',                 category:'dairy',          unit:'L',    stock:0,   minLevel:8,   reorderQty:12,  status:'out',      costPrice:  110, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-15', expiryDate:null,          avgDailyUsage:0.9, notes:'' },
  { id: 11, sku:'DY-CRM-005', name:'Heavy Cream',                 category:'dairy',          unit:'L',    stock:5,   minLevel:4,   reorderQty:8,   status:'normal',   costPrice:  120, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-20', expiryDate:'2026-12-30', avgDailyUsage:0.4, notes:'For pastry use' },
  // Syrups & Powder
  { id: 12, sku:'SY-VAN-001', name:'Vanilla Syrup',               category:'syrups',         unit:'btl',  stock:3,   minLevel:6,   reorderQty:8,   status:'critical', costPrice:  185, sellPrice:    0, supplier:'bkk_syrup',   location:'bar',         leadTimeDays:2, lastReceived:'2026-12-10', expiryDate:'2027-06-10', avgDailyUsage:0.4, notes:'750ml bottle' },
  { id: 13, sku:'SY-CAR-002', name:'Caramel Syrup',               category:'syrups',         unit:'btl',  stock:7,   minLevel:5,   reorderQty:8,   status:'normal',   costPrice:  185, sellPrice:    0, supplier:'bkk_syrup',   location:'bar',         leadTimeDays:2, lastReceived:'2026-12-14', expiryDate:'2027-06-14', avgDailyUsage:0.5, notes:'750ml bottle' },
  { id: 14, sku:'SY-HAZ-003', name:'Hazelnut Syrup',              category:'syrups',         unit:'btl',  stock:2,   minLevel:4,   reorderQty:6,   status:'critical', costPrice:  195, sellPrice:    0, supplier:'bkk_syrup',   location:'bar',         leadTimeDays:2, lastReceived:'2026-12-08', expiryDate:'2027-06-08', avgDailyUsage:0.3, notes:'750ml bottle' },
  { id: 15, sku:'SY-LAV-004', name:'Lavender Syrup',              category:'syrups',         unit:'btl',  stock:5,   minLevel:3,   reorderQty:6,   status:'normal',   costPrice:  220, sellPrice:    0, supplier:'bkk_syrup',   location:'bar',         leadTimeDays:2, lastReceived:'2026-12-12', expiryDate:'2027-06-12', avgDailyUsage:0.15,notes:'Seasonal' },
  { id: 16, sku:'SY-MAT-005', name:'Matcha Powder',               category:'syrups',         unit:'kg',   stock:1.2, minLevel:1,   reorderQty:2,   status:'normal',   costPrice: 1200, sellPrice:    0, supplier:'bkk_syrup',   location:'bar',         leadTimeDays:3, lastReceived:'2026-12-05', expiryDate:'2027-06-05', avgDailyUsage:0.08,notes:'Ceremonial grade' },
  // Food Ingredients
  { id: 17, sku:'FD-FLR-001', name:'All-Purpose Flour',           category:'food_ingredients',unit:'kg',  stock:22,  minLevel:10,  reorderQty:20,  status:'normal',   costPrice:   28, sellPrice:    0, supplier:'food_pro',    location:'kitchen',     leadTimeDays:1, lastReceived:'2026-12-16', expiryDate:'2027-03-16', avgDailyUsage:0.8, notes:'' },
  { id: 18, sku:'FD-BTR-002', name:'Unsalted Butter',             category:'food_ingredients',unit:'kg',  stock:4,   minLevel:6,   reorderQty:10,  status:'low',      costPrice:  220, sellPrice:    0, supplier:'dairy_fresh', location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-18', expiryDate:'2027-01-18', avgDailyUsage:0.6, notes:'' },
  { id: 19, sku:'FD-EGG-003', name:'Fresh Eggs',                  category:'food_ingredients',unit:'ลัง', stock:3,   minLevel:2,   reorderQty:4,   status:'normal',   costPrice:  140, sellPrice:    0, supplier:'food_pro',    location:'cold_storage',leadTimeDays:1, lastReceived:'2026-12-21', expiryDate:'2027-01-04', avgDailyUsage:0.3, notes:'30 eggs per tray' },
  { id: 20, sku:'FD-SUG-004', name:'Caster Sugar',                category:'food_ingredients',unit:'kg',  stock:18,  minLevel:8,   reorderQty:15,  status:'normal',   costPrice:   32, sellPrice:    0, supplier:'food_pro',    location:'kitchen',     leadTimeDays:1, lastReceived:'2026-12-10', expiryDate:'2027-12-10', avgDailyUsage:0.4, notes:'' },
  // Disposables
  { id: 21, sku:'DP-HC8-001', name:'Hot Cup 8oz',                 category:'disposables',    unit:'ชิ้น', stock:420, minLevel:300, reorderQty:500, status:'normal',   costPrice:  3.5, sellPrice:    0, supplier:'food_pro',    location:'bar',         leadTimeDays:2, lastReceived:'2026-12-14', expiryDate:null,          avgDailyUsage:28,  notes:'' },
  { id: 22, sku:'DP-HC12-002',name:'Hot Cup 12oz',                category:'disposables',    unit:'ชิ้น', stock:180, minLevel:300, reorderQty:500, status:'low',      costPrice:  4.2, sellPrice:    0, supplier:'food_pro',    location:'bar',         leadTimeDays:2, lastReceived:'2026-12-10', expiryDate:null,          avgDailyUsage:42,  notes:'Most popular size' },
  { id: 23, sku:'DP-CC16-003',name:'Cold Cup 16oz',               category:'disposables',    unit:'ชิ้น', stock:380, minLevel:200, reorderQty:400, status:'normal',   costPrice:  4.8, sellPrice:    0, supplier:'food_pro',    location:'bar',         leadTimeDays:2, lastReceived:'2026-12-16', expiryDate:null,          avgDailyUsage:35,  notes:'' },
  { id: 24, sku:'DP-LID-004', name:'Flat Lid (ร้อน)',             category:'disposables',    unit:'ชิ้น', stock:620, minLevel:400, reorderQty:600, status:'normal',   costPrice:  1.2, sellPrice:    0, supplier:'food_pro',    location:'bar',         leadTimeDays:2, lastReceived:'2026-12-16', expiryDate:null,          avgDailyUsage:30,  notes:'' },
  { id: 25, sku:'DP-BAG-005', name:'Paper Bag Medium',            category:'disposables',    unit:'ชิ้น', stock:120, minLevel:200, reorderQty:400, status:'low',      costPrice:  5.5, sellPrice:    0, supplier:'food_pro',    location:'bar',         leadTimeDays:2, lastReceived:'2026-12-08', expiryDate:null,          avgDailyUsage:22,  notes:'' },
  // Equipment
  { id: 26, sku:'EQ-V60-001', name:'V60 Dripper Set',             category:'equipment',      unit:'ชุด',  stock:12,  minLevel:8,   reorderQty:5,   status:'normal',   costPrice:  480, sellPrice: 1200, supplier:'brookie_hq',  location:'bar',         leadTimeDays:5, lastReceived:'2026-11-15', expiryDate:null,          avgDailyUsage:0,   notes:'Retail sale' },
  { id: 27, sku:'EQ-FLT-002', name:'Filter Paper V60 (100pcs)',   category:'equipment',      unit:'กล่อง',stock:18,  minLevel:10,  reorderQty:12,  status:'normal',   costPrice:   65, sellPrice:  150, supplier:'brookie_hq',  location:'bar',         leadTimeDays:3, lastReceived:'2026-12-05', expiryDate:null,          avgDailyUsage:0.3, notes:'' },
  { id: 28, sku:'EQ-CLN-003', name:'Espresso Machine Cleaner',    category:'equipment',      unit:'กล่อง',stock:4,   minLevel:6,   reorderQty:8,   status:'low',      costPrice:  280, sellPrice:    0, supplier:'brookie_hq',  location:'dry_storage', leadTimeDays:3, lastReceived:'2026-11-20', expiryDate:null,          avgDailyUsage:0.2, notes:'Backflush tablets' },
  // Merchandise
  { id: 29, sku:'MC-CUP-001', name:'Brookie Ceramic Cup',         category:'merch',          unit:'ชิ้น', stock:24,  minLevel:30,  reorderQty:20,  status:'low',      costPrice:  180, sellPrice:  450, supplier:'brookie_hq',  location:'dry_storage', leadTimeDays:7, lastReceived:'2026-11-30', expiryDate:null,          avgDailyUsage:0,   notes:'' },
  { id: 30, sku:'MC-TBL-002', name:'Brookie Tumbler',             category:'merch',          unit:'ชิ้น', stock:0,   minLevel:20,  reorderQty:30,  status:'out',      costPrice:  320, sellPrice:  790, supplier:'brookie_hq',  location:'dry_storage', leadTimeDays:7, lastReceived:'2026-11-15', expiryDate:null,          avgDailyUsage:0,   notes:'Bestseller' },
  { id: 31, sku:'MC-BLN-003', name:'Brookie Blend 250g (retail)', category:'merch',          unit:'ชิ้น', stock:38,  minLevel:20,  reorderQty:25,  status:'normal',   costPrice:  140, sellPrice:  380, supplier:'origin_co',   location:'dry_storage', leadTimeDays:2, lastReceived:'2026-12-10', expiryDate:'2027-02-10', avgDailyUsage:1.8, notes:'' },
  // Supplies
  { id: 32, sku:'SP-SAN-001', name:'Sanitizer Spray 500ml',       category:'supplies',       unit:'ขวด',  stock:2,   minLevel:5,   reorderQty:8,   status:'critical', costPrice:   85, sellPrice:    0, supplier:'food_pro',    location:'kitchen',     leadTimeDays:1, lastReceived:'2026-12-15', expiryDate:null,          avgDailyUsage:0.1, notes:'' },
]

export const suppliers = [
  { id:'origin_co',   name:'Origin Coffee Co.',    contact:'คุณปิยะ',    phone:'081-234-5678', email:'orders@origincoffee.th', leadTimeDays:3, categories:['coffee_bean','merch'] },
  { id:'dairy_fresh', name:'Dairy Fresh Bangkok',  contact:'คุณสมศักดิ์', phone:'082-345-6789', email:'orders@dairyfresh.th',   leadTimeDays:1, categories:['dairy','food_ingredients'] },
  { id:'bkk_syrup',   name:'Bangkok Syrup Supply', contact:'คุณอรุณ',    phone:'083-456-7890', email:'sales@bkksyrup.th',      leadTimeDays:2, categories:['syrups'] },
  { id:'food_pro',    name:'Food Pro Bangkok',      contact:'คุณวรรณา',  phone:'084-567-8901', email:'orders@foodpro.th',      leadTimeDays:1, categories:['food_ingredients','disposables','supplies'] },
  { id:'brookie_hq',  name:'Brookie Central (HQ)', contact:'คุณสมชาย',  phone:'085-678-9012', email:'stock@brookie-brew.com', leadTimeDays:5, categories:['equipment','merch'] },
]

export const stockMovements = [
  { id: 1,  itemId: 5,  itemName:'Brookie Blend',       type:'out',        qty: 5,   date:'2026-12-23', reason:'Daily use',          user:'ณัฐวุฒิ' },
  { id: 2,  itemId: 7,  itemName:'Whole Milk',           type:'in',         qty:20,   date:'2026-12-21', reason:'Delivery received',  user:'วรรณา' },
  { id: 3,  itemId:10,  itemName:'Almond Milk',          type:'out',        qty: 3,   date:'2026-12-21', reason:'Daily use',          user:'กัญญา' },
  { id: 4,  itemId:12,  itemName:'Vanilla Syrup',        type:'out',        qty: 1,   date:'2026-12-20', reason:'Bar use',            user:'สุรชัย' },
  { id: 5,  itemId: 3,  itemName:'Kenya AA',             type:'out',        qty: 3.2, date:'2026-12-20', reason:'Daily use',          user:'ณัฐวุฒิ' },
  { id: 6,  itemId:30,  itemName:'Brookie Tumbler',      type:'out',        qty: 3,   date:'2026-12-19', reason:'Sold',               user:'วรรณา' },
  { id: 7,  itemId:22,  itemName:'Hot Cup 12oz',         type:'out',        qty:150,  date:'2026-12-19', reason:'Daily use',          user:'กัญญา' },
  { id: 8,  itemId: 5,  itemName:'Brookie Blend',        type:'in',         qty:10,   date:'2026-12-18', reason:'Delivery received',  user:'วรรณา' },
  { id: 9,  itemId: 8,  itemName:'Oat Milk',             type:'out',        qty: 4,   date:'2026-12-18', reason:'Daily use',          user:'สุรชัย' },
  { id:10,  itemId:14,  itemName:'Hazelnut Syrup',       type:'out',        qty: 1,   date:'2026-12-17', reason:'Bar use',            user:'พรทิพย์' },
  { id:11,  itemId:18,  itemName:'Unsalted Butter',      type:'out',        qty: 1.5, date:'2026-12-17', reason:'Kitchen use',        user:'วิภา' },
  { id:12,  itemId:25,  itemName:'Paper Bag Medium',     type:'out',        qty:80,   date:'2026-12-15', reason:'Daily use',          user:'อนันต์' },
  { id:13,  itemId:32,  itemName:'Sanitizer Spray',      type:'adjustment', qty:-1,   date:'2026-12-14', reason:'Expired / disposed', user:'วรรณา' },
  { id:14,  itemId: 3,  itemName:'Kenya AA',             type:'out',        qty: 5,   date:'2026-12-13', reason:'Daily use',          user:'ธีระ' },
  { id:15,  itemId: 9,  itemName:'Soy Milk',             type:'in',         qty:12,   date:'2026-12-12', reason:'Delivery received',  user:'สุรชัย' },
  { id:16,  itemId: 6,  itemName:'Brazil Santos',        type:'in',         qty:30,   date:'2026-12-12', reason:'Delivery received',  user:'วรรณา' },
  { id:17,  itemId: 1,  itemName:'Ethiopia Yirgacheffe', type:'in',         qty:20,   date:'2026-12-10', reason:'Delivery received',  user:'วรรณา' },
  { id:18,  itemId:29,  itemName:'Brookie Ceramic Cup',  type:'out',        qty: 3,   date:'2026-12-10', reason:'Sold',               user:'กัญญา' },
]

export const employees = [
  // Management — float across all branches
  { id:  1, name:'สมชาย รักกาแฟ',      role:'admin',   department:'management', status:'active',    startDate:'2021-03-15', branch:'all',         shift:'morning',   monthlySalary:55000, weeklyHours:40, certifications:['food_handler','first_aid'] },
  { id:  2, name:'วรรณา ชวนดื่ม',       role:'manager', department:'management', status:'active',    startDate:'2021-06-01', branch:'all',         shift:'morning',   monthlySalary:48000, weeklyHours:40, certifications:['food_handler','sca_barista','first_aid'] },
  { id:  3, name:'ปิยะ แสงทอง',         role:'manager', department:'management', status:'active',    startDate:'2022-01-10', branch:'all',         shift:'morning',   monthlySalary:45000, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  // Thonglor
  { id:  4, name:'ณัฐวุฒิ สุขสันต์',   role:'barista', department:'barista',    status:'active',    startDate:'2022-04-18', branch:'thonglor',    shift:'morning',   monthlySalary:24000, weeklyHours:40, certifications:['food_handler','sca_barista','latte_art','brew_method'] },
  { id:  5, name:'กัญญา มีน้ำใจ',       role:'barista', department:'barista',    status:'active',    startDate:'2022-07-01', branch:'thonglor',    shift:'afternoon', monthlySalary:22000, weeklyHours:40, certifications:['food_handler','sca_barista','latte_art'] },
  { id: 23, name:'ศักดิ์ชัย พรมสาร',   role:'barista', department:'barista',    status:'active',    startDate:'2026-10-15', branch:'thonglor',    shift:'split',     monthlySalary:18500, weeklyHours:40, certifications:['food_handler'] },
  { id: 13, name:'วิภา ใจดี',           role:'barista', department:'kitchen',    status:'active',    startDate:'2022-06-20', branch:'thonglor',    shift:'morning',   monthlySalary:20000, weeklyHours:40, certifications:['food_handler','first_aid'] },
  // Asok
  { id:  6, name:'สุรชัย พรมมา',         role:'barista', department:'barista',    status:'active',    startDate:'2022-09-14', branch:'asok',        shift:'morning',   monthlySalary:23000, weeklyHours:40, certifications:['food_handler','sca_barista','latte_art','brew_method'] },
  { id:  7, name:'พรทิพย์ วงค์ดี',       role:'barista', department:'barista',    status:'active',    startDate:'2023-01-02', branch:'asok',        shift:'afternoon', monthlySalary:20000, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  { id: 14, name:'ปรีชา สมาน',           role:'barista', department:'kitchen',    status:'active',    startDate:'2023-03-08', branch:'asok',        shift:'morning',   monthlySalary:19000, weeklyHours:40, certifications:['food_handler'] },
  // Central World
  { id:  8, name:'อนันต์ รุ่งเรือง',     role:'barista', department:'barista',    status:'active',    startDate:'2023-02-20', branch:'centralworld',shift:'morning',   monthlySalary:21000, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  { id:  9, name:'ศิริพร บุญเรือง',      role:'barista', department:'barista',    status:'active',    startDate:'2023-05-11', branch:'centralworld',shift:'afternoon', monthlySalary:20000, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  { id: 15, name:'รัตนา คำมา',           role:'barista', department:'kitchen',    status:'part_time', startDate:'2024-02-14', branch:'centralworld',shift:'flex',       monthlySalary:9500,  weeklyHours:20, certifications:['food_handler'] },
  // Siam Paragon
  { id: 10, name:'ธีระ ประทุม',           role:'barista', department:'barista',    status:'active',    startDate:'2023-08-07', branch:'siamparagon', shift:'morning',   monthlySalary:20000, weeklyHours:40, certifications:['food_handler','sca_barista','brew_method'] },
  { id: 11, name:'จันทนา ศรีสุข',         role:'barista', department:'barista',    status:'part_time', startDate:'2024-01-15', branch:'siamparagon', shift:'flex',       monthlySalary:10000, weeklyHours:24, certifications:['food_handler'] },
  { id: 22, name:'ชลธิชา สุขสันต์',     role:'barista', department:'kitchen',    status:'active',    startDate:'2026-01-10', branch:'siamparagon', shift:'morning',   monthlySalary:19000, weeklyHours:40, certifications:['food_handler'] },
  // ICON SIAM
  { id: 20, name:'ก้องไกร สุขดี',         role:'barista', department:'barista',    status:'active',    startDate:'2022-12-28', branch:'iconsiam',    shift:'morning',   monthlySalary:20000, weeklyHours:40, certifications:['food_handler','sca_barista','latte_art'] },
  { id: 12, name:'มณี ทองดี',             role:'barista', department:'barista',    status:'part_time', startDate:'2024-03-01', branch:'iconsiam',    shift:'flex',       monthlySalary:9500,  weeklyHours:20, certifications:['food_handler'] },
  // Ari
  { id: 18, name:'ชาญชัย รุ่งโรจน์',     role:'barista', department:'barista',    status:'active',    startDate:'2022-11-10', branch:'ari',         shift:'morning',   monthlySalary:21000, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  // Silom
  { id: 19, name:'นิลุบล อ่อนสา',         role:'barista', department:'barista',    status:'active',    startDate:'2023-04-05', branch:'silom',       shift:'afternoon', monthlySalary:19500, weeklyHours:40, certifications:['food_handler','sca_barista'] },
  // Sathorn Kiosk
  { id: 21, name:'พิมพ์ชนก ดีงาม',       role:'barista', department:'barista',    status:'part_time', startDate:'2025-05-10', branch:'sathorn',     shift:'flex',       monthlySalary:9000,  weeklyHours:20, certifications:['food_handler'] },
  // Admin — HQ
  { id: 16, name:'สมหมาย ขำดี',           role:'barista', department:'admin',      status:'active',    startDate:'2022-11-01', branch:'all',         shift:'morning',   monthlySalary:22000, weeklyHours:40, certifications:['food_handler'] },
  { id: 17, name:'ประภา เพ็ชร์สุวรรณ',   role:'barista', department:'admin',      status:'active',    startDate:'2023-07-17', branch:'all',         shift:'morning',   monthlySalary:20000, weeklyHours:40, certifications:['food_handler'] },
  { id: 24, name:'ปณิตา วงศ์สุวรรณ',     role:'barista', department:'admin',      status:'active',    startDate:'2026-11-20', branch:'all',         shift:'morning',   monthlySalary:18000, weeklyHours:40, certifications:['food_handler'] },
]

// Multi-year monthly sales: 2025 derived from LY fields, 2024 one more step back
const _d2025 = monthlySales.map(m => ({
  month: m.month,
  revenue: m.revenueLY,
  orders: m.ordersLY,
  revenueLY: Math.round(m.revenueLY * 0.875),
  ordersLY:  Math.round(m.ordersLY  * 0.875),
}))
const _d2024 = _d2025.map(m => ({
  month: m.month,
  revenue: m.revenueLY,
  orders: m.ordersLY,
  revenueLY: Math.round(m.revenueLY * 0.875),
  ordersLY:  Math.round(m.ordersLY  * 0.875),
}))
export const salesByYear: Record<number, { month: string; revenue: number; orders: number; revenueLY: number; ordersLY: number }[]> = {
  2024: _d2024,
  2025: _d2025,
  2026: monthlySales,
}

// Traffic heatmap: orders per hour per day of week
// data[hour_index][day_index]  days: Mon Tue Wed Thu Fri Sat Sun
export const trafficMatrix = {
  hours: ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'],
  days:  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  data:  [
    [ 8,  9,  8,  9, 11, 14, 12],  // 07:00
    [22, 24, 25, 27, 34, 28, 24],  // 08:00
    [28, 30, 32, 34, 40, 42, 38],  // 09:00
    [24, 26, 27, 29, 36, 40, 36],  // 10:00
    [18, 20, 21, 22, 26, 30, 27],  // 11:00
    [26, 28, 30, 32, 38, 30, 27],  // 12:00
    [22, 24, 25, 27, 33, 24, 22],  // 13:00
    [15, 17, 18, 19, 22, 18, 16],  // 14:00
    [16, 18, 19, 20, 24, 20, 18],  // 15:00
    [20, 22, 23, 25, 30, 22, 20],  // 16:00
    [18, 20, 21, 22, 26, 18, 16],  // 17:00
    [12, 14, 15, 16, 20, 15, 13],  // 18:00
    [ 8,  9, 10, 10, 12, 12, 10],  // 19:00
    [ 5,  6,  6,  7,  8,  9,  8],  // 20:00
  ] as number[][],
}

export const dashboardKPIs = {
  revenueThisMonth: 3840000,
  revenueLastMonth: 4120000,
  ordersThisMonth: 8420,
  ordersToday: 127,
  activeMembers: 2847,
  newMembersThisMonth: 94,
  lowStockCount: 4,
  totalEmployees: 24,
}
