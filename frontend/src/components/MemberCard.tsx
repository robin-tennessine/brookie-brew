import type { Member } from '../api/services'

interface Props {
  member: Member
  onClose: () => void
}

const TIER_CFG = {
  gold:   { cardBg: '#0a0a0a', accent: '#c8a97e', nameColor: '#fff',  subColor: 'rgba(255,255,255,0.4)', idColor: 'rgba(255,255,255,0.35)', badgeBg: 'rgba(200,169,126,0.15)', badgeBorder: 'rgba(200,169,126,0.4)' },
  silver: { cardBg: '#1a1f2e', accent: '#94a3b8', nameColor: '#f1f5f9', subColor: 'rgba(255,255,255,0.4)', idColor: 'rgba(255,255,255,0.3)',  badgeBg: 'rgba(148,163,184,0.15)', badgeBorder: 'rgba(148,163,184,0.4)' },
  bronze: { cardBg: '#f9f4ee', accent: '#a0522d', nameColor: '#1a1a1a', subColor: '#888',                  idColor: '#aaa',                   badgeBg: 'rgba(160,82,45,0.1)',    badgeBorder: 'rgba(160,82,45,0.3)'   },
}

export default function MemberCard({ member, onClose }: Props) {
  const cfg = TIER_CFG[member.tier as keyof typeof TIER_CFG] ?? TIER_CFG.bronze
  const memberId = `BB-M-${String(member.id).padStart(6, '0')}`

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' }}
    >
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>

        {/* Card */}
        <div style={{
          width: 400, height: 252, borderRadius: 18, background: cfg.cardBg,
          padding: '28px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* ambient glow */}
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle, ${cfg.accent}22 0%, transparent 70%)`, pointerEvents: 'none' }} />

          {/* Top row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: cfg.accent, fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '0.01em' }}>Brookie Brew.</div>
              <div style={{ fontSize: 8, color: cfg.subColor, letterSpacing: '0.14em', marginTop: 3, fontFamily: "'Balto','DM Sans',sans-serif" }}>MEMBERSHIP</div>
            </div>
            <span style={{ fontSize: 9, fontWeight: 700, padding: '3px 10px', borderRadius: 4, letterSpacing: '0.12em', color: cfg.accent, background: cfg.badgeBg, border: `1px solid ${cfg.badgeBorder}`, fontFamily: "'Balto','DM Sans',sans-serif" }}>
              {member.tier.toUpperCase()}
            </span>
          </div>

          {/* Name */}
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 23, fontWeight: 500, color: cfg.nameColor, fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '-0.01em', lineHeight: 1.2 }}>{member.name}</div>
            <div style={{ width: 44, height: 2, background: cfg.accent, marginTop: 10, borderRadius: 1 }} />
          </div>

          {/* Bottom row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative' }}>
            <div>
              <div style={{ fontSize: 12, fontFamily: "'Courier New', monospace", color: cfg.idColor, letterSpacing: '0.1em' }}>{memberId}</div>
              <div style={{ fontSize: 10, color: cfg.subColor, marginTop: 4, fontFamily: "'Balto','DM Sans',sans-serif" }}>
                {member.joinedAt
                  ? `Since ${new Date(member.joinedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`
                  : 'Member'}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 600, color: cfg.accent, fontFamily: "'Balto','DM Sans',sans-serif", letterSpacing: '-0.02em' }}>{member.points.toLocaleString()}</div>
              <div style={{ fontSize: 8, color: cfg.subColor, letterSpacing: '0.1em', fontFamily: "'Balto','DM Sans',sans-serif" }}>BROOKIE POINTS</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ padding: '8px 22px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.18)', background: 'transparent', color: '#fff', fontSize: 13, cursor: 'pointer', fontFamily: "'Balto','DM Sans',sans-serif" }}>
            Close
          </button>
          <button onClick={() => window.print()} style={{ padding: '8px 22px', borderRadius: 8, border: 'none', background: '#fff', color: '#000', fontSize: 13, cursor: 'pointer', fontWeight: 500, fontFamily: "'Balto','DM Sans',sans-serif" }}>
            Print Card
          </button>
        </div>

      </div>
    </div>
  )
}
