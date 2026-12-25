import { useState, useMemo, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import type { TooltipItem } from 'chart.js'
import { employees as mockEmployees, branches as mockBranches } from '../mock/data'
import { fetchEmployees, fetchBranches, type Employee, type Branch } from '../api/services'
import { exportRawEmployees, exportEmployeesXlsx } from '../api/exports'
import { Download, Check, X, ChevronDown } from 'lucide-react'
import EmployeeCard from '../components/EmployeeCard'
import { useTheme, getChartPalette } from '../context/ThemeContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const TODAY = new Date('2026-12-23')

type Dept      = 'all' | 'management' | 'barista' | 'kitchen' | 'admin'
type EmpStatus = 'all' | 'active' | 'part_time'
type SortKey   = 'name' | 'branch' | 'dept' | 'tenure_desc'

const BRANCH_NAME: Record<string, string> = {
  thonglor:    'Thonglor',
  asok:        'Asok',
  centralworld:'Central World',
  siamparagon: 'Siam Paragon',
  iconsiam:    'ICON SIAM',
  ari:         'Ari',
  silom:       'Silom',
  sathorn:     'Sathorn',
  all:         'HQ / All',
}

const SHIFT_LABEL: Record<string, string> = {
  morning:   'Morning',
  afternoon: 'Afternoon',
  split:     'Split',
  flex:      'Flex',
}

const DEPT_LABEL: Record<string, string> = {
  management: 'Management',
  barista:    'Barista',
  kitchen:    'Kitchen',
  admin:      'Admin',
}

const STATUS_STYLE: Record<string, { label: string; color: string; bg: string; border: string }> = {
  active:    { label: 'Full-time', color: '#16A34A', bg: '#f0fdf4', border: '#bbf7d0' },
  part_time: { label: 'Part-time', color: '#92400E', bg: '#fffbeb', border: '#fde68a' },
}

function tenureMonths(startDate: string): number {
  return Math.floor((TODAY.getTime() - new Date(startDate).getTime()) / (30.44 * 24 * 3600 * 1000))
}

function fmtTenure(months: number): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  if (y === 0) return `${m}mo`
  if (m === 0) return `${y}yr`
  return `${y}yr ${m}mo`
}

function shiftCoverage(staff: Employee[], type: 'morning' | 'afternoon'): 'covered' | 'flex' | 'gap' {
  if (staff.some(e => e.shift === type || e.shift === 'split')) return 'covered'
  if (staff.some(e => e.shift === 'flex')) return 'flex'
  return 'gap'
}

