import api from './client'

async function downloadBlob(endpoint: string, params: Record<string, string | undefined>, filename: string) {
  const r = await api.get(endpoint, { params, responseType: 'blob' })
  const url = URL.createObjectURL(new Blob([r.data], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

async function fetchText(endpoint: string, params: Record<string, string | undefined>): Promise<string> {
  const r = await api.get(endpoint, { params, responseType: 'text' })
  return (r.data as string).replace(/^﻿/, '') // strip BOM for xlsx parsing
}

export async function exportSalesCsv(startDate?: string, endDate?: string) {
  await downloadBlob('/api/export/sales', { start_date: startDate, end_date: endDate }, 'brookie_brew_sales_transactions.csv')
}

export async function exportSalesXlsx(startDate?: string, endDate?: string) {
  const { read, writeFile } = await import('xlsx')
  const csv = await fetchText('/api/export/sales', { start_date: startDate, end_date: endDate })
  const wb = read(csv, { type: 'string' })
  writeFile(wb, 'brookie_brew_sales_transactions.xlsx')
}

export async function exportRawMembers(startDate?: string, endDate?: string) {
  return downloadBlob('/api/export/members', { start_date: startDate, end_date: endDate }, 'brookie_brew_members.csv')
}
export async function exportRawStock(startDate?: string, endDate?: string) {
  return downloadBlob('/api/export/stock', { start_date: startDate, end_date: endDate }, 'brookie_brew_stock.csv')
}
export async function exportRawMovements(startDate?: string, endDate?: string) {
  return downloadBlob('/api/export/movements', { start_date: startDate, end_date: endDate }, 'brookie_brew_stock_movements.csv')
}
export async function exportRawEmployees(startDate?: string, endDate?: string) {
  return downloadBlob('/api/export/employees', { start_date: startDate, end_date: endDate }, 'brookie_brew_employees.csv')
}

export async function exportMembersXlsx(startDate?: string, endDate?: string) {
  const { read, writeFile } = await import('xlsx')
  const csv = await fetchText('/api/export/members', { start_date: startDate, end_date: endDate })
  const wb = read(csv, { type: 'string' })
  writeFile(wb, 'brookie_brew_members.xlsx')
}

export async function exportEmployeesXlsx(startDate?: string, endDate?: string) {
  const { read, writeFile } = await import('xlsx')
  const csv = await fetchText('/api/export/employees', { start_date: startDate, end_date: endDate })
  const wb = read(csv, { type: 'string' })
  writeFile(wb, 'brookie_brew_employees.xlsx')
}
