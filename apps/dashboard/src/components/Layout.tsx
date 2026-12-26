import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import { useBreakpoint } from '../hooks/useBreakpoint'

export default function Layout() {
  const { width } = useBreakpoint()
  const isMobile = width < 768
  const isTablet = width < 1024

  const [userCollapsed, setUserCollapsed] = useState(() =>
    (typeof window !== 'undefined' ? window.innerWidth : 1024) < 1024 ||
    localStorage.getItem('sidebar-collapsed') === 'true'
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (isTablet) setUserCollapsed(true)
  }, [isTablet])

  useEffect(() => {
    if (!isMobile) setMobileOpen(false)
  }, [isMobile])

  function handleToggle() {
    setUserCollapsed(c => {
      const next = !c
      localStorage.setItem('sidebar-collapsed', String(next))
      return next
    })
  }

  const sidebarCollapsed = isMobile ? false : userCollapsed
  const mainPad = isMobile
    ? '68px 16px 24px'
    : isTablet ? '28px 24px' : '32px 36px'

  return (
    <div style={{ display: 'flex', width: '100%', minHeight: '100vh', background: 'transparent' }}>
      <style>{`@keyframes pageFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Mobile backdrop */}
      {isMobile && mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 998 }}
        />
      )}

      {/* Mobile top bar */}
      {isMobile && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: 48, zIndex: 999,
          background: 'rgba(10, 8, 6, 0.95)',
          backdropFilter: 'blur(28px) saturate(160%)',
          WebkitBackdropFilter: 'blur(28px) saturate(160%)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', padding: '0 16px', gap: 12,
        }}>
          <button
            onClick={() => setMobileOpen(v => !v)}
            style={{
              width: 32, height: 32, borderRadius: 6,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flexShrink: 0,
            }}
          >
            <Menu size={14} color="rgba(249,244,238,0.8)" />
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#f9f4ee', letterSpacing: '-0.01em', fontFamily: "'Playfair Display', serif" }}>
            Brookie Brew<span style={{ color: '#c8a97e' }}>.</span>
          </span>
        </div>
      )}

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={handleToggle}
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <main style={{
        flex: 1,
        padding: mainPad,
        background: 'transparent',
        overflowY: 'auto',
        minWidth: 0,
        animation: 'pageFadeIn 220ms ease-out',
      }}>
        <Outlet />
      </main>
    </div>
  )
}
