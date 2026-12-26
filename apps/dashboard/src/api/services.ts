import api from './client'

export interface Branch {
  id: string; name: string; type: string; area: string; revenuePct: number
}

export interface MonthData {
  month: string; revenue: number; orders: number; revenueLY: number; ordersLY: number
}

export interface Overview {
  revenueThisMonth: number; revenueLastMonth: number; ordersThisMonth: number
  ordersToday: number; activeMembers: number; newMembersThisMonth: number
  lowStockCount: number; totalEmployees: number
}

export interface ProductData {
  name: string; group?: string; category?: string; revenue: number; orders: number
}

export interface CrmSummary {
  totalMembers: number; gold: number; silver: number; bronze: number
  newThisMonth: number; retentionRate: number
}

export interface Member {
  id: number; name: string; email: string | null; phone: string | null
  tier: string; points: number; totalSpend: number; visitCount: number
  lifecycleStatus: string; joinedAt: string | null; lastVisit: string | null
}

export interface StockItem {
  id: number; sku: string; name: string; category: string; unit: string
  stock: number; minLevel: number; reorderQty: number; status: string
  costPrice: number; sellPrice: number; supplier: string; location: string
  avgDailyUsage: number; leadTimeDays: number; lastReceived: string | null
  expiryDate: string | null; notes: string
}

export interface Supplier {
  id: string; name: string; contact: string | null; phone: string | null
  email: string | null; leadTimeDays: number
}

export interface StockMovement {
  id: number; itemId: number; itemName: string; type: string; qty: number
  date: string | null; reason: string | null; user: string | null
}

export interface Employee {
  id: number; name: string; email?: string; role: string; department: string
  branch: string; shift: string; monthlySalary: number; weeklyHours: number
  status: 'active' | 'part_time'; startDate: string; certifications: string[]
}

// ── Branches ──────────────────────────────────────────────────────────────────

export async function fetchBranches(): Promise<Branch[]> {
  const r = await api.get('/api/branches/')
  return r.data.data.map((b: Record<string, unknown>) => ({
    id: b.id, name: b.name, type: b.type, area: b.area, revenuePct: b.revenue_pct,
  }))
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export async function fetchOverview(year: number, branch: string): Promise<Overview> {
  const r = await api.get('/api/dashboard/overview', { params: { year, branch } })
  const d = r.data
  return {
    revenueThisMonth:    d.revenue_this_month,
    revenueLastMonth:    d.revenue_last_month,
    ordersThisMonth:     d.orders_this_month,
    ordersToday:         d.orders_today,
    activeMembers:       d.active_members,
    newMembersThisMonth: d.new_members_this_month,
    lowStockCount:       d.low_stock_count,
    totalEmployees:      d.total_employees,
  }
}

export async function fetchRevenue(year: number, branch: string): Promise<MonthData[]> {
  const r = await api.get('/api/dashboard/revenue', { params: { year, branch } })
  return r.data.data.map((m: Record<string, unknown>) => ({
    month:     m.month,
    revenue:   m.revenue,
    orders:    m.orders,
    revenueLY: m.revenue_ly,
    ordersLY:  m.orders_ly,
  }))
}

// ── Sales ─────────────────────────────────────────────────────────────────────

export async function fetchTopProducts(limit = 10): Promise<ProductData[]> {
  const r = await api.get('/api/sales/products', { params: { limit } })
  return r.data.data
}

// ── CRM ───────────────────────────────────────────────────────────────────────

export async function fetchCrmSummary(): Promise<CrmSummary> {
  const r = await api.get('/api/crm/summary')
  return {
    totalMembers: r.data.total_members,
    gold:         r.data.gold,
    silver:       r.data.silver,
    bronze:       r.data.bronze,
    newThisMonth: r.data.new_this_month,
    retentionRate:r.data.retention_rate,
  }
}

export async function fetchMembers(params: {
  tier?: string; lifecycle?: string; page?: number; limit?: number
}): Promise<{ total: number; data: Member[] }> {
  const r = await api.get('/api/crm/members', { params })
  return {
    total: r.data.total,
    data:  r.data.data.map((m: Record<string, unknown>) => ({
      id:              m.id,
      name:            m.name,
      email:           m.email ?? null,
      phone:           m.phone ?? null,
      tier:            m.tier,
      points:          m.points,
      totalSpend:      m.total_spend,
      visitCount:      m.visit_count,
      lifecycleStatus: m.lifecycle_status,
      joinedAt:        m.joined_at ?? null,
      lastVisit:       m.last_visit ?? null,
    })),
  }
}

// ── Stock ─────────────────────────────────────────────────────────────────────

export async function fetchStockItems(params?: {
  category?: string; status?: string; q?: string; limit?: number
}): Promise<StockItem[]> {
  const r = await api.get('/api/stock/items', { params: { limit: 100, ...params } })
  return r.data.data.map((p: Record<string, unknown>) => ({
    id:            p.id,
    sku:           p.sku,
    name:          p.name,
    category:      p.category,
    unit:          p.unit,
    stock:         p.stock_quantity,
    minLevel:      p.min_stock_level,
    reorderQty:    p.reorder_qty,
    status:        p.stock_status,
    costPrice:     p.cost_price,
    sellPrice:     p.sell_price,
    supplier:      (p.supplier_id as string) ?? '',
    location:      p.location,
    avgDailyUsage: p.avg_daily_usage,
    leadTimeDays:  p.lead_time_days,
    lastReceived:  (p.last_received as string) ?? null,
    expiryDate:    (p.expiry_date as string) ?? null,
    notes:         (p.notes as string) ?? '',
  }))
}

export async function fetchSuppliers(): Promise<Supplier[]> {
  const r = await api.get('/api/stock/suppliers')
  return r.data.data.map((s: Record<string, unknown>) => ({
    id:           s.id,
    name:         s.name,
    contact:      (s.contact as string) ?? null,
    phone:        (s.phone as string) ?? null,
    email:        (s.email as string) ?? null,
    leadTimeDays: s.lead_time_days,
  }))
}

export async function fetchStockMovements(limit = 20): Promise<StockMovement[]> {
  const r = await api.get('/api/stock/movements', { params: { limit } })
  return r.data.data.map((m: Record<string, unknown>) => ({
    id:       m.id,
    itemId:   m.item_id,
    itemName: m.item_name,
    type:     m.type,
    qty:      m.qty,
    date:     (m.date as string) ?? null,
    reason:   (m.reason as string) ?? null,
    user:     (m.user as string) ?? null,
  }))
}

// ── Employees ─────────────────────────────────────────────────────────────────

export async function fetchEmployees(params?: {
  branch?: string; department?: string
}): Promise<Employee[]> {
  const r = await api.get('/api/employees/list', { params })
  return r.data.data.map((u: Record<string, unknown>) => ({
    id:            u.id,
    name:          u.name,
    email:         u.email,
    role:          u.role,
    department:    u.department,
    branch:        (u.branch as string) ?? 'all',
    shift:         (u.shift as string) ?? 'morning',
    monthlySalary: (u.monthly_salary as number) ?? 0,
    weeklyHours:   (u.weekly_hours as number) ?? 40,
    status:        u.employment_type === 'full_time' ? 'active' : 'part_time',
    startDate:     (u.start_date as string) ?? '2024-01-01',
    certifications:(u.certifications as string[]) ?? [],
  }))
}
