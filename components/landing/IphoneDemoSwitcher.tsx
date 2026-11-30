'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Layers,
  MapPin,
  MessageCircle,
  Sparkles,
  Utensils,
} from 'lucide-react';

type VerticalKey = 'food' | 'service' | 'retail';

interface DemoItem {
  name: string;
  price: string;
  meta: string;
  img: string;
  veg?: boolean;
  variants?: string[];
}

interface VerticalConfig {
  id: VerticalKey;
  index: string;
  label: string;
  subtitle: string;
  storeName: string;
  slug: string;
  city: string;
  ctaLabel: string;
  ctaPrice: string;
  contextChip: string;
  items: DemoItem[];
  capabilities: string[];
}

const VERTICALS: Record<VerticalKey, VerticalConfig> = {
  food: {
    id: 'food',
    index: '01',
    label: 'Food & Home Kitchens',
    subtitle: 'FSSAI Veg/Non-Veg dots, weight tiers & required cake delivery dates.',
    storeName: 'La Vanilla Bakes',
    slug: 'lavanilla',
    city: 'Bengaluru',
    ctaLabel: 'Order on WhatsApp',
    ctaPrice: '₹850',
    contextChip: 'Delivery: Tomorrow, 5 PM',
    items: [
      {
        name: 'Belgian Dark Truffle Cake',
        price: '₹850',
        meta: '0.5 kg · 1.0 kg',
        img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&q=80',
        veg: true,
        variants: ['0.5 kg', '1.0 kg'],
      },
      {
        name: 'Wild Blueberry Cheesecake',
        price: '₹950',
        meta: '0.5 kg · Baked',
        img: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=300&q=80',
        veg: false,
        variants: ['0.5 kg', '1.0 kg'],
      },
    ],
    capabilities: [
      'FSSAI Veg / Non-Veg geometric badges',
      'Sticky "Veg Only" instant filter',
      'Weight variants (0.5 kg / 1.0 kg) with live ₹ math',
      'Mandatory delivery date & cake note in bag',
    ],
  },
  service: {
    id: 'service',
    index: '02',
    label: 'Salons & Makeup Artists',
    subtitle: 'Duration tallies, Studio vs. Home Visit toggle & slot windows.',
    storeName: 'Glow Studio by Sneha',
    slug: 'glowstudio',
    city: 'Mumbai',
    ctaLabel: 'Book Slot on WhatsApp',
    ctaPrice: '₹12,000',
    contextChip: 'Morning Slot · In-Studio',
    items: [
      {
        name: 'HD Bridal Makeup & Hair',
        price: '₹12,000',
        meta: '150 mins · Airbrush',
        img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300&q=80',
        variants: ['Studio', 'Home Visit'],
      },
      {
        name: 'Cocktail / Reception Glam',
        price: '₹4,500',
        meta: '75 mins · Dewy Finish',
        img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&q=80',
        variants: ['Morning', 'Evening'],
      },
    ],
    capabilities: [
      'Service duration badges & total time tally',
      'Morning / Afternoon / Evening slot selector',
      'In-Studio vs. Home Visit location mode',
      'Zero back-and-forth availability DMs',
    ],
  },
  retail: {
    id: 'retail',
    index: '03',
    label: 'Jewellery & Boutiques',
    subtitle: 'Size/finish pills, live variant pricing & pincode courier dispatch.',
    storeName: 'Khushi Jain Jewellery',
    slug: 'khushijain',
    city: 'Jaipur',
    ctaLabel: 'Order on WhatsApp',
    ctaPrice: '₹3,499',
    contextChip: 'Pan-India Insured Dispatch',
    items: [
      {
        name: 'Padmavati Kundan Choker',
        price: '₹3,499',
        meta: '24k Gold-Dipped',
        img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300&q=80',
        variants: ['Emerald', 'Ruby'],
      },
      {
        name: '925 Silver Moissanite Ring',
        price: '₹1,999',
        meta: 'Certified Sterling',
        img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=300&q=80',
        variants: ['Size 12', 'Size 14', 'Size 16'],
      },
    ],
    capabilities: [
      'Interactive size, shade & metal variant pills',
      'Instant ₹ price update per selected variant',
      'Structured WhatsApp receipt with SKU & address',
      'Opens natively inside Instagram DM browser',
    ],
  },
};

