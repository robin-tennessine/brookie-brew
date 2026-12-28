import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { branchData } from '@/components/Branches';

export default function BranchesPage() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64 }}>
        {/* Header */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 64, paddingBottom: 56 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 'clamp(48px, 7vw, 100px)',
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                }}
              >
                Branches
              </h1>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 15,
                  color: 'rgba(242,240,235,0.5)',
                  maxWidth: 320,
                  lineHeight: 1.6,
                  paddingBottom: 8,
                }}
              >
                8 locations across Bangkok — all serving the same care and precision.
              </p>
            </div>
          </div>
        </div>

        {/* Branch list */}
        <div style={{ padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingBottom: 96 }}>
            {branchData.map((branch, i) => (
              <div
                key={i}
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.07)',
                  padding: '40px 0',
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr auto',
                  gap: 48,
                  alignItems: 'start',
                }}
                className="bb-branch-row"
              >
                {/* Name + address */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 10 }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(22px, 2.5vw, 32px)', letterSpacing: '-0.02em', color: '#f2f0eb', lineHeight: 1 }}>
                      {branch.name}
                    </h2>
                    <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 12, color: 'rgba(242,240,235,0.35)', letterSpacing: '0.02em' }}>
                      {branch.area}
                    </span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.45)', lineHeight: 1.6, maxWidth: 280 }}>
                    {branch.address}
                  </p>
                </div>

                {/* Hours */}
                <div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 11, color: 'rgba(242,240,235,0.3)', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Hours
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.6)', lineHeight: 1.7 }}>
                    <div>Mon–Fri {branch.hours.weekday}</div>
                    <div>Sat–Sun {branch.hours.weekend}</div>
                  </div>
                </div>

                {/* Features */}
                <div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 11, color: 'rgba(242,240,235,0.3)', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Features
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {branch.features.map((f, j) => (
                      <span key={j} style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.5)' }}>
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', paddingTop: 2 }}>
                  <a
                    href={branch.grab}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 13, border: '1px solid rgba(242,240,235,0.2)', color: '#f2f0eb', padding: '9px 18px', borderRadius: 100, whiteSpace: 'nowrap' }}
                  >
                    Grab Food
                  </a>
                  <a
                    href={`https://maps.google.com?q=${encodeURIComponent(branch.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 1, whiteSpace: 'nowrap' }}
                  >
                    Directions →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
