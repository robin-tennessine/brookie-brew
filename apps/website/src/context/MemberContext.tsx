'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'https://brookie-brew-production.up.railway.app';

export type Member = {
  id: number;
  name: string;
  email: string;
  phone: string;
  tier: 'bronze' | 'silver' | 'gold';
  points: number;
  total_spend: number;
  visit_count: number;
  joined_at: string | null;
  last_visit: string | null;
  next_tier: string | null;
  spend_to_next_tier: number;
};

type MemberCtx = {
  member: Member | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => void;
};

const MemberContext = createContext<MemberCtx>({} as MemberCtx);
export const useMember = () => useContext(MemberContext);

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('bb_member_token');
    setToken(null);
    setMember(null);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('bb_member_token');
    if (!stored) { setLoading(false); return; }
    setToken(stored);
    fetch(`${API}/api/members/me`, { headers: { Authorization: `Bearer ${stored}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setMember(data); else logout(); })
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API}/api/members/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.detail ?? 'Login failed'); }
    const data = await res.json();
    localStorage.setItem('bb_member_token', data.access_token);
    setToken(data.access_token);
    setMember(data.member);
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    const res = await fetch(`${API}/api/members/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password }),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.detail ?? 'Registration failed'); }
    const data = await res.json();
    localStorage.setItem('bb_member_token', data.access_token);
    setToken(data.access_token);
    setMember(data.member);
  };

  return (
    <MemberContext.Provider value={{ member, token, loading, login, register, logout }}>
      {children}
    </MemberContext.Provider>
  );
}
