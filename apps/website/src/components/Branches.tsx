import Link from 'next/link';

export const branchData = [
  {
    name: 'Thonglor',
    area: 'Sukhumvit',
    address: '55/3 Thonglor 17, Sukhumvit 55, Klongton Nua, Watthana, Bangkok 10110',
    hours: { weekday: '07:00 – 19:00', weekend: '08:00 – 19:00' },
    features: ['Wi-Fi', 'Pet-friendly terrace', 'Pour-over bar'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Ekkamai',
    area: 'Sukhumvit',
    address: '93/1 Sukhumvit 63, Klongton Nua, Watthana, Bangkok 10110',
    hours: { weekday: '07:00 – 19:00', weekend: '08:00 – 19:00' },
    features: ['Wi-Fi', 'Roastery on-site', 'Event space'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Ari',
    area: 'Phahonyothin',
    address: '15 Phahonyothin 7, Samsen Nai, Phaya Thai, Bangkok 10400',
    hours: { weekday: '07:00 – 18:00', weekend: '08:00 – 18:00' },
    features: ['Wi-Fi', 'Pet-friendly', 'Quiet workspace'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Silom',
    area: 'Silom–Sathorn',
    address: '44 Silom Road, Si Lom, Bang Rak, Bangkok 10500',
    hours: { weekday: '07:00 – 20:00', weekend: 'Sat 08:00–20:00 · Sun closed' },
    features: ['Wi-Fi', 'BTS access', 'Takeout-focused'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Siam',
    area: 'Pathum Wan',
    address: 'Siam Square Soi 7, Pathum Wan, Bangkok 10330',
    hours: { weekday: '10:00 – 21:00', weekend: '10:00 – 21:00' },
    features: ['Wi-Fi', 'Mall location', 'Extended hours'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Lad Prao',
    area: 'Jatuchak',
    address: '128/4 Lad Prao Road, Wang Thong Lang, Bangkok 10310',
    hours: { weekday: '07:00 – 18:00', weekend: '08:00 – 18:00' },
    features: ['Wi-Fi', 'Drive-through', 'Parking available'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'On Nut',
    area: 'Sukhumvit',
    address: '300/1 Sukhumvit 77, Phra Khanong Nua, Watthana, Bangkok 10260',
    hours: { weekday: '07:00 – 19:00', weekend: '08:00 – 19:00' },
    features: ['Wi-Fi', 'Pet-friendly', 'Co-working friendly'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
  {
    name: 'Phra Khanong',
    area: 'Sukhumvit',
    address: '1/5 Sukhumvit 71, Phra Khanong Nua, Watthana, Bangkok 10260',
    hours: { weekday: '07:00 – 19:00', weekend: '08:00 – 19:00' },
    features: ['Wi-Fi', 'Neighborhood café', 'Quiet'],
    line: 'https://line.me/ti/p/@brookie-brew',
    grab: 'https://food.grab.com',
  },
];

export default function Branches() {
  return (
    <section style={{ padding: '0 var(--side-pad)', borderTop: '1px solid var(--warm-grey)', background: 'var(--bg)' }}>
      <div
        className="bb-col-2"
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 80,
          alignItems: 'start',
          paddingTop: 96,
          paddingBottom: 96,
        }}
      >
        {/* Left: heading + CTA */}
        <div>
          <h2
            data-animate="fade-up"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(44px, 5.5vw, 84px)',
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              marginBottom: 36,
            }}
          >
            8 branches<br />
            <span style={{ fontStyle: 'italic', color: 'var(--gold)' }}>
              across Bangkok
            </span>
          </h2>
          <Link
            href="/branches"
            className="bb-btn"
            style={{
              display: 'inline-block',
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 14,
              background: 'var(--black)',
              color: '#f2f0eb',
              padding: '12px 26px',
              borderRadius: 100,
            }}
          >
            All branches + hours
          </Link>
        </div>

        {/* Right: branch list */}
        <div>
          {branchData.map((branch, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                padding: '14px 0',
                borderBottom: '1px solid var(--warm-grey)',
                borderTop: i === 0 ? '1px solid var(--warm-grey)' : 'none',
                gap: 20,
              }}
            >
              <div>
                <span
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 18,
                    letterSpacing: '-0.01em',
                    marginBottom: 2,
                  }}
                >
                  {branch.name}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    opacity: 0.65,
                  }}
                >
                  {branch.hours.weekday}
                </span>
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  textAlign: 'right' as const,
                  flexShrink: 0,
                }}
              >
                {branch.area}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
