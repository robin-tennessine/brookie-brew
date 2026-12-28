const stats = [
  { value: '2021', label: 'Est.' },
  { value: '8', label: 'Branches' },
  { value: '1', label: 'Roastery' },
  { value: 'Bangkok', label: 'City' },
];

export default function Numbers() {
  return (
    <section
      style={{
        borderBottom: '1px solid var(--warm-grey)',
        padding: '0 var(--side-pad)',
        background: 'var(--bg)',
      }}
    >
      <div
        data-animate="stagger"
        className="bb-numbers"
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          height: 72,
        }}
      >
        {stats.map((s, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderRight: i < stats.length - 1 ? '1px solid var(--warm-grey)' : 'none',
              paddingLeft: i === 0 ? 0 : 32,
              paddingRight: 32,
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 24,
                letterSpacing: '-0.02em',
              }}
            >
              {s.value}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontWeight: 300,
                fontSize: 12,
                color: 'var(--text-secondary)',
              }}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
