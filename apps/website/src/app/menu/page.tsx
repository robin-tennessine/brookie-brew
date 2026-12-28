'use client';

import { useState } from 'react';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

type Category = 'All' | 'Espresso' | 'Iced' | 'Signature' | 'Non-coffee' | 'Food' | 'Beans';

const menuItems: { name: string; desc: string; price: string; category: Exclude<Category, 'All'> }[] = [
  // Espresso
  { name: 'Espresso', desc: 'Single or double shot, house blend', price: '฿70 / ฿85', category: 'Espresso' },
  { name: 'Americano', desc: 'Double shot, hot water', price: '฿90', category: 'Espresso' },
  { name: 'Latte', desc: 'Double shot, full-cream or oat milk', price: '฿110', category: 'Espresso' },
  { name: 'Cappuccino', desc: 'Double shot, micro-foam', price: '฿110', category: 'Espresso' },
  { name: 'Cortado', desc: 'Double shot, equal parts milk', price: '฿110', category: 'Espresso' },
  { name: 'Flat White', desc: 'Double ristretto, silky texture', price: '฿120', category: 'Espresso' },
  { name: 'Macchiato', desc: 'Double shot, dash of foam', price: '฿90', category: 'Espresso' },
  // Iced
  { name: 'Iced Americano', desc: 'Double shot over ice', price: '฿90', category: 'Iced' },
  { name: 'Iced Latte', desc: 'Double shot, milk, ice', price: '฿110', category: 'Iced' },
  { name: 'Cold Brew', desc: '18-hour steep, house blend', price: '฿110', category: 'Iced' },
  { name: 'Cold Brew Tonic', desc: 'Cold brew, tonic water, orange peel', price: '฿120', category: 'Iced' },
  { name: 'Iced Cappuccino', desc: 'Double shot, frothed milk, ice', price: '฿110', category: 'Iced' },
  // Signature
  { name: 'Thai Spice Latte', desc: 'Espresso, oat milk, galangal syrup', price: '฿145', category: 'Signature' },
  { name: 'Black Gold', desc: 'Cold brew, coconut sugar, fresh cream', price: '฿140', category: 'Signature' },
  { name: 'Coconut Brew', desc: 'Iced latte, fresh coconut, brown sugar', price: '฿145', category: 'Signature' },
  { name: 'Pandan Cold Brew', desc: 'Cold brew, pandan syrup, oat milk', price: '฿145', category: 'Signature' },
  { name: 'Honey Lavender Latte', desc: 'Espresso, lavender honey, steamed milk', price: '฿140', category: 'Signature' },
  { name: 'Chiang Rai Pourover', desc: 'Single-origin V60, light roast, 150ml', price: '฿130', category: 'Signature' },
  // Non-coffee
  { name: 'Matcha Oat Latte', desc: 'Ceremonial grade matcha, oat milk', price: '฿120', category: 'Non-coffee' },
  { name: 'Hojicha Latte', desc: 'Roasted green tea, full-cream milk', price: '฿120', category: 'Non-coffee' },
  { name: 'Chocolate', desc: 'Belgian dark chocolate, steamed milk', price: '฿110', category: 'Non-coffee' },
  { name: 'Lemon Fizz', desc: 'Fresh lemon, honey, sparkling water', price: '฿100', category: 'Non-coffee' },
  // Food
  { name: 'Butter Croissant', desc: 'Laminated, baked daily', price: '฿90', category: 'Food' },
  { name: 'Almond Croissant', desc: 'Twice-baked, almond cream', price: '฿110', category: 'Food' },
  { name: 'Avocado Toast', desc: 'Sourdough, avocado, chilli flakes, egg', price: '฿180', category: 'Food' },
  { name: 'Banana Chocolate Cake', desc: 'House-made, served warm', price: '฿95', category: 'Food' },
  { name: 'Cheesecake of the day', desc: 'Rotating seasonal flavour, ask your barista', price: '฿130', category: 'Food' },
  // Beans
  { name: 'Thailand Chiang Rai 200g', desc: 'Light roast · Stone fruit, jasmine, clean finish', price: '฿280', category: 'Beans' },
  { name: 'Thailand Chiang Rai 400g', desc: 'Light roast · Stone fruit, jasmine, clean finish', price: '฿520', category: 'Beans' },
  { name: 'Ethiopia Yirgacheffe 200g', desc: 'Light-med · Blueberry, bergamot, floral', price: '฿320', category: 'Beans' },
  { name: 'Colombia Huila 200g', desc: 'Medium · Dark chocolate, hazelnut, brown sugar', price: '฿310', category: 'Beans' },
  { name: 'House Blend 200g', desc: 'Medium · Balanced, approachable, all-day', price: '฿240', category: 'Beans' },
  { name: 'House Blend 400g', desc: 'Medium · Balanced, approachable, all-day', price: '฿440', category: 'Beans' },
];

