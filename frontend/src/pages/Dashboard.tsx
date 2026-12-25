import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Users, Package, ShoppingBag } from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import {
  branches as mockBranches, salesByYear as mockSalesByYear, topProducts as mockTopProducts,
  dashboardKPIs,
} from '../mock/data'
import {
  fetchBranches, fetchOverview, fetchRevenue, fetchTopProducts,
  type Branch, type Overview, type MonthData, type ProductData,
} from '../api/services'
import api from '../api/client'
import { useTheme, getChartPalette } from '../context/ThemeContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const fmt = (n: number) =>
  n >= 1000000 ? `฿${(n / 1000000).toFixed(2)}M` : `฿${n.toLocaleString()}`

function KPICard({ label, value, sub, positive, icon: Icon }: {
  label: string; value: string; sub: string; positive?: boolean; icon: React.ElementType
}) {
  return (
    <div style={{
      background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)',
      padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>{label}</span>
        <div style={{ width: 30, height: 30, borderRadius: 6, background: 'var(--table-header-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color="var(--text-primary)" />
        </div>
      </div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>{value}</div>
        <div style={{ fontSize: 12, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          {positive !== undefined && (positive
            ? <TrendingUp size={12} color="#22C55E" />
            : <TrendingDown size={12} color="#EF4444" />
          )}
          <span style={{ color: positive === undefined ? 'var(--text-secondary)' : positive ? '#16A34A' : '#DC2626' }}>{sub}</span>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { theme } = useTheme()
  const p = getChartPalette(theme)
  const { width } = useBreakpoint()
  const md = width >= 768
  const lg = width >= 1024

  const [branchFilter, setBranchFilter] = useState('all')
  const [yearFilter, setYearFilter]     = useState(2026)

  // State initialized with mock data so the page renders immediately
  const [branches,     setBranches]     = useState<Branch[]>(mockBranches)
  const [overview,     setOverview]     = useState<Overview>({
    revenueThisMonth:    dashboardKPIs.revenueThisMonth,
    revenueLastMonth:    dashboardKPIs.revenueLastMonth,
    ordersThisMonth:     dashboardKPIs.ordersThisMonth,
    ordersToday:         dashboardKPIs.ordersToday,
    activeMembers:       dashboardKPIs.activeMembers,
    newMembersThisMonth: dashboardKPIs.newMembersThisMonth,
    lowStockCount:       dashboardKPIs.lowStockCount,
    totalEmployees:      dashboardKPIs.totalEmployees,
  })
  const [revenueData,  setRevenueData]  = useState<MonthData[]>(mockSalesByYear[2026])
  const [topProds,     setTopProds]     = useState<ProductData[]>(mockTopProducts.slice(0, 5))
  const [teamSummary,  setTeamSummary]  = useState({ baristas: 15, management: 3, adminKitchen: 6, total: 24 })

  // Static data: fetch on mount
  useEffect(() => {
    fetchBranches().then(setBranches).catch(() => {})
    fetchTopProducts(5).then(setTopProds).catch(() => {})
    api.get('/api/employees/summary').then(r => {
      const depts: Record<string, number> = r.data.departments ?? {}
      setTeamSummary({
        baristas:    depts.barista    ?? 0,
        management:  depts.management ?? 0,
        adminKitchen:(depts.admin     ?? 0) + (depts.kitchen ?? 0),
        total:       r.data.total,
      })
    }).catch(() => {})
  }, [])

  // Dynamic data: re-fetch when filters change
  useEffect(() => {
    fetchOverview(yearFilter, branchFilter).then(setOverview).catch(() => {})
    fetchRevenue(yearFilter, branchFilter).then(setRevenueData).catch(() => {})
  }, [branchFilter, yearFilter])

  const revChange  = ((overview.revenueThisMonth - overview.revenueLastMonth) / overview.revenueLastMonth * 100).toFixed(1)
  const revPositive = overview.revenueThisMonth >= overview.revenueLastMonth

  const tierDots = [
    { label: 'Gold',   count: Math.round(overview.activeMembers * 0.157), fill: 'var(--text-primary)' },
    { label: 'Silver', count: Math.round(overview.activeMembers * 0.316), fill: 'var(--text-secondary)' },
    { label: 'Bronze', count: Math.round(overview.activeMembers * 0.527), fill: 'var(--bar-track)', border: '1px solid var(--border-subtle)' },
  ]

  const barData = {
    labels: revenueData.map(m => m.month),
    datasets: [{
      data: revenueData.map(m => m.revenue),
      backgroundColor: p.primary,
      borderRadius: 3,
      barThickness: 18,
    }],
  }

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: p.tooltipBg,
        titleColor: p.tooltipText,
        bodyColor: p.tooltipText,
        padding: 10,
        callbacks: { label: (ctx: { raw: unknown }) => fmt(ctx.raw as number) },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: p.axisText, font: { size: 11 } } },
      y: { grid: { display: false }, border: { display: false }, ticks: { color: p.axisText, font: { size: 11 }, callback: (v: string | number) => `${(Number(v) / 1_000_000).toFixed(1)}M` } },
    },
  }

  const selStyle: React.CSSProperties = {
    padding: '9px 14px', borderRadius: 6, fontSize: 13,
    background: 'var(--input-bg)', color: 'var(--text-primary)',
    border: '1px solid var(--input-border)', cursor: 'pointer',
    fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
  }

  const selectedBranchName = branchFilter === 'all' ? null : branches.find(b => b.id === branchFilter)?.name
  const subtitle = [`ธันวาคม ${yearFilter}`, selectedBranchName ?? 'Brookie Brew'].join(' · ')
  const maxRev = Math.max(...topProds.map(p => p.revenue), 1)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Overview</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} style={selStyle}>
            <option value="all">All Branches</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={yearFilter} onChange={e => setYearFilter(Number(e.target.value))} style={selStyle}>
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(4,1fr)' : 'repeat(2,1fr)', gap: 14 }}>
        <KPICard label="Revenue (Month)" value={fmt(overview.revenueThisMonth)} sub={`${revPositive ? '+' : ''}${revChange}% vs last month`} positive={revPositive} icon={TrendingUp} />
        <KPICard label="Orders (Month)" value={overview.ordersThisMonth.toLocaleString()} sub={`${overview.ordersToday} orders today`} icon={ShoppingBag} />
        <KPICard label="Active Members" value={overview.activeMembers.toLocaleString()} sub={`+${overview.newMembersThisMonth} new this month`} positive icon={Users} />
        <KPICard label="Low Stock Items" value={String(overview.lowStockCount)} sub="ต้องสั่งซื้อเพิ่ม" icon={Package} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: lg ? '1.6fr 1fr' : '1fr', gap: 14 }}>
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '24px' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Monthly Revenue</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>ยอดขาย 12 เดือน {yearFilter}</div>
          </div>
          <div style={{ height: 200 }}>
            <Bar key={`${theme}-${branchFilter}-${yearFilter}`} data={barData} options={barOptions} />
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '24px' }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 16, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Top Products</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topProds.map((prod, i) => (
              <div key={prod.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: i === 0 ? 600 : 400 }}>{prod.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{fmt(prod.revenue)}</span>
                </div>
                <div style={{ height: 3, background: 'var(--bar-track)', borderRadius: 99 }}>
                  <div style={{ height: '100%', width: `${(prod.revenue / maxRev) * 100}%`, background: i === 0 ? 'var(--bar-primary)' : 'var(--bar-secondary)', borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(3,1fr)' : md ? 'repeat(2,1fr)' : '1fr', gap: 14 }}>
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 14, letterSpacing: '0.05em' }}>MEMBERS BY TIER</div>
          {tierDots.map(t => (
            <div key={t.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: t.fill, border: t.border ?? 'none' }} />
                <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{t.label}</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{t.count.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 14, letterSpacing: '0.05em' }}>SALES CHANNEL</div>
          {[{ label: 'In-Store', pct: 65 }, { label: 'Delivery', pct: 25 }, { label: 'Online', pct: 10 }].map((c, i) => (
            <div key={c.label} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>{c.label}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.pct}%</span>
              </div>
              <div style={{ height: 3, background: 'var(--bar-track)', borderRadius: 99 }}>
                <div style={{ height: '100%', width: `${c.pct}%`, background: i === 0 ? 'var(--bar-primary)' : 'var(--bar-secondary)', borderRadius: 99 }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 14, letterSpacing: '0.05em' }}>TEAM</div>
          {[
            { label: 'Baristas',       count: teamSummary.baristas },
            { label: 'Management',     count: teamSummary.management },
            { label: 'Admin & Kitchen',count: teamSummary.adminKitchen },
          ].map(d => (
            <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{d.label}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{d.count}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 8, paddingTop: 10, display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{teamSummary.total}</span>
          </div>
        </div>
      </div>

    </div>
  )
}
