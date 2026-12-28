'use client';

import { useEffect } from 'react';

// Karo's approach: polygon() with calc(100% - Npx) for Y so it works at any section height.
// 50 evenly-spaced points (2% apart) trace one full cosine wave across the width.
function generateWavePolygon(overlap: number): string {
  const baseline = Math.round(overlap * 0.5625); // 72px @ 128px overlap
  const amplitude = baseline * 0.2;              // 14.4px half-amplitude
  const numPoints = 50;
  const pts: string[] = ['0 0', '100% 0'];

  for (let i = 0; i <= numPoints; i++) {
    const x = 100 - (i * 100 / numPoints);
    const angle = (i / numPoints) * 2 * Math.PI;
    const y = baseline - amplitude * Math.cos(angle);
    pts.push(`${x.toFixed(2)}% calc(100% - ${y.toFixed(1)}px)`);
  }

  pts.push(`0 calc(100% - ${baseline.toFixed(1)}px)`);
  return `polygon(${pts.join(', ')})`;
}

function getOverlap(): number {
  return (
    parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--wave-overlap').trim(),
      10,
    ) || 128
  );
}

export default function WaveSystem() {
  useEffect(() => {
    function update() {
      const overlap = getOverlap();
      const poly = generateWavePolygon(overlap);
      // Mobile uses a separate variable (smaller amplitude via CSS media query)
      const polySmall = generateWavePolygon(96);
      document.documentElement.style.setProperty('--wave-rest', poly);
      document.documentElement.style.setProperty('--wave-rest-sm', polySmall);

      // Earlier sections sit on top so wave peaks are visible over the section below
      const sections = Array.from(document.querySelectorAll<HTMLElement>('.wave-section'));
      sections.forEach((section, i) => {
        section.style.zIndex = String(sections.length - i);
      });
    }

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return null;
}