const categories: Category[] = ['All', 'Espresso', 'Iced', 'Signature', 'Non-coffee', 'Food', 'Beans'];

function ItemRow({ item }: { item: typeof menuItems[0] }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: 24,
        alignItems: 'baseline',
        padding: '18px 0',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 17, letterSpacing: '-0.01em', color: '#f2f0eb' }}>
          {item.name}
        </span>
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)', marginLeft: 16 }}>
          {item.desc}
        </span>
      </div>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 16, color: 'var(--gold)', whiteSpace: 'nowrap' }}>
        {item.price}
      </span>
    </div>
  );
}

export default function MenuPage() {
  const [active, setActive] = useState<Category>('All');

  const filtered = active === 'All' ? menuItems : menuItems.filter((item) => item.category === active);
  const groupedCategories = (categories.filter(c => c !== 'All') as Exclude<Category, 'All'>[]);

  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64 }}>
        {/* Page header */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 64, paddingBottom: 40 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(48px, 7vw, 100px)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 40 }}>
              Menu
            </h1>

            {/* Category tabs — underline style */}
            <div style={{ display: 'flex', gap: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
              {categories.map((cat) => (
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

        {/* Menu items */}
        <div style={{ padding: '0 var(--side-pad)' }}>
          <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 56, paddingBottom: 96 }}>

            {active === 'All' ? (
              /* Grouped by category */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
                {groupedCategories.map((cat) => {
                  const items = menuItems.filter(i => i.category === cat);
                  return (
                    <div key={cat}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 4, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(28px, 3vw, 42px)', letterSpacing: '-0.02em', color: '#f2f0eb', lineHeight: 1 }}>
                          {cat}
                        </h2>
                        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.3)' }}>
                          {items.length} items
                        </span>
                      </div>
                      {items.map((item, i) => <ItemRow key={i} item={item} />)}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Filtered single category */
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 4, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(28px, 3vw, 42px)', letterSpacing: '-0.02em', color: '#f2f0eb', lineHeight: 1 }}>
                    {active}
                  </h2>
                  <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.3)' }}>
                    {filtered.length} items
                  </span>
                </div>
                {filtered.map((item, i) => <ItemRow key={i} item={item} />)}
              </div>
            )}

            {/* Order CTA */}
            <div style={{ marginTop: 72, paddingTop: 40, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 24, letterSpacing: '-0.02em', marginBottom: 6, color: '#f2f0eb' }}>
                  Ready to order?
                </div>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 14, color: 'rgba(242,240,235,0.5)' }}>
                  Order via LINE or Grab Food for delivery, or visit any of our 8 branches.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href="https://line.me/ti/p/@brookie-brew"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14, background: '#06C755', color: '#fff', padding: '12px 24px', borderRadius: 100 }}
                >
                  Order via LINE
                </a>
                <a
                  href="/branches"
                  style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 14, color: 'rgba(242,240,235,0.6)', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: 2 }}
                >
                  Find a branch →
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
