const footerLinks: Record<string, string[]> = {
  Shop: ['Coffee beans', 'Equipment', 'Brewing kits', 'Merchandise'],
  Visit: ['Branches', 'Opening hours', 'Catering'],
  Learn: ['Coffee tips', 'Our roastery', 'About us'],
};

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--black)',
        color: 'var(--cream)',
        padding: '0 var(--side-pad)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          paddingTop: 72,
          paddingBottom: 48,
        }}
      >
        {/* Top: brand + link columns */}
        <div
          className="bb-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr repeat(3, auto)',
            gap: 64,
            marginBottom: 64,
          }}
        >
          {/* Brand */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-brand)',
                fontWeight: 600,
                fontSize: 26,
                letterSpacing: '-0.02em',
                marginBottom: 16,
              }}
            >
              Brookie Brew<span style={{ color: 'var(--gold)' }}>.</span>
            </div>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontWeight: 300,
                fontSize: 13,
                lineHeight: 1.75,
                color: 'var(--text-secondary)',
                maxWidth: 220,
              }}
            >
              Specialty coffee, roasted in Ekkamai. 8 branches across Bangkok.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <div
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  fontSize: 11,
                  color: '#57514b',
                  marginBottom: 20,
                  letterSpacing: '0.02em',
                }}
              >
                {heading}
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 11 }}>
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="bb-link"
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontWeight: 300,
                        fontSize: 14,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom: copyright */}
        <div
          style={{
            borderTop: '1px solid var(--warm-grey)',
            paddingTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 300,
              fontSize: 12,
              color: '#57514b',
            }}
          >
            © 2026 Brookie Brew. All rights reserved.
          </span>
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 300,
              fontSize: 12,
              color: '#57514b',
            }}
          >
            Bangkok, Thailand
          </span>
        </div>
      </div>
    </footer>
  );
}
