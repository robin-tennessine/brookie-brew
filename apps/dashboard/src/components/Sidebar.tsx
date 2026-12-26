import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, TrendingUp, Users, Package, Briefcase, LogOut, Sun, Moon, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const NAV = [
  { to: '/',          icon: LayoutDashboard, label: 'Overview' },
  { to: '/sales',     icon: TrendingUp,      label: 'Sales' },
  { to: '/crm',       icon: Users,           label: 'Members' },
  { to: '/stock',     icon: Package,         label: 'Stock' },
  { to: '/employees', icon: Briefcase,       label: 'Employees' },
]

const ICON_COLOR_ACTIVE   = '#000000'
const ICON_COLOR_INACTIVE = 'rgba(249,244,238,0.4)'
const TEXT_COLOR_INACTIVE = 'rgba(249,244,238,0.5)'

const labelStyle = (collapsed: boolean): React.CSSProperties => ({
  maxWidth: collapsed ? 0 : 140,
  opacity: collapsed ? 0 : 1,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  transition: 'max-width 0.22s ease, opacity 0.14s ease',
  pointerEvents: 'none',
})

const iconBtnBase: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '9px 12px',
  borderRadius: 6,
  width: '100%',
  gap: 10,
  fontSize: 13,
  color: TEXT_COLOR_INACTIVE,
  transition: 'color 0.15s',
}

const collapseBtn: React.CSSProperties = {
  width: 26,
  height: 26,
  borderRadius: 6,
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.1)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  flexShrink: 0,
  transition: 'background 0.15s',
}

export default function Sidebar({
  collapsed, onToggle, isMobile, mobileOpen, onMobileClose,
}: {
  collapsed: boolean
  onToggle: () => void
  isMobile: boolean
  mobileOpen: boolean
  onMobileClose: () => void
}) {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)

  function handleLogout() {
    setConfirmLogout(true)
  }

  function doLogout() {
    setConfirmLogout(false)
    logout()
    navigate('/login')
    if (isMobile) onMobileClose()
  }

  const baseAside: React.CSSProperties = {
    background: 'rgba(10, 8, 6, 0.90)',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    borderRight: '1px solid rgba(255,255,255,0.07)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flexShrink: 0,
  }

  const asideStyle: React.CSSProperties = isMobile ? {
    ...baseAside,
    position: 'fixed',
    top: 0,
    left: 0,
    width: 220,
    height: '100vh',
    zIndex: 1000,
    transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
    transition: 'transform 0.25s ease',
  } : {
    ...baseAside,
    width: collapsed ? 64 : 220,
    height: '100vh',
    position: 'sticky',
    top: 0,
    transition: 'width 0.22s ease',
  }

  return (
    <>
    <aside style={asideStyle}>

      {/* Header */}
      <div style={{
        padding: collapsed && !isMobile ? '20px 0 16px' : '20px 20px 18px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        flexDirection: collapsed && !isMobile ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
        gap: collapsed && !isMobile ? 8 : 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
          <img
            src="/logo.png"
            alt="Brookie Brew"
            style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
          />
          <div style={labelStyle(collapsed && !isMobile)}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#f9f4ee', letterSpacing: '-0.02em', fontFamily: "'Playfair Display', serif" }}>
              Brookie Brew<span style={{ color: '#c8a97e' }}>.</span>
            </div>
            <div style={{ fontSize: 10, color: 'rgba(249,244,238,0.35)', letterSpacing: '0.08em', marginTop: 1 }}>MANAGEMENT</div>
          </div>
        </div>

        <button
          onClick={isMobile ? onMobileClose : onToggle}
          title={isMobile ? 'Close menu' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={collapseBtn}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
        >
          {isMobile
            ? <X size={12} color="rgba(249,244,238,0.6)" />
            : collapsed
              ? <ChevronRight size={12} color="rgba(249,244,238,0.6)" />
              : <ChevronLeft  size={12} color="rgba(249,244,238,0.6)" />
          }
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={collapsed && !isMobile ? label : undefined}
            onClick={isMobile ? onMobileClose : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 6,
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: isActive ? 500 : 400,
              color: isActive ? ICON_COLOR_ACTIVE : TEXT_COLOR_INACTIVE,
              background: isActive ? 'rgba(249,244,238,0.95)' : 'transparent',
              boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,1)' : 'none',
              transition: 'all 0.15s',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={14}
                  color={isActive ? ICON_COLOR_ACTIVE : ICON_COLOR_INACTIVE}
                  strokeWidth={isActive ? 2 : 1.6}
                  style={{ flexShrink: 0 }}
                />
                <span style={labelStyle(collapsed && !isMobile)}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '10px 10px 14px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 1 }}>

        {/* User info */}
        <div style={{
          padding: '6px 12px 10px',
          maxHeight: collapsed && !isMobile ? 0 : 56,
          opacity: collapsed && !isMobile ? 0 : 1,
          overflow: 'hidden',
          transition: 'max-height 0.22s ease, opacity 0.14s ease',
          pointerEvents: collapsed && !isMobile ? 'none' : 'auto',
        }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'rgba(249,244,238,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name ?? '—'}
          </div>
          <div style={{ fontSize: 10, color: 'rgba(249,244,238,0.25)', marginTop: 2, textTransform: 'capitalize' }}>
            {user?.role ?? '—'}
          </div>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggle}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{ ...iconBtnBase, justifyContent: collapsed && !isMobile ? 'center' : 'flex-start' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(249,244,238,0.65)')}
          onMouseLeave={e => (e.currentTarget.style.color = TEXT_COLOR_INACTIVE)}
        >
          {theme === 'dark'
            ? <Sun  size={14} strokeWidth={1.6} style={{ flexShrink: 0 }} />
            : <Moon size={14} strokeWidth={1.6} style={{ flexShrink: 0 }} />
          }
          <span style={labelStyle(collapsed && !isMobile)}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </span>
        </button>

        {/* Sign out */}
        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Sign out' : undefined}
          style={{ ...iconBtnBase, justifyContent: collapsed && !isMobile ? 'center' : 'flex-start' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(249,244,238,0.65)')}
          onMouseLeave={e => (e.currentTarget.style.color = TEXT_COLOR_INACTIVE)}
        >
          <LogOut size={14} strokeWidth={1.6} style={{ flexShrink: 0 }} />
          <span style={labelStyle(collapsed && !isMobile)}>Sign out</span>
        </button>

      </div>
    </aside>

    {confirmLogout && (
      <div
        onClick={() => setConfirmLogout(false)}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.35)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: 'var(--surface-flat)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 14,
            padding: '28px 28px 24px',
            width: 288,
            boxShadow: '0 8px 40px rgba(0,0,0,0.14)',
            animation: 'bk-fade-in 0.18s ease-out',
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.01em', fontFamily: "'Playfair Display', serif" }}>
            ออกจากระบบ?
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
            คุณต้องการออกจากระบบใช่ไหม?
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setConfirmLogout(false)}
              style={{
                flex: 1, padding: '10px',
                background: 'none',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8, cursor: 'pointer',
                fontSize: 13, color: 'var(--text-secondary)',
                fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
                transition: 'border-color 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--text-primary)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
            >
              ยกเลิก
            </button>
            <button
              onClick={doLogout}
              style={{
                flex: 1, padding: '10px',
                background: 'linear-gradient(180deg, #2c2c2c 0%, #000000 100%)',
                border: 'none',
                borderRadius: 8, cursor: 'pointer',
                fontSize: 13, color: '#f9f4ee',
                fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
                boxShadow: '0 2px 8px rgba(0,0,0,0.28)',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    )}
  </>
  )
}
