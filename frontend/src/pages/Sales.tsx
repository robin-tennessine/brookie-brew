import { useState, useMemo, useEffect } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  LineElement, PointElement, BarElement, Tooltip,
} from 'chart.js'
import { ChevronDown, Info, X, GitCompareArrows, Download, Check } from 'lucide-react'
import {
  salesByYear as mockSalesByYear, products, channelBreakdown, paymentBreakdown,
  branches as mockBranches, trafficMatrix, weeklyTraffic,
} from '../mock/data'
import { fetchBranches, fetchRevenue, type Branch, type MonthData } from '../api/services'
import { exportSalesCsv, exportSalesXlsx } from '../api/exports'
import { useTheme, getChartPalette } from '../context/ThemeContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, BarElement, Tooltip)

type Period          = 'week' | 'month' | 'quarter' | 'year' | 'custom'
type Group           = 'all' | 'drinks' | 'food' | 'bakery' | 'merch'
type Channel         = 'all' | 'instore' | 'delivery' | 'online'
type Payment         = 'all' | 'cash' | 'qr' | 'card' | 'ewallet' | 'cod'
type ChannelPanelTab = 'channel' | 'payment'
type TimeSlot        = 'all' | 'morning' | 'midday' | 'afternoon' | 'evening'

const MONTHS = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']
const YEARS  = [2024, 2025, 2026]

const TIME_RANGE: Record<TimeSlot, [number, number]> = {
  all:[0,13], morning:[0,3], midday:[4,6], afternoon:[7,10], evening:[11,13],
}
const GROUP_LABEL: Record<Group, string> = {
  all:'All', drinks:'Drinks', food:'Food', bakery:'Bakery', merch:'Merchandise',
}
const SUB_CATS: Partial<Record<Group, Record<string, string>>> = {
  drinks: { all:'All drinks', espresso:'Espresso', iced_cold:'Iced & Cold Brew', matcha_tea:'Matcha & Tea', frappe:'Frappe', smoothies:'Smoothies' },
  food:   { all:'All food', brunch:'Brunch', salads_bowls:'Salads & Bowls', sandwiches:'Sandwiches' },
  bakery: { all:'All bakery', pastries:'Pastries', cakes_tarts:'Cakes & Tarts', cookies:'Cookies' },
  merch:  { all:'All merch', retail_coffee:'Retail Coffee', drinkware:'Drinkware', apparel:'Apparel', accessories:'Accessories' },
}
const CAT_LABEL: Record<string, string> = {
  espresso:'Espresso', iced_cold:'Iced & Cold Brew', matcha_tea:'Matcha & Tea', frappe:'Frappe', smoothies:'Smoothies',
  brunch:'Brunch', salads_bowls:'Salads & Bowls', sandwiches:'Sandwiches',
  pastries:'Pastries', cakes_tarts:'Cakes & Tarts', cookies:'Cookies',
  retail_coffee:'Retail Coffee', drinkware:'Drinkware', apparel:'Apparel', accessories:'Accessories',
}
const CHANNEL_FACTOR: Record<Channel, number> = { all:1, instore:0.45, delivery:0.35, online:0.20 }
const CHANNEL_LABEL: Record<Channel, string>  = { all:'All', instore:'In-Store', delivery:'Delivery', online:'Online' }

const SUB_CHANNELS: Record<Exclude<Channel,'all'>, { key: string; label: string; factor: number }[]> = {
  instore: [
    { key:'walkin',     label:'Walk-in',      factor:0.70 },
    { key:'grab_dinein',label:'Grab Dine-in', factor:0.22 },
    { key:'app_dinein', label:'App Dine-in',  factor:0.08 },
  ],
  delivery: [
    { key:'grab',       label:'Grab',         factor:0.48 },
    { key:'lineman',    label:'LINE MAN',      factor:0.32 },
    { key:'shopee_food',label:'Shopee Food',   factor:0.14 },
    { key:'foodpanda',  label:'FoodPanda',     factor:0.06 },
  ],
  online: [
    { key:'tiktok',     label:'TikTok Shop',   factor:0.35 },
    { key:'shopee',     label:'Shopee',        factor:0.28 },
    { key:'lazada',     label:'Lazada',        factor:0.20 },
    { key:'line_shop',  label:'LINE Shopping', factor:0.10 },
    { key:'website',    label:'Website',       factor:0.07 },
  ],
}

const PAYMENT_FACTOR: Record<Payment, number> = { all:1, cash:0.26, qr:0.38, card:0.22, ewallet:0.10, cod:0.04 }
const PAYMENT_LABEL: Record<Payment, string>  = {
  all:'All payments', cash:'Cash', qr:'QR Payment', card:'Credit / Debit', ewallet:'E-Wallet', cod:'Cash on Delivery',
}

const PERIOD_BADGE: Record<Period, string> = {
  week:'Week', month:'MTD', quarter:'QTD', year:'YTD', custom:'Custom',
}

const fmt    = (n: number) => n >= 1_000_000 ? `฿${(n/1_000_000).toFixed(2)}M` : `฿${n.toLocaleString()}`
const pctStr = (a: number, b: number) => `${a >= b ? '+' : ''}${Math.round((a-b)/b*100)}%`

interface ChartCfg {
  type: 'bar' | 'line'
  labels: string[]
  actual: (number | null)[]
  comparison: (number | null)[]
  forecast?: (number | null)[]
  title: string
  subtitle: string
  yTickFmt: (v: string | number) => string
  tooltipFmt: (n: number) => string
}

function getCustomRange(sy: number, sm: number, ey: number, em: number) {
  const out: { year: number; month: number }[] = []
  let y = sy, m = sm
  while (y < ey || (y === ey && m <= em)) {
    out.push({ year: y, month: m })
    if (++m > 11) { m = 0; y++ }
  }
  return out
}

function periodMonthsForYear(p: Exclude<Period,'custom'>): number[] {
  if (p === 'week' || p === 'month') return [11]
  if (p === 'quarter') return [9,10,11]
  return MONTHS.map((_,i) => i)
}

