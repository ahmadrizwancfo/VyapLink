import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageSquareText,
  QrCode,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { IphoneDemoSwitcher } from '@/components/landing/IphoneDemoSwitcher';

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-brand-bg text-brand-text selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#070709]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/[0.14] flex items-center justify-center shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
              <svg
                className="w-3.5 h-3.5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 5l8 14L20 5" />
              </svg>
            </span>
            <span className="font-bold text-sm tracking-tight text-white">VyapLink</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-6">
            <a
              href="#demo"
              className="text-xs font-medium text-zinc-400 hover:text-white transition-colors hidden sm:inline-block"
            >
              Verticals
            </a>
            <a
              href="#pricing"
              className="text-xs font-medium text-zinc-400 hover:text-white transition-colors hidden sm:inline-block"
            >
              Pricing
            </a>
            <Link
              href="/lavanilla"
              className="text-xs font-medium text-zinc-400 hover:text-white transition-colors hidden md:inline-flex items-center gap-1"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-colors min-h-[36px] inline-flex items-center"
            >
              Seller Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Massive Typographic Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        {/* Hairline Grid + Indigo Ambient Spotlight */}
        <div aria-hidden="true" className="absolute inset-0 bg-hairline-grid pointer-events-none" />
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-indigo-600/20 blur-[130px] pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          {/* Micro Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.1] bg-white/[0.03] text-[11px] font-mono uppercase tracking-wider text-zinc-300 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>0% Commission · Instagram WebView Native</span>
          </div>

          {/* Commanding Typographic Stack */}
          <h1 className="text-[clamp(2.75rem,8vw,5.75rem)] font-bold tracking-[-0.045em] leading-[0.96] text-white max-w-4xl">
            One link.
            <br />
            One shop.
            <br />
            <span className="font-serif italic font-normal text-indigo-300 tracking-[-0.02em]">
              Zero commission.
            </span>
          </h1>

          <div className="mt-8 sm:mt-10 grid md:grid-cols-12 gap-8 items-end">
            <p className="md:col-span-7 text-base sm:text-xl text-zinc-400 leading-relaxed max-w-2xl">
              Stop answering &ldquo;price please?&rdquo; 50 times a day. Turn your Instagram bio into a 1-tap WhatsApp storefront in 90 seconds.
            </p>

            <div className="md:col-span-5 flex flex-col sm:flex-row md:justify-end gap-3">
              <Link
                href="/login"
                className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-indigo-500 hover:bg-indigo-400 text-white shadow-indigo-glow inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
              >
                <span>Launch Your Shop</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/lavanilla"
                className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.12] text-zinc-100 inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
              >
                <span>Try /lavanilla</span>
                <ArrowUpRight className="w-4 h-4 text-zinc-400" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Sharp Proof Strip */}
          <div className="mt-14 pt-8 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <div className="font-price text-xl sm:text-2xl font-bold text-white">0%</div>
              <div className="text-xs text-zinc-400 mt-1">Cut on every sale</div>
            </div>
            <div>
              <div className="font-price text-xl sm:text-2xl font-bold text-white">90s</div>
              <div className="text-xs text-zinc-400 mt-1">Bio link to live shop</div>
            </div>
            <div>
              <div className="font-price text-xl sm:text-2xl font-bold text-white">0</div>
              <div className="text-xs text-zinc-400 mt-1">Buyer logins required</div>
            </div>
            <div>
              <div className="font-price text-xl sm:text-2xl font-bold text-emerald-400">1-Tap</div>
              <div className="text-xs text-zinc-400 mt-1">WhatsApp order receipt</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive iPhone Demo Switcher */}
      <section id="demo" className="py-20 sm:py-28 border-b border-white/[0.08] relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 sm:mb-16">
            <span className="font-mono text-[11px] uppercase tracking-widest text-indigo-400">
              Polymorphic Storefronts
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white mt-3">
              One engine. Three vertical interfaces.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
              A home baker needs FSSAI badges and cake dates. A makeup artist needs time slots. Click a vertical to inspect the live mobile interface.
            </p>
          </div>

          <IphoneDemoSwitcher />
        </div>
      </section>

      {/* Bento-Box Capabilities Grid */}
      <section className="py-20 sm:py-28 border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-12">
            <span className="font-mono text-[11px] uppercase tracking-widest text-indigo-400">
              Built for Conversion
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white mt-3">
              Engineered for Indian DMs.
            </h2>
          </div>

          <div className="grid md:grid-cols-6 gap-4">
            {/* Tile 1 */}
            <div className="md:col-span-4 bento-card rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  Instagram In-App Browser Native
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed max-w-lg">
                  90% of buyers tap your bio link inside Instagram. Dynamic <code className="font-mono text-zinc-300">100dvh</code> drawers and <code className="font-mono text-zinc-300">16px</code> inputs prevent iOS auto-zoom and clipped checkout buttons.
                </p>
              </div>
            </div>

            {/* Tile 2 */}
            <div className="md:col-span-2 bento-card rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  Clean WhatsApp Receipts
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Buyers land in your WhatsApp with item names, variants, quantities, delivery date, and exact ₹ total pre-filled.
                </p>
              </div>
            </div>

            {/* Tile 3 */}
            <div className="md:col-span-2 bento-card rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.12] flex items-center justify-center text-zinc-200">
                <QrCode className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  300 DPI Counter QR
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Download a print-ready standee card for pop-ups, studio desks, and cake boxes in one click.
                </p>
              </div>
            </div>

            {/* Tile 4 */}
            <div className="md:col-span-2 bento-card rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.12] flex items-center justify-center text-zinc-200">
                <Zap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  Passwordless Seller Auth
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  6-digit Email OTP &amp; Google Sign-In so you can update prices or toggle stock from your phone in seconds.
                </p>
              </div>
            </div>

            {/* Tile 5 */}
            <div className="md:col-span-2 bento-card rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.12] flex items-center justify-center text-zinc-200">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  Direct Peer-to-Peer UPI
                </h3>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  Money settles directly into your bank account. VyapLink never sits between you and your cashflow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Elite Fintech Pricing */}
      <section id="pricing" className="py-20 sm:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="font-mono text-[11px] uppercase tracking-widest text-indigo-400">
              Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white mt-3">
              Keep 100% of every order.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mt-3">
              No GMV cuts. No per-order fees. Flat predictable SaaS pricing.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Starter Tier */}
            <div className="bento-card rounded-2xl border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                    Starter
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">Free Forever</span>
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-price text-4xl font-bold tracking-tight text-white">₹0</span>
                  <span className="text-xs text-zinc-400">/ month</span>
                </div>

                <p className="text-xs sm:text-sm text-zinc-400 mt-3 leading-relaxed">
                  For home bakers and solo creators testing their first WhatsApp catalog.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-zinc-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <span>Up to 5 active products</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <span>WhatsApp direct checkout</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <span>7-day storefront analytics</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-zinc-500">
                    <span className="w-4 text-center font-mono">·</span>
                    <span>&ldquo;Powered by VyapLink&rdquo; footer</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="mt-8 w-full py-3 rounded-xl border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.08] text-zinc-100 font-semibold text-xs sm:text-sm text-center transition-colors min-h-[44px] flex items-center justify-center"
              >
                Start Free
              </Link>
            </div>

            {/* Merchant Pro Tier (Elite Fintech Card) */}
            <div className="relative rounded-2xl border border-indigo-500/50 bg-[#0B0B12] p-7 sm:p-8 flex flex-col justify-between overflow-hidden shadow-[0_0_60px_-15px_rgba(99,102,241,0.35)]">
              {/* Top Specular Indigo Glow */}
              <div
                aria-hidden="true"
                className="absolute -top-24 right-0 w-72 h-48 bg-indigo-500/20 blur-3xl pointer-events-none"
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-indigo-300">
                    Merchant Pro
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                    14-Day Free Trial
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-price text-4xl font-bold tracking-tight text-white">₹199</span>
                  <span className="text-xs text-zinc-400 font-price">/ mo · or ₹1,999/yr</span>
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 mt-3 leading-relaxed">
                  For active Instagram brands processing daily orders and bookings.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Unlimited</strong> active products &amp; variants
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>Removes VyapLink branding watermark</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>300 DPI print-ready QR counter card</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>Full lifetime views &amp; order analytics</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>Direct UPI peer-to-peer display</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="relative mt-8 w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-xs sm:text-sm text-center shadow-indigo-glow transition-colors min-h-[44px] flex items-center justify-center gap-2"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-white/[0.08] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-300">VyapLink</span>
            <span>·</span>
            <span>One link. One shop. Zero commission.</span>
          </div>

          <div className="flex items-center gap-5 font-mono">
            <Link href="/lavanilla" className="hover:text-zinc-300 transition-colors">
              /lavanilla
            </Link>
            <Link href="/glowstudio" className="hover:text-zinc-300 transition-colors">
              /glowstudio
            </Link>
            <Link href="/khushijain" className="hover:text-zinc-300 transition-colors">
              /khushijain
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
