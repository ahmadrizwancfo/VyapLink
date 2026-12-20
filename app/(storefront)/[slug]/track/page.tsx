import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCachedStore } from '@/lib/cached-store';
import { createEdgeClient } from '@/lib/supabase/edge';
import { isSupabaseConfigured } from '@/lib/store-utils';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { CartItem, StoreOrderStatus } from '@/lib/types';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  MessageCircle,
  PackageCheck,
  Search,
  XCircle,
} from 'lucide-react';

interface TrackPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}

interface PublicOrderResult {
  order_ref: string;
  status: StoreOrderStatus;
  fulfillment_type: string;
  items: CartItem[];
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_amount: number;
  coupon_code: string | null;
  created_at: string;
  updated_at: string;
}

const TIMELINE_STEPS: Array<{ key: StoreOrderStatus; label: string }> = [
  { key: 'new', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed by Seller' },
  { key: 'dispatched', label: 'Out for Delivery / Ready' },
  { key: 'completed', label: 'Delivered / Completed' },
];

export const dynamic = 'force-dynamic';

export default async function PublicOrderTrackPage({ params, searchParams }: TrackPageProps) {
  const { slug } = await params;
  const { ref } = await searchParams;
  const data = await getCachedStore(slug);

  if (!data) {
    notFound();
  }

  const { store } = data;
  const cleanRef = (ref || '').trim().toUpperCase();
  let order: PublicOrderResult | null = null;

  if (cleanRef && isSupabaseConfigured()) {
    try {
      const supabase = createEdgeClient();
      const { data: rpcData } = await supabase.rpc('get_public_order_status', {
        p_store_id: store.id,
        p_order_ref: cleanRef,
      });
      if (rpcData && typeof rpcData === 'object') {
        order = rpcData as PublicOrderResult;
      }
    } catch (err) {
      console.warn('Public order lookup failed:', err);
    }
  }

  const stepIndex = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.status)
    : -1;
  const accent = store.accent_color || '#DC4405';

  return (
    <div className="min-h-dvh w-full bg-store-bg text-store-text flex flex-col">
      <div className="h-2 w-full" style={{ backgroundColor: accent }} />

      <header className="bg-store-surface border-b border-store-border">
        <div className="max-w-2xl mx-auto p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-bold text-base text-store-text truncate">{store.name}</h1>
          <p className="text-xs text-store-muted">Track Your Order</p>
        </div>
        <Link
          href={`/${store.slug}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-store-bg border border-store-border text-xs font-bold text-store-text shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Shop</span>
        </Link>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto p-4 space-y-4">
        <form method="GET" className="flex gap-2">
          <input
            type="text"
            name="ref"
            defaultValue={cleanRef}
            placeholder="Order Ref (e.g. VL-8421)"
            className="flex-1 px-3.5 py-2.5 bg-store-surface border border-store-border rounded-xl text-store-text uppercase font-mono font-semibold focus:outline-none focus:ring-1 focus:ring-store-accent"
            style={{ fontSize: '16px' }}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
            style={{ backgroundColor: accent }}
          >
            <Search className="w-4 h-4" />
            <span>Track</span>
          </button>
        </form>

        {cleanRef && !order && (
          <div className="p-5 bg-store-surface border border-store-border rounded-2xl text-center space-y-2">
            <PackageCheck className="w-8 h-8 text-store-muted mx-auto" />
            <h2 className="font-bold text-sm text-store-text">Order Not Found</h2>
            <p className="text-xs text-store-muted">
              We couldn&apos;t find order <span className="font-mono font-bold">#{cleanRef}</span>. Check your WhatsApp receipt and try again.
            </p>
          </div>
        )}

        {order && (
          <div className="space-y-4">
            {/* Status Timeline Card */}
            <div className="p-4 bg-store-surface border border-store-border rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-store-border pb-3">
                <div>
                  <span className="text-[11px] font-semibold text-store-muted block">
                    Order Reference
                  </span>
                  <span className="font-mono font-extrabold text-base text-store-text">
                    #{order.order_ref}
                  </span>
                </div>
                <span className="text-[11px] text-store-muted">
                  {new Date(order.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              {order.status === 'cancelled' ? (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs font-bold text-red-800">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>This order was cancelled. Contact the store on WhatsApp for help.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const done = stepIndex >= idx;
                    return (
                      <div key={step.key} className="flex items-center gap-3">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-store-border-strong shrink-0" />
                        )}
                        <span
                          className={`text-xs ${
                            done ? 'font-bold text-store-text' : 'font-medium text-store-muted'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items & Total Card (Zero PII) */}
            <div className="p-4 bg-store-surface border border-store-border rounded-2xl space-y-3">
              <h2 className="font-bold text-xs uppercase tracking-wider text-store-muted">
                Order Summary
              </h2>
              <div className="space-y-1.5 text-xs">
                {(order.items || []).map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                    <span className="text-store-text font-medium">
                      {item.quantity}× {item.productName}
                      {item.selectedVariant ? ` (${item.selectedVariant.label})` : ''}
                    </span>
                    <span className="font-price font-semibold text-store-muted shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-store-border space-y-1 text-xs">
                {Number(order.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</span>
                    <span className="font-price">
                      -₹{Number(order.discount_amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                {Number(order.delivery_fee) > 0 && (
                  <div className="flex justify-between text-store-muted">
                    <span>Delivery Fee</span>
                    <span className="font-price">
                      ₹{Number(order.delivery_fee).toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-1">
                  <span className="font-bold text-store-text">Total</span>
                  <span className="font-price font-extrabold text-base text-store-text">
                    ₹{Number(order.total_amount).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <a
              href={`https://api.whatsapp.com/send?phone=${normalizeIndianPhone(
                store.whatsapp_number
              )}&text=${encodeURIComponent(
                `Hi ${store.name}, checking on my order #${order.order_ref}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Need Help? Message Store on WhatsApp</span>
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
