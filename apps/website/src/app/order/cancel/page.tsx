import Nav from '@/components/Nav';
import Link from 'next/link';

export default function CancelPage() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '0 var(--side-pad)' }}>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontWeight: 400, fontSize: 'clamp(48px, 6vw, 80px)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 24, color: '#f2f0eb' }}>
            Order cancelled<span style={{ color: '#ff4814' }}>.</span>
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 15, color: 'rgba(242,240,235,0.6)', lineHeight: 1.75, maxWidth: 380, margin: '0 auto 40px' }}>
            Your order was not completed. No payment was taken.
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-block',
              fontFamily: 'var(--font-body)',
              fontWeight: 400,
              fontSize: 14,
              color: 'rgba(242,240,235,0.7)',
              borderBottom: '1px solid rgba(242,240,235,0.2)',
              paddingBottom: 2,
            }}
          >
            Return to shop →
          </Link>
        </div>
      </main>
    </>
  );
}
