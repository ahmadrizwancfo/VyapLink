'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Store } from '@/lib/types';
import { VYAPLINK_BUSINESS_UPGRADE, VYAPLINK_PRO_UPGRADE } from '@/lib/constants';
import { VyapLinkLogo } from '@/components/VyapLinkLogo';
import { copyTextSafe } from '@/lib/clipboard';
import { Check, Copy, CreditCard, Loader2, MessageCircle, Sparkles, X } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store;
  initialTier?: 'pro' | 'business';
}

export function UpgradeModal({ isOpen, onClose, store, initialTier = 'pro' }: UpgradeModalProps) {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState<'pro' | 'business'>(initialTier);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [rzpLoading, setRzpLoading] = useState(false);
  const [rzpMessage, setRzpMessage] = useState('');

  if (!isOpen) return null;

  const tierConfig = selectedTier === 'business' ? VYAPLINK_BUSINESS_UPGRADE : VYAPLINK_PRO_UPGRADE;
  const tierName = selectedTier === 'business' ? 'VyapLink Business' : 'VyapLink Pro';
  const amount =
    cycle === 'monthly' ? tierConfig.monthlyPrice : tierConfig.yearlyPrice;
  const upiUri = `upi://pay?pa=${encodeURIComponent(
    tierConfig.upiId
  )}&pn=${encodeURIComponent(
    tierConfig.merchantName
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(
    `${selectedTier === 'business' ? 'VyapLinkBiz' : 'VyapLinkPro'}-${store.slug}`
  )}`;

  const handleCopyUpi = async () => {
    const ok = await copyTextSafe(tierConfig.upiId);
    if (ok) {
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    }
  };

  const handleConfirmWhatsApp = () => {
    const text = `Hi VyapLink Team! I just paid ₹${amount} via UPI for *${tierName} (${
      cycle === 'monthly' ? 'Monthly' : 'Annual'
    })*.\n\nStore Name: ${store.name}\nStore Link: vyaplink.in/${store.slug}\n\nPlease activate my ${
      selectedTier === 'business' ? 'Business' : 'Pro'
    } plan!`;
    const url = `https://api.whatsapp.com/send?phone=${
      tierConfig.whatsappNumber
    }&text=${encodeURIComponent(text)}`;
    window.location.href = url;
  };

  const razorpayPublicKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  const handleRazorpayUpgrade = async () => {
    if (!razorpayPublicKey) return;
    setRzpLoading(true);
    setRzpMessage('');
    try {
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount * 100,
          currency: 'INR',
          receipt: `up_${store.slug.slice(0, 12)}_${Date.now()}`,
        }),
      });
      const orderData = (await orderRes.json()) as {
        order_id?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };
      if (!orderRes.ok || !orderData.order_id) {
        setRzpMessage(orderData.error || 'Could not start Razorpay checkout.');
        setRzpLoading(false);
        return;
      }

      await new Promise<void>((resolve, reject) => {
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

      const w = window as unknown as {
        Razorpay?: new (opts: Record<string, unknown>) => {
          open: () => void;
          on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void;
        };
      };
      if (!w.Razorpay) {
        setRzpMessage('Razorpay checkout could not initialize.');
        setRzpLoading(false);
        return;
      }

      const rzp = new w.Razorpay({
        key: razorpayPublicKey,
        order_id: orderData.order_id,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: tierConfig.merchantName,
        description: `${tierName} (${cycle}) - ${store.slug}`,
        theme: { color: '#151412' },
        modal: {
          ondismiss: () => {
            setRzpLoading(false);
            setRzpMessage('Payment cancelled.');
          },
        },
        handler: async (resp: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) => {
          const verifyRes = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              storeId: store.id,
              plan: selectedTier,
              cycle,
            }),
          });
          const verifyData = (await verifyRes.json()) as {
            verified?: boolean;
            activated?: boolean;
            error?: string;
          };
          setRzpLoading(false);
          if (!verifyRes.ok || !verifyData.verified) {
            setRzpMessage(verifyData.error || 'Payment verification failed.');
            return;
          }
          if (verifyData.activated) {
            setRzpMessage(`🎉 ${tierName} activated automatically! Refreshing...`);
            router.refresh();
            setTimeout(() => {
              onClose();
            }, 1400);
            return;
          }
          setRzpMessage(`Payment verified (${resp.razorpay_payment_id})! Redirecting to WhatsApp...`);
          const text = `Hi VyapLink Team! I just paid ₹${amount} via Razorpay (Payment ID: ${resp.razorpay_payment_id}) for *${tierName} (${cycle})*.\n\nStore Name: ${store.name}\nStore Link: vyaplink.in/${store.slug}\n\nPlease activate my ${
            selectedTier === 'business' ? 'Business' : 'Pro'
          } plan!`;
          window.location.href = `https://api.whatsapp.com/send?phone=${
            tierConfig.whatsappNumber
          }&text=${encodeURIComponent(text)}`;
        },
      });
      rzp.on('payment.failed', (r) => {
        setRzpMessage(r?.error?.description || 'Payment failed.');
        setRzpLoading(false);
      });
      rzp.open();
    } catch {
      setRzpMessage('Could not load Razorpay checkout.');
      setRzpLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md max-h-[90dvh] bg-dash-card border border-dash-border rounded-t-mobile-drawer sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-safe">
        <div className="px-5 py-4 border-b border-dash-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <VyapLinkLogo size={28} variant="badge" showText={false} />
            <div>
              <h2 className="font-bold text-base text-dash-text">Upgrade Your Store</h2>
              <p className="text-[11px] text-dash-muted">Choose Shop Pro or Shop Business</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-dash-muted hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Tier Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedTier('pro')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedTier === 'pro'
                  ? 'bg-dash-text text-white border-dash-text shadow-xs'
                  : 'bg-dash-bg text-dash-text border-dash-border'
              }`}
            >
              <div className="text-xs font-bold">Shop Pro</div>
              <div className="text-[11px] opacity-80">₹199/mo • ₹1,999/yr</div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedTier('business')}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedTier === 'business'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-dash-bg text-dash-text border-dash-border'
              }`}
            >
              <div className="text-xs font-bold">Shop Business</div>
              <div className="text-[11px] opacity-80">₹399/mo • ₹3,999/yr</div>
            </button>
          </div>

          {/* Billing Cycle Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-dash-bg rounded-xl border border-dash-border">
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                cycle === 'monthly'
                  ? 'bg-white text-dash-text shadow-xs'
                  : 'text-dash-muted hover:text-dash-text'
              }`}
            >
              Monthly • ₹{tierConfig.monthlyPrice}
            </button>
            <button
              type="button"
              onClick={() => setCycle('yearly')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                cycle === 'yearly'
                  ? 'bg-white text-dash-text shadow-xs'
                  : 'text-dash-muted hover:text-dash-text'
              }`}
            >
              <span>Annual • ₹{tierConfig.yearlyPrice.toLocaleString('en-IN')}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-extrabold">
                Save 16%
              </span>
            </button>
          </div>

          {/* Benefits */}
          <div className="grid grid-cols-2 gap-2 text-xs text-dash-text">
            {(selectedTier === 'business'
              ? [
                  'Everything in Pro',
                  'Custom domain & subdomain',
                  'Meta Pixel & GA4 tracking',
                  'Razorpay / Cashfree checkout',
                ]
              : [
                  'Unlimited active products',
                  'Removes VyapLink badge',
                  'Full lifetime analytics',
                  'Priority UPI support',
                ]
            ).map((item) => (
              <div key={item} className="flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5 text-dash-success shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Official VyapLink UPI QR */}
          <div className="p-4 rounded-2xl bg-dash-bg border border-dash-border flex flex-col items-center text-center space-y-3">
            <div className="p-3 bg-white rounded-xl border border-dash-border shadow-xs">
              <QRCodeSVG value={upiUri} size={148} level="M" />
            </div>

            <div className="space-y-1">
              <p className="font-price font-extrabold text-lg text-dash-text">
                Pay ₹{amount.toLocaleString('en-IN')} via UPI
              </p>
              <p className="text-[11px] text-dash-muted">
                Scan with GPay, PhonePe, Paytm, or BHIM
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyUpi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-dash-border text-xs font-mono font-semibold text-dash-text hover:bg-slate-50 active:scale-95 transition-all"
            >
              {copiedUpi ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">UPI ID Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-dash-muted" />
                  <span>{VYAPLINK_PRO_UPGRADE.upiId}</span>
                </>
              )}
            </button>
          </div>

          {/* Activation Request CTA */}
          <div className="space-y-2">
            {razorpayPublicKey && (
              <button
                type="button"
                disabled={rzpLoading}
                onClick={handleRazorpayUpgrade}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-2 shadow-sm active:scale-[0.985] transition-all disabled:opacity-60"
              >
                {rzpLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                <span>Pay ₹{amount.toLocaleString('en-IN')} Online (Razorpay)</span>
              </button>
            )}
            {rzpMessage && (
              <p className="text-[11px] text-center font-semibold text-amber-700">{rzpMessage}</p>
            )}
            <button
              type="button"
              onClick={handleConfirmWhatsApp}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-sm active:scale-[0.985] transition-all"
              style={{ backgroundColor: '#25D366' }}
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>I&apos;ve Paid — Activate via WhatsApp</span>
            </button>
            <p className="text-[11px] text-center text-dash-muted">
              Instant manual activation with zero payment gateway fees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
