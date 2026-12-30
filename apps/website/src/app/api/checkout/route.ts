export const runtime = 'edge';

import Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const { items, memberEmail } = await req.json() as {
    items: { name: string; price: number; qty: number }[];
    memberEmail?: string;
  };

  const origin = req.headers.get('origin') ?? req.headers.get('referer')?.replace(/\/$/, '') ?? 'http://localhost:3001';
  const baseUrl = process.env.NEXT_PUBLIC_URL ?? origin;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: items.map(item => ({
      price_data: {
        currency: 'thb',
        product_data: { name: item.name },
        unit_amount: item.price * 100,
      },
      quantity: item.qty,
    })),
    metadata: memberEmail ? { member_email: memberEmail } : {},
    success_url: `${baseUrl}/order/success`,
    cancel_url: `${baseUrl}/order/cancel`,
  });

  return NextResponse.json({ url: session.url });
}
