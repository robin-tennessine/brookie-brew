import { useState, useMemo, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import type { TooltipItem } from 'chart.js'
import {
  stockItems as mockStockItems, suppliers as mockSuppliers, stockMovements as mockStockMovements,
} from '../mock/data'
import {
  fetchStockItems, fetchSuppliers, fetchStockMovements,
  type StockItem, type Supplier, type StockMovement,
} from '../api/services'
import { Download, Check, X, ChevronDown } from 'lucide-react'
import { useTheme, getChartPalette } from '../context/ThemeContext'
import { useBreakpoint } from '../hooks/useBreakpoint'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const TODAY = new Date('2026-12-23')

type DisplayStatus = 'all' | 'normal' | 'low' | 'critical' | 'out' | 'expiring'
type SortKey = 'name' | 'stock_asc' | 'stock_desc' | 'days_asc' | 'value_desc'
type ExportType = 'full' | 'reorder' | 'valuation' | 'expiry' | 'movements'
type ExportFormat = 'csv' | 'xlsx'

const CAT_LABEL: Record<string, string> = {
  coffee_bean: 'Coffee Beans',
  dairy: 'Dairy',
  syrups: 'Syrups & Powder',
  food_ingredients: 'Food Ingredients',
  disposables: 'Disposables',
  equipment: 'Equipment',
  merch: 'Merchandise',
  supplies: 'Supplies',
}

const LOC_LABEL: Record<string, string> = {
  dry_storage: 'Dry Storage',
  cold_storage: 'Cold Storage',
  bar: 'Bar',
  kitchen: 'Kitchen',
}

const STATUS_STYLE: Record<string, { label: string; color: string; bg: string; border: string }> = {
  normal:   { label: 'Normal',   color: '#4a7a52', bg: 'rgba(74,122,82,0.08)',   border: 'rgba(74,122,82,0.22)'   },
  low:      { label: 'Low',      color: '#7a6040', bg: 'rgba(122,96,64,0.08)',   border: 'rgba(122,96,64,0.22)'   },
  critical: { label: 'Critical', color: '#7a4a4a', bg: 'rgba(122,74,74,0.08)',   border: 'rgba(122,74,74,0.22)'   },
  out:      { label: 'Out',      color: 'var(--text-secondary)', bg: 'var(--table-header-bg)', border: 'var(--border-subtle)' },
  expiring: { label: 'Expiring', color: '#7a6040', bg: 'rgba(122,96,64,0.08)',   border: 'rgba(122,96,64,0.22)'   },
}

const MOVE_STYLE: Record<string, { label: string; color: string; bg: string }> = {
  in:         { label: 'In',  color: '#4a7a52',              bg: 'rgba(74,122,82,0.08)'  },
  out:        { label: 'Out', color: 'var(--text-secondary)', bg: 'var(--table-header-bg)' },
  adjustment: { label: 'Adj', color: '#7a6040',              bg: 'rgba(122,96,64,0.08)'  },
}

function daysUntilExpiry(expiryDate: string | null): number | null {
  if (!expiryDate) return null
  return Math.ceil((new Date(expiryDate).getTime() - TODAY.getTime()) / 86400000)
}

function daysLeft(item: StockItem): number | null {
  if (item.avgDailyUsage <= 0) return null
  return Math.floor(item.stock / item.avgDailyUsage)
}

function getDisplayStatus(item: StockItem): Exclude<DisplayStatus, 'all'> {
  const exp = daysUntilExpiry(item.expiryDate)
  if (exp !== null && exp <= 14) return 'expiring'
  const st = item.status
  if (st === 'normal' || st === 'low' || st === 'critical' || st === 'out') return st
  return 'normal'
}

function fmt(n: number) {
  return n.toLocaleString('th-TH')
}

export default function Stock() {
  const { theme } = useTheme()
  const p = getChartPalette(theme)
  const { width } = useBreakpoint()
  const md = width >= 768
  const lg = width >= 1024

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<DisplayStatus>('all')
  const [catFilter, setCatFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')
  const [supplierFilter, setSupplierFilter] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [showExport, setShowExport] = useState(false)
  const [exportType, setExportType] = useState<ExportType>('full')
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv')
  const [exportSY, setExportSY] = useState(2026)
  const [exportSM, setExportSM] = useState(0)
  const [exportEY, setExportEY] = useState(2026)
  const [exportEM, setExportEM] = useState(11)
  const [downloading, setDownloading] = useState(false)
  const [dlDone, setDlDone] = useState(false)
  const [showMovements, setShowMovements] = useState(false)

  const [stockItems,     setStockItems]     = useState<StockItem[]>(mockStockItems)
  const [suppliers,      setSuppliers]      = useState<Supplier[]>(mockSuppliers)
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(mockStockMovements)

  useEffect(() => {
    fetchStockItems().then(setStockItems).catch(() => {})
    fetchSuppliers().then(setSuppliers).catch(() => {})
    fetchStockMovements(20).then(setStockMovements).catch(() => {})
  }, [])

  const expiringItems = useMemo(
    () => stockItems.filter(i => { const d = daysUntilExpiry(i.expiryDate); return d !== null && d <= 14 }),
    [stockItems]
  )

  const inventoryValue = useMemo(
    () => stockItems.reduce((sum, i) => sum + i.costPrice * i.stock, 0),
    [stockItems]
  )

  const reorderItems = useMemo(
    () => [...stockItems].filter(i => i.status !== 'normal').sort((a, b) => {
      const rank: Record<string, number> = { out: 0, critical: 1, low: 2 }
      return (rank[a.status] ?? 3) - (rank[b.status] ?? 3)
    }),
    [stockItems]
  )

  const outOfStock = useMemo(() => stockItems.filter(i => i.stock === 0).length, [stockItems])

  const avgExpiryDays = useMemo(() => {
    if (expiringItems.length === 0) return null
    const total = expiringItems.reduce((s, i) => s + (daysUntilExpiry(i.expiryDate) ?? 0), 0)
    return Math.round(total / expiringItems.length)
  }, [expiringItems])

  const categoryValues = useMemo(() => {
    const acc: Record<string, number> = {}
    stockItems.forEach(i => { acc[i.category] = (acc[i.category] || 0) + i.costPrice * i.stock })
    return Object.entries(acc).sort((a, b) => b[1] - a[1])
  }, [stockItems])

  const categoryHealth = useMemo(() => {
    const cats = [...new Set(stockItems.map(i => i.category))]
    return cats.map(cat => {
      const items = stockItems.filter(i => i.category === cat)
      return {
        cat,
        normal:   items.filter(i => getDisplayStatus(i) === 'normal').length,
        low:      items.filter(i => getDisplayStatus(i) === 'low').length,
        critical: items.filter(i => getDisplayStatus(i) === 'critical').length,
        out:      items.filter(i => getDisplayStatus(i) === 'out').length,
        expiring: items.filter(i => getDisplayStatus(i) === 'expiring').length,
      }
    })
  }, [stockItems])

  const filteredItems = useMemo(() => {
    let items = [...stockItems]
    if (search) {
      const q = search.toLowerCase()
      items = items.filter(i => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
    }
    if (statusFilter !== 'all') items = items.filter(i => getDisplayStatus(i) === statusFilter)
    if (catFilter !== 'all') items = items.filter(i => i.category === catFilter)
    if (locFilter !== 'all') items = items.filter(i => i.location === locFilter)
    if (supplierFilter !== 'all') items = items.filter(i => i.supplier === supplierFilter)
    items.sort((a, b) => {
      if (sortKey === 'stock_asc') return a.stock - b.stock
      if (sortKey === 'stock_desc') return b.stock - a.stock
      if (sortKey === 'days_asc') return (daysLeft(a) ?? 9999) - (daysLeft(b) ?? 9999)
      if (sortKey === 'value_desc') return (b.costPrice * b.stock) - (a.costPrice * a.stock)
      return a.name.localeCompare(b.name)
    })
    return items
  }, [stockItems, search, statusFilter, catFilter, locFilter, supplierFilter, sortKey])

  function setExportEndYear(y: number) {
    setExportEY(y)
    if (y < exportSY || (y === exportSY && exportEM < exportSM)) setExportEM(exportSM)
  }

  async function handleExport() {
    setDownloading(true); setDlDone(false)
    const BOM = '﻿'
    const exportStart = `${exportSY}-${String(exportSM + 1).padStart(2, '0')}-01`
    const exportEnd   = `${exportEY}-${String(exportEM + 1).padStart(2, '0')}-31`
    const supName = (id: string) => suppliers.find(s => s.id === id)?.name ?? id

    // expiry and movements use date range; full/reorder/valuation use all current data
    const expiryItems = stockItems.filter(i => i.expiryDate && i.expiryDate >= exportStart && i.expiryDate <= exportEnd)
    const rangedMoves = stockMovements.filter(m => m.date && m.date >= exportStart && m.date <= exportEnd)

    if (exportFormat === 'csv') {
      const { h, r } = (() => {
        if (exportType === 'reorder') return {
          h: ['SKU','Name','Status','Stock','Unit','Min Level','Reorder Qty','Est. Cost (฿)','Supplier','Lead Time (days)'],
          r: reorderItems.map(i => [i.sku, i.name, STATUS_STYLE[i.status]?.label ?? i.status, i.stock, i.unit, i.minLevel, i.reorderQty, Math.round(i.reorderQty * i.costPrice), supName(i.supplier), i.leadTimeDays]),
        }
        if (exportType === 'valuation') return {
          h: ['SKU','Name','Category','Stock','Unit','Cost Price (฿)','Total Value (฿)'],
          r: [...stockItems].sort((a,b) => (b.costPrice*b.stock)-(a.costPrice*a.stock)).map(i => [i.sku, i.name, CAT_LABEL[i.category]??i.category, i.stock, i.unit, i.costPrice, Math.round(i.costPrice*i.stock)]),
        }
        if (exportType === 'expiry') return {
          h: ['SKU','Name','Category','Stock','Unit','Expiry Date','Days Until Expiry'],
          r: expiryItems.sort((a,b) => (a.expiryDate??'').localeCompare(b.expiryDate??'')).map(i => [i.sku, i.name, CAT_LABEL[i.category]??i.category, i.stock, i.unit, i.expiryDate??'', daysUntilExpiry(i.expiryDate)??'']),
        }
        if (exportType === 'movements') return {
          h: ['Date','Item','Type','Qty','Reason','User'],
          r: rangedMoves.map(m => [m.date, m.itemName, m.type, m.qty, m.reason??'', m.user??'']),
        }
        return {
          h: ['SKU','Name','Category','Location','Stock','Unit','Min Level','Reorder Qty','Status','Days Left','Cost Price','Sell Price','Cost Value','Supplier','Last Received','Expiry','Notes'],
          r: stockItems.map(i => [i.sku, i.name, CAT_LABEL[i.category]??i.category, LOC_LABEL[i.location]??i.location, i.stock, i.unit, i.minLevel, i.reorderQty, getDisplayStatus(i), daysLeft(i)??'', i.costPrice, i.sellPrice, Math.round(i.costPrice*i.stock), supName(i.supplier), i.lastReceived, i.expiryDate??'', i.notes]),
        }
      })()
      const csv = [h, ...r].map(row => row.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
      const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `brookie_stock_${exportType}_${TODAY.toISOString().slice(0,10)}.csv`; a.click()
      URL.revokeObjectURL(url)
    } else {
      const xlsx = await import('xlsx')
      const wb = xlsx.utils.book_new()
      if (exportType === 'movements') {
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(rangedMoves.map(m => ({
          Date: m.date, Item: m.itemName, Type: m.type, Qty: m.qty, Reason: m.reason??'', User: m.user??'',
        }))), 'Movements')
      } else if (exportType === 'expiry') {
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(expiryItems.sort((a,b) => (a.expiryDate??'').localeCompare(b.expiryDate??'')).map(i => ({
          SKU: i.sku, Name: i.name, Category: CAT_LABEL[i.category]??i.category,
          Stock: i.stock, Unit: i.unit, 'Expiry Date': i.expiryDate, 'Days Until Expiry': daysUntilExpiry(i.expiryDate)??'',
        }))), 'Expiry Report')
      } else if (exportType === 'valuation') {
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet([...stockItems].sort((a,b) => (b.costPrice*b.stock)-(a.costPrice*a.stock)).map(i => ({
          SKU: i.sku, Name: i.name, Category: CAT_LABEL[i.category]??i.category,
          Stock: i.stock, Unit: i.unit, 'Cost Price': i.costPrice, 'Total Value': Math.round(i.costPrice*i.stock),
        }))), 'Valuation')
      } else if (exportType === 'reorder') {
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(reorderItems.map(i => ({
          SKU: i.sku, Name: i.name, Status: STATUS_STYLE[i.status]?.label??i.status,
          'Current Stock': i.stock, Unit: i.unit, 'Min Level': i.minLevel, 'Reorder Qty': i.reorderQty,
          'Est. Cost': Math.round(i.reorderQty*i.costPrice), Supplier: supName(i.supplier), 'Lead Time (days)': i.leadTimeDays,
        }))), 'Reorder List')
      } else {
        xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(stockItems.map(i => ({
          SKU: i.sku, Name: i.name, Category: CAT_LABEL[i.category]??i.category, Location: LOC_LABEL[i.location]??i.location,
          Stock: i.stock, Unit: i.unit, 'Min Level': i.minLevel, 'Reorder Qty': i.reorderQty,
          Status: getDisplayStatus(i), 'Days Left': daysLeft(i)??'', 'Cost Price': i.costPrice, 'Sell Price': i.sellPrice,
          'Cost Value': Math.round(i.costPrice*i.stock), Supplier: supName(i.supplier),
          'Last Received': i.lastReceived, 'Expiry Date': i.expiryDate??'', Notes: i.notes,
        }))), 'Full Inventory')
      }
      xlsx.writeFile(wb, `brookie_stock_${exportType}_${TODAY.toISOString().slice(0,10)}.xlsx`)
    }
    setDownloading(false); setDlDone(true)
    setTimeout(() => setDlDone(false), 1800)
  }

  async function exportReorderPO() {
    const BOM = '﻿'
    const h = ['SKU','Name','Status','Stock','Unit','Min Level','Reorder Qty','Est. Cost (฿)','Supplier','Contact','Email','Lead Time (days)']
    const r = reorderItems.map(i => {
      const sup = suppliers.find(s => s.id === i.supplier)
      return [i.sku, i.name, STATUS_STYLE[i.status]?.label??i.status, i.stock, i.unit, i.minLevel, i.reorderQty, Math.round(i.reorderQty*i.costPrice), sup?.name??i.supplier, sup?.contact??'', sup?.email??'', i.leadTimeDays]
    })
    const csv = [h, ...r].map(row => row.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `brookie_po_${TODAY.toISOString().slice(0,10)}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const chartData = {
    labels: categoryValues.map(([cat]) => CAT_LABEL[cat] ?? cat),
    datasets: [{ data: categoryValues.map(([, v]) => v), backgroundColor: p.primary, borderRadius: 4, barPercentage: 0.65 }],
  }

  const chartOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: p.tooltipBg, titleColor: p.tooltipText, bodyColor: p.tooltipText, padding: 10,
        callbacks: { label: (ctx: TooltipItem<'bar'>) => ` ฿${(ctx.parsed.x ?? 0).toLocaleString()}` },
      },
    },
    scales: {
      x: {
        ticks: { color: p.axisText, font: { size: 11 }, callback: (v: number | string) => `฿${Number(v).toLocaleString()}` },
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0, fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>Stock</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>ระบบจัดการสินค้าคงคลัง · อัปเดต 23 ธ.ค. 2569</p>
        </div>
        <button
          onClick={() => { if (!showExport) setDlDone(false); setShowExport(v => !v) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
            background: showExport ? 'var(--text-primary)' : 'var(--card-bg)',
            color: showExport ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)', borderRadius: 8,
            boxShadow: 'var(--card-shadow)', transition: 'all 0.15s',
            fontFamily: "'Balto','DM Sans',sans-serif",
          }}
        >
          <Download size={13} />
          Export
        </button>
      </div>

      {/* Export Panel */}
      {showExport && (
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto','DM Sans','Sarabun',sans-serif" }}>Export Report</span>
            <button onClick={() => setShowExport(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 0, color: 'var(--text-muted)' }}>
              <X size={14} />
            </button>
          </div>
          <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Report type */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 60, flexShrink: 0 }}>Report</span>
              {(['full', 'reorder', 'valuation', 'expiry', 'movements'] as ExportType[]).map(t => (
                <button key={t} onClick={() => setExportType(t)} style={{
                  padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                  background: exportType === t ? 'var(--text-primary)' : 'transparent',
                  color: exportType === t ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-secondary)',
                  border: exportType === t ? '1px solid transparent' : '1px solid var(--border-subtle)',
                  fontFamily: "'Balto','DM Sans',sans-serif", transition: 'all 0.15s',
                }}>
                  {{ full: 'Full Inventory', reorder: 'Reorder List', valuation: 'Valuation', expiry: 'Expiry', movements: 'Movements' }[t]}
                </button>
              ))}
            </div>
            {/* Date range — only for expiry and movements */}
            {(exportType === 'expiry' || exportType === 'movements') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 60, flexShrink: 0 }}>
                {exportType === 'expiry' ? 'Expiry date' : 'Movement date'}
              </span>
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
            )}
            {/* Format + Download */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingTop: 4, borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', border: '1px solid var(--border-subtle)', borderRadius: 8, overflow: 'hidden' }}>
                {(['csv', 'xlsx'] as ExportFormat[]).map((f, i) => (
                  <button key={f} onClick={() => setExportFormat(f)}
                    style={{
                      padding: '6px 14px', fontSize: 11, fontWeight: 500, cursor: 'pointer',
                      borderLeft: i > 0 ? '1px solid var(--border-subtle)' : 'none', border: 'none',
                      background: exportFormat === f ? 'var(--text-primary)' : 'transparent',
                      color: exportFormat === f ? (theme === 'dark' ? '#0d0b09' : '#f9f4ee') : 'var(--text-secondary)',
                      fontFamily: "'Balto','DM Sans',sans-serif", transition: 'all 0.15s',
                    }}>
                    {f}
                  </button>
                ))}
              </div>
              <button onClick={handleExport} disabled={downloading}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 18px', fontSize: 12, fontWeight: 500,
                  background: dlDone ? 'rgba(200,169,126,0.15)' : downloading ? 'var(--bar-track)' : 'linear-gradient(180deg,#2c2c2c 0%,#000 100%)',
                  color: dlDone ? '#c8a97e' : downloading ? 'var(--text-secondary)' : '#f9f4ee',
                  border: dlDone ? '1px solid rgba(200,169,126,0.4)' : 'none',
                  borderRadius: 8, cursor: downloading ? 'default' : 'pointer',
                  fontFamily: "'Balto','DM Sans',sans-serif",
                  boxShadow: dlDone || downloading ? 'none' : '0 2px 8px rgba(0,0,0,0.28)',
                  transition: 'all 0.2s', minWidth: 140,
                }}>
                {dlDone
                  ? <><Check size={13} /> Downloaded</>
                  : downloading ? 'Generating...'
                  : <><Download size={13} /> Download {exportFormat.toUpperCase()}</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? 'repeat(6,1fr)' : md ? 'repeat(3,1fr)' : 'repeat(2,1fr)', gap: 12 }}>
        {[
          { label: 'Total SKUs',       value: String(stockItems.length),    sub: `${new Set(stockItems.map(i => i.category)).size} categories`, color: 'var(--text-primary)' },
          { label: 'Inventory Value',  value: `฿${fmt(inventoryValue)}`,   sub: 'at cost price',      color: 'var(--text-primary)' },
          { label: 'Reorder Needed',   value: String(reorderItems.length), sub: 'low / critical / out',color: '#7a6040' },
          { label: 'Out of Stock',     value: String(outOfStock),          sub: 'items at zero',      color: '#7a4a4a' },
          { label: 'Expiring ≤14d',   value: String(expiringItems.length),sub: 'check soon',         color: '#7a6040' },
          { label: 'Avg Expiry',       value: avgExpiryDays !== null ? `${avgExpiryDays}d` : '—', sub: 'among expiring', color: avgExpiryDays !== null && avgExpiryDays <= 7 ? '#7a4a4a' : 'var(--text-primary)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 18px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8, letterSpacing: '0.02em' }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 500, color: s.color, letterSpacing: '-0.02em', lineHeight: 1.1 }}>{s.value}</div>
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
          placeholder="Search name or SKU…"
          style={{ width: 200, padding: '9px 14px', fontSize: 13 }}
        />
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {(['all', 'normal', 'low', 'critical', 'out', 'expiring'] as DisplayStatus[]).map(s => {
            const st = STATUS_STYLE[s]
            const active = statusFilter === s
            return (
              <button key={s} onClick={() => setStatusFilter(s)} style={{
                padding: '7px 13px', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                background: active ? (s === 'all' ? 'var(--text-primary)' : st?.bg ?? 'var(--text-primary)') : 'transparent',
                color: active ? (s === 'all' ? 'var(--card-bg)' : st?.color ?? 'var(--card-bg)') : 'var(--text-secondary)',
                border: active ? (s === 'all' ? '1px solid transparent' : `1px solid ${st?.border}`) : '1px solid var(--border-subtle)',
                fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
              }}>
                {s === 'all' ? 'All' : st?.label ?? s}
              </button>
            )
          })}
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={selStyle}>
          <option value="all">All Categories</option>
          {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={locFilter} onChange={e => setLocFilter(e.target.value)} style={selStyle}>
          <option value="all">All Locations</option>
          {Object.entries(LOC_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={supplierFilter} onChange={e => setSupplierFilter(e.target.value)} style={selStyle}>
          <option value="all">All Suppliers</option>
          {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)} style={{ ...selStyle, marginLeft: 'auto' }}>
          <option value="name">Name A→Z</option>
          <option value="stock_asc">Stock ↑</option>
          <option value="stock_desc">Stock ↓</option>
          <option value="days_asc">Days Left ↑</option>
          <option value="value_desc">Value ↓</option>
        </select>
      </div>

      {/* Reorder List */}
      {reorderItems.length > 0 && (
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>
              Reorder List
              <span style={{ fontSize: 12, color: '#7a6040', fontWeight: 400, marginLeft: 10 }}>{reorderItems.length} items need attention</span>
            </div>
            <button onClick={exportReorderPO} style={{ fontSize: 12, padding: '6px 14px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
              Export PO
            </button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['Status', 'Item', 'Current / Min', 'Reorder Qty', 'Est. Cost', 'Supplier', 'Lead Time'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reorderItems.map((item, idx) => {
                const s = STATUS_STYLE[item.status]
                const sup = suppliers.find(x => x.id === item.supplier)
                return (
                  <tr key={item.id} style={{ borderBottom: idx < reorderItems.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                    <td style={{ padding: '10px 20px' }}>
                      <span style={{ fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 4, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>{s.label}</span>
                    </td>
                    <td style={{ padding: '10px 20px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{item.sku}</div>
                    </td>
                    <td style={{ padding: '10px 20px', fontSize: 13, color: 'var(--text-primary)' }}>
                      {item.stock} / {item.minLevel} <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.unit}</span>
                    </td>
                    <td style={{ padding: '10px 20px', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.reorderQty} {item.unit}</td>
                    <td style={{ padding: '10px 20px', fontSize: 13, color: 'var(--text-primary)' }}>฿{fmt(Math.round(item.reorderQty * item.costPrice))}</td>
                    <td style={{ padding: '10px 20px', fontSize: 12, color: 'var(--text-secondary)' }}>{sup?.name ?? item.supplier}</td>
                    <td style={{ padding: '10px 20px', fontSize: 12, color: 'var(--text-secondary)' }}>{item.leadTimeDays}d</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Full Inventory Table */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Inventory</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 10 }}>{filteredItems.length} of {stockItems.length} items</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 960 }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['SKU', 'Name', 'Category', 'Location', 'Stock', 'Days Left', 'Status', 'Cost Value', 'Supplier', 'Last Recv.', 'Expiry'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, idx) => {
                const ds = getDisplayStatus(item)
                const s = STATUS_STYLE[ds]
                const dl = daysLeft(item)
                const expDays = daysUntilExpiry(item.expiryDate)
                const sup = suppliers.find(x => x.id === item.supplier)
                const stockPct = Math.min(100, item.minLevel > 0 ? (item.stock / item.minLevel) * 100 : 100)
                const barColor = item.stock === 0 ? '#7a4a4a' : item.stock < item.minLevel ? '#7a6040' : '#4a7a52'
                return (
                  <tr key={item.id} style={{ borderBottom: idx < filteredItems.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                    <td style={{ padding: '11px 16px', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{item.sku}</td>
                    <td style={{ padding: '11px 16px', minWidth: 160 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{item.name}</div>
                      {item.notes && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{item.notes}</div>}
                    </td>
                    <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{CAT_LABEL[item.category] ?? item.category}</td>
                    <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{LOC_LABEL[item.location] ?? item.location}</td>
                    <td style={{ padding: '11px 16px', minWidth: 110 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {item.stock} <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 400 }}>{item.unit}</span>
                      </div>
                      <div style={{ marginTop: 4, height: 3, background: 'var(--bar-track)', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${stockPct}%`, background: barColor, borderRadius: 2, transition: 'width 0.3s' }} />
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>min {item.minLevel}</div>
                    </td>
                    <td style={{ padding: '11px 16px', whiteSpace: 'nowrap' }}>
                      {dl === null
                        ? <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                        : <span style={{ fontSize: 12, fontWeight: 500, color: dl <= 7 ? '#7a4a4a' : dl <= 14 ? '#7a6040' : 'var(--text-primary)' }}>{dl}d</span>
                      }
                    </td>
                    <td style={{ padding: '11px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 500, padding: '3px 8px', borderRadius: 4, background: s.bg, color: s.color, border: `1px solid ${s.border}`, whiteSpace: 'nowrap' }}>{s.label}</span>
                    </td>
                    <td style={{ padding: '11px 16px', fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {item.costPrice * item.stock > 0 ? `฿${fmt(Math.round(item.costPrice * item.stock))}` : '—'}
                    </td>
                    <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{sup?.name ?? item.supplier}</td>
                    <td style={{ padding: '11px 16px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{item.lastReceived}</td>
                    <td style={{ padding: '11px 16px', whiteSpace: 'nowrap' }}>
                      {item.expiryDate
                        ? <span style={{ fontSize: 12, color: expDays !== null && expDays <= 7 ? '#7a4a4a' : expDays !== null && expDays <= 14 ? '#7a6040' : 'var(--text-secondary)' }}>
                            {item.expiryDate}{expDays !== null && expDays <= 14 ? ` (${expDays}d)` : ''}
                          </span>
                        : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                      }
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart + Category Health */}
      <div style={{ display: 'grid', gridTemplateColumns: lg ? '1fr 1fr' : '1fr', gap: 16 }}>
        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', padding: '20px 24px' }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 20 }}>Inventory Value by Category</div>
          <div style={{ height: 260 }}>
            <Bar key={theme} data={chartData} options={chartOptions} />
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 14px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Category Health</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--table-header-bg)' }}>
                {['Category', 'Normal', 'Low', 'Critical', 'Out', 'Expiring'].map(h => (
                  <th key={h} style={{ padding: '8px 16px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categoryHealth.map((row, idx) => (
                <tr key={row.cat} style={{ borderBottom: idx < categoryHealth.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                  <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{CAT_LABEL[row.cat] ?? row.cat}</td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: row.normal   > 0 ? '#4a7a52' : 'var(--text-muted)' }}>{row.normal   || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: row.low      > 0 ? '#7a6040' : 'var(--text-muted)' }}>{row.low      || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: row.critical > 0 ? '#7a4a4a' : 'var(--text-muted)' }}>{row.critical || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: row.out      > 0 ? 'var(--text-secondary)' : 'var(--text-muted)' }}>{row.out      || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: row.expiring > 0 ? '#7a6040' : 'var(--text-muted)' }}>{row.expiring || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement Log */}
      <div style={{ background: 'var(--card-bg)', border: 'var(--card-border)', borderRadius: 12, boxShadow: 'var(--card-shadow)', overflow: 'hidden' }}>
        <button
          onClick={() => setShowMovements(v => !v)}
          style={{ width: '100%', padding: '16px 24px', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left' }}
        >
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif" }}>
            Movement Log
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 10 }}>{stockMovements.length} entries · last 14 days</span>
          </span>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)', display: 'inline-block', transform: showMovements ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
        </button>
        {showMovements && (
          <>
            <div style={{ height: 1, background: 'var(--border-subtle)' }} />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--table-header-bg)' }}>
                  {['Date', 'Item', 'Type', 'Qty', 'Reason', 'User'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', letterSpacing: '0.02em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stockMovements.map((m, idx) => {
                  const ts = MOVE_STYLE[m.type] ?? { label: m.type, color: 'var(--text-secondary)', bg: 'transparent' }
                  return (
                    <tr key={m.id} style={{ borderBottom: idx < stockMovements.length - 1 ? '1px solid var(--row-divider)' : 'none' }}>
                      <td style={{ padding: '10px 20px', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{m.date}</td>
                      <td style={{ padding: '10px 20px', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{m.itemName}</td>
                      <td style={{ padding: '10px 20px' }}>
                        <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 4, background: ts.bg, color: ts.color }}>{ts.label}</span>
                      </td>
                      <td style={{ padding: '10px 20px', fontSize: 13, fontWeight: 500, color: m.qty < 0 ? '#7a4a4a' : 'var(--text-primary)' }}>{m.qty > 0 ? `+${m.qty}` : m.qty}</td>
                      <td style={{ padding: '10px 20px', fontSize: 12, color: 'var(--text-secondary)' }}>{m.reason}</td>
                      <td style={{ padding: '10px 20px', fontSize: 12, color: 'var(--text-secondary)' }}>{m.user}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </>
        )}
      </div>

    </div>
  )
}
