import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Razorpay credentials are not configured on the server.' },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const amountPaise = Math.round(Number(body.amount));
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json(
        { error: 'Minimum order amount is 100 paise (₹1).' },
        { status: 400 }
      );
    }

    const currency =
      typeof body.currency === 'string' && body.currency.trim()
        ? body.currency.trim().toUpperCase().slice(0, 8)
        : 'INR';
    const receipt =
      typeof body.receipt === 'string' && body.receipt.trim()
        ? body.receipt.trim().slice(0, 40)
        : `vl_${Date.now()}`;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency,
      receipt,
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err: unknown) {
    const rzpErr = err as { statusCode?: number; error?: { description?: string }; message?: string };
    const statusCode = rzpErr?.statusCode;
    const message =
      rzpErr?.error?.description || rzpErr?.message || 'Failed to create Razorpay order.';

    if (statusCode === 401) {
      return NextResponse.json({ error: message }, { status: 401 });
    }

    console.error('Razorpay create-order error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
