'use client';

import { useState } from 'react';
import Image from 'next/image';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SlideFillButton from '@/components/SlideFillButton';
import { useCart } from '@/context/CartContext';

type Category = 'All' | 'Beans' | 'Equipment' | 'Kits' | 'Merchandise';

type Product = {
  id: string;
  name: string;
  note: string;
  price: string;
  priceNum: number;
  category: Exclude<Category, 'All'>;
  photo: string;
};

const products: Product[] = [
  { id: 'beans-chiang-rai', name: 'Thailand Chiang Rai 200g', note: 'Light roast · Stone fruit, jasmine, clean finish', price: '฿280', priceNum: 280, category: 'Beans', photo: '/images/product-beans-chiang-rai.jpg' },
  { id: 'beans-ethiopia', name: 'Ethiopia Yirgacheffe 200g', note: 'Light-med · Blueberry, bergamot, floral', price: '฿320', priceNum: 320, category: 'Beans', photo: '/images/product-beans-ethiopia.jpg' },
  { id: 'beans-colombia', name: 'Colombia Huila 200g', note: 'Medium · Dark chocolate, hazelnut, brown sugar', price: '฿310', priceNum: 310, category: 'Beans', photo: '/images/product-beans-huila.jpg' },
  { id: 'equipment-hario', name: 'Hario V60 Starter Set', note: 'Dripper, filters, server', price: '฿890', priceNum: 890, category: 'Equipment', photo: '/images/product-equipment-hario.jpg' },
  { id: 'equipment-aeropress', name: 'Aerobie AeroPress', note: 'Portable full immersion brewer', price: '฿1,290', priceNum: 1290, category: 'Equipment', photo: '/images/product-equipment-aeropress.jpg' },
  { id: 'equipment-baratza', name: 'Baratza Encore Esp', note: 'Espresso-capable grinder', price: '฿9,500', priceNum: 9500, category: 'Equipment', photo: '/images/product-equipment-baratza.jpg' },
  { id: 'kit-starter', name: 'Starter kit', note: 'V60, filters, 200g beans, guide', price: '฿1,490', priceNum: 1490, category: 'Kits', photo: '/images/product-kit-starter.jpg' },
  { id: 'kit-complete', name: 'Complete kit', note: 'Grinder, V60, kettle, 400g beans', price: '฿2,890', priceNum: 2890, category: 'Kits', photo: '/images/product-kit-complete.jpg' },
  { id: 'kit-gift', name: 'Gift set', note: 'Curated selection, gift box', price: '฿1,890', priceNum: 1890, category: 'Kits', photo: '/images/product-kit-gift.jpg' },
  { id: 'merch-tote', name: 'Canvas tote', note: 'Natural canvas, logo print', price: '฿390', priceNum: 390, category: 'Merchandise', photo: '/images/product-merch-tote.jpg' },
  { id: 'merch-mug', name: 'Ceramic mug', note: '300ml, matte glaze', price: '฿490', priceNum: 490, category: 'Merchandise', photo: '/images/product-merch-mug.jpg' },
  { id: 'merch-cap', name: 'Brookie Brew. cap', note: 'Cotton twill, unstructured', price: '฿590', priceNum: 590, category: 'Merchandise', photo: '/images/product-merch-cap.jpg' },
];

const categories: Category[] = ['All', 'Beans', 'Equipment', 'Kits', 'Merchandise'];

export default function ShopPage() {
  const [active, setActive] = useState<Category>('All');
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const { addItem } = useCart();

  const filtered = active === 'All' ? products : products.filter(p => p.category === active);

  const handleAdd = (product: Product) => {
    addItem({ id: product.id, name: product.name, price: product.priceNum, photo: product.photo });
    setAddedIds(prev => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedIds(prev => { const next = new Set(prev); next.delete(product.id); return next; });
    }, 1500);
  };

  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64 }}>
        {/* Header */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 64, paddingBottom: 40 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(48px, 7vw, 100px)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 40 }}>
              Shop
            </h1>

            {/* Category tabs — underline style */}
            <div style={{ display: 'flex', gap: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActive(cat)}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: active === cat ? 500 : 300,
                    fontSize: 14,
                    padding: '10px 20px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: `2px solid ${active === cat ? '#f2f0eb' : 'transparent'}`,
                    color: active === cat ? '#f2f0eb' : 'rgba(242,240,235,0.4)',
                    cursor: 'pointer',
                    transition: 'color 0.2s, border-color 0.2s',
                    whiteSpace: 'nowrap',
                    letterSpacing: '0.01em',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product grid */}
        <div style={{ padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 48, paddingBottom: 96 }}>
            <div
              className="bb-grid-3"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'rgba(255,255,255,0.08)' }}
            >
              {filtered.map(product => (
                <div key={product.id} style={{ background: '#111111', display: 'flex', flexDirection: 'column' }}>
                  {/* Portrait image */}
                  <div style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden' }}>
                    <Image
                      src={product.photo}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ padding: '20px 20px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 16, letterSpacing: '-0.01em', lineHeight: 1.3, color: '#f2f0eb' }}>
                          {product.name}
                        </span>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 16, color: 'var(--gold)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {product.price}
                        </span>
                      </div>
                      <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 12, color: 'rgba(242,240,235,0.4)', lineHeight: 1.5, marginBottom: 20 }}>
                        {product.note}
                      </p>
                    </div>

                    <SlideFillButton
                      label={addedIds.has(product.id) ? '✓ Added' : 'Add to cart'}
                      padding="11px 16px"
                      rounded={100}
                      colors={addedIds.has(product.id)
                        ? { fill: '#ff4814', textColor: '#fff' }
                        : { fill: '#f2f0eb', textColor: '#0a0a0a' }
                      }
                      water={{ color: '#0a0a0a', textColor: '#f2f0eb', direction: 'up', defaultFill: 0, waveSpeed: 65 }}
                      border={{ borderWidth: 1, borderStyle: 'solid', borderColor: 'rgba(242,240,235,0.2)' }}
                      font={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 13, lineHeight: '1.5em', letterSpacing: '0em', textAlign: 'left' as const }}
                      style={{ width: '100%', justifyContent: 'center', transition: 'background 0.2s ease' }}
                      onClick={() => handleAdd(product)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
