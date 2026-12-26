import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Eye, EyeOff, Sun, Moon } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!username && !password) { setError('กรุณากรอกอีเมลและรหัสผ่าน'); return }
    if (!username) { setError('กรุณากรอกอีเมล'); return }
    if (!password) { setError('กรุณากรอกรหัสผ่าน'); return }
    setError('')
    setLoading(true)
    const result = await login(username, password)
    if (result.success) {
      setLoading(false)
      setSuccess(true)
      setTimeout(() => setFadeOut(true), 80)
      setTimeout(() => navigate('/'), 460)
    } else {
      setError(result.error ?? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
      setLoading(false)
    }
  }

  return (
    <>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 2, background: 'var(--text-primary)', zIndex: 100 }} />

      {success && (
        <div style={{
          position: 'fixed', bottom: 28, left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 300,
          background: 'var(--card-bg)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '2px solid #c8a97e',
          borderRadius: 8,
          padding: '10px 18px',
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 12, color: 'var(--text-primary)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          whiteSpace: 'nowrap',
          animation: 'bk-slide-up 0.22s ease-out',
        }}>
          <span style={{ color: '#c8a97e', fontSize: 14, lineHeight: 1 }}>✓</span>
          เข้าสู่ระบบสำเร็จ
        </div>
      )}

      <button
        onClick={toggle}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        style={{
          position: 'fixed', top: 16, right: 16, zIndex: 200,
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--card-bg)',
          border: 'var(--card-border)',
          boxShadow: 'var(--card-shadow)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        {theme === 'dark' ? <Sun size={14} color="var(--text-secondary)" /> : <Moon size={14} color="var(--text-secondary)" />}
      </button>

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
        background: 'var(--page-bg)',
        padding: '40px 24px',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 300ms ease-out',
      }}>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontFamily: "'Playfair Display', serif" }}>
            Brookie Brew<span style={{ color: '#c8a97e' }}>.</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '5px 0 0', letterSpacing: '0.1em' }}>
            SPECIALTY COFFEE
          </p>
        </div>

        <div style={{
          width: '100%', maxWidth: 340,
          background: 'var(--card-bg)',
          backdropFilter: 'blur(28px) saturate(180%)',
          WebkitBackdropFilter: 'blur(28px) saturate(180%)',
          border: 'var(--card-border)',
          borderRadius: 14,
          boxShadow: 'var(--card-shadow)',
          padding: '32px 28px',
        }}>
          <h1 style={{
            fontSize: 18, fontWeight: 500, color: 'var(--text-primary)',
            margin: '0 0 24px', letterSpacing: '-0.01em', textAlign: 'center',
            fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
          }}>
            เข้าสู่ระบบ
          </h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

            <input
              className="bk-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="yourname@brookie-brew.com"
              autoComplete="username"
              style={success ? { background: 'rgba(16,185,129,0.1)', borderColor: '#22C55E' } : undefined}
            />

            <div style={{ position: 'relative' }}>
              <input
                className="bk-input"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                style={success ? { background: 'rgba(16,185,129,0.1)', borderColor: '#22C55E', paddingRight: 44 } : { paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPass(v => !v)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 0, color: 'var(--text-muted)',
              }}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {error && (
              <div style={{
                background: 'var(--table-header-bg)', border: '1px solid var(--text-primary)',
                borderRadius: 6, padding: '9px 13px',
                fontSize: 12, color: 'var(--text-primary)',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 6, padding: '13px',
                background: loading ? 'var(--bar-track)' : 'linear-gradient(180deg, #2c2c2c 0%, #000000 100%)',
                color: loading ? 'var(--text-secondary)' : '#f9f4ee',
                border: 'none', borderRadius: 8,
                boxShadow: loading ? 'none' : '0 2px 8px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08)',
                fontSize: 14, fontWeight: 500,
                fontFamily: "'Balto', 'DM Sans', 'Sarabun', sans-serif",
                cursor: loading ? 'default' : 'pointer',
                transition: 'opacity 0.15s', letterSpacing: '0.01em',
              }}
              onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.opacity = '0.85' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1' }}
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>

          </form>

          <p style={{ marginTop: 24, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
            มีปัญหาการเข้าสู่ระบบ ติดต่อผู้ดูแลระบบ
          </p>
        </div>
      </div>
    </>
  )
}
