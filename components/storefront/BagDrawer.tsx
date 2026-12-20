'use client';

import { useState, useEffect } from 'react';
import { Store, CartItem, StoreCoupon } from '@/lib/types';
import { buildWhatsAppDispatch, CheckoutDetails } from '@/lib/whatsapp';
import { copyTextSafe } from '@/lib/clipboard';
import {
  calculateCouponDiscount,
  calculateDeliveryFee,
  getStorePlanStatus,
} from '@/lib/store-utils';
import {
  MessageCircle,
  Copy,
  Check,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Smartphone,
  Tag,
  Truck,
  X,
} from 'lucide-react';

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantLabel: string | undefined, delta: number) => void;
  onClearCart: () => void;
}

export function BagDrawer({
  isOpen,
  onClose,
  store,
  items,
  onUpdateQuantity,
  onClearCart,
}: BagDrawerProps) {
  const isFood = store.business_type === 'food';
  const isService = store.business_type === 'service';
  const accent = store.accent_color || '#DC4405';
  const planStatus = getStorePlanStatus(store);
  const allowedModes = store.service_config?.modes || ['studio', 'home_visit'];
  const allowedSlots = store.service_config?.slots || ['morning', 'afternoon', 'evening'];

  // Checkout form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup' | 'studio' | 'home_visit'>(
    isService ? (allowedModes[0] || 'studio') : 'delivery'
  );
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<'morning' | 'afternoon' | 'evening'>(
    allowedSlots[0] || 'morning'
  );
  const [address, setAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  const [payingRazorpay, setPayingRazorpay] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [profileHydrated, setProfileHydrated] = useState(false);

  // Restore saved buyer details from localStorage for faster repeat checkout
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('vyaplink_buyer_profile');
      if (saved) {
        const parsed = JSON.parse(saved) as {
          name?: string;
          phone?: string;
          address?: string;
        };
        if (parsed.name) setCustomerName(parsed.name);
        if (parsed.phone) setCustomerPhone(parsed.phone);
        if (parsed.address) setAddress(parsed.address);
      }
    } catch {
      // Ignore storage errors in restricted WebViews
    } finally {
      setProfileHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!profileHydrated) return;
    try {
      window.localStorage.setItem(
        'vyaplink_buyer_profile',
        JSON.stringify({
          name: customerName,
          phone: customerPhone,
          address,
        })
      );
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, [customerName, customerPhone, address, profileHydrated]);

  if (!isOpen) return null;

  const activeCoupons = (store.coupons || []).filter((c) => c.is_active);
  const subtotalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = calculateCouponDiscount(subtotalAmount, appliedCoupon);
  const discountedSubtotal = Math.max(0, subtotalAmount - discountAmount);
  const deliveryFee = calculateDeliveryFee(
    discountedSubtotal,
    store.delivery_config,
    fulfillmentType
  );
  const freeAbove =
    store.delivery_config?.free_above && store.delivery_config.free_above > 0
      ? Number(store.delivery_config.free_above)
      : null;
  const minOrderAmount =
    store.delivery_config?.min_order_amount && store.delivery_config.min_order_amount > 0
      ? Number(store.delivery_config.min_order_amount)
      : 0;
  const isDeliveryMode = fulfillmentType === 'delivery' || fulfillmentType === 'home_visit';
  const belowMinOrder = isDeliveryMode && minOrderAmount > 0 && subtotalAmount < minOrderAmount;
  const amountForMinOrder = belowMinOrder ? minOrderAmount - subtotalAmount : 0;
  const amountForFreeDelivery =
    freeAbove && isDeliveryMode
      ? Math.max(0, freeAbove - discountedSubtotal)
      : 0;
  const totalAmount = discountedSubtotal + deliveryFee;
  const totalDuration = items.reduce((sum, item) => sum + (item.durationMins || 0) * item.quantity, 0);
  const isPaused = Boolean(store.service_config?.is_paused);
  const upiId = store.payment_settings?.mode === 'upi' ? store.payment_settings.upi_id?.trim() : null;
  const razorpayKeyId =
    planStatus.isBusinessActive && store.payment_settings?.mode === 'razorpay'
      ? store.payment_settings.razorpay_key_id?.trim()
      : null;
  const cashfreeAppId =
    planStatus.isBusinessActive && store.payment_settings?.mode === 'cashfree'
      ? store.payment_settings.cashfree_app_id?.trim()
      : null;

  const handleRazorpayPay = async () => {
    const activeKey = razorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!activeKey || totalAmount < 1) return;
    if (!customerName.trim() || !customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter your name and 10-digit WhatsApp number before paying.');
      return;
    }
    setErrorMsg('');
    setPayingRazorpay(true);

    try {
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(totalAmount * 100),
          currency: 'INR',
          receipt: `vl_${store.slug.slice(0, 12)}_${Date.now()}`,
        }),
      });
      const orderData = (await orderRes.json()) as {
        order_id?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };
      if (!orderRes.ok || !orderData.order_id) {
        setErrorMsg(orderData.error || 'Could not initiate Razorpay order.');
        setPayingRazorpay(false);
        return;
      }

      const loadScript = () =>
        new Promise<void>((resolve, reject) => {
          const w = window as unknown as { Razorpay?: unknown };
          if (w.Razorpay) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Razorpay script'));
          document.body.appendChild(script);
        });

      await loadScript();

      const w = window as unknown as {
        Razorpay?: new (opts: Record<string, unknown>) => {
          open: () => void;
          on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
        };
      };
      if (!w.Razorpay) {
        setErrorMsg('Razorpay checkout unavailable. Please try WhatsApp order.');
        setPayingRazorpay(false);
        return;
      }

      const rzp = new w.Razorpay({
        key: activeKey,
        order_id: orderData.order_id,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: store.name,
        description: `Order from ${store.name}`,
        prefill: {
          name: customerName.trim(),
          contact: customerPhone.trim(),
        },
        theme: { color: accent },
        modal: {
          ondismiss: () => {
            setPayingRazorpay(false);
            setErrorMsg('Payment cancelled. You can try again or send order via WhatsApp.');
          },
        },
        handler: async (response: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json()) as { verified?: boolean; error?: string };
            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMsg(verifyData.error || 'Payment verification failed. Contact support.');
              setPayingRazorpay(false);
              return;
            }

            const payNote = `[Paid & Verified via Razorpay: ${response.razorpay_payment_id}]`;
            const paidDetails: CheckoutDetails = {
              customerName: customerName.trim(),
              customerPhone: customerPhone.trim(),
              fulfillmentType,
              date,
              timeSlot,
              address: address.trim(),
              customerNote: [customerNote.trim(), payNote].filter(Boolean).join(' | '),
              couponCode: appliedCoupon?.code,
              discountAmount: discountAmount > 0 ? discountAmount : undefined,
              deliveryFee: deliveryFee > 0 ? deliveryFee : undefined,
            };
            const dispatch = buildWhatsAppDispatch(store, items, paidDetails);
            setPayingRazorpay(false);
            window.location.href = dispatch.whatsappUrl;
          } catch {
            setErrorMsg('Could not verify payment. Please contact the seller.');
            setPayingRazorpay(false);
          }
        },
      });

      rzp.on('payment.failed', (resp) => {
        setErrorMsg(resp?.error?.description || 'Payment failed. Please try another method.');
        setPayingRazorpay(false);
      });

      rzp.open();
    } catch {
      setErrorMsg('Could not load Razorpay checkout. Please try WhatsApp order.');
      setPayingRazorpay(false);
    }
  };
  const upiDeepLink = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(store.name)}&am=${totalAmount.toFixed(
        2
      )}&cu=INR&tn=${encodeURIComponent(`Order from ${store.name}`)}`
    : null;

  const handleApplyCoupon = () => {
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) {
      setCouponError('Enter a coupon code');
      return;
    }
    const found = activeCoupons.find((c) => c.code.toUpperCase() === normalized);
    if (!found) {
      setCouponError('Invalid or expired coupon code');
      return;
    }
    setAppliedCoupon(found);
    setCouponError('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const handleCopyUpi = async () => {
    if (!upiId) return;
    await copyTextSafe(upiId);
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2000);
  };

  const handleCheckout = () => {
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit phone number');
      return;
    }
    if ((isFood || isService) && !date) {
      setErrorMsg(isService ? 'Please select your preferred date' : 'Please select delivery/pickup date');
      return;
    }
    if (fulfillmentType === 'delivery' || fulfillmentType === 'home_visit') {
      if (!address.trim()) {
        setErrorMsg('Please enter your delivery/visit address');
        return;
      }
    }

    setErrorMsg('');

    const details: CheckoutDetails = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      fulfillmentType,
      date,
      timeSlot,
      address: address.trim(),
      customerNote: customerNote.trim(),
      couponCode: appliedCoupon?.code,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      deliveryFee: deliveryFee > 0 ? deliveryFee : undefined,
    };

    const dispatch = buildWhatsAppDispatch(store, items, details);

    // If text exceeds mobile intent limits, auto-copy full receipt to clipboard
    if (dispatch.isTooLong) {
      void copyTextSafe(dispatch.fullReceiptText);
      setCopied(true);
    }

    // Fire Meta Pixel & GA4 checkout events if configured on Business plan
    if (planStatus.isBusinessActive && typeof window !== 'undefined') {
      const w = window as unknown as {
        fbq?: (...args: unknown[]) => void;
        gtag?: (...args: unknown[]) => void;
      };
      if (typeof w.fbq === 'function') {
        w.fbq('track', 'InitiateCheckout', {
          value: totalAmount,
          currency: 'INR',
          num_items: items.length,
        });
      }
      if (typeof w.gtag === 'function') {
        w.gtag('event', 'begin_checkout', {
          currency: 'INR',
          value: totalAmount,
        });
      }
    }

    // Fire-and-forget non-blocking telemetry + order log via sendBeacon
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        const eventPayload = JSON.stringify({
          storeId: store.id,
          eventType: 'whatsapp_order',
          meta: {
            cartValue: totalAmount,
            itemCount: items.length,
            businessType: store.business_type,
          },
        });
        navigator.sendBeacon(
          '/api/events',
          new Blob([eventPayload], { type: 'application/json' })
        );

        const orderPayload = JSON.stringify({
          storeId: store.id,
          orderRef: dispatch.orderRef,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          fulfillmentType,
          address: address.trim(),
          customerNote: customerNote.trim(),
          items,
          subtotal: subtotalAmount,
          discountAmount,
          deliveryFee,
          totalAmount,
          couponCode: appliedCoupon?.code || null,
        });
        navigator.sendBeacon(
          '/api/orders',
          new Blob([orderPayload], { type: 'application/json' })
        );
      } catch (err) {
        console.warn('sendBeacon failed:', err);
      }
    }

    // Direct synchronous navigation (preserves user gesture activation on iOS WebView)
    window.location.href = dispatch.whatsappUrl;
  };

  const handleCopyOnly = async () => {
    const details: CheckoutDetails = {
      customerName: customerName.trim() || 'Guest Customer',
      customerPhone: customerPhone.trim() || 'N/A',
      fulfillmentType,
      date,
      timeSlot,
      address: address.trim(),
      customerNote: customerNote.trim(),
      couponCode: appliedCoupon?.code,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      deliveryFee: deliveryFee > 0 ? deliveryFee : undefined,
    };

    const dispatch = buildWhatsAppDispatch(store, items, details);
    await copyTextSafe(dispatch.fullReceiptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-center sm:justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md max-h-[85dvh] sm:h-dvh sm:max-h-dvh bg-store-surface rounded-t-mobile-drawer sm:rounded-none sm:rounded-l-2xl shadow-store-drawer flex flex-col overflow-hidden animate-drawer-slide-up pb-safe">
        {/* Touch Drag-Handle (mobile only) */}
        <div className="sm:hidden w-full flex items-center justify-center pt-3 pb-2 cursor-grab">
          <div className="w-10 h-1 rounded-full bg-store-border-strong" />
        </div>

        {/* Header */}
        <div className="px-5 py-2.5 border-b border-store-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base text-store-text">
              {isService ? 'Booking Request' : 'Your Bag'}
            </h2>
            <span className="text-xs text-store-muted bg-store-surface-warm px-2 py-0.5 rounded-full font-semibold">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-store-muted hover:bg-store-surface-warm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="py-12 text-center text-store-muted">
              <p className="text-sm font-medium">Your bag is empty.</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 text-xs font-bold text-store-accent underline underline-offset-4"
              >
                Browse catalog
              </button>
            </div>
          ) : (
            <>
              {/* Cart Line Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedVariant?.label || 'default'}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-store-surface-warm/70 border border-store-border/80"
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <h4 className="font-semibold text-xs text-store-text truncate">
                        {item.productName}
                      </h4>
                      {item.selectedVariant && (
                        <span className="text-[11px] text-store-muted block">
                          {item.selectedVariant.label}
                        </span>
                      )}
                      <span className="font-price font-bold text-xs text-store-text mt-0.5 block">
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.selectedVariant?.label, -1)}
                        className="w-7 h-7 rounded-lg bg-white border border-store-border flex items-center justify-center text-xs font-bold text-store-text hover:bg-store-bg active:scale-95"
                      >
                        -
                      </button>
                      <span className="font-price font-bold text-xs w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.selectedVariant?.label, 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-store-border flex items-center justify-center text-xs font-bold text-store-text hover:bg-store-bg active:scale-95"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Service Total Duration summary */}
              {isService && totalDuration > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-store-muted bg-store-surface-warm px-3 py-2 rounded-xl">
                  <Clock className="w-4 h-4 text-store-muted" />
                  <span>Estimated Total Duration: {totalDuration} mins</span>
                </div>
              )}

              {/* Fulfillment Options */}
              <div className="space-y-3 pt-2 border-t border-store-border">
                <label className="block text-xs font-bold uppercase tracking-wider text-store-muted">
                  {isService ? 'Appointment Mode' : 'Fulfillment Type'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {isService ? (
                    <>
                      {allowedModes.includes('studio') && (
                        <button
                          type="button"
                          onClick={() => setFulfillmentType('studio')}
                          className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                            fulfillmentType === 'studio'
                              ? 'bg-store-text text-white border-store-text shadow-sm'
                              : 'bg-white text-store-muted border-store-border'
                          }`}
                        >
                          In-Studio Visit
                        </button>
                      )}
                      {allowedModes.includes('home_visit') && (
                        <button
                          type="button"
                          onClick={() => setFulfillmentType('home_visit')}
                          className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                            fulfillmentType === 'home_visit'
                              ? 'bg-store-text text-white border-store-text shadow-sm'
                              : 'bg-white text-store-muted border-store-border'
                          }`}
                        >
                          Home Visit
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('delivery')}
                        className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                          fulfillmentType === 'delivery'
                            ? 'bg-store-text text-white border-store-text shadow-sm'
                            : 'bg-white text-store-muted border-store-border'
                        }`}
                      >
                        Home Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('pickup')}
                        className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                          fulfillmentType === 'pickup'
                            ? 'bg-store-text text-white border-store-text shadow-sm'
                            : 'bg-white text-store-muted border-store-border'
                        }`}
                      >
                        Store Pickup
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Date & Time Slot selection */}
              {(isFood || isService) && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-store-muted mb-1">
                      {isService ? 'Preferred Appointment Date *' : 'Delivery / Pickup Date *'}
                    </label>
                    <input
                      type="date"
                      value={date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text focus:outline-none focus:ring-1 focus:ring-store-accent"
                      style={{ fontSize: '16px' }}
                    />
                  </div>

                  {isService && (
                    <div>
                      <label className="block text-xs font-bold text-store-muted mb-1">
                        Preferred Time Slot *
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'morning', label: 'Morning', sub: '10am–1pm' },
                          { id: 'afternoon', label: 'Afternoon', sub: '1pm–5pm' },
                          { id: 'evening', label: 'Evening', sub: '5pm–8pm' },
                        ]
                          .filter((slot) => allowedSlots.includes(slot.id as any))
                          .map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setTimeSlot(slot.id as any)}
                            className={`p-2 rounded-xl border text-center transition-all ${
                              timeSlot === slot.id
                                ? 'border-store-text bg-store-surface-warm font-bold text-store-text'
                                : 'border-store-border bg-white text-store-muted'
                            }`}
                          >
                            <span className="block text-xs">{slot.label}</span>
                            <span className="block text-[10px] text-store-muted">{slot.sub}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Customer Contact Details (16px font-size to prevent iOS zoom) */}
              <div className="space-y-2.5 pt-2 border-t border-store-border">
                <label className="block text-xs font-bold uppercase tracking-wider text-store-muted">
                  Your Details
                </label>
                <input
                  type="text"
                  placeholder="Your Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/60 focus:outline-none focus:ring-1 focus:ring-store-accent"
                  style={{ fontSize: '16px' }}
                />
                <input
                  type="tel"
                  placeholder="WhatsApp Mobile Number (e.g. 9876543210) *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/60 focus:outline-none focus:ring-1 focus:ring-store-accent"
                  style={{ fontSize: '16px' }}
                />

                {(fulfillmentType === 'delivery' || fulfillmentType === 'home_visit') && (
                  <textarea
                    rows={2}
                    placeholder="Full Address (House/Flat No, Landmark, Area, City) *"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/60 focus:outline-none focus:ring-1 focus:ring-store-accent"
                    style={{ fontSize: '16px' }}
                  />
                )}

                <input
                  type="text"
                  placeholder={
                    isFood
                      ? 'Note for kitchen (e.g. "Message on cake: Happy Birthday")'
                      : isService
                      ? 'Special request / specific time requirement'
                      : 'Special shipping instruction'
                  }
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/60 focus:outline-none focus:ring-1 focus:ring-store-accent"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Apply Coupon */}
              <div className="space-y-1.5 pt-1">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>
                        {appliedCoupon.code} applied (-₹{discountAmount.toLocaleString('en-IN')})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      aria-label="Remove coupon"
                      className="p-1 rounded-full hover:bg-emerald-100 text-emerald-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Apply Coupon (e.g. WELCOME10)"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          if (couponError) setCouponError('');
                        }}
                        className="flex-1 px-3 py-2 bg-store-bg border border-store-border rounded-xl text-store-text uppercase font-semibold placeholder:normal-case placeholder:text-store-muted/60 focus:outline-none focus:ring-1 focus:ring-store-accent"
                        style={{ fontSize: '16px' }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 rounded-xl bg-store-text text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                    {activeCoupons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {activeCoupons.map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setAppliedCoupon(c);
                              setCouponInput(c.code);
                              setCouponError('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 active:scale-95 transition-all"
                          >
                            <Tag className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                            <span>
                              {c.code} •{' '}
                              {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {couponError && (
                  <p className="text-[11px] font-semibold text-red-600">{couponError}</p>
                )}
              </div>

              {/* Error banner */}
              {errorMsg && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Minimum Order Value Notice */}
              {belowMinOrder && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
                  Minimum order for delivery is ₹{minOrderAmount.toLocaleString('en-IN')}. Add ₹
                  {amountForMinOrder.toLocaleString('en-IN')} more{!isService ? ' or switch to Store Pickup' : ''}.
                </div>
              )}

              {/* Free Delivery Progress Bar */}
              {freeAbove &&
                (store.delivery_config?.flat_fee || 0) > 0 &&
                (fulfillmentType === 'delivery' || fulfillmentType === 'home_visit') && (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                    {amountForFreeDelivery > 0 ? (
                      <span>
                        Add <strong className="font-price">₹{amountForFreeDelivery.toLocaleString('en-IN')}</strong> more for{' '}
                        <strong>FREE delivery!</strong>
                      </span>
                    ) : (
                      <span className="font-bold text-emerald-800">
                        You unlocked FREE delivery!
                      </span>
                    )}
                  </div>
                )}

              {/* Price Breakdown */}
              <div className="pt-2 border-t border-store-border space-y-1">
                {(discountAmount > 0 || deliveryFee > 0) && (
                  <div className="flex items-center justify-between text-xs text-store-muted font-semibold">
                    <span>Subtotal</span>
                    <span className="font-price">₹{subtotalAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span className="font-price">-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {(fulfillmentType === 'delivery' || fulfillmentType === 'home_visit') &&
                  (store.delivery_config?.flat_fee || 0) > 0 && (
                    <div className="flex items-center justify-between text-xs text-store-muted font-semibold">
                      <span>Delivery Fee</span>
                      <span className="font-price">
                        {deliveryFee > 0 ? `₹${deliveryFee.toLocaleString('en-IN')}` : 'FREE'}
                      </span>
                    </div>
                  )}
                <div className="flex items-baseline justify-between">
                  <span className="font-bold text-sm text-store-muted">Total Payable:</span>
                  <span className="font-price font-bold text-xl text-store-text">
                    ₹{Number(totalAmount).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Direct UPI Payment Option (0% Commission) */}
              {upiId && upiDeepLink && (
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Direct UPI (0% Fee)</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="text-[11px] font-mono font-semibold text-emerald-800 hover:underline flex items-center gap-1"
                    >
                      {upiCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{upiCopied ? 'Copied!' : upiId}</span>
                    </button>
                  </div>
                  <a
                    href={upiDeepLink}
                    className="w-full py-2 px-3 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-50 transition-colors"
                  >
                    <span>Pay ₹{Number(totalAmount).toLocaleString('en-IN')} via UPI App</span>
                  </a>
                </div>
              )}

              {/* Business Tier: Razorpay / Cashfree Payment Gateway */}
              {razorpayKeyId && (
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-950">
                    <span>Pay Online (UPI, Cards &amp; Netbanking)</span>
                    <span className="text-[10px] font-mono text-indigo-700">Razorpay</span>
                  </div>
                  <button
                    type="button"
                    disabled={isPaused || belowMinOrder || payingRazorpay}
                    onClick={handleRazorpayPay}
                    className="w-full py-2.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <span>
                      {payingRazorpay
                        ? 'Opening Razorpay...'
                        : `Pay ₹${Number(totalAmount).toLocaleString('en-IN')} Online Now`}
                    </span>
                  </button>
                </div>
              )}

              {cashfreeAppId && (
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 flex items-center justify-between">
                  <span className="font-bold">Cashfree Online Checkout Enabled</span>
                  <span className="text-[10px] font-mono text-indigo-700">Confirm on WhatsApp</span>
                </div>
              )}

              {/* Primary WhatsApp Action & Copy Fallback */}
              <div className="space-y-2 pt-1">
                {isPaused && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 text-center">
                    {store.service_config?.pause_note ||
                      'Orders are temporarily paused by the seller.'}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isPaused || belowMinOrder}
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-sm active:scale-[0.985] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle className="w-5 h-5 fill-white text-white" />
                  <span>
                    {isPaused
                      ? 'Store Temporarily Paused'
                      : belowMinOrder
                      ? `Add ₹${amountForMinOrder.toLocaleString('en-IN')} more for Delivery`
                      : 'Send Order via WhatsApp'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyOnly}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-store-muted bg-store-surface-warm border border-store-border hover:bg-store-border/40 flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">Order text copied to clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Order Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Free Plan Badge */}
              {!planStatus.isProActive && (
                <div className="pt-3 pb-1 text-center border-t border-store-border/60">
                  <a
                    href="https://vyaplink.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-store-muted hover:text-store-text transition-colors"
                  >
                    <span>⚡ Powered by</span>
                    <span className="text-store-accent font-bold">VyapLink</span>
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
