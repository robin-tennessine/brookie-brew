import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Link from 'next/link';

const values = [
  { title: 'Precision over volume', body: 'Every cup is made to order. We don\'t batch, we don\'t rush. The queue moves because the barista is focused, not because corners were cut.' },
  { title: 'Ingredients first', body: 'Single-origin beans roasted at our Ekkamai roastery. Fresh milk from local farms. No syrups that don\'t need to exist.' },
  { title: 'Spaces that hold up', body: 'Each branch is designed to feel like it belongs to its neighbourhood — not franchised, not identical. The same coffee, different rooms.' },
  { title: 'Honest pricing', body: 'You\'re paying for quality ingredients and skilled labour. We don\'t inflate prices for the aesthetic — we keep it fair.' },
];

export default function AboutPage() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64 }}>

        {/* Header */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 72, paddingBottom: 72 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(48px, 6vw, 88px)', letterSpacing: '-0.03em', lineHeight: 1.05, maxWidth: 720 }}>
              Exceptional coffee.<br />
              <span style={{ fontStyle: 'italic', color: 'rgba(242,240,235,0.35)' }}>Considered design.</span>
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 16, lineHeight: 1.75, color: 'rgba(242,240,235,0.55)', maxWidth: 520, marginTop: 28 }}>
              Brookie Brew. started in 2019 with one branch in Thonglor and a simple conviction: Bangkok deserved a specialty coffee experience that didn't ask you to decode it.
            </p>
          </div>
        </div>

        {/* Stats — horizontal strip */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderLeft: '1px solid rgba(255,255,255,0.08)' }} className="bb-stats-row">
              {[
                ['8', 'Branches across Bangkok'],
                ['2019', 'Year founded'],
                ['40+', 'Team members'],
                ['1', 'Ekkamai roastery'],
              ].map(([num, label]) => (
                <div key={label} style={{ padding: '32px 28px', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(36px, 4vw, 56px)', letterSpacing: '-0.03em', lineHeight: 1, color: '#f2f0eb', marginBottom: 8 }}>
                    {num}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Story */}
        <div style={{ padding: '0 var(--side-pad)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 72, paddingBottom: 72 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 80, alignItems: 'start' }} className="bb-col-2">
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 32, letterSpacing: '-0.02em', lineHeight: 1.1, color: '#f2f0eb' }}>
                  The story
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 16, lineHeight: 1.85, color: 'rgba(242,240,235,0.6)' }}>
                  We opened our first door on a quiet soi in Thonglor with five seats, a La Marzocca, and beans from Chiang Rai. The idea wasn't to build a chain — it was to build one good café. Then another. Then another.
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 16, lineHeight: 1.85, color: 'rgba(242,240,235,0.6)' }}>
                  In 2021 we opened our Ekkamai roastery. Roasting in-house gave us control we didn't know we were missing — over freshness, over flavour consistency, over the relationship with the farmers we source from. We now roast twice a week and ship to wholesale partners across the country.
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 16, lineHeight: 1.85, color: 'rgba(242,240,235,0.6)' }}>
                  Eight branches later, the conviction is the same: make something worth coming back to, and do it without making it complicated.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div style={{ padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 72, paddingBottom: 96 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 32, letterSpacing: '-0.02em', marginBottom: 48, color: '#f2f0eb' }}>
              How we work
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {values.map((v, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 2fr',
                    gap: 64,
                    padding: '36px 0',
                    borderTop: '1px solid rgba(255,255,255,0.07)',
                    alignItems: 'start',
                  }}
                  className="bb-col-2"
                >
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 22, letterSpacing: '-0.01em', color: '#f2f0eb', lineHeight: 1.2 }}>
                    {v.title}
                  </div>
                  <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 15, lineHeight: 1.8, color: 'rgba(242,240,235,0.55)' }}>
                    {v.body}
                  </p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div style={{ marginTop: 64, paddingTop: 48, borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
              <Link
                href="/branches"
                style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14, background: '#f2f0eb', color: '#0a0a0a', padding: '13px 28px', borderRadius: 100 }}
              >
                Find a branch
              </Link>
              <Link
                href="/wholesale"
                style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 14, color: 'rgba(242,240,235,0.5)', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: 2 }}
              >
                Wholesale enquiries →
              </Link>
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </>
  );
}
