'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useMember } from '@/context/MemberContext';
import MemberModal from './MemberModal';

const links = [
  { label: 'Menu', href: '/menu' },
  { label: 'Shop', href: '/shop' },
  { label: 'Branches', href: '/branches' },
  { label: 'About', href: '/about' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const pathname = usePathname();
  const cart = useCart();
  const { member } = useMember();
  const isSubPage = pathname !== '/';
  const showBg = scrolled || isSubPage;

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 100,
          height: 64,
          padding: '0 var(--side-pad)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: showBg ? 'rgba(20,18,16,0.92)' : 'transparent',
          backdropFilter: showBg ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: showBg ? 'blur(20px)' : 'none',
          borderBottom: showBg ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
          transition: 'background 0.4s, border-color 0.4s',
        }}
      >
        {/* Logo */}
        <Link href="/" className="bb-btn">
          <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 600, fontSize: 22, letterSpacing: '-0.02em' }}>
            Brookie Brew<span style={{ color: 'var(--gold)' }}>.</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="bb-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className="bb-nav-link"
              style={{ fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 14, opacity: 0.6 }}>
              {label}
            </Link>
          ))}
        </div>

        {/* Right: member + cart + hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Member login / account */}
          <div className="bb-nav-links">
            {member ? (
              <Link href="/account" style={{
                fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13,
                color: 'rgba(242,240,235,0.6)',
                background: 'rgba(255,255,255,0.06)',
                padding: '6px 14px', borderRadius: 100,
              }}>
                {member.name.split(' ')[0]}
                <span style={{ color: 'var(--gold)', marginLeft: 4 }}>
                  {member.tier === 'gold' ? '★' : member.tier === 'silver' ? '◆' : '●'}
                </span>
              </Link>
            ) : (
              <button
                onClick={() => setShowMemberModal(true)}
                style={{
                  background: 'none', border: '1px solid rgba(255,255,255,0.15)',
                  cursor: 'pointer', borderRadius: 100,
                  fontFamily: 'var(--font-body)', fontWeight: 400, fontSize: 13,
                  color: 'rgba(242,240,235,0.6)', padding: '6px 14px',
                }}
              >
                Login
              </button>
            )}
          </div>

          <button
            aria-label="Cart"
            className="bb-btn"
            onClick={() => cart.setOpen(true)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
          >
            <ShoppingCart size={18} strokeWidth={1.5} style={{ color: '#f2f0eb' }} />
            {cart.count > 0 && (
              <span style={{
                position: 'absolute', top: -2, right: -4,
                width: 16, height: 16, borderRadius: '50%',
                background: '#ff4814', color: '#f2f0eb',
                fontFamily: 'var(--font-body)', fontSize: 9, fontWeight: 500,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {cart.count > 9 ? '9+' : cart.count}
              </span>
            )}
          </button>

          {/* Hamburger — hidden on desktop via CSS */}
          <button
            className="bb-hamburger bb-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: 'none', flexDirection: 'column', justifyContent: 'center',
              gap: 5, background: 'none', border: 'none', cursor: 'pointer', padding: 4,
            }}
          >
            <span style={{ display: 'block', width: 22, height: 1.5, background: 'var(--cream)', transition: 'transform 0.22s ease', transform: menuOpen ? 'rotate(45deg) translateY(6.5px)' : 'none' }} />
            <span style={{ display: 'block', width: 22, height: 1.5, background: 'var(--cream)', transition: 'opacity 0.22s ease', opacity: menuOpen ? 0 : 1 }} />
            <span style={{ display: 'block', width: 22, height: 1.5, background: 'var(--cream)', transition: 'transform 0.22s ease', transform: menuOpen ? 'rotate(-45deg) translateY(-6.5px)' : 'none' }} />
          </button>
        </div>
      </nav>

      {showMemberModal && <MemberModal onClose={() => setShowMemberModal(false)} />}

      {/* Mobile menu overlay */}
      <div className={`bb-mobile-menu${menuOpen ? ' open' : ''}`}>
        {links.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(28px, 8vw, 44px)',
              letterSpacing: '-0.025em',
              color: 'var(--cream)',
              padding: '18px 0',
              borderBottom: '1px solid var(--warm-grey)',
              display: 'block',
            }}
          >
            {label}
          </Link>
        ))}
      </div>
    </>
  );
}
