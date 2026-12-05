import { NextRequest, NextResponse } from 'next/server';
import { createEdgeClient } from '@/lib/supabase/edge';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      body = await req.json();
    } else {
      const text = await req.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = {};
      }
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const {
      storeId,
      orderRef,
      customerName,
      customerPhone,
      fulfillmentType,
      address,
      customerNote,
      items,
      subtotal,
      discountAmount,
      deliveryFee,
      totalAmount,
      couponCode,
    } = body as Record<string, unknown>;

    if (typeof storeId !== 'string' || !UUID_REGEX.test(storeId)) {
      return NextResponse.json({ error: 'Invalid storeId' }, { status: 400 });
    }

    if (
      typeof customerName !== 'string' ||
      !customerName.trim() ||
      typeof customerPhone !== 'string' ||
      !customerPhone.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 });
    }

    try {
      const supabase = createEdgeClient();
      await supabase.from('store_orders').insert({
        store_id: storeId,
        order_ref: typeof orderRef === 'string' && orderRef.trim() ? orderRef.trim().slice(0, 32) : 'VL-ORDER',
        customer_name: customerName.trim().slice(0, 120),
        customer_phone: customerPhone.trim().slice(0, 24),
        fulfillment_type: typeof fulfillmentType === 'string' ? fulfillmentType.slice(0, 24) : 'delivery',
        address: typeof address === 'string' && address.trim() ? address.trim().slice(0, 500) : null,
        customer_note:
          typeof customerNote === 'string' && customerNote.trim()
            ? customerNote.trim().slice(0, 500)
            : null,
        items: items.slice(0, 50),
        subtotal: Math.max(0, Number(subtotal) || 0),
        discount_amount: Math.max(0, Number(discountAmount) || 0),
        delivery_fee: Math.max(0, Number(deliveryFee) || 0),
        total_amount: Math.max(0, Number(totalAmount) || 0),
        coupon_code:
          typeof couponCode === 'string' && couponCode.trim()
            ? couponCode.trim().toUpperCase().slice(0, 32)
            : null,
        status: 'new',
      });
    } catch (dbErr) {
      console.warn('Order log skipped db insert:', dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Orders route error:', error);
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
