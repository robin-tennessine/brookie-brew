'use client';

import { useState } from 'react';
import { useMember } from '@/context/MemberContext';

type Tab = 'login' | 'register';

export default function MemberModal({ onClose }: { onClose: () => void }) {
  const { login, register } = useMember();
  const [tab, setTab] = useState<Tab>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.phone, form.password);
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: '12px 14px',
    fontFamily: 'var(--font-body)',
    fontSize: 14,
    fontWeight: 300,
    color: '#f2f0eb',
    outline: 'none',
    transition: 'border-color 0.15s ease, background 0.15s ease',
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          zIndex: 300,
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'min(420px, 92vw)',
        background: '#111111',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
        padding: '32px 28px',
        zIndex: 301,
      }}>
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16,
            background: 'rgba(255,255,255,0.06)', border: 'none', cursor: 'pointer',
            color: 'rgba(242,240,235,0.6)', fontSize: 14, width: 32, height: 32,
            borderRadius: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >✕</button>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--font-brand)', fontWeight: 400, fontSize: 22, color: '#f2f0eb', marginBottom: 4 }}>
            Brookie Brew<span style={{ color: 'var(--gold)' }}>.</span>
          </div>
          <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.45)' }}>
            Earn points on every purchase. Tier up to Silver and Gold.
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 24 }}>
          {(['login', 'register'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13,
                color: tab === t ? '#f2f0eb' : 'rgba(242,240,235,0.35)',
                padding: '0 0 12px',
                marginRight: 24,
                borderBottom: tab === t ? '1px solid #f2f0eb' : '1px solid transparent',
                marginBottom: -1,
              }}
            >
              {t === 'login' ? 'Log in' : 'Create account'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tab === 'register' && (
            <>
              <input placeholder="Full name" value={form.name} onChange={set('name')} required className="bb-modal-input" style={inputStyle} />
              <input placeholder="Phone number" value={form.phone} onChange={set('phone')} className="bb-modal-input" style={inputStyle} />
            </>
          )}
          <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required className="bb-modal-input" style={inputStyle} />
          <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required className="bb-modal-input" style={inputStyle} />

          {error && (
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: '#ff6b6b', margin: 0 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 4,
              background: '#f2f0eb', color: '#0a0a0a',
              border: 'none', borderRadius: 100,
              padding: '14px 28px',
              fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              transition: 'opacity 0.15s ease',
            }}
          >
            {loading ? 'Please wait…' : tab === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        {/* Tier perks */}
        {tab === 'register' && (
          <div style={{ marginTop: 20, padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 400, color: 'rgba(242,240,235,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Member benefits</div>
            {[
              ['Bronze', 'Start earning 1 pt per ฿10'],
              ['Silver', '฿8,000 total spend'],
              ['Gold', '฿20,000 total spend'],
            ].map(([tier, desc]) => (
              <div key={tier} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: '#f2f0eb' }}>{tier}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(242,240,235,0.4)' }}>{desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
