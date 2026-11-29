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
  accentHex: string;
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
    accentHex: '#10B981',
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
    accentHex: '#818CF8',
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
    accentHex: '#F59E0B',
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
      <div className="lg:col-span-6 space-y-6">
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
                    ? 'bg-white/[0.06] border-indigo-500/60 shadow-[0_0_30px_-10px_rgba(99,102,241,0.45)]'
                    : 'bg-white/[0.015] border-white/[0.08] hover:border-white/[0.16] hover:bg-white/[0.03]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                    isActive
                      ? 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300'
                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-400'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm sm:text-base font-semibold text-zinc-100 tracking-tight">
                      {v.label}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      /{v.slug}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                    {v.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Vertical Spec Strip */}
        <div className="bento-card rounded-2xl border border-white/[0.08] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-indigo-300">
              Adaptive Schema · {current.index}
            </span>
            <Link
              href={`/${current.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-100 hover:text-indigo-300 transition-colors"
            >
              <span>Open /{current.slug}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid sm:grid-cols-2 gap-2.5">
            {current.capabilities.map((cap) => (
              <li key={cap} className="text-xs text-zinc-300 flex items-start gap-2 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: Realistic Interactive iPhone Mockup */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="relative w-full max-w-[330px]">
          {/* Ambient Indigo Aura behind Phone */}
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[56px] bg-indigo-500/15 blur-3xl pointer-events-none"
          />

          {/* iPhone Hardware Bezel */}
          <div className="relative rounded-[46px] border-[6px] border-zinc-800 bg-[#0B0B0F] p-2.5 shadow-cinematic ring-1 ring-white/10">
            {/* Inner Screen */}
            <div className="rounded-[36px] bg-[#0F1015] overflow-hidden border border-white/[0.06] flex flex-col min-h-[540px]">
              {/* Status Bar + Dynamic Island */}
              <div className="px-5 pt-3 pb-2 flex items-center justify-between bg-[#0B0B0F]">
                <span className="font-mono text-[11px] font-medium text-zinc-300">9:41</span>
                <div className="w-24 h-5 rounded-full bg-black border border-white/10" aria-hidden="true" />
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-3 h-2 rounded-[2px] bg-zinc-300" />
                </div>
              </div>

              {/* Instagram In-App URL Bar */}
              <div className="px-4 py-2 border-b border-white/[0.06] bg-[#0B0B0F] flex items-center justify-between">
                <span className="font-mono text-[10px] text-zinc-400 truncate">
                  vyaplink.in/{current.slug}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>

              {/* Smoothly Transitioning Polymorphic Screen Content */}
              <div
                key={current.id}
                className="p-4 flex-1 flex flex-col justify-between animate-fade-in"
              >
                <div className="space-y-3.5">
                  {/* Store Header inside Phone */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white tracking-tight">
                        {current.storeName}
                      </h3>
                      <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-zinc-500" aria-hidden="true" />
                        <span>{current.city}</span>
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                      0% Fee
                    </span>
                  </div>

                  {/* Polymorphic Context Strip */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] text-[11px] text-zinc-200">
                    {activeTab === 'food' && (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    {activeTab === 'service' && (
                      <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
                    )}
                    {activeTab === 'retail' && (
                      <Layers className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate font-medium">{current.contextChip}</span>
                  </div>

                  {/* Polymorphic Product Cards */}
                  <div className="space-y-2.5">
                    {current.items.map((item) => (
                      <div
                        key={item.name}
                        className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex gap-3 items-center"
                      >
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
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
                                className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[3px] bg-black/40 shrink-0 ${
                                  item.veg ? 'border-emerald-500' : 'border-red-500'
                                }`}
                                aria-label={item.veg ? 'Vegetarian' : 'Non-Vegetarian'}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.veg ? 'bg-emerald-500' : 'bg-red-500'
                                  }`}
                                />
                              </span>
                            )}
                            <h4 className="text-xs font-semibold text-zinc-100 truncate">
                              {item.name}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="font-price text-xs font-bold text-white">
                              {item.price}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 truncate">
                              {item.meta}
                            </span>
                          </div>

                          {item.variants && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {item.variants.map((variant, idx) => (
                                <span
                                  key={variant}
                                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-medium border ${
                                    idx === 0
                                      ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-400'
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
                <div className="pt-4 mt-4 border-t border-white/[0.06] space-y-2">
                  <Link
                    href={`/${current.slug}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{current.ctaLabel}</span>
                    </span>
                    <span className="font-price font-mono">{current.ctaPrice}</span>
                  </Link>
                  <p className="text-[10px] text-center text-zinc-500 font-mono">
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
