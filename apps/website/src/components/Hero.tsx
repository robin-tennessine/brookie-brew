'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import Link from 'next/link';
import WaterBackground from './WaterBackground';

gsap.registerPlugin(useGSAP);

const doors = [
  {
    title: 'Order for',
    titleEnd: 'delivery',
    note: 'Available on Grab Food, Line Man and LINE at all 8 branches.',
    href: '#delivery',
    external: false,
  },
  {
    title: 'Shop the',
    titleEnd: 'collection',
    note: 'Beans, equipment, and brewing kits from our Ekkamai roastery.',
    href: '/shop',
    external: false,
  },
  {
    title: '',
    titleEnd: 'Wholesale',
    note: 'Pour Brookie Brew. at your café, hotel, or event.',
    href: '/wholesale',
    external: false,
  },
];

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLParagraphElement>(null);
  const doorsRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ delay: 0.1 });
      tl.fromTo(
        h1Ref.current,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power3.out' }
      )
        .fromTo(metaRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.3')
        .fromTo(
          doorsRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          '-=0.2'
        );
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'grid',
        gridTemplateRows: '1fr auto auto',
        padding: '100px var(--side-pad) 0',
        overflow: 'hidden',
        background: 'var(--bg)',
      }}
    >
      {/* Coffee water background */}
      <WaterBackground
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', minWidth: 0, minHeight: 0 }}
      />

      {/* Ghost word */}
      <div aria-hidden="true" style={{ position: 'absolute', bottom: -32, right: -24, fontFamily: 'var(--font-display)', fontWeight: 400, fontStyle: 'italic', fontSize: 'clamp(200px, 30vw, 480px)', lineHeight: 0.9, letterSpacing: '-0.04em', color: 'rgba(242,240,235,0.04)', userSelect: 'none', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
        Brew.
      </div>

      {/* Headline + meta */}
      <div style={{ position: 'relative', zIndex: 1, alignSelf: 'end', paddingBottom: 32 }}>
        <div style={{ overflow: 'hidden' }}>
          <h1
            ref={h1Ref}
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(40px, 6vw, 96px)',
              lineHeight: 0.95,
              letterSpacing: '-0.03em',
              color: 'var(--cream)',
              margin: 0,
            }}
          >
            Roasted in Bangkok.
          </h1>
        </div>
        <p ref={metaRef} style={{ marginTop: 20, fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'var(--text-secondary)', letterSpacing: '0.02em' }}>
          Specialty coffee · 8 branches · Est. 2021 · Ekkamai roastery
        </p>
      </div>

      {/* Door CTAs — 3 columns like Karo */}
      <nav
        ref={doorsRef}
        aria-label="Start here"
        className="bb-hero-doors"
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          borderTop: '1px solid var(--warm-grey)',
          marginBottom: 0,
        }}
      >
        {doors.map(({ title, titleEnd, note, href, external }, i) => {
          const inner = (
            <>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(20px, 2.4vw, 36px)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--cream)', marginBottom: 8, display: 'block' }}>
                {title && <>{title}{' '}</>}
                <span style={{ whiteSpace: 'nowrap' }}>
                  {titleEnd}
                  <svg style={{ display: 'inline-block', verticalAlign: '0.06em', width: '0.72em', height: '0.48em', marginLeft: '0.3em', transition: 'transform 0.16s ease-out' }} viewBox="0 0 24 16" aria-hidden="true" focusable="false" className="door-arrow">
                    <path d="M1 8h20M14 1.5 21 8l-7 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
                  </svg>
                </span>
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'block' }}>
                {note}
              </span>
            </>
          );

          const linkStyle: React.CSSProperties = {
            display: 'flex',
            flexDirection: 'column',
            padding: i === 0 ? '20px 32px 24px 0' : '20px 32px 24px 28px',
            textDecoration: 'none',
            borderRight: '1px solid var(--warm-grey)',
          };

          return external ? (
            <a key={titleEnd} href={href} target="_blank" rel="noopener noreferrer" style={linkStyle} className="hero-door">
              {inner}
            </a>
          ) : (
            <Link key={titleEnd} href={href} style={linkStyle} className="hero-door">
              {inner}
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
