'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Store } from '@/lib/types';
import { VYAPLINK_PRO_UPGRADE } from '@/lib/constants';
import { copyTextSafe } from '@/lib/clipboard';
import { Check, Copy, MessageCircle, Sparkles, X } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store;
}

export function UpgradeModal({ isOpen, onClose, store }: UpgradeModalProps) {
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (!isOpen) return null;

  const amount =
    cycle === 'monthly' ? VYAPLINK_PRO_UPGRADE.monthlyPrice : VYAPLINK_PRO_UPGRADE.yearlyPrice;
  const upiUri = `upi://pay?pa=${encodeURIComponent(
    VYAPLINK_PRO_UPGRADE.upiId
  )}&pn=${encodeURIComponent(
    VYAPLINK_PRO_UPGRADE.merchantName
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(`VyapLinkPro-${store.slug}`)}`;

  const handleCopyUpi = async () => {
    const ok = await copyTextSafe(VYAPLINK_PRO_UPGRADE.upiId);
    if (ok) {
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    }
  };

  const handleConfirmWhatsApp = () => {
    const text = `Hi VyapLink Team! I just paid ₹${amount} via UPI for *VyapLink Pro (${
      cycle === 'monthly' ? 'Monthly' : 'Annual'
    })*.\n\nStore Name: ${store.name}\nStore Link: vyaplink.in/${store.slug}\n\nPlease activate my Pro plan!`;
    const url = `https://api.whatsapp.com/send?phone=${
      VYAPLINK_PRO_UPGRADE.whatsappNumber
    }&text=${encodeURIComponent(text)}`;
    window.location.href = url;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md max-h-[90dvh] bg-dash-card border border-dash-border rounded-t-mobile-drawer sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-safe">
        <div className="px-5 py-4 border-b border-dash-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-brand-text text-brand-lime flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-bold text-base text-dash-text">Upgrade to VyapLink Pro</h2>
              <p className="text-[11px] text-dash-muted">Unlimited products &amp; remove badge</p>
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

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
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
              Monthly • ₹199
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
              <span>Annual • ₹1,999</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-extrabold">
                Save 16%
              </span>
            </button>
          </div>

          {/* Benefits */}
          <div className="grid grid-cols-2 gap-2 text-xs text-dash-text">
            {[
              'Unlimited active products',
              'Removes VyapLink badge',
              'Full lifetime analytics',
              'Priority UPI support',
            ].map((item) => (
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
