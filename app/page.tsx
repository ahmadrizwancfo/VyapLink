'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ShoppingBag, 
  Sparkles, 
  Check, 
  ArrowRight, 
  MessageCircle, 
  Zap, 
  ShieldCheck, 
  Smartphone,
  ExternalLink 
} from 'lucide-react';

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<'food' | 'service' | 'retail'>('food');

  const demoStores = {
    food: {
      name: 'La Vanilla Bakes',
      category: 'Food & Home Kitchens',
      slug: 'lavanilla',
      tagline: 'Custom cakes, brownies & sourdough bread',
      city: 'Bengaluru',
      accent: '#DC4405',
      badge: '🟢 FSSAI Veg/Non-Veg & Delivery Date Picker',
      previewItems: [
        { name: 'Belgian Truffle Cake', price: '₹850', tag: '🟢 Veg', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&q=80' },
        { name: 'Blueberry Cheesecake', price: '₹950', tag: '🔴 Non-Veg', img: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=300&q=80' },
      ],
      features: ['FSSAI Veg/Non-Veg Badges', 'Sticky "Veg Only" Filter', 'Custom Weight Variants (0.5kg / 1kg)', 'Required Delivery Date in Bag'],
    },
    service: {
      name: 'Glow Studio by Sneha',
      category: 'Salons & Makeup Artists',
      slug: 'glowstudio',
      tagline: 'Bridal makeup, hair styling & nail art',
      city: 'Mumbai',
      accent: '#7C3AED',
      badge: '⏱️ Duration Badges & Booking Windows',
      previewItems: [
        { name: 'HD Bridal Makeup', price: '₹12,000', tag: '⏱️ 150 mins', img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300&q=80' },
        { name: 'Cocktail Glam Styling', price: '₹4,500', tag: '⏱️ 75 mins', img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&q=80' },
      ],
      features: ['Duration Badges per service', 'Total Time Tally', 'Morning / Afternoon / Evening Windows', 'In-Studio vs Home Visit Toggle'],
    },
    retail: {
      name: 'Khushi Jain Jewellery',
      category: 'Boutiques & Jewellery',
      slug: 'khushijain',
      tagline: 'Handcrafted Kundan & 925 Silver',
      city: 'Jaipur',
      accent: '#B45309',
      badge: '💍 Variant Pills (Size & Material)',
      previewItems: [
        { name: 'Kundan Choker Set', price: '₹3,499', tag: 'Emerald / Ruby', img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300&q=80' },
        { name: 'Moissanite Solitaire Ring', price: '₹1,999', tag: 'Sizes 12, 14, 16', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=300&q=80' },
      ],
      features: ['Variant Selection Pills', 'Dynamic Price Calculation', 'Courier / Delivery details', 'Line-item tracking in WhatsApp'],
    },
  };

  const currentDemo = demoStores[activeTab];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 selection:bg-amber-100 selection:text-amber-900">
      {/* Top Navigation */}
      <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              V
            </span>
            <span className="font-extrabold text-lg tracking-tight">VyapLink</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/lavanilla"
              className="text-xs font-semibold text-stone-600 hover:text-stone-900 hidden sm:inline-block"
            >
              Demo Store
            </Link>
            <a
              href="#pricing"
              className="text-xs font-semibold text-stone-600 hover:text-stone-900"
            >
              Pricing
            </a>
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-900 text-white hover:bg-stone-800 transition-all shadow-xs"
            >
              Seller Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-14 pb-16 px-4 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-orange-600" />
          <span>Built for Indian Instagram & WhatsApp Sellers</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-950 leading-[1.15]">
          One link. One shop. <br />
          <span className="text-orange-600">Zero commission.</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-stone-600 max-w-xl mx-auto leading-relaxed">
          Stop losing 70% of Instagram DM inquiries to repetitive back-and-forth. Give your buyers a blazing-fast, 1-tap WhatsApp storefront tailored for food, salons, and boutiques.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
          <Link
            href="/lavanilla"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-bold text-sm bg-orange-600 text-white hover:bg-orange-700 shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <span>Try Live Storefront</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#demo"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 flex items-center justify-center gap-2 transition-all"
          >
            <span>Explore Verticals</span>
          </a>
        </div>

        {/* Highlights Pills */}
        <div className="mt-10 flex items-center justify-center gap-6 text-xs font-semibold text-stone-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-600" /> 0% Transaction Fees
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-600" /> No Buyer Login Needed
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-600" /> Opens in Instagram Browser
          </span>
        </div>
      </section>

      {/* Interactive 3-Way Live Demo Switcher */}
      <section id="demo" className="py-12 bg-white border-y border-stone-200 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-stone-900">
              Polymorphic Storefronts That Adapt to Your Business
            </h2>
            <p className="text-sm text-stone-600 mt-1.5">
              A home baker needs FSSAI dots and a cake delivery date. A makeup artist needs time slots. See how VyapLink adapts:
            </p>

            {/* Switcher Tabs */}
            <div className="inline-flex p-1 bg-stone-100 rounded-2xl mt-6 border border-stone-200">
              {(['food', 'service', 'retail'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all capitalize ${
                    activeTab === tab
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {tab === 'food' ? '🍰 Food & Bakery' : tab === 'service' ? '💄 Salon & Service' : '💍 Jewellery & Retail'}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Demo Card */}
          <div className="grid md:grid-cols-2 gap-8 items-center bg-stone-50 rounded-3xl p-6 sm:p-8 border border-stone-200">
            {/* Left Info Column */}
            <div>
              <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold text-stone-700 bg-stone-200 mb-3">
                {currentDemo.category}
              </span>
              <h3 className="text-2xl font-bold text-stone-900">{currentDemo.name}</h3>
              <p className="text-xs text-stone-500 mt-1">{currentDemo.city} • vyaplink.in/{currentDemo.slug}</p>
              <p className="text-sm text-stone-600 mt-3">{currentDemo.tagline}</p>

              <div className="mt-5 space-y-2">
                {currentDemo.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs font-medium text-stone-700">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  href={`/${currentDemo.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-all active:scale-95"
                  style={{ backgroundColor: currentDemo.accent }}
                >
                  <span>Open /{currentDemo.slug} Live Store</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Mockup Phone Preview */}
            <div className="max-w-[320px] mx-auto w-full bg-white rounded-3xl p-4 shadow-xl border border-stone-200">
              <div className="h-1.5 w-full rounded-t-lg mb-3" style={{ backgroundColor: currentDemo.accent }} />
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <span className="font-bold text-xs text-stone-900">{currentDemo.name}</span>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                  Open Store
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {currentDemo.previewItems.map((item) => (
                  <div key={item.name} className="flex gap-2.5 p-2 rounded-xl bg-stone-50 border border-stone-100 items-center">
                    <div className="w-12 h-12 rounded-lg relative overflow-hidden bg-stone-200 shrink-0">
                      <Image src={item.img} alt={item.name} fill className="object-cover" sizes="48px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold text-stone-500 block">{item.tag}</span>
                      <h4 className="text-xs font-bold text-stone-900 truncate">{item.name}</h4>
                      <span className="text-xs font-bold text-stone-700">{item.price}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 text-center">
                <Link
                  href={`/${currentDemo.slug}`}
                  className="w-full py-2 rounded-xl text-[11px] font-bold text-white flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Order on WhatsApp</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-stone-950">Simple, Transparent Pricing</h2>
          <p className="text-stone-600 text-sm mt-2">
            No percentages taken from your hard-earned sales. Start free, upgrade when you grow.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Free Tier */}
          <div className="p-6 bg-white rounded-3xl border border-stone-200 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Starter</span>
              <h3 className="text-xl font-bold text-stone-900 mt-1">Free Forever</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-stone-950">₹0</span>
                <span className="text-xs text-stone-500 font-medium">/ month</span>
              </div>
              <p className="text-xs text-stone-600 mt-3">
                Perfect for hobby bakers and new home creators getting started.
              </p>

              <div className="mt-6 space-y-2.5 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Up to 5 Active Products
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> WhatsApp Direct Checkout
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Standard 7-Day Analytics
                </div>
                <div className="flex items-center gap-2 text-stone-400">
                  <span>•</span> "Powered by VyapLink" Badge
                </div>
              </div>
            </div>

            <Link
              href="/lavanilla"
              className="mt-8 w-full py-2.5 rounded-xl border border-stone-300 text-stone-800 font-bold text-xs text-center hover:bg-stone-50 transition-all"
            >
              Explore Free Features
            </Link>
          </div>

          {/* Pro Tier */}
          <div className="p-6 bg-stone-900 text-white rounded-3xl border-2 border-orange-500 shadow-lg flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-orange-600 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md">
              14-Day Free Trial
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Merchant Pro</span>
              <h3 className="text-xl font-bold text-white mt-1">Unlimited Growth</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">₹199</span>
                <span className="text-xs text-stone-400 font-medium">/ month or ₹1,999/yr</span>
              </div>
              <p className="text-xs text-stone-400 mt-3">
                For active Instagram businesses processing orders daily.
              </p>

              <div className="mt-6 space-y-2.5 text-xs text-stone-200">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-orange-400" /> <strong>Unlimited</strong> Active Products
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-orange-400" /> Removes "Powered by" Watermark
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-orange-400" /> Downloadable 300 DPI Print QR Card
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-orange-400" /> Full Lifetime Analytics
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-orange-400" /> Direct UPI Peer-to-Peer Display
                </div>
              </div>
            </div>

            <Link
              href="/login"
              className="mt-8 w-full py-3 rounded-xl bg-orange-600 text-white font-bold text-xs text-center hover:bg-orange-700 transition-all shadow-md"
            >
              Start 14-Day Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-stone-200 text-center text-xs text-stone-500">
        <p>© 2026 VyapLink. Designed for Indian Social Commerce.</p>
        <p className="mt-1">One link. One shop. Zero commission.</p>
      </footer>
    </div>
  );
}