export default function Employees() {
  const { theme } = useTheme()
  const p = getChartPalette(theme)
  const { width } = useBreakpoint()
  const md = width >= 768
  const lg = width >= 1024

  const [search, setSearch]           = useState('')
  const [deptFilter, setDeptFilter]   = useState<Dept>('all')
  const [branchFilter, setBranchFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<EmpStatus>('all')
  const [sortKey, setSortKey]         = useState<SortKey>('name')

  const [employees, setEmployees] = useState<Employee[]>(mockEmployees as Employee[])
  const [branches,  setBranches]  = useState<Branch[]>(mockBranches)
  const [cardEmployee, setCardEmployee] = useState<Employee | null>(null)
  const [exportOpen,  setExportOpen]  = useState(false)
  const [exportSY,    setExportSY]    = useState(2026)
  const [exportSM,    setExportSM]    = useState(0)
  const [exportEY,    setExportEY]    = useState(2026)
  const [exportEM,    setExportEM]    = useState(11)
  const [exportFmt,   setExportFmt]   = useState<'csv' | 'xlsx'>('csv')
  const [downloading, setDownloading] = useState(false)
  const [dlDone,      setDlDone]      = useState(false)

  useEffect(() => {
    fetchEmployees().then(setEmployees).catch(() => {})
    fetchBranches().then(setBranches).catch(() => {})
  }, [])

  const branchStaffing = useMemo(() => branches.map(b => {
    const staff = employees.filter(e => e.branch === b.id)
    return {
      ...b,
      staffCount: staff.length,
      morning: shiftCoverage(staff, 'morning'),
      afternoon: shiftCoverage(staff, 'afternoon'),
      cost: staff.reduce((s, e) => s + e.monthlySalary, 0),
    }
  }), [branches, employees])

  const tenureDist = useMemo(() => [
    { label: '< 6mo',  min: 0,  max: 6 },
    { label: '6–12mo', min: 6,  max: 12 },
    { label: '1–2yr',  min: 12, max: 24 },
    { label: '2–3yr',  min: 24, max: 36 },
    { label: '3yr+',   min: 36, max: Infinity },
  ].map(b => ({
    label: b.label,
    count: employees.filter(e => { const m = tenureMonths(e.startDate); return m >= b.min && m < b.max }).length,
  })), [employees])

  const filtered = useMemo(() => {
    let items = [...employees]
    if (search) { const q = search.toLowerCase(); items = items.filter(e => e.name.toLowerCase().includes(q)) }
    if (deptFilter !== 'all') items = items.filter(e => e.department === deptFilter)
    if (branchFilter !== 'all') items = items.filter(e => e.branch === branchFilter)
    if (statusFilter !== 'all') items = items.filter(e => e.status === statusFilter)
    items.sort((a, b) => {
      if (sortKey === 'branch')       return a.branch.localeCompare(b.branch)
      if (sortKey === 'dept')         return a.department.localeCompare(b.department)
      if (sortKey === 'tenure_desc')  return tenureMonths(b.startDate) - tenureMonths(a.startDate)
      return a.name.localeCompare(b.name, 'th')
    })
    return items
  }, [employees, search, deptFilter, branchFilter, statusFilter, sortKey])

  function setExportEndYear(y: number) {
    setExportEY(y)
    if (y < exportSY || (y === exportSY && exportEM < exportSM)) setExportEM(exportSM)
  }

  function exportDateRange() {
    const start = `${exportSY}-${String(exportSM + 1).padStart(2, '0')}-01`
    const end   = `${exportEY}-${String(exportEM + 1).padStart(2, '0')}-31`
    return { start, end }
  }

  async function handleDownload() {
    setDownloading(true); setDlDone(false)
    const { start, end } = exportDateRange()
    if (exportFmt === 'csv') await exportRawEmployees(start, end)
    else await exportEmployeesXlsx(start, end)
    setDownloading(false); setDlDone(true)
    setTimeout(() => setDlDone(false), 1800)
  }

  const chartData = {
    labels: tenureDist.map(b => b.label),
    datasets: [{ data: tenureDist.map(b => b.count), backgroundColor: p.primary, borderRadius: 4, barPercentage: 0.65 }],
  }
  const chartOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: p.tooltipBg, titleColor: p.tooltipText, bodyColor: p.tooltipText, padding: 10,
        callbacks: { label: (ctx: TooltipItem<'bar'>) => ` ${ctx.parsed.x ?? 0} people` },
      },
    },
    scales: {
      x: {
        ticks: { color: p.axisText, font: { size: 11 }, stepSize: 1 },
        grid: { color: 'transparent' }, border: { display: false },
      },
      y: {
        ticks: { color: p.axisText, font: { size: 12 } },
        grid: { display: false }, border: { display: false },
      },
    },
  }

  const selStyle: React.CSSProperties = {
    padding: '9px 14px', borderRadius: 6, fontSize: 13,
    background: 'var(--input-bg)', color: 'var(--text-primary)',
    border: '1px solid var(--input-border)', cursor: 'pointer',
    fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
  }

  const smSelStyle: React.CSSProperties = {
    appearance: 'none', WebkitAppearance: 'none',
    padding: '5px 26px 5px 10px', fontSize: 11, fontWeight: 500,
    color: 'var(--text-primary)', background: 'var(--card-bg)',
    border: '1px solid var(--border-subtle)', borderRadius: 8, cursor: 'pointer',
    fontFamily: "'Balto','DM Sans',sans-serif",
  }

  const MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  function CoverageCell({ status }: { status: 'covered' | 'flex' | 'gap' }) {
    if (status === 'covered') return <span style={{ fontSize: 13, color: '#16A34A', fontWeight: 600 }}>✓</span>
    if (status === 'flex') return <span style={{ fontSize: 11, color: '#D97706', fontWeight: 500 }}>flex</span>
    return <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>—</span>
  }

  return (
    <>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Employees</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>จัดการทีมงาน Brookie Brew · {employees.length} คน</p>
        </div>
        <button
          onClick={() => { if (!exportOpen) setDlDone(false); setExportOpen(v => !v) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
            background: exportOpen ? 'var(--text-primary)' : 'var(--card-bg)',
            color: exportOpen ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)', borderRadius: 8,
            boxShadow: 'var(--card-shadow)', transition: 'all 0.15s',
            fontFamily: "'Balto','DM Sans',sans-serif",
          }}
        >
          <Download size={13} />
          Export
        </button>
      </div>

      {/* Export panel */}
      {exportOpen && (
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto','DM Sans','Sarabun',sans-serif" }}>Export Data</span>
            <button onClick={() => setExportOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 0, color: 'var(--text-muted)' }}>
              <X size={14} />
            </button>
          </div>
          <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Date range */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 84, flexShrink: 0 }}>Start date</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ position: 'relative' }}>
                  <select value={exportSM} onChange={e => setExportSM(Number(e.target.value))} style={smSelStyle}>
                    {MONTHS_EN.map((m, i) => <option key={i} value={i}>{m}</option>)}
                  </select>
                  <div style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
                <div style={{ position: 'relative' }}>
                  <select value={exportSY} onChange={e => { setExportSY(Number(e.target.value)); setExportEndYear(Number(e.target.value)) }} style={smSelStyle}>
                    {[2024, 2025, 2026].map(yr => <option key={yr} value={yr}>{yr}</option>)}
                  </select>
                  <div style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>→</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ position: 'relative' }}>
                  <select value={exportEM} onChange={e => setExportEM(Number(e.target.value))} style={smSelStyle}>
                    {MONTHS_EN.map((m, i) => <option key={i} value={i} disabled={exportEY === exportSY && i < exportSM}>{m}</option>)}
                  </select>
                  <div style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
                <div style={{ position: 'relative' }}>
                  <select value={exportEY} onChange={e => setExportEndYear(Number(e.target.value))} style={smSelStyle}>
                    {[2024, 2025, 2026].map(yr => <option key={yr} value={yr} disabled={yr < exportSY}>{yr}</option>)}
                  </select>
                  <div style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>
                {(exportEY - exportSY) * 12 + (exportEM - exportSM) + 1} months
              </span>
            </div>
            {/* Format + Download */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingTop: 4, borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', border: '1px solid var(--border-subtle)', borderRadius: 8, overflow: 'hidden' }}>
                {(['csv', 'xlsx'] as const).map((fmt, i) => (
                  <button key={fmt} onClick={() => setExportFmt(fmt)}
                    style={{
                      padding: '6px 14px', fontSize: 11, fontWeight: 500, cursor: 'pointer',
                      borderLeft: i > 0 ? '1px solid var(--border-subtle)' : 'none', border: 'none',
                      background: exportFmt === fmt ? 'var(--text-primary)' : 'transparent',
                      color: exportFmt === fmt ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-secondary)',
                      textTransform: 'uppercase' as const, letterSpacing: '0.04em',
                      fontFamily: "'Balto','DM Sans',sans-serif", transition: 'all 0.15s',
                    }}>
                    {fmt}
                  </button>
                ))}
              </div>
              <button onClick={handleDownload} disabled={downloading}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 18px', fontSize: 12, fontWeight: 500,
                  background: dlDone ? 'rgba(34,197,94,0.12)' : downloading ? 'var(--bar-track)' : 'linear-gradient(180deg,#2c2c2c 0%,#000 100%)',
                  color: dlDone ? '#16A34A' : downloading ? 'var(--text-secondary)' : '#f9f4ee',
                  border: dlDone ? '1px solid rgba(34,197,94,0.3)' : 'none',
                  borderRadius: 8, cursor: downloading ? 'default' : 'pointer',
                  fontFamily: "'Balto','DM Sans',sans-serif",
                  boxShadow: dlDone || downloading ? 'none' : '0 2px 8px rgba(0,0,0,0.28)',
                  transition: 'all 0.2s', minWidth: 140,
                }}>
                {dlDone
                  ? <><Check size={13} /> Downloaded</>
                  : downloading ? 'Generating...'
                  : <><Download size={13} /> Download {exportFmt.toUpperCase()}</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(3,1fr)' : md ? 'repeat(3,1fr)' : 'repeat(2,1fr)', gap: 12 }}>
        {[
          { label: 'Total Staff',     value: String(employees.length),                                        sub: `${branches.length} branches` },
          { label: 'Full-time',       value: String(employees.filter(e => e.status === 'active').length),     sub: '40h / week' },
          { label: 'Part-time',       value: String(employees.filter(e => e.status === 'part_time').length),  sub: '20–24h / week' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 18px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, letterSpacing: '0.02em' }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <input
          className="bk-input"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name…"
          style={{ width: 180, padding: '9px 14px', fontSize: 13 }}
        />
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value as Dept)} style={selStyle}>
          <option value="all">All Departments</option>
          {Object.entries(DEPT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} style={selStyle}>
          <option value="all">All Branches</option>
          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          <option value="all_hq">HQ / All</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as EmpStatus)} style={selStyle}>
          <option value="all">All Types</option>
          <option value="active">Full-time</option>
          <option value="part_time">Part-time</option>
        </select>
        <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)} style={{ ...selStyle, marginLeft: 'auto' }}>
          <option value="name">Name A→Z</option>
          <option value="branch">Branch</option>
          <option value="dept">Department</option>
          <option value="tenure_desc">Tenure ↓</option>
        </select>
      </div>

      {/* Roster Table */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Roster</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 10 }}>{filtered.length} of {employees.length}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 620 }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['Name', 'Dept', 'Branch', 'Shift', 'Tenure', 'Type', ''].map(h => (
                  <th key={h} style={{ padding: '10px 20px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp, idx) => {
                const ss = STATUS_STYLE[emp.status]
                const tm = tenureMonths(emp.startDate)
                const isNewHire = tm < 6
                return (
                  <tr key={emp.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                    <td style={{ padding: '11px 20px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{emp.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, textTransform: 'capitalize' }}>{emp.role}</div>
                    </td>
                    <td style={{ padding: '11px 20px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{DEPT_LABEL[emp.department]??emp.department}</td>
                    <td style={{ padding: '11px 20px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{BRANCH_NAME[emp.branch]??emp.branch}</td>
                    <td style={{ padding: '11px 20px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{SHIFT_LABEL[emp.shift]??emp.shift}</td>
                    <td style={{ padding: '11px 20px', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: isNewHire ? '#D97706' : 'var(--text-primary)' }}>{fmtTenure(tm)}</span>
                      {isNewHire && <span style={{ fontSize: 10, color: '#D97706', marginLeft: 4 }}>new</span>}
                    </td>
                    <td style={{ padding: '11px 20px' }}>
                      <span style={{ fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 4, background: ss.bg, color: ss.color, border: `1px solid ${ss.border}`, whiteSpace: 'nowrap' }}>{ss.label}</span>
                    </td>
                    <td style={{ padding: '8px 16px' }}>
                      <button onClick={() => setCardEmployee(emp)} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 5, border: '1px solid var(--border-subtle)', background: 'var(--page-bg)', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: "'Balto','DM Sans',sans-serif", whiteSpace: 'nowrap' as const }}>ID</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Branch Staffing + Tenure Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? '1fr 1fr' : '1fr', gap: 16 }}>

        {/* Branch Staffing */}
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 14px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Branch Coverage</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['Branch', 'Staff', 'Morning', 'Afternoon'].map(h => (
                  <th key={h} style={{ padding: '8px 16px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {branchStaffing.map((b, idx) => (
                <tr key={b.id} style={{ borderBottom: idx < branchStaffing.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                  <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{b.name}</td>
                  <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{b.staffCount}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'center' }}><CoverageCell status={b.morning} /></td>
                  <td style={{ padding: '10px 16px', textAlign: 'center' }}><CoverageCell status={b.afternoon} /></td>
                </tr>
              ))}
              <tr style={{ background: 'var(--table-header-bg)' }}>
                <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>HQ / All</td>
                <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{employees.filter(e => e.branch === 'all').length}</td>
                <td colSpan={2} style={{ padding: '10px 16px', fontSize: 11, color: 'var(--text-muted)' }}>management + admin</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tenure Distribution */}
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 20 }}>Tenure Distribution</div>
          <div style={{ height: 200 }}>
            <Bar key={theme} data={chartData} options={chartOptions} />
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {tenureDist.map(b => (
              <div key={b.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{b.count}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{b.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
    {cardEmployee && <EmployeeCard employee={cardEmployee} onClose={() => setCardEmployee(null)} />}
    </>
  )
}
