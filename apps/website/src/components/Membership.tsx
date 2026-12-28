const perks = [
  'Points earned on every purchase',
  'Early access to limited roasts',
  'Birthday reward',
  'Member pricing on wholesale orders',
];

export default function Membership() {
  return (
    <section
      style={{
        borderTop: '1px solid var(--warm-grey)',
        padding: '0 var(--side-pad)',
        background: 'var(--surface)',
      }}
    >
      <div
        className="bb-col-2"
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 80,
          alignItems: 'center',
          paddingTop: 96,
          paddingBottom: 96,
        }}
      >
        {/* Left: text */}
        <div>
          <h2
            data-animate="fade-up"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(36px, 4.5vw, 64px)',
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
              marginBottom: 24,
            color: 'var(--cream)',
            }}
          >
            Become a member<span style={{ color: 'var(--gold)' }}>.</span>
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 300,
              fontSize: 15,
              lineHeight: 1.75,
              color: 'var(--text-secondary)',
              marginBottom: 32,
              maxWidth: 400,
            }}
          >
            Register through LINE to join the Brookie Brew. loyalty program. Earn points with every purchase and unlock member benefits.
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {perks.map((perk, i) => (
              <li
                key={i}
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 14,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: LINE register card */}
        <div
          style={{
            border: '1px solid var(--warm-grey)',
            background: 'var(--surface-2)',
            padding: '48px 40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            textAlign: 'center' as const,
          }}
        >
          {/* QR placeholder */}
          <div
            style={{
              width: 140,
              height: 140,
              border: '1px solid var(--warm-grey)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(225,220,214,0.2)',
            }}
          >
            <div style={{ textAlign: 'center' as const }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 13,
                  color: '#06C755',
                  letterSpacing: '0.08em',
                  marginBottom: 4,
                }}
              >
                LINE
              </div>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 10, color: 'var(--text-secondary)', opacity: 0.5 }}>
                QR code
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14, color: 'var(--cream)', marginBottom: 4 }}>
              @brookie-brew
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'var(--text-secondary)' }}>
              Scan or search on LINE to register
            </div>
          </div>

          <a
            href="https://line.me/ti/p/@brookie-brew"
            target="_blank"
            rel="noopener noreferrer"
            className="bb-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 14,
              background: '#06C755',
              color: '#fff',
              padding: '12px 28px',
              borderRadius: 100,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
            </svg>
            Add on LINE
          </a>
        </div>
      </div>
    </section>
  );
}
