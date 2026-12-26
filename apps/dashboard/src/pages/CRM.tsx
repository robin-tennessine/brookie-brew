import { useState, useMemo, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { memberAcquisition, topMembers as mockTopMembers, crmTierStats, crmLifecycle } from '../mock/data'
import { fetchCrmSummary, fetchMembers, type Member, type CrmSummary } from '../api/services'
import { exportRawMembers, exportMembersXlsx } from '../api/exports'
import { Download, Check, X, ChevronDown } from 'lucide-react'
import MemberCard from '../components/MemberCard'
import { useTheme, getChartPalette } from '../context/ThemeContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

type Period = 'week' | 'month' | 'quarter' | 'year' | 'custom'
type LifecycleFilter = 'all' | 'new' | 'active' | 'at_risk' | 'churned'
type TierFilter = 'all' | 'gold' | 'silver' | 'bronze'

const TIER_HEX: Record<string, string> = {
  gold: '#c8a97e', silver: '#94a3b8', bronze: '#cd7f32',
}

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  active:  { label: 'Active',   color: '#4a7a52', bg: 'rgba(74,122,82,0.08)',   border: 'rgba(74,122,82,0.22)'   },
  at_risk: { label: 'At-risk',  color: '#7a6040', bg: 'rgba(122,96,64,0.08)',   border: 'rgba(122,96,64,0.22)'   },
  new:     { label: 'New',      color: '#4a6080', bg: 'rgba(74,96,128,0.08)',   border: 'rgba(74,96,128,0.22)'   },
  churned: { label: 'Churned',  color: '#7a4a4a', bg: 'rgba(122,74,74,0.08)',   border: 'rgba(122,74,74,0.22)'   },
}

const LIFECYCLE_CFG: Record<string, { label: string; color: string }> = {
  new:     { label: 'New',     color: '#4a6080' },
  active:  { label: 'Active',  color: '#4a7a52' },
  atRisk:  { label: 'At-risk', color: '#7a6040' },
  churned: { label: 'Churned', color: '#7a4a4a' },
}

const LIFECYCLE_TIPS: Record<string, string> = {
  new:     'Members who registered within the last 30 days.',
  active:  'Members who made a visit within the last 30 days.',
  atRisk:  'Members with no visit for 60–90 days. Consider re-engagement campaigns.',
  churned: 'Members with no visit for over 90 days. May benefit from a win-back offer.',
}

const TIER_TIPS: Record<string, string> = {
  gold:   'Top tier. Earned after ฿20,000+ in lifetime spending. Top 15.7% of Brookie Friends.',
  silver: 'Mid tier. Earned after ฿8,000+ in lifetime spending. 31.6% of Brookie Friends.',
  bronze: 'Entry level. All new Brookie Friend members start here. 52.7% of members.',
}

const MONTH_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const MONTH_TH = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

function InfoTip({ text }: { text: string }) {
  const [show, setShow] = useState(false)
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: 4 }}>
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        style={{
          width: 14, height: 14, borderRadius: '50%',
          background: 'var(--bar-track)', border: '1px solid var(--border-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'help', fontSize: 9, color: 'var(--text-muted)',
          fontWeight: 700, padding: 0, lineHeight: 1, flexShrink: 0,
        }}
      >
        i
      </button>
      {show && (
        <div style={{
          position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%',
          transform: 'translateX(-50%)',
          width: 196, background: 'var(--card-bg)',
          border: 'var(--card-border)', borderRadius: 8,
          boxShadow: '0 4px 20px rgba(0,0,0,0.14)',
          padding: '8px 12px', fontSize: 11, color: 'var(--text-secondary)',
          lineHeight: 1.6, zIndex: 200, pointerEvents: 'none',
          whiteSpace: 'normal', textAlign: 'left',
        }}>
          {text}
        </div>
      )}
    </span>
  )
}

