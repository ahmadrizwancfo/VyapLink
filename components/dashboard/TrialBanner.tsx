'use client';

import { Store } from '@/lib/types';
import { getStorePlanStatus } from '@/lib/store-utils';
import { Crown, Sparkles, AlertCircle } from 'lucide-react';

interface TrialBannerProps {
  store: Store;
  onUpgradeClick: () => void;
}

export function TrialBanner({ store, onUpgradeClick }: TrialBannerProps) {
  const status = getStorePlanStatus(store);

  if (status.effectivePlan === 'business') {
    return (
      <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-bold text-amber-950">
          <Crown className="w-4 h-4 text-amber-600" />
          <span>VyapLink Business Active • Unlimited, Custom Domain &amp; Pixel</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-extrabold uppercase">
          Business
        </span>
      </div>
    );
  }

  if (status.effectivePlan === 'pro') {
    return (
      <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-bold text-emerald-900">
          <Crown className="w-4 h-4 text-emerald-600" />
          <span>VyapLink Pro Active • Unlimited Products</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase">
          Pro
        </span>
      </div>
    );
  }

  if (status.isTrialActive) {
    const isUrgent = status.daysLeft <= 3;
    return (
      <div
        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
          isUrgent
            ? 'bg-amber-50 border-amber-300 text-amber-950'
            : 'bg-indigo-50 border-indigo-200 text-indigo-950'
        }`}
      >
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles
              className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600' : 'text-dash-primary'}`}
            />
            <span>14-Day Pro Trial</span>
          </div>
          <p className="text-xs sm:text-sm font-bold">
            {status.daysLeft} {status.daysLeft === 1 ? 'day' : 'days'} remaining
            <span className="font-normal text-xs ml-1.5 opacity-80 hidden sm:inline">
              • Unlimited products &amp; no badge
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onUpgradeClick}
          className="shrink-0 px-3.5 py-2 rounded-lg bg-dash-text text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-xs"
        >
          Upgrade ₹199
        </button>
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-xl border bg-amber-50 border-amber-300 text-amber-950 flex items-center justify-between gap-3">
      <div className="space-y-0.5 min-w-0">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
          <span>Free Plan Active</span>
        </div>
        <p className="text-xs sm:text-sm font-bold">
          20 active product limit • Upgrade to unlock all items
        </p>
      </div>

      <button
        type="button"
        onClick={onUpgradeClick}
        className="shrink-0 px-3.5 py-2 rounded-lg bg-brand-text text-brand-lime text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-xs"
      >
        Go Pro ₹199
      </button>
    </div>
  );
}
