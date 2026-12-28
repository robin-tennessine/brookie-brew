import Nav from '@/components/Nav';
import Link from 'next/link';

export default function SuccessPage() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 64, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '0 var(--side-pad)' }}>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 12, color: 'rgba(242,240,235,0.45)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 24 }}>
            Order confirmed
          </div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontWeight: 400, fontSize: 'clamp(48px, 6vw, 80px)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 24, color: '#f2f0eb' }}>
            Thank you<span style={{ color: '#ff4814' }}>.</span>
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontWeight: 300, fontSize: 15, color: 'rgba(242,240,235,0.6)', lineHeight: 1.75, maxWidth: 380, margin: '0 auto 40px' }}>
            Your order has been placed. You'll receive a confirmation email shortly.
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-block',
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 14,
              background: '#f2f0eb',
              color: '#0a0a0a',
              padding: '14px 32px',
              borderRadius: 100,
            }}
          >
            Back to home
          </Link>
        </div>
      </main>
    </>
  );
}