export default function CRM() {
  const { theme } = useTheme()
  const p = getChartPalette(theme)
  const { width } = useBreakpoint()
  const md = width >= 768
  const lg = width >= 1024
  const activePillTxt = theme === 'dark' ? '#0d0b09' : '#f9f4ee'
  const cardBorderColor = theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(220,214,207,0.7)'

  const [period, setPeriod] = useState<Period>('year')
  const [customSM, setCustomSM] = useState(0)
  const [customEM, setCustomEM] = useState(11)
  const [lifecycleFilter, setLifecycleFilter] = useState<LifecycleFilter>('all')
  const [tierFilter, setTierFilter] = useState<TierFilter>('all')
  const [exportOpen, setExportOpen] = useState(false)
  const [exportSY,   setExportSY]   = useState(2026)
  const [exportSM,   setExportSM]   = useState(0)
  const [exportEY,   setExportEY]   = useState(2026)
  const [exportEM,   setExportEM]   = useState(11)
  const [exportFmt, setExportFmt] = useState<'csv' | 'xlsx'>('csv')
  const [downloading, setDownloading] = useState(false)
  const [dlDone, setDlDone] = useState(false)
  const [cardMember, setCardMember] = useState<Member | null>(null)

  const [members,    setMembers]    = useState<Member[]>(
    mockTopMembers.map(m => ({
      id: m.id, name: m.name, email: null, phone: null,
      tier: m.tier, points: m.points, totalSpend: m.totalSpend,
      visitCount: m.visits, lifecycleStatus: m.status,
      joinedAt: m.joinDate, lastVisit: m.lastVisit,
    }))
  )
  const [crmSummary, setCrmSummary] = useState<CrmSummary | null>(null)

  useEffect(() => {
    fetchCrmSummary().then(setCrmSummary).catch(() => {})
  }, [])

  useEffect(() => {
    const params = {
      tier:      tierFilter !== 'all' ? tierFilter : undefined,
      lifecycle: lifecycleFilter !== 'all' ? lifecycleFilter : undefined,
      limit: 50,
    }
    fetchMembers(params).then(r => setMembers(r.data)).catch(() => {})
  }, [tierFilter, lifecycleFilter])

  const periodMonths = useMemo<number[]>(() => {
    if (period === 'month' || period === 'week') return [11]
    if (period === 'quarter') return [9, 10, 11]
    if (period === 'year') return MONTH_TH.map((_, i) => i)
    const out: number[] = []
    for (let m = customSM; m <= customEM; m++) out.push(m)
    return out
  }, [period, customSM, customEM])

  const periodLabel = useMemo(() => {
    if (period === 'week') return '22 Nov – 22 Dec 2026'
    if (period === 'month') return 'December 2026'
    if (period === 'quarter') return 'Q4 2026 · Oct – Dec'
    if (period === 'year') return '2026 · Full Year'
    return `${MONTH_EN[customSM]} – ${MONTH_EN[customEM]} 2026`
  }, [period, customSM, customEM])

  const kpis = useMemo(() => {
    const newSum   = periodMonths.reduce((s, i) => s + memberAcquisition[i].new,     0)
    const churnSum = periodMonths.reduce((s, i) => s + memberAcquisition[i].churned, 0)
    const netGrowth = newSum - churnSum
    const retentionRate = newSum > 0 ? ((1 - churnSum / newSum) * 100).toFixed(1) : '—'
    const totalMembers = crmSummary?.totalMembers ?? crmTierStats.reduce((s, t) => s + t.count, 0)
    const avgPoints = Math.round(crmTierStats.reduce((s, t) => s + t.count * t.avgPoints, 0) / crmTierStats.reduce((s, t) => s + t.count, 0))
    return { newSum, churnSum, netGrowth, retentionRate, totalMembers, avgPoints }
  }, [periodMonths, crmSummary])

  const acqData = useMemo(() => ({
    labels: periodMonths.map(i => MONTH_TH[i]),
    datasets: [
      {
        label: 'New',
        data: periodMonths.map(i => memberAcquisition[i].new),
        backgroundColor: p.primary, borderRadius: 3,
        maxBarThickness: periodMonths.length <= 3 ? 36 : 14,
      },
      {
        label: 'Churned',
        data: periodMonths.map(i => memberAcquisition[i].churned),
        backgroundColor: p.secondary, borderRadius: 3,
        maxBarThickness: periodMonths.length <= 3 ? 36 : 14,
      },
    ],
  }), [periodMonths, p])

  const acqOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' as const, labels: { color: p.legendText, font: { size: 11 }, boxWidth: 10, padding: 16 } },
      tooltip: { backgroundColor: p.tooltipBg, titleColor: p.tooltipText, bodyColor: p.tooltipText, padding: 10 },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: p.axisText, font: { size: 11 } } },
      y: { grid: { display: false }, border: { display: false }, ticks: { color: p.axisText, font: { size: 11 } } },
    },
  }), [p])

  const filteredMembers = useMemo(() => members.filter(m => {
    if (tierFilter !== 'all' && m.tier !== tierFilter) return false
    if (lifecycleFilter !== 'all' && m.lifecycleStatus !== lifecycleFilter) return false
    return true
  }), [members, tierFilter, lifecycleFilter])

  const isFiltered = period !== 'year' || lifecycleFilter !== 'all' || tierFilter !== 'all'

  function handleReset() {
    setPeriod('year')
    setCustomSM(0); setCustomEM(11)
    setLifecycleFilter('all'); setTierFilter('all')
  }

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
    if (exportFmt === 'csv') await exportRawMembers(start, end)
    else await exportMembersXlsx(start, end)
    setDownloading(false); setDlDone(true)
    setTimeout(() => setDlDone(false), 1800)
  }

  function pill(active: boolean) {
    return {
      padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500,
      cursor: 'pointer', border: 'none',
      fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
      background: active ? 'var(--text-primary)' : 'transparent',
      color: active ? activePillTxt : 'var(--text-secondary)',
      transition: 'all 0.15s',
    }
  }

  const smSelStyle: React.CSSProperties = {
    appearance: 'none', WebkitAppearance: 'none',
    padding: '5px 26px 5px 10px', fontSize: 11, fontWeight: 500,
    color: 'var(--text-primary)', background: 'var(--card-bg)',
    border: '1px solid var(--border-subtle)', borderRadius: 8, cursor: 'pointer',
    fontFamily: "'Balto','DM Sans',sans-serif",
  }

  return (
    <>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            Brookie Friend
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>CRM & Loyalty Program · 25 ฿ = 1 Point</p>
        </div>
        <button
          onClick={() => { if (!exportOpen) setDlDone(false); setExportOpen(v => !v) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
            background: exportOpen ? 'var(--text-primary)' : 'var(--card-bg)',
            color: exportOpen ? activePillTxt : 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)', borderRadius: 8,
            boxShadow: 'var(--card-shadow)', transition: 'all 0.15s',
            fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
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
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 84, flexShrink: 0 }}>Joined date</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ position: 'relative' }}>
                  <select value={exportSM} onChange={e => setExportSM(Number(e.target.value))} style={smSelStyle}>
                    {MONTH_EN.map((m, i) => <option key={i} value={i}>{m}</option>)}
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
                    {MONTH_EN.map((m, i) => <option key={i} value={i} disabled={exportEY === exportSY && i < exportSM}>{m}</option>)}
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
                    style={{ ...pill(exportFmt === fmt), borderLeft: i > 0 ? '1px solid var(--border-subtle)' : 'none', padding: '6px 14px', fontSize: 11 }}>
                    {fmt}
                  </button>
                ))}
              </div>
              <button onClick={handleDownload} disabled={downloading}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 18px', fontSize: 12, fontWeight: 500,
                  background: dlDone ? 'rgba(200,169,126,0.15)' : downloading ? 'var(--bar-track)' : 'linear-gradient(180deg,#2c2c2c 0%,#000 100%)',
                  color: dlDone ? '#c8a97e' : downloading ? 'var(--text-secondary)' : '#f9f4ee',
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

      {/* Filter bar */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>

        <div style={{ display: 'flex', gap: 2, background: 'var(--bar-track)', borderRadius: 8, padding: 2 }}>
          {(['week', 'month', 'quarter', 'year', 'custom'] as Period[]).map(pp => (
            <button key={pp} onClick={() => setPeriod(pp)} style={pill(period === pp)}>
              {pp === 'week' ? 'Week' : pp === 'month' ? 'Month' : pp === 'quarter' ? 'Quarter' : pp === 'year' ? 'Year' : 'Custom'}
            </button>
          ))}
        </div>

        {period === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <select value={customSM} onChange={e => setCustomSM(Number(e.target.value))} className="bk-input" style={{ width: 110, padding: '5px 10px', fontSize: 12 }}>
              {MONTH_EN.map((m, i) => <option key={m} value={i}>{m} 2026</option>)}
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>–</span>
            <select value={customEM} onChange={e => setCustomEM(Number(e.target.value))} className="bk-input" style={{ width: 110, padding: '5px 10px', fontSize: 12 }}>
              {MONTH_EN.map((m, i) => <option key={m} value={i} disabled={i < customSM}>{m} 2026</option>)}
            </select>
          </div>
        )}

        <div style={{ width: 1, height: 20, background: 'var(--border-subtle)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Status</span>
          {(['all', 'new', 'active', 'at_risk', 'churned'] as LifecycleFilter[]).map(lf => {
            const cfg = lf !== 'all' ? STATUS_CFG[lf] : null
            const isActive = lifecycleFilter === lf
            return (
              <button
                key={lf}
                onClick={() => setLifecycleFilter(lf)}
                style={{
                  padding: '4px 10px', borderRadius: 5, fontSize: 11, fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                  fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
                  background: isActive ? (lf === 'all' ? 'var(--text-primary)' : cfg!.bg) : 'transparent',
                  color:      isActive ? (lf === 'all' ? activePillTxt : cfg!.color) : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? (lf === 'all' ? 'var(--text-primary)' : cfg!.border) : 'var(--border-subtle)'}`,
                }}
              >
                {lf === 'all' ? 'All' : lf === 'at_risk' ? 'At-risk' : lf.charAt(0).toUpperCase() + lf.slice(1)}
              </button>
            )
          })}
        </div>

        <div style={{ width: 1, height: 20, background: 'var(--border-subtle)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tier</span>
          {(['all', 'gold', 'silver', 'bronze'] as TierFilter[]).map(tf => {
            const isActive = tierFilter === tf
            const hex = tf !== 'all' ? TIER_HEX[tf] : null
            return (
              <button
                key={tf}
                onClick={() => setTierFilter(tf)}
                style={{
                  padding: '4px 10px', borderRadius: 5, fontSize: 11, fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                  fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
                  background: isActive ? (tf === 'all' ? 'var(--text-primary)' : hex! + '25') : 'transparent',
                  color:      isActive ? (tf === 'all' ? activePillTxt : hex!) : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? (tf === 'all' ? 'var(--text-primary)' : hex! + '88') : 'var(--border-subtle)'}`,
                }}
              >
                {tf.charAt(0).toUpperCase() + tf.slice(1)}
              </button>
            )
          })}
        </div>

        {isFiltered && (
          <>
            <div style={{ width: 1, height: 20, background: 'var(--border-subtle)' }} />
            <button onClick={handleReset} style={{ padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer', background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
              Reset
            </button>
          </>
        )}
      </div>

      {/* Date context */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 10, boxShadow: 'var(--card-shadow)', padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-primary)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Showing data for</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{periodLabel}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>· {kpis.totalMembers.toLocaleString()} total members</span>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(4,1fr)' : 'repeat(2,1fr)', gap: 14 }}>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>Total Members</span>
            <InfoTip text="All registered Brookie Friend members across all tiers and lifecycle stages." />
          </div>
          <div style={{ fontSize: 28, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            {kpis.totalMembers.toLocaleString()}
          </div>
          <div style={{ fontSize: 11, color: kpis.netGrowth >= 0 ? '#4a7a52' : '#7a4a4a', marginTop: 4 }}>
            {kpis.netGrowth >= 0 ? '+' : ''}{kpis.netGrowth} net this period
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>New Members</span>
            <InfoTip text="Newly registered Brookie Friend members during the selected period." />
          </div>
          <div style={{ fontSize: 28, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            {kpis.newSum.toLocaleString()}
          </div>
          <div style={{ fontSize: 11, color: '#7a4a4a', marginTop: 4 }}>−{kpis.churnSum} churned this period</div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>Retention Rate</span>
            <InfoTip text="Percentage of period signups who did not churn. Formula: (1 − churned ÷ new) × 100." />
          </div>
          <div style={{ fontSize: 28, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            {kpis.retentionRate}%
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>of period signups retained</div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.02em' }}>Avg Brookie Points</span>
            <InfoTip text="Average point balance across all members. 25 ฿ spent = 1 Brookie Point. Redeemable for drinks and merchandise." />
          </div>
          <div style={{ fontSize: 28, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            {kpis.avgPoints.toLocaleString()}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>pts per member</div>
        </div>

      </div>

      {/* Lifecycle + Acquisition */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? '1fr 1.6fr' : '1fr', gap: 14 }}>

        {/* Lifecycle */}
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
            <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Member Lifecycle</span>
            <InfoTip text="All members segmented by recency of their last visit. Hover over each stage for the definition." />
          </div>

          <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', height: 20, marginBottom: 20 }}>
            {Object.entries(crmLifecycle).map(([key, val]) => {
              const cfg = LIFECYCLE_CFG[key]
              return (
                <div
                  key={key}
                  title={`${cfg.label}: ${val.count.toLocaleString()} (${val.pct}%)`}
                  style={{ width: `${val.pct}%`, background: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: '#fff', fontWeight: 700, overflow: 'hidden', whiteSpace: 'nowrap' }}
                >
                  {val.pct > 15 ? `${cfg.label} ${val.pct}%` : val.pct > 8 ? `${val.pct}%` : ''}
                </div>
              )
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {Object.entries(crmLifecycle).map(([key, val]) => {
              const cfg = LIFECYCLE_CFG[key]
              return (
                <div key={key} style={{ borderRadius: 8, padding: '12px 14px', background: cfg.color + '12', border: `1px solid ${cfg.color}22` }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: cfg.color, letterSpacing: '0.04em' }}>
                      {cfg.label.toUpperCase()}
                    </span>
                    <InfoTip text={LIFECYCLE_TIPS[key]} />
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 500, color: cfg.color, letterSpacing: '-0.02em', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif", lineHeight: 1.1 }}>
                    {val.count.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{val.pct}% of total</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Acquisition chart */}
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '24px' }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Member Acquisition</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 20 }}>สมาชิกใหม่ vs ยกเลิก</div>
          <div style={{ height: 240 }}><Bar data={acqData} options={acqOptions} /></div>
        </div>

      </div>

      {/* Tier cards */}
      <div>
        <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif", marginBottom: 12 }}>
          Tier Breakdown
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(3,1fr)' : md ? 'repeat(2,1fr)' : '1fr', gap: 14 }}>
          {crmTierStats.map(t => {
            const color = TIER_HEX[t.tier]
            return (
              <div
                key={t.tier}
                style={{
                  background: 'var(--card-bg)',
                  borderRight: `1px solid ${cardBorderColor}`,
                  borderBottom: `1px solid ${cardBorderColor}`,
                  borderLeft: `1px solid ${cardBorderColor}`,
                  borderTop: `4px solid ${color}`,
                  borderRadius: 12,
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div style={{ padding: '20px 24px' }}>

                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color, letterSpacing: '0.1em' }}>
                      {t.tier.toUpperCase()}
                    </span>
                    <InfoTip text={TIER_TIPS[t.tier]} />
                  </div>

                  <div style={{ fontSize: 38, fontWeight: 600, color, letterSpacing: '-0.03em', lineHeight: 1, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
                    {t.count.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, marginBottom: 20 }}>Brookie Friends</div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg spend</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>฿{t.avgSpend.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg points</span>
                      <span style={{ fontSize: 14, fontWeight: 500, color }}>
                        {t.avgPoints.toLocaleString()} <span style={{ fontSize: 11, fontWeight: 400 }}>pts</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: 10, color, background: color + '14', border: `1px solid ${color}30`, borderRadius: 4, padding: '4px 8px', display: 'inline-block', marginBottom: 14 }}>
                    {t.minSpend > 0 ? `Entry: ฿${t.minSpend.toLocaleString()}+ lifetime spend` : 'Entry level · All new members'}
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Share of members</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color }}>{t.pct}%</span>
                    </div>
                    <div style={{ height: 3, background: 'var(--bar-track)', borderRadius: 99 }}>
                      <div style={{ height: '100%', width: `${t.pct}%`, background: color, borderRadius: 99 }} />
                    </div>
                  </div>

                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top members table */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Top Members</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            {filteredMembers.length < members.length
              ? `Showing ${filteredMembers.length} of ${members.length} members`
              : 'สมาชิกที่มียอดใช้จ่ายสูงสุด'}
          </div>
        </div>
        {filteredMembers.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            No members match the current filters.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['ชื่อ', 'Tier', 'Status', 'Total Spend', 'Visits', 'Brookie Points', 'Last Visit', ''].map(h => (
                  <th key={h} style={{ padding: '10px 24px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((m, i) => {
                const sc = STATUS_CFG[m.lifecycleStatus] ?? STATUS_CFG.active
                return (
                  <tr key={m.id} style={{ borderBottom: i < filteredMembers.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                    <td style={{ padding: '12px 24px', fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{m.name}</td>
                    <td style={{ padding: '12px 24px' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, letterSpacing: '0.08em', color: TIER_HEX[m.tier], background: TIER_HEX[m.tier] + '18', border: `1px solid ${TIER_HEX[m.tier]}55` }}>
                        {m.tier.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px 24px' }}>
                      <span style={{ fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 4, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                        {sc.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 24px', fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>฿{m.totalSpend.toLocaleString()}</td>
                    <td style={{ padding: '12px 24px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.visitCount}</td>
                    <td style={{ padding: '12px 24px' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: TIER_HEX[m.tier] }}>{m.points.toLocaleString()}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 3 }}>pts</span>
                    </td>
                    <td style={{ padding: '12px 24px', fontSize: 12, color: 'var(--text-secondary)' }}>
                      {m.lastVisit ? new Date(m.lastVisit).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                    </td>
                    <td style={{ padding: '8px 16px' }}>
                      <button onClick={() => setCardMember(m)} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 5, border: '1px solid var(--border-subtle)', background: 'var(--page-bg)', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: "'Balto','DM Sans',sans-serif", whiteSpace: 'nowrap' as const }}>ID</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

    </div>
    {cardMember && <MemberCard member={cardMember} onClose={() => setCardMember(null)} />}
    </>
  )
}
