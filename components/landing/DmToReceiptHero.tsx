'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, MessageCircle, Zap } from 'lucide-react';

interface DmScenario {
  id: number;
  handle: string;
  dmText: string;
  vertical: string;
  storeName: string;
  slug: string;
  orderRef: string;
  itemLine: string;
  metaLine: string;
  total: string;
}

const SCENARIOS: DmScenario[] = [
  {
    id: 0,
    handle: '@riya_sharma',
    dmText: '"pp? egless truffle 1kg tomorrow?"',
    vertical: 'Food & Bakery',
    storeName: 'LA VANILLA BAKES',
    slug: 'lavanilla',
    orderRef: '#VL-49A2',
    itemLine: '1x Belgian Truffle Cake (1 kg · Pure Veg)',
    metaLine: 'Delivery: Tomorrow, 5:00 PM · Indiranagar',
    total: '₹1,600',
  },
  {
    id: 1,
    handle: '@ananya.m',
    dmText: '"bridal makeup slot morning available?"',
    vertical: 'Salon & MUA',
    storeName: 'GLOW STUDIO BY SNEHA',
    slug: 'glowstudio',
    orderRef: '#VL-88B1',
    itemLine: '1x HD Bridal Makeup & Hair (150 mins)',
    metaLine: 'Slot: Morning (10 AM–1 PM) · In-Studio',
    total: '₹12,000',
  },
  {
    id: 2,
    handle: '@meera_k',
    dmText: '"kundan choker emerald price pls?"',
    vertical: 'Jewellery & Retail',
    storeName: 'KHUSHI JAIN JEWELLERY',
    slug: 'khushijain',
    orderRef: '#VL-21C7',
    itemLine: '1x Padmavati Kundan Choker (Emerald)',
    metaLine: 'Insured Courier · Jaipur Dispatch',
    total: '₹3,499',
  },
];

export function DmToReceiptHero() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);

  // Gently auto-cycle until the visitor clicks a DM bubble
  useEffect(() => {
    if (userInteracted) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SCENARIOS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [userInteracted]);

  const current = SCENARIOS[activeIdx];

  const handleSelect = (idx: number) => {
    setUserInteracted(true);
    setActiveIdx(idx);
  };

  return (
    <div className="grid lg:grid-cols-12 border-t border-brand-border">
      {/* Left: Clickable Floating Instagram DM Chaos */}
      <div className="lg:col-span-5 p-5 sm:p-7 bg-brand-surface border-b lg:border-b-0 lg:border-r border-brand-border space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-vermilion">
            Before · Instagram DM Chaos
          </span>
          <span className="font-mono text-[10px] text-brand-muted">CLICK ANY DM</span>
        </div>

        <div className="space-y-3" role="tablist" aria-label="Sample Instagram DM inquiries">
          {SCENARIOS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(idx)}
                style={{ animationDelay: `${idx * 0.45}s` }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 animate-float-slow ${
                  isSelected
                    ? 'bg-brand-card border-2 border-brand-text shadow-ledger-sm'
                    : 'bg-brand-bg/80 border-brand-border hover:border-brand-text/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-brand-muted">
                    {item.handle} · IG DM
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                      isSelected
                        ? 'bg-brand-lime text-brand-text border border-brand-text'
                        : 'text-brand-muted'
                    }`}
                  >
                    {item.vertical}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-brand-text mt-1">
                  {item.dmText}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-brand-border flex items-center justify-between text-xs">
          <span className="font-semibold text-brand-vermilion">
            70% buyers drop off waiting for replies
          </span>
          <span className="font-mono text-[11px] text-brand-muted">MANUAL</span>
        </div>
      </div>

      {/* Center: Animated Conversion Beam */}
      <div className="lg:col-span-2 p-4 flex lg:flex-col items-center justify-center gap-2.5 bg-brand-bg border-b lg:border-b-0 lg:border-r border-brand-border">
        <div className="w-12 h-12 rounded-2xl bg-brand-text text-brand-lime flex items-center justify-center font-mono text-xs font-bold border-2 border-brand-text animate-beam-pulse">
          <Zap className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="text-center">
          <div className="font-mono text-[11px] font-bold text-brand-text">VYAPLINK</div>
          <div className="font-mono text-[10px] text-brand-muted">AUTO-FORMAT</div>
        </div>
        <ArrowRight className="w-4 h-4 text-brand-text hidden lg:block" aria-hidden="true" />
      </div>

      {/* Right: Spring-Animated WhatsApp Receipt */}
      <div className="lg:col-span-5 p-5 sm:p-7 bg-brand-bg flex flex-col justify-between gap-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-emerald">
            After · 1-Tap WhatsApp Receipt
          </span>
          <span className="font-mono text-[11px] text-brand-muted">
            vyaplink.in/{current.slug}
          </span>
        </div>

        <div
          key={current.id}
          className="p-4 sm:p-5 rounded-2xl bg-brand-card border-2 border-brand-text shadow-ledger space-y-3.5 animate-spring-pop"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-dashed border-brand-border">
            <div>
              <div className="font-mono text-xs font-bold text-brand-emerald">
                {current.storeName}
              </div>
              <div className="text-[11px] font-mono text-brand-muted mt-0.5">
                {current.vertical}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-brand-lime border border-brand-text font-mono text-xs font-bold text-brand-text">
              {current.orderRef}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-sm font-bold text-brand-text">{current.itemLine}</div>
            <div className="text-xs font-mono text-brand-muted">{current.metaLine}</div>
          </div>

          <div className="pt-3 border-t border-dashed border-brand-border flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono text-brand-muted">ORDER ESTIMATE</div>
              <div className="font-price font-mono text-2xl font-extrabold text-brand-text">
                {current.total}
              </div>
            </div>

            <Link
              href={`/${current.slug}`}
              className="px-4 py-2.5 rounded-xl bg-brand-emerald hover:opacity-95 text-brand-card font-mono text-xs font-bold inline-flex items-center gap-1.5 border border-brand-text shadow-ledger-sm transition-opacity min-h-[44px]"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open /{current.slug}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-brand-muted">
          <span className="inline-flex items-center gap-1.5 text-brand-emerald font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>0% Commission · Direct to your WhatsApp</span>
          </span>
          <span>90s Setup</span>
        </div>
      </div>
    </div>
  );
}
