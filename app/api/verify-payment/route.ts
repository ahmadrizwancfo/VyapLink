import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import Razorpay from 'razorpay';
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { VYAPLINK_BUSINESS_UPGRADE, VYAPLINK_PRO_UPGRADE } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { verified: false, error: 'Razorpay secret is not configured on the server.' },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { verified: false, error: 'Invalid request body.' },
        { status: 400 }
      );
    }

    const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
    const paymentId =
      typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const signature =
      typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { verified: false, error: 'Missing required Razorpay verification fields.' },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpaySignature(orderId, paymentId, signature, keySecret);
    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: 'Invalid payment signature.' },
        { status: 400 }
      );
    }

    // Optional automatic plan activation when upgrading a VyapLink store
    const storeId = typeof body.storeId === 'string' ? body.storeId.trim() : '';
    const plan = body.plan === 'pro' || body.plan === 'business' ? body.plan : null;
    const cycle = body.cycle === 'yearly' ? 'yearly' : 'monthly';
    let activated = false;

    if (storeId && plan) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!supabaseUrl || !serviceRoleKey || !keyId) {
        return NextResponse.json(
          { verified: true, activated: false, error: 'Auto-activation env missing.' },
          { status: 200 }
        );
      }

      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json(
          { verified: false, error: 'Sign in required to activate plan.' },
          { status: 401 }
        );
      }

      // Verify paid order amount matches the requested plan & cycle on Razorpay server
      const tierCfg = plan === 'business' ? VYAPLINK_BUSINESS_UPGRADE : VYAPLINK_PRO_UPGRADE;
      const expectedPaise =
        (cycle === 'yearly' ? tierCfg.yearlyPrice : tierCfg.monthlyPrice) * 100;

      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const rzpOrder = await razorpay.orders.fetch(orderId);
      if (Number(rzpOrder.amount) < expectedPaise) {
        return NextResponse.json(
          { verified: false, error: 'Paid amount does not match selected plan.' },
          { status: 400 }
        );
      }

      const validityDays = cycle === 'yearly' ? 365 : 30;
      const expiresAt = new Date(Date.now() + validityDays * 86400000).toISOString();

      const adminClient = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: updatedStore, error: updateErr } = await adminClient
        .from('stores')
        .update({
          plan,
          plan_expires_at: expiresAt,
          updated_at: new Date().toISOString(),
        })
        .eq('id', storeId)
        .eq('owner_id', user.id)
        .select('slug')
        .single();

      if (updateErr || !updatedStore) {
        return NextResponse.json(
          { verified: true, activated: false, error: 'Could not auto-activate store plan.' },
          { status: 500 }
        );
      }

      activated = true;
      revalidateTag(`store-${updatedStore.slug}`);
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/products');
      revalidatePath('/dashboard/settings');
      revalidatePath('/admin');
    }

    return NextResponse.json({
      verified: true,
      activated,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
    });
  } catch (err) {
    console.error('Razorpay verify-payment error:', err);
    return NextResponse.json(
      { verified: false, error: 'Failed to verify payment.' },
      { status: 500 }
    );
  }
}
