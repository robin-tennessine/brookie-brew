'use client';

import { useState } from 'react';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

type FormState = 'idle' | 'submitting' | 'success';

export default function WholesalePage() {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    volume: '',
    message: '',
  });
  const [state, setState] = useState<FormState>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setState('submitting');
    setTimeout(() => setState('success'), 1200);
  };

  const field = (label: string, key: keyof typeof form, type = 'text', placeholder = '') => (
    <div>
      <label
        style={{
          display: 'block',
          fontFamily: 'var(--font-body)',
          fontWeight: 300,
          fontSize: 12,
          color: 'rgba(242,240,235,0.4)',
          marginBottom: 10,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        required
        style={{
          width: '100%',
          fontFamily: 'var(--font-body)',
          fontWeight: 300,
          fontSize: 15,
          color: '#f2f0eb',
          background: 'transparent',
          border: 'none',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          padding: '12px 0',
          outline: 'none',
        }}
      />
    </div>
  );

  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64 }}>
        {/* Header */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 72, paddingBottom: 64 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'end' }} className="bb-col-2">
              <div>
                <h1
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 'clamp(48px, 6vw, 88px)',
                    letterSpacing: '-0.03em',
                    lineHeight: 1,
                    marginBottom: 24,
                  }}
                >
                  Wholesale<br />
                  <span style={{ fontStyle: 'italic', color: 'var(--gold)' }}>&amp; catering.</span>
                </h1>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 16,
                    lineHeight: 1.75,
                    color: 'rgba(242,240,235,0.5)',
                    maxWidth: 400,
                  }}
                >
                  We supply specialty coffee to offices, hotels, restaurants, and cafés across Bangkok. All roasted fresh at our Ekkamai roastery.
                </p>
              </div>

              {/* Stats — inline list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  ['Minimum order', '5 kg / month'],
                  ['Lead time', '3–5 working days'],
                  ['Roast freshness', 'Dispatched within 48h of roast'],
                  ['Catering', 'Events from 20 to 500+ pax'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: 24,
                      padding: '16px 0',
                      borderBottom: '1px solid rgba(255,255,255,0.07)',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)' }}>
                      {label}
                    </span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 15, color: '#f2f0eb', textAlign: 'right' }}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: '0 var(--side-pad)' }}>
          <div
            style={{
              maxWidth: 'var(--max-w)',
              margin: '0 auto',
              paddingTop: 72,
              paddingBottom: 96,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 80,
              alignItems: 'start',
            }}
            className="bb-col-2"
          >
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 36,
                  letterSpacing: '-0.02em',
                  marginBottom: 16,
                  color: '#f2f0eb',
                }}
              >
                Get in touch
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 15,
                  color: 'rgba(242,240,235,0.5)',
                  lineHeight: 1.75,
                  marginBottom: 32,
                }}
              >
                Fill in the form and our team will respond within 1 business day. For urgent enquiries, message us on LINE.
              </p>
              <a
                href="https://line.me/ti/p/@brookie-brew"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  fontSize: 14,
                  background: '#06C755',
                  color: '#fff',
                  padding: '11px 24px',
                  borderRadius: 100,
                }}
              >
                Message on LINE
              </a>
            </div>

            {state === 'success' ? (
              <div style={{ paddingTop: 8 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 32,
                    letterSpacing: '-0.02em',
                    marginBottom: 12,
                    color: '#f2f0eb',
                  }}
                >
                  Enquiry received<span style={{ color: 'var(--gold)' }}>.</span>
                </div>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 15,
                    color: 'rgba(242,240,235,0.5)',
                    lineHeight: 1.7,
                  }}
                >
                  Our team will be in touch within 1 business day.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                  {field('Name', 'name', 'text', 'Your name')}
                  {field('Company / Business', 'company', 'text', 'Company name')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                  {field('Email', 'email', 'email', 'email@example.com')}
                  {field('Phone', 'phone', 'tel', '+66 xx xxx xxxx')}
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 300,
                      fontSize: 12,
                      color: 'rgba(242,240,235,0.4)',
                      marginBottom: 10,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Monthly volume
                  </label>
                  <select
                    value={form.volume}
                    onChange={(e) => setForm({ ...form, volume: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 300,
                      fontSize: 15,
                      color: form.volume ? '#f2f0eb' : 'rgba(242,240,235,0.3)',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      padding: '12px 0',
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="" disabled>Select volume</option>
                    <option value="5-10kg">5 – 10 kg</option>
                    <option value="10-25kg">10 – 25 kg</option>
                    <option value="25-50kg">25 – 50 kg</option>
                    <option value="50kg+">50 kg+</option>
                    <option value="catering">Catering event</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 300,
                      fontSize: 12,
                      color: 'rgba(242,240,235,0.4)',
                      marginBottom: 10,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Tell us about your business
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="What you're looking for, your business type, any specific requirements…"
                    rows={4}
                    style={{
                      width: '100%',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 300,
                      fontSize: 15,
                      color: '#f2f0eb',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      padding: '12px 0',
                      outline: 'none',
                      resize: 'none',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={state === 'submitting'}
                  style={{
                    alignSelf: 'flex-start',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 500,
                    fontSize: 14,
                    background: '#f2f0eb',
                    color: '#0a0a0a',
                    padding: '14px 32px',
                    borderRadius: 100,
                    border: 'none',
                    cursor: state === 'submitting' ? 'default' : 'pointer',
                    opacity: state === 'submitting' ? 0.5 : 1,
                    transition: 'opacity 0.2s',
                    letterSpacing: '0.01em',
                  }}
                >
                  {state === 'submitting' ? 'Sending…' : 'Send enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