export default function Sales() {
  const { theme } = useTheme()
  const p = getChartPalette(theme)
  const { width } = useBreakpoint()
  const md = width >= 768
  const lg = width >= 1024

  const [selectedYear,    setSelectedYear]    = useState(2026)
  const [period,          setPeriod]           = useState<Period>('year')
  const [customSY,        setCustomSY]         = useState(2026)
  const [customSM,        setCustomSM]         = useState(0)
  const [customEY,        setCustomEY]         = useState(2026)
  const [customEM,        setCustomEM]         = useState(11)
  const [group,           setGroup]            = useState<Group>('all')
  const [subCategory,     setSubCategory]      = useState('all')
  const [channel,         setChannel]          = useState<Channel>('all')
  const [subChannel,      setSubChannel]       = useState('all')
  const [payment,         setPayment]          = useState<Payment>('all')
  const [branch,          setBranch]           = useState('all')
  const [channelPanelTab, setChannelPanelTab]  = useState<ChannelPanelTab>('channel')
  const [timeSlot,        setTimeSlot]         = useState<TimeSlot>('all')
  const [showComparison,  setShowComparison]   = useState(false)
  const [infoOpen,        setInfoOpen]         = useState(false)

  const [exportOpen,  setExportOpen]  = useState(false)
  const [exportSY,    setExportSY]    = useState(2026)
  const [exportSM,    setExportSM]    = useState(0)
  const [exportEY,    setExportEY]    = useState(2026)
  const [exportEM,    setExportEM]    = useState(11)
  const [exportFmt,   setExportFmt]   = useState<'csv' | 'xlsx'>('csv')
  const [downloading, setDownloading] = useState(false)
  const [dlDone,      setDlDone]      = useState(false)

  const [salesByYear, setSalesByYear] = useState<Record<number, MonthData[]>>(mockSalesByYear)
  const [branches,    setBranches]    = useState<Branch[]>(mockBranches)

  useEffect(() => {
    fetchBranches().then(setBranches).catch(() => {})
  }, [])

  useEffect(() => {
    Promise.all([2024, 2025, 2026].map(y => fetchRevenue(y, branch)))
      .then(([d2024, d2025, d2026]) => setSalesByYear({ 2024: d2024, 2025: d2025, 2026: d2026 }))
      .catch(() => {})
  }, [branch])

  const yearData  = salesByYear[selectedYear] ?? mockSalesByYear[selectedYear]
  const activeTxt = theme === 'dark' ? '#0d0b09' : '#f9f4ee'
  const compColor = theme === 'dark' ? 'rgba(200,169,126,0.45)' : 'rgba(0,0,0,0.22)'
  const is2026    = selectedYear === 2026

  const setCSY = (y: number) => {
    setCustomSY(y)
    if (y > customEY || (y === customEY && customSM > customEM)) {
      setCustomEY(y); setCustomEM(customSM)
    }
  }
  const setCSM = (m: number) => {
    setCustomSM(m)
    if (customSY === customEY && m > customEM) setCustomEM(m)
  }
  const setCEY = (y: number) => {
    setCustomEY(y)
    if (y < customSY || (y === customSY && customEM < customSM)) setCustomEM(customSM)
  }

  const periodDisplay = useMemo(() => {
    if (period === 'week')    return `สัปดาห์นี้ · 15–21 ธ.ค. ${selectedYear}`
    if (period === 'month')   return `ธ.ค. ${selectedYear}`
    if (period === 'quarter') return `Q4 · ต.ค.–ธ.ค. ${selectedYear}`
    if (period === 'year')    return `ม.ค.–ธ.ค. ${selectedYear}`
    if (customSY === customEY) return `${MONTHS[customSM]}–${MONTHS[customEM]} ${customSY}`
    return `${MONTHS[customSM]} ${customSY} – ${MONTHS[customEM]} ${customEY}`
  }, [period, selectedYear, customSY, customSM, customEY, customEM])

  const kpiVsLabel = period === 'custom'
    ? (customSY === customEY ? `vs ${customSY - 1}` : 'vs prior year')
    : `vs ${selectedYear - 1}`

  const hasFilters = period !== 'year' || group !== 'all' || channel !== 'all' || subChannel !== 'all' || payment !== 'all' || branch !== 'all' || showComparison

  function resetFilters() {
    setPeriod('year'); setGroup('all'); setSubCategory('all')
    setChannel('all'); setSubChannel('all'); setPayment('all'); setBranch('all')
    setCustomSY(2026); setCustomSM(0); setCustomEY(2026); setCustomEM(11)
    setShowComparison(false)
  }

  function openExportPanel() {
    if (period === 'custom') {
      setExportSY(customSY); setExportSM(customSM)
      setExportEY(customEY); setExportEM(customEM)
    } else {
      setExportSY(selectedYear); setExportSM(0)
      setExportEY(selectedYear); setExportEM(11)
    }
    setExportOpen(v => !v)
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
    setDownloading(true)
    const { start, end } = exportDateRange()
    if (exportFmt === 'csv') await exportSalesCsv(start, end)
    else await exportSalesXlsx(start, end)
    setDownloading(false)
    setDlDone(true)
    setTimeout(() => setDlDone(false), 1800)
  }

  const exportRange = getCustomRange(exportSY, exportSM, exportEY, exportEM)

  const kpis = useMemo(() => {
    let rev = 0, ord = 0, rLY = 0, oLY = 0
    if (period === 'custom') {
      const range = getCustomRange(customSY, customSM, customEY, customEM)
      for (const { year, month } of range) {
        const d = salesByYear[year]?.[month]
        if (!d) continue
        rev += d.revenue; ord += d.orders; rLY += d.revenueLY; oLY += d.ordersLY
      }
    } else {
      const months = periodMonthsForYear(period)
      const wf = period === 'week' ? 1/4.3 : 1
      rev  = months.reduce((s,i) => s + yearData[i].revenue,   0) * wf
      ord  = months.reduce((s,i) => s + yearData[i].orders,    0) * wf
      rLY  = months.reduce((s,i) => s + yearData[i].revenueLY, 0) * wf
      oLY  = months.reduce((s,i) => s + yearData[i].ordersLY,  0) * wf
      rev = Math.round(rev); ord = Math.round(ord)
      rLY = Math.round(rLY); oLY = Math.round(oLY)
    }
    const aov   = ord > 0 ? Math.round(rev / ord) : 0
    const aovLY = oLY > 0 ? Math.round(rLY / oLY) : 0
    return {
      revenue: rev, orders: ord, aov,
      revYoY: pctStr(rev, rLY), revPos: rev >= rLY,
      ordYoY: pctStr(ord, oLY), ordPos: ord >= oLY,
      aovYoY: pctStr(aov, aovLY), aovPos: aov >= aovLY,
    }
  }, [period, yearData, customSY, customSM, customEY, customEM])

  const filteredProducts = useMemo(() => {
    const chanFactor   = CHANNEL_FACTOR[channel]
    const subFactor    = channel !== 'all' && subChannel !== 'all'
      ? (SUB_CHANNELS[channel as Exclude<Channel,'all'>]?.find(s => s.key === subChannel)?.factor ?? 1)
      : 1
    const branchObj    = branch !== 'all' ? branches.find(b => b.id === branch) : null
    const branchFactor = branchObj ? branchObj.revenuePct / 100 : 1
    const payFactor    = PAYMENT_FACTOR[payment]
    const factor       = chanFactor * subFactor * branchFactor * payFactor
    return products
      .filter(prod => {
        if (group !== 'all' && prod.group !== group) return false
        if (subCategory !== 'all' && prod.category !== subCategory) return false
        return true
      })
      .map(prod => ({ ...prod, revenue: Math.round(prod.revenue * factor) }))
      .sort((a, b) => b.revenue - a.revenue)
  }, [group, subCategory, channel, subChannel, payment, branch])

  const groupBreakdown = useMemo(() => {
    const t: Record<string,number> = {}
    for (const prod of products) t[prod.group] = (t[prod.group]??0) + prod.revenue
    return (['drinks','food','bakery','merch'] as const)
      .map(g => ({ label: GROUP_LABEL[g], revenue: t[g]??0 }))
      .sort((a,b) => b.revenue - a.revenue)
  }, [])

  const drinkSubBreakdown = useMemo(() => {
    const t: Record<string,number> = {}
    for (const prod of products.filter(x => x.group === 'drinks'))
      t[prod.category] = (t[prod.category]??0) + prod.revenue
    return Object.entries(SUB_CATS.drinks!)
      .filter(([k]) => k !== 'all')
      .map(([cat,label]) => ({ label, revenue: t[cat]??0 }))
      .sort((a,b) => b.revenue - a.revenue)
  }, [])

  const totalGroupRev = groupBreakdown.reduce((s,g) => s + g.revenue, 0)
  const totalDrinkRev = drinkSubBreakdown.reduce((s,d) => s + d.revenue, 0)
  const maxGroup = groupBreakdown[0]?.revenue ?? 1

  const chartCfg = useMemo((): ChartCfg => {
    const mTickFmt = (v: string | number) => `${(Number(v)/1_000_000).toFixed(1)}M`
    const kTickFmt = (v: string | number) => `${Math.round(Number(v)/1000)}k`

    if (period === 'week') {
      const curRev = yearData[11].revenue  / 4.3
      const lyRev  = yearData[11].revenueLY / 4.3
      return {
        type:'bar', title:'Daily Revenue', subtitle:`15–21 ธ.ค. ${selectedYear}`,
        labels: weeklyTraffic.map(d => d.day),
        actual:     weeklyTraffic.map(d => Math.round(curRev * d.pct / 100)),
        comparison: weeklyTraffic.map(d => Math.round(lyRev  * d.pct / 100)),
        yTickFmt: kTickFmt, tooltipFmt: (n) => `฿${Math.round(n/1000)}k`,
      }
    }
    if (period === 'month') {
      const days = [7,7,7,7,3]
      return {
        type:'bar', title:'Weekly Revenue', subtitle:`ธ.ค. ${selectedYear}`,
        labels: ['1–7','8–14','15–21','22–28','29–31'].map(r => `${r} ธ.ค.`),
        actual:     days.map(d => Math.round(yearData[11].revenue   * d / 31)),
        comparison: days.map(d => Math.round(yearData[11].revenueLY * d / 31)),
        yTickFmt: mTickFmt, tooltipFmt: fmt,
      }
    }
    if (period === 'quarter') {
      return {
        type:'bar', title:'Monthly Revenue', subtitle:`Q4 · ต.ค.–ธ.ค. ${selectedYear}`,
        labels: ['ต.ค.','พ.ย.','ธ.ค.'].map(m => `${m} ${selectedYear}`),
        actual:     [yearData[9].revenue,   yearData[10].revenue,   yearData[11].revenue],
        comparison: [yearData[9].revenueLY, yearData[10].revenueLY, yearData[11].revenueLY],
        yTickFmt: mTickFmt, tooltipFmt: fmt,
      }
    }
    if (period === 'custom') {
      const range = getCustomRange(customSY, customSM, customEY, customEM)
      return {
        type: range.length > 4 ? 'line' : 'bar',
        title:'Revenue', subtitle: periodDisplay,
        labels:     range.map(({year,month}) => `${MONTHS[month]} ${year}`),
        actual:     range.map(({year,month}) => salesByYear[year]?.[month]?.revenue   ?? null),
        comparison: range.map(({year,month}) => salesByYear[year]?.[month]?.revenueLY ?? null),
        yTickFmt: mTickFmt, tooltipFmt: fmt,
      }
    }

    const labels = is2026 ? [...MONTHS, `ม.ค. ${selectedYear+1}`, `ก.พ. ${selectedYear+1}`] : MONTHS
    const actual: (number|null)[] = is2026
      ? [...yearData.map(m => m.revenue), null, null]
      : yearData.map(m => m.revenue)
    const comparison: (number|null)[] = is2026
      ? [...yearData.map(m => m.revenueLY), null, null]
      : yearData.map(m => m.revenueLY)
    let forecast: (number|null)[] | undefined
    if (is2026) {
      const rev = yearData.map(m => m.revenue)
      forecast = new Array(14).fill(null) as (number|null)[]
      for (let i = 9; i <= 11; i++) forecast[i] = Math.round((rev[i-1]+rev[i-2]+rev[i-3])/3)
      forecast[12] = Math.round((rev[9]+rev[10]+rev[11])/3)
      forecast[13] = Math.round((rev[10]+rev[11]+forecast[12]!)/3)
    }
    return {
      type:'line', title:'Revenue Trend',
      subtitle: is2026 ? `ม.ค. ${selectedYear} – ก.พ. ${selectedYear+1}` : `ม.ค.–ธ.ค. ${selectedYear}`,
      labels, actual, comparison, forecast, yTickFmt: mTickFmt, tooltipFmt: fmt,
    }
  }, [period, yearData, selectedYear, is2026, customSY, customSM, customEY, customEM, periodDisplay])

  const maxCell   = Math.max(...trafficMatrix.data.flat())
  const dayTotals = trafficMatrix.days.map((_,di) => trafficMatrix.data.reduce((s,row) => s+row[di], 0))
  const weekTotal = dayTotals.reduce((s,t) => s+t, 0)
  const visibleHours = trafficMatrix.hours.map((h,i) => ({h,i}))
    .filter(({i}) => i >= TIME_RANGE[timeSlot][0] && i <= TIME_RANGE[timeSlot][1])

  const cellBg = (val: number) => {
    const t = val/maxCell
    return theme === 'dark'
      ? `rgba(200,169,126,${(0.08+t*0.82).toFixed(2)})`
      : `rgba(0,0,0,${(0.03+t*0.76).toFixed(2)})`
  }
  const cellColor = (val: number) => {
    const t = val/maxCell
    return t > 0.58 ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-primary)'
  }

  const pillBase: React.CSSProperties = {
    padding:'7px 14px', fontSize:12, fontWeight:500, cursor:'pointer', border:'none',
    fontFamily:"'Balto','DM Sans',sans-serif", transition:'all 0.15s',
  }
  const activePill = (active: boolean): React.CSSProperties => ({
    ...pillBase,
    background: active ? 'var(--text-primary)' : 'transparent',
    color:      active ? activeTxt : 'var(--text-secondary)',
  })
  const selectStyle: React.CSSProperties = {
    appearance:'none', WebkitAppearance:'none',
    padding:'7px 32px 7px 12px', fontSize:12, fontWeight:500,
    color:'var(--text-primary)', background:'var(--card-bg)',
    border:'1px solid var(--border-subtle)', borderRadius:8, cursor:'pointer',
    fontFamily:"'Balto','DM Sans',sans-serif",
  }
  const smSelectStyle: React.CSSProperties = { ...selectStyle, padding:'5px 26px 5px 10px', fontSize:11 }

  const barThk = showComparison
    ? undefined
    : (chartCfg.labels.length <= 3 ? 48 : chartCfg.labels.length <= 5 ? 32 : 18)

  const barData = {
    labels: chartCfg.labels,
    datasets: [
      { label: String(period === 'custom' ? '' : selectedYear), data: chartCfg.actual,
        backgroundColor: p.primary, borderRadius: 4, barThickness: barThk },
      ...(showComparison ? [{
        label: 'Prior', data: chartCfg.comparison,
        backgroundColor: compColor, borderRadius: 4, barThickness: barThk,
      }] : []),
    ],
  }

  const lineData = {
    labels: chartCfg.labels,
    datasets: [
      { label:'Actual', data: chartCfg.actual,
        borderColor: p.primary, borderWidth:2, pointRadius:3,
        pointBackgroundColor: p.primary, tension:0.3, spanGaps:false },
      ...(showComparison ? [{
        label:'Prior', data: chartCfg.comparison,
        borderColor: compColor, borderWidth:1.5,
        borderDash:[4,4] as number[], pointRadius:2,
        pointBackgroundColor: compColor, tension:0.3, spanGaps:false,
      }] : []),
      ...(chartCfg.forecast ? [{
        label:'Forecast', data: chartCfg.forecast,
        borderColor:'#c8a97e', borderWidth:2,
        borderDash:[5,4] as number[], pointRadius:3,
        pointBackgroundColor:'#c8a97e', tension:0.3, spanGaps:false,
      }] : []),
    ],
  }

  const tooltipCallback = (ctx: { dataset: { label?: string }; raw: unknown }) => {
    if (ctx.raw === null || ctx.raw === undefined) return ''
    const v = chartCfg.tooltipFmt(ctx.raw as number)
    const lbl = ctx.dataset.label ?? ''
    if (lbl === 'Forecast') return `  Forecast  ${v}  · avg(N−1,N−2,N−3)`
    if (lbl === 'Prior')    return `  Prior year  ${v}`
    return `  ${v}`
  }

  const sharedPlugins = {
    legend: { display: false },
    tooltip: {
      backgroundColor: p.tooltipBg, titleColor: p.tooltipText, bodyColor: p.tooltipText, padding:12,
      callbacks: { label: tooltipCallback },
    },
  }
  const sharedScales = {
    x: { grid:{display:false}, border:{display:false}, ticks:{color:p.axisText,font:{size:11}} },
    y: { grid:{color:p.secondary+'22'}, border:{display:false}, ticks:{color:p.axisText,font:{size:11},callback:chartCfg.yTickFmt} },
  }
  const barOptions  = { responsive:true, maintainAspectRatio:false, interaction:{mode:'index' as const,intersect:false}, plugins:sharedPlugins, scales:sharedScales }
  const lineOptions = { responsive:true, maintainAspectRatio:false, interaction:{mode:'index' as const,intersect:false}, plugins:sharedPlugins, scales:sharedScales }

  const activeSubChannels = channel !== 'all' ? SUB_CHANNELS[channel as Exclude<Channel,'all'>] : []

  const filterCtxLabel = useMemo(() => {
    const parts: string[] = []
    if (channel !== 'all') {
      if (subChannel !== 'all') {
        const sc = SUB_CHANNELS[channel as Exclude<Channel,'all'>]?.find(s => s.key === subChannel)
        parts.push(sc?.label ?? CHANNEL_LABEL[channel])
      } else {
        parts.push(CHANNEL_LABEL[channel])
      }
    }
    if (payment !== 'all') parts.push(PAYMENT_LABEL[payment])
    if (branch !== 'all') parts.push(branches.find(b => b.id === branch)?.name ?? '')
    return parts.filter(Boolean).join(' · ')
  }, [channel, subChannel, payment, branch])

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

      {/* ── Header + Year ── */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:500, color:'var(--text-primary)', letterSpacing:'-0.02em', margin:0, fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>Sales</h1>
          <p style={{ fontSize:13, color:'var(--text-secondary)', marginTop:4 }}>ผลการขาย · {periodDisplay}</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <button onClick={openExportPanel} title="Export report"
            style={{
              display:'flex', alignItems:'center', gap:6,
              padding:'7px 14px', fontSize:12, fontWeight:500,
              background: exportOpen ? 'var(--text-primary)' : 'var(--card-bg)',
              color:      exportOpen ? activeTxt : 'var(--text-secondary)',
              border:'1px solid var(--border-subtle)', borderRadius:8,
              cursor:'pointer', fontFamily:"'Balto','DM Sans',sans-serif",
              boxShadow:'var(--card-shadow)', transition:'all 0.15s',
            }}>
            <Download size={13} />
            Export
          </button>
          {period !== 'custom' && (
            <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
              {YEARS.map((yr,i) => (
                <button key={yr} onClick={() => setSelectedYear(yr)}
                  style={{ ...activePill(selectedYear===yr), borderLeft:i>0?'1px solid var(--border-subtle)':'none', padding:'7px 18px' }}>
                  {yr}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Export panel ── */}
      {exportOpen && (
        <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', overflow:'hidden' }}>
          <div style={{ padding:'14px 24px', borderBottom:'1px solid var(--border-subtle)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:14, fontWeight:500, color:'var(--text-primary)', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>Export Report</span>
            <button onClick={() => setExportOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', padding:0, lineHeight:0, color:'var(--text-muted)' }}>
              <X size={14} />
            </button>
          </div>
          <div style={{ padding:'20px 24px', display:'flex', flexDirection:'column', gap:18 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
              <span style={{ fontSize:12, color:'var(--text-secondary)', width:84, flexShrink:0 }}>Date range</span>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ position:'relative' }}>
                  <select value={exportSM} onChange={e => setExportSM(Number(e.target.value))} style={smSelectStyle}>
                    {MONTHS.map((m,i) => <option key={i} value={i}>{m}</option>)}
                  </select>
                  <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
                <div style={{ position:'relative' }}>
                  <select value={exportSY} onChange={e => { setExportSY(Number(e.target.value)); setExportEndYear(Number(e.target.value)) }} style={smSelectStyle}>
                    {YEARS.map(yr => <option key={yr} value={yr}>{yr}</option>)}
                  </select>
                  <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
              </div>
              <span style={{ fontSize:13, color:'var(--text-muted)' }}>→</span>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ position:'relative' }}>
                  <select value={exportEM} onChange={e => setExportEM(Number(e.target.value))} style={smSelectStyle}>
                    {MONTHS.map((m,i) => (
                      <option key={i} value={i} disabled={exportEY === exportSY && i < exportSM}>{m}</option>
                    ))}
                  </select>
                  <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
                <div style={{ position:'relative' }}>
                  <select value={exportEY} onChange={e => setExportEndYear(Number(e.target.value))} style={smSelectStyle}>
                    {YEARS.map(yr => <option key={yr} value={yr} disabled={yr < exportSY}>{yr}</option>)}
                  </select>
                  <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
                </div>
              </div>
              <span style={{ fontSize:11, color:'var(--text-muted)', marginLeft:4 }}>
                {exportRange.length} month{exportRange.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:10, paddingTop:4, borderTop:'1px solid var(--border-subtle)' }}>
              <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
                {(['csv','xlsx'] as const).map((fmt, i) => (
                  <button key={fmt} onClick={() => setExportFmt(fmt)}
                    style={{ ...activePill(exportFmt===fmt), borderLeft:i>0?'1px solid var(--border-subtle)':'none', padding:'6px 14px', fontSize:11, textTransform:'uppercase' as const, letterSpacing:'0.04em' }}>
                    {fmt}
                  </button>
                ))}
              </div>
              <button onClick={handleDownload} disabled={downloading}
                style={{
                  display:'flex', alignItems:'center', gap:6,
                  padding:'8px 18px', fontSize:12, fontWeight:500,
                  background: dlDone ? 'rgba(34,197,94,0.12)' : downloading ? 'var(--bar-track)' : 'linear-gradient(180deg,#2c2c2c 0%,#000 100%)',
                  color: dlDone ? '#16A34A' : downloading ? 'var(--text-secondary)' : '#f9f4ee',
                  border: dlDone ? '1px solid rgba(34,197,94,0.3)' : 'none',
                  borderRadius:8, cursor: downloading ? 'default' : 'pointer',
                  fontFamily:"'Balto','DM Sans',sans-serif",
                  boxShadow: dlDone || downloading ? 'none' : '0 2px 8px rgba(0,0,0,0.28)',
                  transition:'all 0.2s', minWidth:140,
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

      {/* ── Date context card ── */}
      <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:10, boxShadow:'var(--card-shadow)', padding:'10px 16px', display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
        <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
          {(['week','month','quarter','year','custom'] as Period[]).map((pp,i) => {
            const lbl: Record<Period,string> = { week:'Week', month:'Month', quarter:'Quarter', year:'Year', custom:'Custom' }
            return (
              <button key={pp} onClick={() => setPeriod(pp)}
                style={{ ...activePill(period===pp), borderLeft:i>0?'1px solid var(--border-subtle)':'none', padding:'6px 12px', fontSize:11 }}>
                {lbl[pp]}
              </button>
            )
          })}
        </div>

        <div style={{ width:1, height:20, background:'var(--border-subtle)', flexShrink:0 }} />

        {period !== 'custom' ? (
          <span style={{ fontSize:12, color:'var(--text-secondary)' }}>{periodDisplay}</span>
        ) : (
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            <span style={{ fontSize:12, color:'var(--text-secondary)' }}>From</span>
            <div style={{ position:'relative' }}>
              <select value={customSM} onChange={e => setCSM(Number(e.target.value))} style={smSelectStyle}>
                {MONTHS.map((m,i) => <option key={i} value={i}>{m}</option>)}
              </select>
              <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
            </div>
            <div style={{ position:'relative' }}>
              <select value={customSY} onChange={e => setCSY(Number(e.target.value))} style={smSelectStyle}>
                {YEARS.map(yr => <option key={yr} value={yr}>{yr}</option>)}
              </select>
              <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
            </div>
            <span style={{ fontSize:12, color:'var(--text-muted)' }}>→</span>
            <div style={{ position:'relative' }}>
              <select value={customEM} onChange={e => { setCEY(customEY); setCustomEM(Number(e.target.value)) }} style={smSelectStyle}>
                {MONTHS.map((m,i) => (
                  <option key={i} value={i} disabled={customEY === customSY && i < customSM}>{m}</option>
                ))}
              </select>
              <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
            </div>
            <div style={{ position:'relative' }}>
              <select value={customEY} onChange={e => setCEY(Number(e.target.value))} style={smSelectStyle}>
                {YEARS.map(yr => <option key={yr} value={yr} disabled={yr < customSY}>{yr}</option>)}
              </select>
              <div style={{ position:'absolute', right:7, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}><ChevronDown size={10} color="var(--text-muted)" /></div>
            </div>
          </div>
        )}

        <div style={{ flex:1 }} />

        {hasFilters && (
          <button onClick={resetFilters} style={{
            display:'flex', alignItems:'center', gap:4, padding:'5px 10px',
            fontSize:11, fontWeight:500, background:'var(--table-header-bg)',
            border:'1px solid var(--border-subtle)', borderRadius:6,
            cursor:'pointer', color:'var(--text-secondary)', fontFamily:"'Balto','DM Sans',sans-serif",
          }}>
            <X size={10} /> Reset
          </button>
        )}
      </div>

      {/* ── Product category filter ── */}
      <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
        <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
          {(['all','drinks','food','bakery','merch'] as Group[]).map((g,i) => (
            <button key={g} onClick={() => { setGroup(g); setSubCategory('all') }}
              style={{ ...activePill(group===g), borderLeft:i>0?'1px solid var(--border-subtle)':'none' }}>
              {GROUP_LABEL[g]}
            </button>
          ))}
        </div>
        {group !== 'all' && SUB_CATS[group] && (
          <div style={{ position:'relative' }}>
            <select value={subCategory} onChange={e => setSubCategory(e.target.value)} style={selectStyle}>
              {Object.entries(SUB_CATS[group]!).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <div style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
              <ChevronDown size={12} color="var(--text-muted)" />
            </div>
          </div>
        )}
      </div>

      {/* ── Channel + Payment + Branch filter ── */}
      <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>

        {/* Channel pills */}
        <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
          {(['all','instore','delivery','online'] as Channel[]).map((ch,i) => (
            <button key={ch} onClick={() => { setChannel(ch); setSubChannel('all') }}
              style={{ ...activePill(channel===ch), borderLeft:i>0?'1px solid var(--border-subtle)':'none' }}>
              {CHANNEL_LABEL[ch]}
            </button>
          ))}
        </div>

        {/* Sub-channel pills — cascade from selected channel */}
        {channel !== 'all' && (
          <>
            <span style={{ fontSize:12, color:'var(--text-muted)', userSelect:'none', lineHeight:1 }}>›</span>
            <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
              <button onClick={() => setSubChannel('all')}
                style={{ ...activePill(subChannel==='all'), padding:'6px 11px', fontSize:11 }}>
                All
              </button>
              {activeSubChannels.map(sc => (
                <button key={sc.key} onClick={() => setSubChannel(sc.key)}
                  style={{ ...activePill(subChannel===sc.key), borderLeft:'1px solid var(--border-subtle)', padding:'6px 11px', fontSize:11 }}>
                  {sc.label}
                </button>
              ))}
            </div>
          </>
        )}

        <div style={{ width:1, height:20, background:'var(--border-subtle)', flexShrink:0 }} />

        {/* Payment */}
        <div style={{ position:'relative' }}>
          <select value={payment} onChange={e => setPayment(e.target.value as Payment)} style={selectStyle}>
            {(Object.entries(PAYMENT_LABEL) as [Payment, string][]).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <div style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
            <ChevronDown size={12} color="var(--text-muted)" />
          </div>
        </div>

        {/* Branch */}
        <div style={{ position:'relative' }}>
          <select value={branch} onChange={e => setBranch(e.target.value)} style={selectStyle}>
            <option value="all">All branches</option>
            {branches.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}{b.type === 'kiosk' ? ' (kiosk)' : b.type === 'mall' ? ' (mall)' : ''}
              </option>
            ))}
          </select>
          <div style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
            <ChevronDown size={12} color="var(--text-muted)" />
          </div>
        </div>

      </div>

      {/* ── KPIs ── */}
      <div style={{ display:'grid', gridTemplateColumns: md ? 'repeat(3,1fr)' : '1fr', gap:14 }}>
        {[
          { label:'Revenue',         value: fmt(kpis.revenue),              yoy:kpis.revYoY, pos:kpis.revPos },
          { label:'Orders',          value: kpis.orders.toLocaleString(),    yoy:kpis.ordYoY, pos:kpis.ordPos },
          { label:'Avg Order Value', value: `฿${kpis.aov.toLocaleString()}`, yoy:kpis.aovYoY, pos:kpis.aovPos },
        ].map(k => (
          <div key={k.label} style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', padding:'20px 24px' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
              <span style={{ fontSize:11, color:'var(--text-secondary)', fontWeight:500, letterSpacing:'0.02em' }}>{k.label}</span>
              <span style={{ fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:4, background:'var(--table-header-bg)', color:'var(--text-muted)', border:'1px solid var(--border-subtle)', letterSpacing:'0.04em' }}>
                {PERIOD_BADGE[period]}
              </span>
            </div>
            <div style={{ fontSize:26, fontWeight:500, color:'var(--text-primary)', letterSpacing:'-0.02em', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>{k.value}</div>
            <div style={{ marginTop:7, display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 7px', borderRadius:4, background:k.pos?'rgba(34,197,94,0.12)':'rgba(239,68,68,0.10)', color:k.pos?'#16A34A':'#DC2626' }}>{k.yoy}</span>
              <span style={{ fontSize:11, color:'var(--text-muted)' }}>{kpiVsLabel}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Traffic Heatmap ── */}
      <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', overflow:'hidden' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--border-subtle)', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>Traffic Heatmap</div>
            <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>Orders per hour · current week</div>
          </div>
          <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:8, overflow:'hidden' }}>
            {(['all','morning','midday','afternoon','evening'] as TimeSlot[]).map((ts,i) => {
              const tl: Record<TimeSlot,string> = { all:'All day', morning:'Morning', midday:'Midday', afternoon:'Afternoon', evening:'Evening' }
              return (
                <button key={ts} onClick={() => setTimeSlot(ts)}
                  style={{ ...activePill(timeSlot===ts), borderLeft:i>0?'1px solid var(--border-subtle)':'none', padding:'6px 12px', fontSize:11 }}>
                  {tl[ts]}
                </button>
              )
            })}
          </div>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:600 }}>
            <thead>
              <tr style={{ background:'var(--table-header-bg)' }}>
                <th style={{ padding:'8px 16px', fontSize:11, color:'var(--text-secondary)', fontWeight:500, textAlign:'left', borderBottom:'1px solid var(--border-subtle)', width:72 }}>Time</th>
                {trafficMatrix.days.map(d => (
                  <th key={d} style={{ padding:'8px 10px', fontSize:11, color:'var(--text-secondary)', fontWeight:500, textAlign:'center', borderBottom:'1px solid var(--border-subtle)' }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleHours.map(({ h, i:hi }) => (
                <tr key={h} style={{ borderBottom:'1px solid var(--row-divider)' }}>
                  <td style={{ padding:'6px 16px', fontSize:11, color:'var(--text-muted)', whiteSpace:'nowrap' }}>{h}</td>
                  {trafficMatrix.days.map((_,di) => {
                    const val = trafficMatrix.data[hi][di]
                    const pct = Math.round(val/dayTotals[di]*100)
                    return (
                      <td key={di} style={{ padding:'6px 4px', textAlign:'center', background:cellBg(val), color:cellColor(val), transition:'background 0.15s' }}>
                        <div style={{ fontSize:12, fontWeight:500, lineHeight:1.2 }}>{val}</div>
                        <div style={{ fontSize:10, opacity:0.75 }}>{pct}%</div>
                      </td>
                    )
                  })}
                </tr>
              ))}
              <tr style={{ background:'var(--table-header-bg)' }}>
                <td style={{ padding:'8px 16px', fontSize:11, fontWeight:600, color:'var(--text-secondary)' }}>Total</td>
                {dayTotals.map((tot,di) => (
                  <td key={di} style={{ padding:'8px 4px', textAlign:'center' }}>
                    <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)' }}>{tot}</div>
                    <div style={{ fontSize:10, color:'var(--text-muted)' }}>{Math.round(tot/weekTotal*100)}%</div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Revenue Chart ── */}
      <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', padding:'24px' }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:20 }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>{chartCfg.title}</div>
            <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>{chartCfg.subtitle}</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            {chartCfg.type === 'line' && (
              <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <div style={{ width:18, height:2, background:p.primary }} />
                  <span style={{ fontSize:11, color:'var(--text-secondary)' }}>Actual</span>
                </div>
                {showComparison && (
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div style={{ width:18, height:2, backgroundImage:`repeating-linear-gradient(90deg,${compColor} 0,${compColor} 4px,transparent 4px,transparent 8px)` }} />
                    <span style={{ fontSize:11, color:'var(--text-secondary)' }}>Prior year</span>
                  </div>
                )}
                {chartCfg.forecast && (
                  <div style={{ display:'flex', alignItems:'center', gap:6, position:'relative' }}>
                    <div style={{ width:18, height:2, backgroundImage:'repeating-linear-gradient(90deg,#c8a97e 0,#c8a97e 5px,transparent 5px,transparent 9px)' }} />
                    <span style={{ fontSize:11, color:'#c8a97e' }}>Forecast</span>
                    <button onClick={() => setInfoOpen(v=>!v)} style={{ background:'none', border:'none', cursor:'pointer', padding:0, lineHeight:0, color:'var(--text-muted)' }}>
                      <Info size={12} />
                    </button>
                    {infoOpen && (
                      <div style={{ position:'absolute', top:22, right:0, zIndex:20, background:'var(--card-bg)', border:'var(--card-border)', borderRadius:8, boxShadow:'var(--card-shadow)', padding:'12px 14px', width:240 }}>
                        <div style={{ fontSize:12, fontWeight:500, color:'var(--text-primary)', marginBottom:6 }}>Forecast method</div>
                        <div style={{ fontSize:11, color:'var(--text-secondary)', lineHeight:1.65 }}>3-month rolling average of actual revenue. Seasonal adjustment is not applied.</div>
                        <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:8, fontFamily:'monospace' }}>F(n) = avg( A(n−1), A(n−2), A(n−3) )</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {chartCfg.type === 'bar' && showComparison && (
              <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <div style={{ width:12, height:12, borderRadius:3, background:p.primary }} />
                  <span style={{ fontSize:11, color:'var(--text-secondary)' }}>{period === 'custom' ? 'Current' : selectedYear}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <div style={{ width:12, height:12, borderRadius:3, background:compColor }} />
                  <span style={{ fontSize:11, color:'var(--text-secondary)' }}>Prior year</span>
                </div>
              </div>
            )}
            <button onClick={() => setShowComparison(v => !v)} title="Compare with prior year"
              style={{
                display:'flex', alignItems:'center', gap:5,
                padding:'5px 10px', fontSize:11, fontWeight:500,
                background: showComparison ? 'var(--text-primary)' : 'var(--table-header-bg)',
                color:      showComparison ? activeTxt : 'var(--text-secondary)',
                border:'1px solid var(--border-subtle)', borderRadius:6,
                cursor:'pointer', fontFamily:"'Balto','DM Sans',sans-serif", transition:'all 0.15s',
              }}>
              <GitCompareArrows size={11} />
              YoY
            </button>
          </div>
        </div>
        <div style={{ height:220 }}>
          {chartCfg.type === 'bar'
            ? <Bar  data={barData}  options={barOptions} />
            : <Line data={lineData} options={lineOptions} />
          }
        </div>
      </div>

      {/* ── Products + Breakdown ── */}
      <div style={{ display:'grid', gridTemplateColumns: lg ? '1.5fr 1fr' : '1fr', gap:14 }}>

        <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', overflow:'hidden' }}>
          <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--border-subtle)' }}>
            <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>Top Products</div>
            <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>
              {GROUP_LABEL[group]}
              {subCategory!=='all'&&SUB_CATS[group]?` · ${SUB_CATS[group]![subCategory]}`:''}
              {filterCtxLabel ? ` · ${filterCtxLabel}` : ''}
            </div>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'var(--table-header-bg)' }}>
                {['Product','Category','Revenue','Orders'].map(h => (
                  <th key={h} style={{ padding:'9px 20px', fontSize:11, color:'var(--text-secondary)', fontWeight:500, textAlign:'left', borderBottom:'1px solid var(--border-subtle)', letterSpacing:'0.02em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.slice(0,10).map((prod,i) => (
                <tr key={prod.name} style={{ borderBottom:i<9?'1px solid var(--row-divider)':'none' }}>
                  <td style={{ padding:'10px 20px', fontSize:13, color:'var(--text-primary)', fontWeight:i<3?500:400 }}>{prod.name}</td>
                  <td style={{ padding:'10px 20px' }}>
                    <span style={{ fontSize:11, padding:'2px 7px', borderRadius:4, background:'var(--table-header-bg)', color:'var(--text-secondary)', border:'1px solid var(--border-subtle)' }}>
                      {CAT_LABEL[prod.category] ?? GROUP_LABEL[prod.group as Group]}
                    </span>
                  </td>
                  <td style={{ padding:'10px 20px', fontSize:13, color:'var(--text-primary)', fontWeight:500 }}>{fmt(prod.revenue)}</td>
                  <td style={{ padding:'10px 20px', fontSize:13, color:'var(--text-secondary)' }}>{prod.orders.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

          {/* By Group */}
          <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', padding:'24px' }}>
            <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', marginBottom:16, fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>By Group</div>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {groupBreakdown.map(g => {
                const pct = Math.round(g.revenue / totalGroupRev * 100)
                return (
                  <div key={g.label}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, alignItems:'baseline', gap:8 }}>
                      <span style={{ fontSize:12, color:'var(--text-primary)' }}>{g.label}</span>
                      <span style={{ fontSize:12, color:'var(--text-secondary)', whiteSpace:'nowrap' }}>
                        {fmt(g.revenue)} <span style={{ fontSize:11, color:'var(--text-muted)' }}>{pct}%</span>
                      </span>
                    </div>
                    <div style={{ height:3, background:'var(--bar-track)', borderRadius:99 }}>
                      <div style={{ height:'100%', width:`${(g.revenue/maxGroup)*100}%`, background:'var(--bar-primary)', borderRadius:99 }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Drinks Breakdown */}
          <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', padding:'24px' }}>
            <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', marginBottom:4, fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>Drinks Breakdown</div>
            <div style={{ fontSize:12, color:'var(--text-secondary)', marginBottom:16 }}>by drink type</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {drinkSubBreakdown.map(d => {
                const pct = Math.round(d.revenue / totalDrinkRev * 100)
                return (
                  <div key={d.label}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, alignItems:'baseline', gap:8 }}>
                      <span style={{ fontSize:12, color:'var(--text-primary)' }}>{d.label}</span>
                      <span style={{ fontSize:12, color:'var(--text-secondary)', whiteSpace:'nowrap' }}>
                        {fmt(d.revenue)} <span style={{ fontSize:11, color:'var(--text-muted)' }}>{pct}%</span>
                      </span>
                    </div>
                    <div style={{ height:3, background:'var(--bar-track)', borderRadius:99 }}>
                      <div style={{ height:'100%', width:`${(d.revenue/drinkSubBreakdown[0].revenue)*100}%`, background:'var(--bar-secondary)', borderRadius:99 }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* By Channel / By Payment */}
          <div style={{ background:'var(--card-bg)', border:'var(--card-border)', borderRadius:12, boxShadow:'var(--card-shadow)', padding:'24px' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <div style={{ fontSize:15, fontWeight:500, color:'var(--text-primary)', fontFamily:"'Balto','DM Sans','Sarabun',sans-serif" }}>
                {channelPanelTab === 'channel' ? 'By Channel' : 'By Payment'}
              </div>
              <div style={{ display:'flex', border:'1px solid var(--border-subtle)', borderRadius:6, overflow:'hidden' }}>
                {(['channel','payment'] as ChannelPanelTab[]).map((v,i) => (
                  <button key={v} onClick={() => setChannelPanelTab(v)}
                    style={{ ...activePill(channelPanelTab===v), borderLeft:i>0?'1px solid var(--border-subtle)':'none', padding:'4px 10px', fontSize:11 }}>
                    {v === 'channel' ? 'Channel' : 'Payment'}
                  </button>
                ))}
              </div>
            </div>

            {channelPanelTab === 'channel' ? (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {channelBreakdown.map(c => (
                  <div key={c.channel}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, alignItems:'baseline', gap:8 }}>
                      <span style={{ fontSize:12, color:'var(--text-primary)', fontWeight:500 }}>{c.channel}</span>
                      <span style={{ fontSize:12, color:'var(--text-secondary)', whiteSpace:'nowrap' }}>
                        {fmt(c.revenue)} <span style={{ fontSize:11, color:'var(--text-muted)' }}>{c.pct}%</span>
                      </span>
                    </div>
                    <div style={{ height:3, background:'var(--bar-track)', borderRadius:99, marginBottom:5 }}>
                      <div style={{ height:'100%', width:`${c.pct}%`, background:'var(--bar-primary)', borderRadius:99 }} />
                    </div>
                    <div style={{ fontSize:10, color:'var(--text-muted)', lineHeight:1.6 }}>
                      {c.sub.map((s, si) => (
                        <span key={s.label}>{si > 0 ? ' · ' : ''}{s.label} {s.pct}%</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {paymentBreakdown.map((pay, i) => (
                  <div key={pay.type}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, alignItems:'baseline', gap:8 }}>
                      <span style={{ fontSize:12, color:'var(--text-primary)', fontWeight:500 }}>{pay.type}</span>
                      <span style={{ fontSize:12, color:'var(--text-secondary)', whiteSpace:'nowrap' }}>
                        {fmt(pay.revenue)} <span style={{ fontSize:11, color:'var(--text-muted)' }}>{pay.pct}%</span>
                      </span>
                    </div>
                    <div style={{ height:3, background:'var(--bar-track)', borderRadius:99 }}>
                      <div style={{ height:'100%', width:`${pay.pct}%`, background: i === 0 ? 'var(--bar-primary)' : 'var(--bar-secondary)', borderRadius:99 }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  )
}
