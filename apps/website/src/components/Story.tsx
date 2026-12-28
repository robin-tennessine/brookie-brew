import Link from 'next/link';

export default function Story() {
  return (
    <section style={{ borderTop: '1px solid var(--warm-grey)', padding: '0 var(--side-pad)', background: 'var(--bg)' }}>
      <div
        className="bb-col-story"
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1px 1fr',
          gap: 0,
          paddingTop: 96,
          paddingBottom: 64,
        }}
      >
        {/* Left: headline */}
        <div className="bb-story-left" style={{ paddingRight: 64 }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(36px, 4.5vw, 68px)',
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
              color: 'var(--cream)',
            }}
          >
            We believe in exceptional coffee — designed, not just brewed.
          </h2>
        </div>

        {/* Gold vertical rule */}
        <div className="bb-story-rule" style={{ background: 'var(--gold)', alignSelf: 'stretch', flexShrink: 0 }} />

        {/* Right: body */}
        <div className="bb-story-right" style={{ paddingLeft: 64 }}>
          <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 'clamp(14px, 1.2vw, 16px)', lineHeight: 1.85, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 480 }}>
            At Brookie Brew., every cup is the result of careful decisions. From the farms we source
            from, to the people who roast and brew, to the spaces we design for you.
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 'clamp(14px, 1.2vw, 16px)', lineHeight: 1.85, color: 'var(--text-secondary)', marginBottom: 40, maxWidth: 480 }}>
            Our 8 branches across Bangkok are spaces for thought and rest — designed with the same
            intentionality we bring to every roast.
          </p>
          <Link
            href="/about"
            className="bb-link"
            style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14, color: 'var(--cream)', borderBottom: '1px solid var(--warm-grey)', paddingBottom: 2 }}
          >
            Read our story
          </Link>
        </div>
      </div>

    </section>
  );
}
