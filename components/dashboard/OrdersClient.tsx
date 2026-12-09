'use client';

import { useState } from 'react';
import { Store, StoreOrder, StoreOrderStatus } from '@/lib/types';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { updateOrderStatusAction } from '@/app/(dashboard)/actions';
import { ClipboardList, Download, Loader2, MapPin, MessageCircle, Phone } from 'lucide-react';

interface OrdersClientProps {
  store: Store;
  initialOrders: StoreOrder[];
}

const STATUS_FILTERS: Array<{ id: 'all' | StoreOrderStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'dispatched', label: 'Dispatched' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE: Record<StoreOrderStatus, string> = {
  new: 'bg-amber-50 border-amber-300 text-amber-800',
  confirmed: 'bg-indigo-50 border-indigo-300 text-indigo-800',
  dispatched: 'bg-sky-50 border-sky-300 text-sky-800',
  completed: 'bg-emerald-50 border-emerald-300 text-emerald-800',
  cancelled: 'bg-slate-100 border-slate-300 text-slate-600',
};

export function OrdersClient({ store, initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState<StoreOrder[]>(initialOrders);
  const [filter, setFilter] = useState<'all' | StoreOrderStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const handleStatusChange = async (orderId: string, nextStatus: StoreOrderStatus) => {
    setUpdatingId(orderId);
    const res = await updateOrderStatusAction(orderId, nextStatus);
    setUpdatingId(null);
    if (res.order) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (res.order as StoreOrder) : o))
      );
    }
  };

  const buildCustomerWhatsAppReply = (order: StoreOrder) => {
    const phone = normalizeIndianPhone(order.customer_phone);
    const statusText =
      order.status === 'dispatched'
        ? `has been dispatched and is on its way!`
        : order.status === 'completed'
        ? `has been delivered / completed! Thank you for shopping with ${store.name}.`
        : order.status === 'cancelled'
        ? `has been cancelled. Please reply if you have any questions.`
        : `for ₹${Number(order.total_amount).toLocaleString('en-IN')} is confirmed!`;

    const trackUrl = `https://vyaplink.in/${store.slug}/track?ref=${encodeURIComponent(order.order_ref)}`;
    const msg = `Hi ${order.customer_name}! 👋\n\nYour order *#${order.order_ref}* at *${store.name}* ${statusText}\n\nTrack live status: ${trackUrl}`;
    return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`;
  };

  const handleExportCsv = () => {
    const escapeCell = (val: unknown) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };
    const headers = [
      'Order Ref',
      'Date',
      'Customer',
      'Phone',
      'Fulfillment',
      'Items',
      'Subtotal',
      'Discount',
      'Delivery Fee',
      'Total',
      'Coupon',
      'Status',
    ];
    const csvRows = [
      headers.map(escapeCell).join(','),
      ...filtered.map((o) =>
        [
          o.order_ref,
          new Date(o.created_at).toISOString(),
          o.customer_name,
          o.customer_phone,
          o.fulfillment_type,
          (o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join('; '),
          o.subtotal,
          o.discount_amount,
          o.delivery_fee,
          o.total_amount,
          o.coupon_code || '',
          o.status,
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${store.slug}-orders.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-bold text-lg text-dash-text flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-dash-primary" />
            <span>Orders Inbox</span>
          </h1>
          <p className="text-xs text-dash-muted">
            Every WhatsApp &amp; online checkout is logged here with 1-tap customer status updates.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-dash-card border border-dash-border text-dash-text">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
          {orders.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dash-card border border-dash-border text-xs font-bold text-dash-text hover:bg-dash-bg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                active
                  ? 'bg-dash-text text-white border-dash-text'
                  : 'bg-dash-card text-dash-muted border-dash-border hover:text-dash-text'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 bg-dash-card border border-dash-border rounded-2xl text-center space-y-2">
          <ClipboardList className="w-8 h-8 text-dash-muted/60 mx-auto" />
          <h3 className="font-bold text-sm text-dash-text">No orders in this view yet</h3>
          <p className="text-xs text-dash-muted">
            When buyers tap &ldquo;Send Order via WhatsApp&rdquo; on vyaplink.in/{store.slug}, orders appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="p-4 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-dash-text">
                      #{order.order_ref}
                    </span>
                    <span className="text-[11px] text-dash-muted">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-dash-text mt-0.5">
                    {order.customer_name}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-dash-muted mt-0.5 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {order.customer_phone}
                    </span>
                    <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-dash-bg border border-dash-border">
                      {order.fulfillment_type.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-price font-extrabold text-base text-dash-text">
                    ₹{Number(order.total_amount).toLocaleString('en-IN')}
                  </div>
                  {order.coupon_code && (
                    <div className="text-[10px] font-bold text-emerald-700">
                      Coupon: {order.coupon_code} (-₹{Number(order.discount_amount).toLocaleString('en-IN')})
                    </div>
                  )}
                  {Number(order.delivery_fee) > 0 && (
                    <div className="text-[10px] text-dash-muted">
                      incl. ₹{Number(order.delivery_fee).toLocaleString('en-IN')} delivery
                    </div>
                  )}
                </div>
              </div>

              {/* Items Summary */}
              <div className="p-2.5 rounded-xl bg-dash-bg border border-dash-border/70 space-y-1 text-xs">
                {(order.items || []).map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                    <span className="text-dash-text font-medium">
                      {item.quantity}× {item.productName}
                      {item.selectedVariant ? ` (${item.selectedVariant.label})` : ''}
                    </span>
                    <span className="font-price font-semibold text-dash-muted shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {order.address && (
                <p className="text-xs text-dash-muted flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{order.address}</span>
                </p>
              )}

              {/* Actions Row: Status + 1-Tap WhatsApp Status Reply */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-dash-border/60">
                <div className="inline-flex items-center gap-1.5">
                  <select
                    aria-label={`Status for order ${order.order_ref}`}
                    disabled={updatingId === order.id}
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as StoreOrderStatus)
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold capitalize focus:outline-none ${STATUS_BADGE[order.status]}`}
                  >
                    <option value="new">New</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  {updatingId === order.id && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-dash-primary" />
                  )}
                </div>

                <a
                  href={buildCustomerWhatsAppReply(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>WhatsApp Status Update</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
