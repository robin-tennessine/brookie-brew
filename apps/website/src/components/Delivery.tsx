import { branchData } from './Branches';

function lineHref(branch: string) {
  return `https://line.me/R/oaMessage/@brookie-brew/?Hi%20Brookie%20Brew%2C%20I'd%20like%20delivery%20from%20${encodeURIComponent(`Brookie Brew ${branch}`)}.`;
}

export default function Delivery() {
  return (
    <section
      id="delivery"
      style={{
        background: 'var(--surface)',
        color: 'var(--cream)',
        padding: '0 var(--side-pad)',
      }}
    >
      <div
        className="bb-col-delivery"
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 80,
          paddingTop: 96,
          paddingBottom: 96,
        }}
      >
        {/* Left: headline */}
        <div>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(36px, 4.5vw, 64px)',
              lineHeight: 1.05,
              letterSpacing: '-0.025em',
              marginBottom: 20,
            }}
          >
            Rain or shine
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 300,
              fontSize: 15,
              lineHeight: 1.75,
              color: 'var(--text-secondary)',
              maxWidth: 280,
            }}
          >
            Pick the nearest branch. Order on LINE, Grab Food, or Line Man — a rider brings it to you.
          </p>
        </div>

        {/* Right: branch list */}
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            borderTop: '1px solid var(--warm-grey)',
          }}
        >
          {branchData.map((branch) => (
            <li
              key={branch.name}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 24,
                padding: '14px 0',
                borderBottom: '1px solid rgba(74,69,64,0.5)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 22,
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                Brookie Brew {branch.name}
              </span>
              <span
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 28,
                  flexWrap: 'wrap',
                }}
              >
                <a
                  href={lineHref(branch.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bb-link"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: 14,
                    color: '#06C755',
                    textDecoration: 'none',
                    minHeight: 44,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  Order on LINE
                </a>
                <a
                  href={branch.grab}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bb-link"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: 14,
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    minHeight: 44,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  Grab Food
                </a>
                <a
                  href="https://www.lineman.in.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: 14,
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    minHeight: 44,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  Line Man
                </a>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
