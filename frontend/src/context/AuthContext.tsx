import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

interface User {
  name: string
  role: 'admin' | 'manager' | 'barista'
  email: string
}

interface AuthContextValue {
  user: User | null
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('brookie-brew_user')
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    if (user) localStorage.setItem('brookie-brew_user', JSON.stringify(user))
    else localStorage.removeItem('brookie-brew_user')
  }, [user])

  async function login(username: string, password: string) {
    try {
      const res = await api.post('/api/auth/login', { username, password })
      const { access_token, role, name } = res.data
      localStorage.setItem('brookie-brew_token', access_token)
      setUser({ name, role, email: username })
      return { success: true }
    } catch (err: unknown) {
      const e = err as { response?: { status?: number } }
      if (e.response?.status === 400 || e.response?.status === 401) {
        return { success: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่' }
      }
      return { success: false, error: 'ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่' }
    }
  }

  function logout() {
    localStorage.removeItem('brookie-brew_token')
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
