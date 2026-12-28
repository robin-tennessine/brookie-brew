import Link from 'next/link';
import Image from 'next/image';

const featured = [
  {
    name: 'Thai Spice Latte',
    desc: 'Espresso, oat milk, galangal syrup',
    price: '฿145',
    category: 'Signature',
    photo: '/images/menu-thai-spice-latte.jpg',
  },
  {
    name: 'Black Gold',
    desc: 'Cold brew, coconut sugar, fresh cream',
    price: '฿140',
    category: 'Signature',
    photo: '/images/menu-black-gold.jpg',
  },
  {
    name: 'Chiang Rai Pourover',
    desc: 'Single-origin V60, light roast',
    price: '฿130',
    category: 'Filter',
    photo: '/images/menu-chiang-rai-pourover.jpg',
  },
  {
    name: 'Coconut Brew',
    desc: 'Iced latte, fresh coconut, brown sugar',
    price: '฿145',
    category: 'Signature',
    photo: '/images/menu-coconut-brew.jpg',
  },
  {
    name: 'Latte',
    desc: 'Double shot, full-cream or oat milk',
    price: '฿110',
    category: 'Espresso',
    photo: '/images/menu-latte.jpg',
  },
  {
    name: 'Cold Brew Tonic',
    desc: 'House cold brew, tonic water, orange peel',
    price: '฿120',
    category: 'Iced',
    photo: '/images/menu-cold-brew-tonic.jpg',
  },
];

export default function MenuPreview() {
  return (
    <section style={{ borderTop: '1px solid var(--warm-grey)', padding: '0 var(--side-pad)', background: 'var(--bg)' }}>
      <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 80, paddingBottom: 80 }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 48 }}>
          <h2
            data-animate="fade-up"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-0.025em', color: 'var(--cream)' }}
          >
            Menu
          </h2>
          <Link href="/menu" className="bb-link" style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-secondary)', borderBottom: '1px solid var(--warm-grey)', paddingBottom: 2 }}>
            Full menu →
          </Link>
        </div>

        {/* 6-col drink grid with real photos */}
        <div
          data-animate="stagger"
          className="bb-grid-6"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, background: 'var(--warm-grey)', marginBottom: 36 }}
        >
          {featured.map((item, i) => (
            <div key={i} style={{ background: 'var(--surface)' }}>
              {/* Drink photo */}
              <div style={{ position: 'relative', aspectRatio: '4/5', overflow: 'hidden' }}>
                <Image
                  src={item.photo}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 16vw"
                  style={{ objectFit: 'cover', transition: 'transform 0.4s ease' }}
                />
              </div>
              {/* Info */}
              <div style={{ padding: '16px 16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 14, letterSpacing: '-0.01em', lineHeight: 1.3, color: 'var(--cream)' }}>
                    {item.name}
                  </span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 14, color: 'var(--gold)', whiteSpace: 'nowrap' as const, flexShrink: 0 }}>
                    {item.price}
                  </span>
                </div>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 10 }}>
                  {item.desc}
                </p>
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 10, color: 'var(--gold)', opacity: 0.7, letterSpacing: '0.04em' }}>
                  {item.category}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' as const }}>
          <a
            href="https://food.grab.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bb-btn"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14,
              background: 'var(--cream)', color: 'var(--bg)',
              padding: '10px 22px', borderRadius: 100,
            }}
          >
            Grab Food
          </a>
          <a
            href="https://www.lineman.in.th"
            target="_blank"
            rel="noopener noreferrer"
            className="bb-btn"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14,
              border: '1px solid var(--warm-grey)', color: 'var(--cream)',
              padding: '10px 22px', borderRadius: 100,
            }}
          >
            Line Man
          </a>
          <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'var(--text-secondary)' }}>
            Available at all 8 branches
          </span>
        </div>
      </div>
    </section>
  );
}
