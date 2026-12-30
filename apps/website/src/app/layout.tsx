import type { Metadata } from 'next';
import { Cormorant, Jost } from 'next/font/google';
import CustomCursor from '@/components/CustomCursor';
import { CartProvider } from '@/context/CartContext';
import { MemberProvider } from '@/context/MemberContext';
import CartDrawer from '@/components/CartDrawer';
import CausticsBackground from '@/components/CausticsBackground';
import './globals.css';

const cormorant = Cormorant({
  variable: '--font-brand',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const jost = Jost({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Brookie Brew. — Specialty Coffee, Bangkok',
  description:
    'Exceptional coffee. Considered design. Intentional details that lift your day. 8 branches across Bangkok.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <MemberProvider>
          <CartProvider>
            <CausticsBackground />
            <CustomCursor />
            <CartDrawer />
            {children}
          </CartProvider>
        </MemberProvider>
      </body>
    </html>
  );
}
