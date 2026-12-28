'use client';

import { useState } from 'react';

const posts = [
  { bg: 'radial-gradient(circle at 30% 65%, #3d2010, #0a0604)', caption: 'Morning ritual at Thonglor.', tag: '#brookie.brew' },
  { bg: 'radial-gradient(circle at 65% 35%, #c8a46c, #907040)', caption: 'The pour.', tag: '#latteart' },
  { bg: 'radial-gradient(circle at 50% 50%, #f4ede4, #e8ddd0)', caption: 'Chiang Rai, single-origin.', tag: '#singleorigin' },
  { bg: 'radial-gradient(circle at 20% 75%, #1e0c08, #0a0604)', caption: 'Freshly ground.', tag: '#coffeeroasters' },
  { bg: 'radial-gradient(circle at 75% 25%, #e8d8c4, #d0c0a8)', caption: 'Ceramic collection, Ekkamai.', tag: '#brookie.brew' },
  { bg: 'radial-gradient(circle at 40% 60%, #2c1a10, #180e08)', caption: 'Cold brew season.', tag: '#coldbrew' },
  { bg: 'radial-gradient(circle at 65% 50%, #f0e8dc, #e0d4c8)', caption: 'Weekend light at Ari.', tag: '#specialty' },
  { bg: 'radial-gradient(circle at 30% 45%, #1a1008, #100804)', caption: 'The ritual.', tag: '#brookie.brew' },
  { bg: 'radial-gradient(circle at 55% 65%, #d4b88c, #b89060)', caption: 'Pourover, Ekkamai.', tag: '#pourover' },
];

export default function InstaGrid() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section style={{ padding: '0 var(--side-pad)', background: 'var(--bg)', borderTop: '1px solid var(--warm-grey)' }}>
      <div style={{ maxWidth: 'var(--max-w)', margin: '0 auto', paddingTop: 80, paddingBottom: 80 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 32 }}>
          <h2
            data-animate="fade-up"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(28px, 3vw, 44px)', letterSpacing: '-0.02em', color: 'var(--cream)' }}
          >
            @brookie.brew
          </h2>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-secondary)' }}>
            Follow on Instagram →
          </a>
        </div>

        <div
          data-animate="stagger"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}
        >
          {posts.map((post, i) => (
            <div
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{ position: 'relative', aspectRatio: '1', background: post.bg, cursor: 'pointer', overflow: 'hidden' }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0,0,0,0.42)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 20,
                  opacity: hovered === i ? 1 : 0,
                  transition: 'opacity 0.25s ease',
                }}
              >
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13, color: '#fff', marginBottom: 4, lineHeight: 1.4 }}>
                  {post.caption}
                </p>
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                  {post.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
