'use client';

import { useState } from 'react';
import Link from 'next/link';

const faqs = [
  {
    q: 'What are your opening hours?',
    a: 'Hours vary by branch — most open at 7:00 Mon–Fri and 8:00 on weekends, closing between 18:00 and 20:00. Siam Square is open daily until 21:00. Check the Branches page for exact hours per location.',
  },
  {
    q: 'Do all branches have Wi-Fi?',
    a: 'Yes, free Wi-Fi is available at all 8 branches. Ask your barista for the network details.',
  },
  {
    q: 'Are you pet-friendly?',
    a: 'Thonglor, Ari, and On Nut have outdoor terrace seating that welcomes well-behaved pets. Indoor seating is not pet-friendly at any branch.',
  },
  {
    q: 'Can I order for delivery?',
    a: 'Yes — order directly via LINE OA (@brookie-brew), or through Grab Food and Line Man. All branches deliver across Bangkok.',
  },
  {
    q: 'Where do you source your beans?',
    a: 'Our primary beans are single-origin from Chiang Rai, Thailand, alongside seasonal selections from Ethiopia and Colombia. All roasting happens at our Ekkamai roastery.',
  },
  {
    q: 'Do you offer catering or wholesale?',
    a: 'Yes. We cater for events and supply wholesale to offices, hotels, and cafés across Bangkok. Contact us via the Wholesale page or LINE for enquiries.',
  },
  {
    q: 'Is there a loyalty or membership program?',
    a: 'Members earn points with every purchase and unlock early access to limited roasts. Register through our LINE OA — link your account and you\'re in.',
  },
];

interface FAQProps {
  limit?: number;
  showLink?: boolean;
}

export default function FAQ({ limit, showLink = false }: FAQProps) {
  const [open, setOpen] = useState<number | null>(null);
  const items = limit ? faqs.slice(0, limit) : faqs;

  return (
    <section
      style={{
        borderTop: '1px solid var(--warm-grey)',
        borderBottom: '1px solid var(--warm-grey)',
        background: 'var(--bg)',
        padding: '0 var(--side-pad)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--max-w)',
          margin: '0 auto',
          paddingTop: 80,
          paddingBottom: 80,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 48,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(28px, 3vw, 44px)',
              letterSpacing: '-0.02em',
            }}
          >
            Frequently asked
          </h2>
          {showLink && (
            <Link
              href="/faq"
              className="bb-link"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                color: 'var(--text-secondary)',
              }}
            >
              All questions →
            </Link>
          )}
        </div>

        {/* Accordion */}
        <div>
          {items.map((faq, i) => (
            <div
              key={i}
              style={{ borderTop: '1px solid var(--warm-grey)' }}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="bb-faq-btn"
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '20px 0',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left' as const,
                  gap: 24,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 18,
                    letterSpacing: '-0.01em',
                    color: 'var(--cream)',
                  }}
                >
                  {faq.q}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 20,
                    color: 'var(--gold)',
                    flexShrink: 0,
                    lineHeight: 1,
                  }}
                >
                  {open === i ? '−' : '+'}
                </span>
              </button>

              {open === i && (
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 15,
                    lineHeight: 1.75,
                    color: 'var(--text-secondary)',
                    paddingBottom: 24,
                    maxWidth: 680,
                  }}
                >
                  {faq.a}
                </p>
              )}
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--warm-grey)' }} />
        </div>
      </div>
    </section>
  );
}
