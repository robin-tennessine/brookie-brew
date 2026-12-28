'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SlideFillButton from './SlideFillButton';
import { useCart } from '@/context/CartContext';

type Item = { name: string; note: string; price: string; priceNum: number };
type Category = {
  name: string;
  description: string;
  items: Item[];
  href: string;
  photo: string | string[];
};

const categories: Category[] = [
  {
    name: 'Coffee beans',
    description: 'Single-origin beans roasted at our Ekkamai roastery. Available in 200g and 400g.',
    items: [
      { name: 'Thailand Chiang Rai 200g', note: 'Light · Stone fruit, jasmine', price: '฿280', priceNum: 280 },
      { name: 'Ethiopia Yirgacheffe 200g', note: 'Light-med · Blueberry, bergamot', price: '฿320', priceNum: 320 },
      { name: 'Colombia Huila 200g', note: 'Medium · Dark chocolate, hazelnut', price: '฿310', priceNum: 310 },
    ],
    href: '/shop/coffee-beans',
    photo: [
      '/images/product-beans-chiang-rai.jpg',
      '/images/product-beans-ethiopia.jpg',
      '/images/product-beans-huila.jpg',
    ],
  },
  {
    name: 'Equipment',
    description: 'Professional brewing tools selected for precision and durability.',
    items: [
      { name: 'Hario V60 Starter Set', note: 'Dripper, filters, server', price: '฿890', priceNum: 890 },
      { name: 'Aerobie AeroPress', note: 'Portable full immersion', price: '฿1,290', priceNum: 1290 },
      { name: 'Baratza Encore Esp', note: 'Espresso-capable grinder', price: '฿9,500', priceNum: 9500 },
    ],
    href: '/shop/equipment',
    photo: [
      '/images/product-equipment-hario.jpg',
      '/images/product-equipment-aeropress.jpg',
      '/images/product-equipment-baratza.jpg',
    ],
  },
  {
    name: 'Brewing kits',
    description: 'Curated sets for every stage of your specialty coffee journey.',
    items: [
      { name: 'Starter kit', note: 'V60, filters, 200g beans, guide', price: '฿1,490', priceNum: 1490 },
      { name: 'Complete kit', note: 'Grinder, V60, kettle, 400g beans', price: '฿2,890', priceNum: 2890 },
      { name: 'Gift set', note: 'Curated selection, gift box', price: '฿1,890', priceNum: 1890 },
    ],
    href: '/shop/brewing-kits',
    photo: [
      '/images/product-kit-starter.jpg',
      '/images/product-kit-complete.jpg',
      '/images/product-kit-gift.jpg',
    ],
  },
  {
    name: 'Merchandise',
    description: 'Branded goods designed with the same restraint as our spaces.',
    items: [
      { name: 'Canvas tote', note: 'Natural canvas, logo print', price: '฿390', priceNum: 390 },
      { name: 'Ceramic mug', note: '300ml, matte glaze', price: '฿490', priceNum: 490 },
      { name: 'Brookie Brew. cap', note: 'Cotton twill, unstructured', price: '฿590', priceNum: 590 },
    ],
    href: '/shop/merchandise',
    photo: [
      '/images/product-merch-tote.jpg',
      '/images/product-merch-mug.jpg',
      '/images/product-merch-cap.jpg',
    ],
  },
];

