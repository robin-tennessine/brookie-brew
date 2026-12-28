'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const mx = useRef(-300);
  const my = useRef(-300);
  const rx = useRef(-300);
  const ry = useRef(-300);
  const raf = useRef<number>(0);

  const pathname = usePathname();

  // Navigation complete → remove loading class
  useEffect(() => {
    dotRef.current?.classList.remove('bb-cur-loading');
    ringRef.current?.classList.remove('bb-cur-loading');
  }, [pathname]);

  // Internal link click → add loading class
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (href.startsWith('/') && !a.target) {
        dotRef.current?.classList.add('bb-cur-loading');
        ringRef.current?.classList.add('bb-cur-loading');
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Dot tracks mouse exactly — direct DOM, zero React re-renders
  useEffect(() => {
    let visible = false;
    const onMove = (e: MouseEvent) => {
      mx.current = e.clientX;
      my.current = e.clientY;
      const dot = dotRef.current;
      if (!dot) return;
      dot.style.left = `${e.clientX}px`;
      dot.style.top  = `${e.clientY}px`;
      if (!visible) {
        visible = true;
        dot.style.opacity = '1';
        if (ringRef.current) ringRef.current.style.opacity = '1';
      }
    };
    document.addEventListener('mousemove', onMove, { passive: true });
    return () => document.removeEventListener('mousemove', onMove);
  }, []);

  // Ring lerps — faster at 0.18 so it doesn't drag
  useEffect(() => {
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const tick = () => {
      rx.current = lerp(rx.current, mx.current, 0.18);
      ry.current = lerp(ry.current, my.current, 0.18);
      const ring = ringRef.current;
      if (ring) {
        ring.style.left = `${rx.current}px`;
        ring.style.top  = `${ry.current}px`;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  // Hover detection — direct class toggle on DOM, no setState
  useEffect(() => {
    const isInteractive = (el: Element) =>
      !!el.closest('a, button, [role="button"], input, label, select, textarea');

    const onOver = (e: MouseEvent) => {
      const hovering = isInteractive(e.target as Element);
      dotRef.current?.classList.toggle('bb-cur-hover', hovering);
      ringRef.current?.classList.toggle('bb-cur-hover', hovering);
    };
    document.addEventListener('mouseover', onOver, { passive: true });
    return () => document.removeEventListener('mouseover', onOver);
  }, []);

  return (
    <>
      <div ref={dotRef}  className="bb-cur bb-cur-dot"  />
      <div ref={ringRef} className="bb-cur bb-cur-ring" />
    </>
  );
}
