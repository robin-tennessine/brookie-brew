'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useMember } from '@/context/MemberContext';
import SlideFillButton from './SlideFillButton';

function press(e: React.MouseEvent | React.TouchEvent) {
  const el = e.currentTarget as HTMLElement;
  el.classList.remove('pressed');
  void el.offsetWidth; // force reflow to restart animation
  el.classList.add('pressed');
}

export default function CartDrawer() {
  const { items, removeItem, updateQty, clearCart, total, count, isOpen, setOpen } = useCart();
  const { member } = useMember();
  const [loading, setLoading] = useState(false);

  const checkout = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
          memberEmail: member?.email,
        }),
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setLoading(false);
    }
  };

  // Local string values so user can clear the field and type a new number
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});

  const getInputVal = (id: string, qty: number) =>
    qtyInputs[id] !== undefined ? qtyInputs[id] : String(qty);

  const handleQtyChange = (id: string, raw: string) => {
    setQtyInputs(prev => ({ ...prev, [id]: raw }));
  };

  const handleQtyBlur = (id: string, currentQty: number) => {
    const raw = qtyInputs[id];
    if (raw === undefined) return;
    const n = parseInt(raw, 10);
    if (!isNaN(n) && n > 0) {
      updateQty(id, n);
    }
    // Reset local override — revert to cart value (clamped by context)
    setQtyInputs(prev => { const next = { ...prev }; delete next[id]; return next; });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          zIndex: 200,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Drawer panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(440px, 100vw)',
          background: '#111111',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          zIndex: 201,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '0 20px',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 400, fontSize: 18, letterSpacing: '-0.01em', color: '#f2f0eb' }}>
              Cart
            </span>
            {count > 0 && (
              <span style={{
                background: 'var(--gold)',
                color: '#fff',
                fontFamily: 'var(--font-body)',
                fontWeight: 600,
                fontSize: 11,
                borderRadius: 100,
                padding: '2px 8px',
                lineHeight: 1.6,
              }}>
                {count}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {items.length > 0 && (
              <button
                onClick={(e) => { press(e); clearCart(); }}
                className="bb-cart-btn"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 12,
                  color: 'rgba(242,240,235,0.35)',
                  padding: '8px 10px',
                }}
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close cart"
              className="bb-cart-btn"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: 'none',
                cursor: 'pointer',
                color: 'rgba(242,240,235,0.6)',
                fontSize: 14,
                lineHeight: 1,
                padding: 0,
                width: 32,
                height: 32,
                borderRadius: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Items list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {items.length === 0 ? (
            /* Empty state — no emoji */
            <div style={{ padding: '72px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 100,
                border: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(242,240,235,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 20, color: '#f2f0eb', marginBottom: 6 }}>
                  Your cart is empty
                </div>
                <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)', lineHeight: 1.6 }}>
                  Browse our beans, equipment, and kits.
                </p>
              </div>
              <a
                href="/shop"
                onClick={() => setOpen(false)}
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  fontSize: 14,
                  background: '#f2f0eb',
                  color: '#0a0a0a',
                  padding: '12px 28px',
                  borderRadius: 100,
                  marginTop: 8,
                }}
              >
                Browse Shop
              </a>
            </div>
          ) : (
            <div>
              {items.map(item => (
                <div
                  key={item.id}
                  style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 14,
                  }}
                >
                  {/* Product image */}
                  <div style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: '#1a1a1a',
                    border: '1px solid rgba(255,255,255,0.07)',
                    position: 'relative',
                  }}>
                    {item.photo ? (
                      <Image
                        src={item.photo}
                        alt={item.name}
                        fill
                        sizes="60px"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: '#1e1e1e' }} />
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                      <div style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 14, color: '#f2f0eb', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {item.name}
                      </div>
                      <button
                        onClick={(e) => { press(e); removeItem(item.id); }}
                        aria-label="Remove item"
                        className="bb-cart-btn"
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'rgba(242,240,235,0.2)',
                          fontSize: 12,
                          padding: 0,
                          flexShrink: 0,
                          lineHeight: 1,
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 12, color: 'rgba(242,240,235,0.4)', marginBottom: 12 }}>
                      ฿{item.price.toLocaleString()} / item
                    </div>

                    {/* Qty controls + subtotal */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: 'rgba(255,255,255,0.06)',
                        borderRadius: 100,
                        overflow: 'hidden',
                      }}>
                        <button
                          onClick={(e) => { press(e); updateQty(item.id, item.qty - 1); }}
                          className="bb-cart-btn"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#f2f0eb',
                            fontSize: 18,
                            lineHeight: 1,
                            width: 36,
                            height: 36,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          −
                        </button>

                        {/* Editable qty input */}
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={getInputVal(item.id, item.qty)}
                          onChange={e => handleQtyChange(item.id, e.target.value)}
                          onBlur={() => handleQtyBlur(item.id, item.qty)}
                          style={{
                            background: 'none',
                            border: 'none',
                            outline: 'none',
                            fontFamily: 'var(--font-body)',
                            fontSize: 13,
                            fontWeight: 500,
                            color: '#f2f0eb',
                            width: 32,
                            textAlign: 'center',
                            MozAppearance: 'textfield',
                            WebkitAppearance: 'none',
                          }}
                        />

                        <button
                          onClick={(e) => { press(e); updateQty(item.id, item.qty + 1); }}
                          className="bb-cart-btn"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#f2f0eb',
                            fontSize: 18,
                            lineHeight: 1,
                            width: 36,
                            height: 36,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          +
                        </button>
                      </div>

                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 15, color: 'var(--gold)' }}>
                        ฿{(item.price * item.qty).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Continue shopping */}
              <div style={{ padding: '16px 20px' }}>
                <a
                  href="/shop"
                  onClick={() => setOpen(false)}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 300,
                    fontSize: 13,
                    color: 'rgba(242,240,235,0.4)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  ← Continue shopping
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '16px 20px 32px', borderTop: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.4)' }}>
                {count} item{count !== 1 ? 's' : ''} · Shipping at checkout
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 20 }}>
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 13, color: 'rgba(242,240,235,0.55)' }}>
                Total
              </span>
              <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 400, fontSize: 28, letterSpacing: '-0.02em', color: '#f2f0eb' }}>
                ฿{total.toLocaleString()}
              </span>
            </div>

            <SlideFillButton
              label={loading ? 'Redirecting…' : 'Checkout →'}
              padding="16px 28px"
              rounded={100}
              fill="#f2f0eb"
              textColor="#0a0a0a"
              water={{ color: '#0a0a0a', textColor: '#f2f0eb', direction: 'up', defaultFill: 0, waveSpeed: 70 }}
              border={{ borderWidth: 0, borderStyle: 'solid', borderColor: 'transparent' }}
              font={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 15, lineHeight: '1.5em', letterSpacing: '0em', textAlign: 'left' as const }}
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={checkout}
            />
          </div>
        )}
      </div>
    </>
  );
}