function ProductCard({ cat }: { cat: Category }) {
  const photos = Array.isArray(cat.photo) ? cat.photo : null;
  const [active, setActive] = useState(0);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem({
      id: `${cat.href}-${active}`,
      name: cat.items[active].name,
      price: cat.items[active].priceNum,
      photo: photos ? photos[active] : (cat.photo as string),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div style={{ background: 'var(--surface)' }}>
      {/* Image area */}
      <div style={{ position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden' }}>
        {photos ? (
          <>
            {photos.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt={cat.items[i]?.name ?? cat.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                style={{
                  objectFit: 'cover',
                  opacity: i === active ? 1 : 0,
                  transition: 'opacity 0.4s ease',
                }}
              />
            ))}
            {/* Prev / Next arrows */}
            <button
              onClick={() => setActive((active - 1 + photos.length) % photos.length)}
              aria-label="Previous"
              style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: '40%',
                background: 'none', border: 'none', cursor: 'pointer', zIndex: 2,
                display: 'flex', alignItems: 'center', paddingLeft: 12,
              }}
            >
              <span className="bb-arr-icon" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 28, height: 28, borderRadius: '50%',
                background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)',
                color: '#fff', fontSize: 14, lineHeight: 1,
              }}>‹</span>
            </button>
            <button
              onClick={() => setActive((active + 1) % photos.length)}
              aria-label="Next"
              style={{
                position: 'absolute', right: 0, top: 0, bottom: 0, width: '40%',
                background: 'none', border: 'none', cursor: 'pointer', zIndex: 2,
                display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 12,
              }}
            >
              <span className="bb-arr-icon" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 28, height: 28, borderRadius: '50%',
                background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)',
                color: '#fff', fontSize: 14, lineHeight: 1,
              }}>›</span>
            </button>

            {/* Dot indicators */}
            <div
              style={{
                position: 'absolute', bottom: 12, left: 0, right: 0,
                display: 'flex', justifyContent: 'center', gap: 6, zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              {photos.map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: i === active ? 20 : 6,
                    height: 6,
                    borderRadius: 3,
                    background: i === active ? '#fff' : 'rgba(255,255,255,0.35)',
                    transition: 'width 0.2s ease, background 0.2s ease',
                    display: 'block',
                  }}
                />
              ))}
            </div>
          </>
        ) : (
          <Image
            src={cat.photo as string}
            alt={cat.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            style={{ objectFit: 'cover' }}
          />
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '20px 16px 28px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 20, letterSpacing: '-0.01em', marginBottom: 10, color: 'var(--cream)' }}>
          {cat.name}
        </h3>
        <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, lineHeight: 1.65, color: 'var(--text-secondary)', marginBottom: 20 }}>
          {cat.description}
        </p>

        <ul style={{ listStyle: 'none', marginBottom: 24 }}>
          {cat.items.map((item, j) => (
            <li
              key={j}
              style={{ padding: '8px 0', borderTop: '1px solid var(--warm-grey)', cursor: photos ? 'pointer' : 'default' }}
              onClick={() => photos && setActive(j)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 400,
                    fontSize: 13,
                    color: photos && j === active ? 'var(--cream)' : 'var(--cream)',
                    marginBottom: 2,
                    opacity: photos ? (j === active ? 1 : 0.55) : 1,
                    transition: 'opacity 0.2s ease',
                  }}>
                    {item.name}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 11, color: 'var(--text-secondary)', opacity: 0.75 }}>{item.note}</div>
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 14, color: 'var(--gold)', whiteSpace: 'nowrap' as const, flexShrink: 0 }}>
                  {item.price}
                </span>
              </div>
            </li>
          ))}
          <li style={{ borderTop: '1px solid var(--warm-grey)' }} />
        </ul>

        <div style={{ marginBottom: 16 }}>
          <SlideFillButton
            label={added ? '✓ Added' : `Add to cart — ${cat.items[active].price}`}
            padding="11px 20px"
            rounded={100}
            colors={added
              ? { fill: '#ff4814', textColor: '#fff' }
              : { fill: '#f2f0eb', textColor: '#0a0a0a' }
            }
            water={{ color: '#0a0a0a', textColor: '#f2f0eb', direction: 'up', defaultFill: 0, waveSpeed: 65 }}
            border={{ borderWidth: 0, borderStyle: 'solid', borderColor: 'transparent' }}
            font={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 12, lineHeight: '1.5em', letterSpacing: '0em', textAlign: 'left' as const }}
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleAdd}
          />
        </div>

        <Link href={cat.href} className="bb-link" style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13, color: 'rgba(242,240,235,0.5)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 1 }}>
          Browse all →
        </Link>
      </div>
    </div>
  );
}

export default function Products() {
  return (
    <section style={{ borderTop: '1px solid var(--warm-grey)', padding: '0 var(--side-pad)', background: 'var(--bg)' }}>
      <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 72, paddingBottom: 72 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 48 }}>
          <h2
            data-animate="fade-up"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-0.025em' }}
          >
            Shop
          </h2>
          <Link href="/shop" className="bb-link" style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-secondary)', borderBottom: '1px solid var(--warm-grey)', paddingBottom: 2 }}>
            View all →
          </Link>
        </div>

        <div
          data-animate="stagger"
          className="bb-grid-4"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--warm-grey)' }}
        >
          {categories.map((cat) => (
            <ProductCard key={cat.href} cat={cat} />
          ))}
        </div>
      </div>
    </section>
  );
}
