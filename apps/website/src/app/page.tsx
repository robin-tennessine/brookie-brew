import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Numbers from '@/components/Numbers';
import MenuPreview from '@/components/MenuPreview';
import Delivery from '@/components/Delivery';
import Products from '@/components/Products';
import Story from '@/components/Story';
import Membership from '@/components/Membership';
import Tips from '@/components/Tips';
import FAQ from '@/components/FAQ';
import Branches from '@/components/Branches';
import Footer from '@/components/Footer';
import Animations from '@/components/Animations';
import WaveSystem from '@/components/WaveSystem';

export default function Home() {
  return (
    <main>
<Animations />
      <WaveSystem />
      <Nav />

      {/* ── Dark sections ─────────────────────────────────── */}
      <div className="wave-section has-edge" style={{ background: 'var(--bg)' }}>
        <Hero />
      </div>
      <div className="wave-section" style={{ background: 'var(--bg)' }}>
        <Numbers />
      </div>

      {/* ── Cream section: menu ───────────────────────────── */}
      <div className="wave-section has-edge" data-theme="light" style={{ background: '#f2f0eb' }}>
        <MenuPreview />
      </div>

      {/* ── Dark section: delivery ────────────────────────── */}
      <div className="wave-section has-edge" style={{ background: 'var(--bg)' }}>
        <Delivery />
      </div>

      {/* ── Dark section: shop ────────────────────────────── */}
      <div className="wave-section has-edge" style={{ background: 'var(--surface)' }}>
        <Products />
      </div>

      {/* ── Cream section: story ──────────────────────────── */}
      <div className="wave-section has-edge" data-theme="light" style={{ background: '#f2f0eb' }}>
        <Story />
      </div>

      {/* ── Dark section: membership ──────────────────────── */}
      <div className="wave-section has-edge" style={{ background: 'var(--surface)' }}>
        <Membership />
      </div>

      {/* ── Cream section: tips ───────────────────────────── */}
      <div className="wave-section has-edge" data-theme="light" style={{ background: '#f2f0eb' }}>
        <Tips />
      </div>

      {/* ── Cream section: FAQ ────────────────────────────── */}
      <div className="wave-section has-edge" data-theme="light" style={{ background: '#f2f0eb' }}>
        <FAQ limit={4} showLink />
      </div>

      {/* ── Cream section: branches ───────────────────────── */}
      <div className="wave-section has-edge" data-theme="light" style={{ background: '#f2f0eb' }}>
        <Branches />
      </div>

      {/* ── Dark section: footer ──────────────────────────── */}
      <div className="wave-section" style={{ background: 'var(--black)' }}>
        <Footer />
      </div>
    </main>
  );
}