export function IphoneDemoSwitcher() {
  const [activeTab, setActiveTab] = useState<VerticalKey>('food');
  const current = VERTICALS[activeTab];

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Left: Vertical Selector Pills + Polymorphic Breakdown */}
      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-3" role="tablist" aria-label="Storefront verticals">
          {(['food', 'service', 'retail'] as const).map((key) => {
            const v = VERTICALS[key];
            const isActive = activeTab === key;
            const Icon = key === 'food' ? Utensils : key === 'service' ? Sparkles : Layers;

            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(key)}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 ${
                  isActive
                    ? 'bg-brand-card border-2 border-brand-text shadow-ledger-sm'
                    : 'bg-brand-surface/70 border-brand-border hover:border-brand-text/50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                    isActive
                      ? 'bg-brand-lime border-brand-text text-brand-text'
                      : 'bg-brand-bg border-brand-border text-brand-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm sm:text-base font-bold text-brand-text tracking-tight">
                      {v.label}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-brand-muted">
                      /{v.slug}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-brand-muted mt-1 leading-relaxed">
                    {v.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Vertical Spec Strip */}
        <div className="rounded-2xl border border-brand-border bg-brand-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-brand-border">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-vermilion">
              Adaptive Schema · {current.index}
            </span>
            <Link
              href={`/${current.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-brand-text hover:text-brand-emerald transition-colors"
            >
              <span>Open /{current.slug}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid sm:grid-cols-2 gap-2.5">
            {current.capabilities.map((cap) => (
              <li key={cap} className="text-xs text-brand-text flex items-start gap-2 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald mt-1.5 shrink-0" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: Tactile Ledger iPhone Frame */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="relative w-full max-w-[330px]">
          <div className="rounded-[42px] border-[4px] border-brand-text bg-brand-text p-2 shadow-ledger">
            <div className="rounded-[34px] bg-brand-card overflow-hidden border border-brand-border flex flex-col min-h-[530px]">
              {/* Status Bar */}
              <div className="px-5 pt-3 pb-2 flex items-center justify-between bg-brand-surface border-b border-brand-border">
                <span className="font-mono text-[11px] font-bold text-brand-text">9:41</span>
                <div className="w-20 h-4 rounded-full bg-brand-text" aria-hidden="true" />
                <span className="font-mono text-[10px] font-bold text-brand-emerald">LIVE</span>
              </div>

              {/* Instagram URL Bar */}
              <div className="px-4 py-2 border-b border-brand-border bg-brand-bg flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-brand-muted truncate">
                  vyaplink.in/{current.slug}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-brand-lime border border-brand-text font-mono text-[9px] font-bold text-brand-text">
                  0% FEE
                </span>
              </div>

              {/* Morphing Screen Content */}
              <div
                key={current.id}
                className="p-4 flex-1 flex flex-col justify-between animate-spring-pop"
              >
                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-base font-bold text-brand-text tracking-tight font-display">
                      {current.storeName}
                    </h3>
                    <p className="text-[11px] text-brand-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{current.city}</span>
                    </p>
                  </div>

                  {/* Context Strip */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-brand-surface border border-brand-border text-[11px] text-brand-text font-medium">
                    {activeTab === 'food' && (
                      <Calendar className="w-3.5 h-3.5 text-brand-emerald shrink-0" aria-hidden="true" />
                    )}
                    {activeTab === 'service' && (
                      <Clock className="w-3.5 h-3.5 text-brand-vermilion shrink-0" aria-hidden="true" />
                    )}
                    {activeTab === 'retail' && (
                      <Layers className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{current.contextChip}</span>
                  </div>

                  {/* Product Cards */}
                  <div className="space-y-2.5">
                    {current.items.map((item) => (
                      <div
                        key={item.name}
                        className="p-2.5 rounded-xl bg-brand-bg border border-brand-border flex gap-3 items-center"
                      >
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-brand-surface shrink-0 border border-brand-border">
                          <Image
                            src={item.img}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            {typeof item.veg === 'boolean' && (
                              <span
                                className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[3px] bg-brand-card shrink-0 ${
                                  item.veg ? 'border-fssai-veg' : 'border-fssai-nonveg'
                                }`}
                                aria-label={item.veg ? 'Vegetarian' : 'Non-Vegetarian'}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.veg ? 'bg-fssai-veg' : 'bg-fssai-nonveg'
                                  }`}
                                />
                              </span>
                            )}
                            <h4 className="text-xs font-bold text-brand-text truncate">
                              {item.name}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="font-price font-mono text-xs font-bold text-brand-text">
                              {item.price}
                            </span>
                            <span className="text-[10px] font-mono text-brand-muted truncate">
                              {item.meta}
                            </span>
                          </div>

                          {item.variants && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {item.variants.map((variant, idx) => (
                                <span
                                  key={variant}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border ${
                                    idx === 0
                                      ? 'bg-brand-lime border-brand-text text-brand-text'
                                      : 'bg-brand-card border-brand-border text-brand-muted'
                                  }`}
                                >
                                  {variant}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Sticky WhatsApp Checkout inside iPhone */}
                <div className="pt-4 mt-4 border-t border-dashed border-brand-border space-y-2">
                  <Link
                    href={`/${current.slug}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-brand-emerald hover:opacity-95 text-brand-card font-mono font-bold text-xs flex items-center justify-between border border-brand-text shadow-ledger-sm transition-opacity"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{current.ctaLabel}</span>
                    </span>
                    <span className="font-price">{current.ctaPrice}</span>
                  </Link>
                  <p className="text-[10px] text-center text-brand-muted font-mono">
                    Tap to open live /{current.slug} storefront
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
