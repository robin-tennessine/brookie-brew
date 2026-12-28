import Link from 'next/link';

const tips = [
  {
    title: 'Water temperature matters',
    body: 'Specialty coffee extracts best between 90–96°C. Too hot scorches delicate notes; too cool leaves sugars behind. A simple thermometer changes everything.',
  },
  {
    title: 'Grind fresh, every time',
    body: 'Ground coffee loses most of its aroma within 15 minutes. Whole beans, ground just before brewing, is the simplest upgrade you can make at home.',
  },
  {
    title: 'Ratio is a starting point',
    body: 'A 1:16 coffee-to-water ratio is a reliable start, but your palate is the authority. Adjust by 2–3g until the cup reflects what you actually enjoy.',
  },
];

export default function Tips() {
  return (
    <section
      style={{
        borderTop: '1px solid var(--warm-grey)',
        borderBottom: '1px solid var(--warm-grey)',
        background: 'var(--surface)',
        padding: '0 var(--side-pad)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          paddingTop: 80,
          paddingBottom: 80,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 52,
          }}
        >
          <h2
            data-animate="fade-up"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(28px, 3vw, 44px)',
              letterSpacing: '-0.02em',
            }}
          >
            Coffee tips
          </h2>
          <Link
            href="/coffee-tips"
            className="bb-link"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--text-secondary)',
            }}
          >
            See all tips →
          </Link>
        </div>

        {/* Tips grid */}
        <div
          data-animate="stagger"
          className="bb-grid-3"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1,
            background: 'var(--warm-grey)',
          }}
        >
          {tips.map((tip, i) => (
            <div
              key={i}
              style={{
                background: 'var(--surface-2)',
                padding: '40px 36px 44px',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 22,
                  lineHeight: 1.3,
                  letterSpacing: '-0.01em',
                  marginBottom: 20,
                  color: 'var(--cream)',
                }}
              >
                {tip.title}
              </h3>
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 15,
                  lineHeight: 1.75,
                  color: 'var(--text-secondary)',
                }}
              >
                {tip.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
