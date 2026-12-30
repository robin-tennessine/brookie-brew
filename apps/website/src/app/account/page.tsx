'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { useMember } from '@/context/MemberContext';

const TIER_COLOR = { gold: '#ff4814', silver: '#b4b4b4', bronze: '#cd7f32' };
const TIER_LABEL = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

export default function AccountPage() {
  const { member, logout, loading } = useMember();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && !loading && !member) router.replace('/');
  }, [mounted, loading, member, router]);

  if (!mounted || loading || !member) return null;

  const tierColor = TIER_COLOR[member.tier];
  const spendPct = member.tier === 'gold' ? 100 :
    member.tier === 'silver'
      ? Math.min(100, ((member.total_spend - 8000) / (20000 - 8000)) * 100)
      : Math.min(100, (member.total_spend / 8000) * 100);

  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64, minHeight: '100vh', background: 'var(--bg)' }}>
        <div style={{ maxWidth: 680, margin: '0 auto', padding: '56px var(--side-pad) 96px' }}>

          {/* Header */}
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(28px, 5vw, 44px)', letterSpacing: '-0.025em', color: '#f2f0eb' }}>
                {member.name}
              </h1>
              <button
                onClick={logout}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13,
                  color: 'rgba(242,240,235,0.35)',
                }}
              >
                Log out
              </button>
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)' }}>
              {member.email}
            </p>
          </div>

          {/* Tier card */}
          <div style={{
            background: '#111111',
            border: `1px solid ${tierColor}33`,
            borderRadius: 12,
            padding: '28px 24px',
            marginBottom: 24,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 400, color: 'rgba(242,240,235,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                  Member tier
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 28, letterSpacing: '-0.02em', color: tierColor }}>
                  {TIER_LABEL[member.tier]}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, fontWeight: 400, color: 'rgba(242,240,235,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                  Points
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 28, letterSpacing: '-0.02em', color: '#f2f0eb' }}>
                  {member.points.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Tier progress bar */}
            {member.tier !== 'gold' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(242,240,235,0.4)' }}>
                    Progress to {member.next_tier}
                  </span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(242,240,235,0.4)' }}>
                    ฿{member.spend_to_next_tier.toLocaleString()} to go
                  </span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${spendPct}%`, background: tierColor, borderRadius: 2, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            )}
            {member.tier === 'gold' && (
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(242,240,235,0.5)' }}>
                You have reached the highest tier.
              </div>
            )}
          </div>

          {/* Stats row */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1, background: 'rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden',
            marginBottom: 48,
          }}>
            {[
              ['Total spend', `฿${member.total_spend.toLocaleString()}`],
              ['Visits', member.visit_count.toString()],
              ['Member since', member.joined_at ? new Date(member.joined_at).getFullYear().toString() : '—'],
            ].map(([label, value]) => (
              <div key={label} style={{ background: '#111111', padding: '20px 16px' }}>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'rgba(242,240,235,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
                  {label}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 22, color: '#f2f0eb', letterSpacing: '-0.02em' }}>
                  {value}
                </div>
              </div>
            ))}
          </div>

          {/* How points work */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 20, letterSpacing: '-0.01em', color: '#f2f0eb', marginBottom: 16 }}>
              How it works
            </h2>
            {[
              ['Earn points', 'Every ฿10 spent on the website earns 1 point.'],
              ['Tier up', 'Reach ฿8,000 total spend for Silver. ฿20,000 for Gold.'],
              ['In-store', 'Visit any branch and quote your email to link purchases.'],
            ].map(([title, desc]) => (
              <div key={title} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0, marginTop: 6 }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13, color: '#f2f0eb', marginBottom: 2 }}>{title}</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.45)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}
