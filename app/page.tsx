import Link from 'next/link';
import {
  ArrowRight,
  Check,
  MessageCircle,
  MessageSquareText,
  QrCode,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { DmToReceiptHero } from '@/components/landing/DmToReceiptHero';
import { IphoneDemoSwitcher } from '@/components/landing/IphoneDemoSwitcher';
import { VyapLinkLogo } from '@/components/VyapLinkLogo';
import { VYAPLINK_BRAND, VYAPLINK_PRO_UPGRADE } from '@/lib/constants';

const EARLY_CREATOR_AVATARS = [
  { initials: 'LV', bg: 'bg-[#D9381E] text-[#FAF7EE]' },
  { initials: 'GS', bg: 'bg-[#151412] text-[#C8F550]' },
  { initials: 'KJ', bg: 'bg-[#146C43] text-[#FAF7EE]' },
  { initials: 'AB', bg: 'bg-[#C8F550] text-[#151412]' },
];

export default function LandingPage() {
  const supportWaUrl = `https://wa.me/${VYAPLINK_PRO_UPGRADE.whatsappNumber}?text=${encodeURIComponent(
    'Hi VyapLink team, I have a question about setting up my shop.'
  )}`;

  return (
    <div className="min-h-dvh bg-brand-bg text-brand-text selection:bg-brand-lime selection:text-brand-text">
      {/* Top Kinetic Marquee Strip */}
      <div className="bg-brand-text text-brand-bg border-b border-brand-text py-2 overflow-hidden">
        <div className="animate-marquee font-mono text-[11px] font-semibold tracking-wider uppercase gap-8 flex items-center">
          <span>● EASY WHATSAPP ORDERS</span>
          <span className="text-brand-lime">0% COMMISSION</span>
          <span>● FAST CHECKOUT IN 1 TAP</span>
          <span className="text-brand-lime">90-SECOND SETUP</span>
          <span>● MADE FOR INDIAN SELLERS</span>
          <span className="text-brand-lime">WORKS INSIDE INSTAGRAM</span>
          <span>● EASY WHATSAPP ORDERS</span>
          <span className="text-brand-lime">0% COMMISSION</span>
          <span>● FAST CHECKOUT IN 1 TAP</span>
        </div>
      </div>

      {/* Architectural Sticky Header (Hyper-focused on Sign Up & Login) */}
      <header className="sticky top-0 z-50 bg-brand-bg/90 backdrop-blur-md border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center">
            <VyapLinkLogo size={30} variant="badge" label="VyapLink" />
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            <a
              href="#demo"
              className="font-mono text-xs font-semibold text-brand-muted hover:text-brand-text transition-colors hidden sm:inline-block"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="font-mono text-xs font-semibold text-brand-muted hover:text-brand-text transition-colors hidden sm:inline-block"
            >
              Pricing
            </a>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-brand-text text-brand-lime hover:opacity-90 border border-brand-text shadow-[2px_2px_0_#146C43] transition-opacity min-h-[36px] inline-flex items-center"
            >
              Seller Login →
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-brand-border">
        <div className="max-w-6xl mx-auto border-x border-brand-border">
          <div className="p-6 sm:p-10 md:p-14 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime border border-brand-text font-mono text-[11px] font-bold uppercase tracking-wider text-brand-text">
                <span className="w-2 h-2 rounded-full bg-brand-emerald" aria-hidden="true" />
                NO. 001 / MADE FOR INSTAGRAM &amp; WHATSAPP SELLERS
              </span>
              <span className="font-mono text-[11px] text-brand-muted uppercase tracking-wider">
                For Home Bakers, Salons &amp; Boutiques
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.75rem,8vw,5.75rem)] font-bold tracking-[-0.04em] leading-[0.94] text-brand-text uppercase max-w-5xl">
              One link. One shop.{' '}
              <span className="text-brand-vermilion">Zero commission.</span>
            </h1>

            <div className="grid md:grid-cols-12 gap-6 items-end">
              <div className="md:col-span-7 space-y-2 max-w-2xl">
                <p className="text-lg sm:text-2xl font-bold text-brand-text tracking-tight">
                  Stop replying &ldquo;price please?&rdquo; 50 times a day.
                </p>
                <p className="text-base sm:text-lg text-brand-muted leading-relaxed">
                  Turn your Instagram bio into a fast online shop in 90 seconds. Customers browse your catalog and send orders straight to your WhatsApp.
                </p>
              </div>

              <div className="md:col-span-5 flex flex-col sm:flex-row md:justify-end gap-3">
                <Link
                  href="/login"
                  className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs sm:text-sm bg-brand-text text-brand-lime border-2 border-brand-text shadow-ledger-emerald hover:opacity-95 inline-flex items-center justify-center gap-2 transition-opacity min-h-[48px]"
                >
                  <span>CREATE YOUR SHOP FREE</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#pricing"
                  className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs sm:text-sm bg-brand-card hover:bg-brand-surface border-2 border-brand-text text-brand-text inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
                >
                  <span>SEE PRICING</span>
                </a>
              </div>
            </div>

            {/* Social Proof Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2" aria-hidden="true">
                  {EARLY_CREATOR_AVATARS.map((avatar) => (
                    <span
                      key={avatar.initials}
                      className={`w-7 h-7 rounded-full ${avatar.bg} border-2 border-brand-bg flex items-center justify-center font-mono text-[10px] font-bold`}
                    >
                      {avatar.initials}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-brand-muted font-medium">
                  Join 10+ early bakers, studios, and creators.
                </p>
              </div>

              <div className="flex items-center gap-6 font-mono text-xs font-bold text-brand-text">
                <span>0% FEE</span>
                <span>·</span>
                <span>NO CUSTOMER LOGIN</span>
                <span>·</span>
                <span>90s SETUP</span>
              </div>
            </div>
          </div>

          {/* Interactive Kinetic DM-to-Receipt Conveyor */}
          <DmToReceiptHero />
        </div>
      </section>

      {/* Interactive Business Showcase */}
      <section id="demo" className="py-16 sm:py-24 border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-vermilion">
              02 / Made for Your Business
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              One simple link. Built for what you sell.
            </h2>
            <p className="text-sm sm:text-base text-brand-muted mt-3 leading-relaxed">
              A home baker needs Veg/Non-Veg dots and cake dates. A makeup artist needs booking slots. See how your shop looks on your customer&apos;s phone.
            </p>
          </div>

          <IphoneDemoSwitcher />

          {/* 3-Step How It Works Strip */}
          <div className="mt-14 pt-10 border-t border-brand-border grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold text-brand-vermilion">01</span>
              <h3 className="text-base font-bold text-brand-text">Add what you sell</h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                Pick your business category and get 3 ready-to-edit sample items—or add your own photos and prices from your phone.
              </p>
            </div>
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold text-brand-vermilion">02</span>
              <h3 className="text-base font-bold text-brand-text">Your store is ready</h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                Product options, delivery dates, and direct UPI are built in. Customers send clean orders to your WhatsApp, and money goes straight to your bank.
              </p>
            </div>
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold text-brand-vermilion">03</span>
              <h3 className="text-base font-bold text-brand-text">Share one link</h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                Put your link in your Instagram bio, share it on WhatsApp, or print your counter QR card. Zero app downloads for buyers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="py-14 sm:py-20 border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-10">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-emerald">
              03 / Built for Indian Sellers
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              From Instagram bio to WhatsApp order in seconds.
            </h2>
          </div>

          <div className="grid md:grid-cols-6 border border-brand-border bg-brand-card rounded-2xl overflow-hidden">
            {/* Tile 1 */}
            <div className="md:col-span-4 p-6 sm:p-8 border-b md:border-r border-brand-border flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-brand-lime border border-brand-text flex items-center justify-center text-brand-text">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text tracking-tight">
                  Works Smoothly Inside Instagram
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7 max-w-lg">
                  Most buyers open your bio link right inside the Instagram app. Your VyapLink shop loads fast on every phone without asking customers to download an app or create an account.
                </p>
              </div>
            </div>

            {/* Tile 2 */}
            <div className="md:col-span-2 p-6 sm:p-8 border-b border-brand-border bg-brand-surface/50 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-brand-emerald text-brand-card flex items-center justify-center">
                <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text tracking-tight">
                  Easy WhatsApp Orders
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Customers send you a clean WhatsApp message with item names, sizes, delivery date, and exact ₹ total—no confusion.
                </p>
              </div>
            </div>

            {/* Tile 3 */}
            <div className="md:col-span-2 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-brand-border flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-center text-brand-text">
                <QrCode className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text tracking-tight">
                  Print-Ready Counter QR
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Download a clean QR card for pop-up stalls, studio desks, and cake boxes in one click.
                </p>
              </div>
            </div>

            {/* Tile 4 */}
            <div className="md:col-span-2 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-brand-border flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-center text-brand-text">
                <Zap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text tracking-tight">
                  1-Tap Login, No Passwords
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Sign in with a simple 6-digit email code or Google so you can update prices or mark items sold out right from your phone.
                </p>
              </div>
            </div>

            {/* Tile 5 */}
            <div className="md:col-span-2 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="w-10 h-10 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-center text-brand-text">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text tracking-tight">
                  Direct UPI Payments
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Money goes straight into your bank account via your UPI ID. VyapLink never holds your money or takes a cut.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-14 sm:py-20 border-b border-brand-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-vermilion">
              04 / Simple Pricing
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              Keep 100% of every sale.
            </h2>
            <p className="text-sm sm:text-base text-brand-muted mt-3">
              No commission. No hidden per-order charges. Start free and upgrade only when you need more.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Starter Tier */}
            <div className="rounded-2xl border-2 border-brand-text bg-brand-card p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-muted">
                    Starter
                  </span>
                  <span className="font-mono text-[11px] text-brand-muted">Free Forever</span>
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-price font-display text-4xl font-bold tracking-tight text-brand-text">
                    ₹0
                  </span>
                  <span className="text-xs text-brand-muted font-mono">/ month</span>
                </div>

                <p className="text-xs sm:text-sm text-brand-muted mt-3 leading-relaxed">
                  Great for home bakers and small sellers starting their first online shop.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-brand-text">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Up to 20 active products</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Fast WhatsApp checkout</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>7-day shop views &amp; order stats</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-brand-muted">
                    <span className="w-4 text-center font-mono">·</span>
                    <span>&ldquo;Powered by VyapLink&rdquo; footer</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="mt-8 w-full py-3 rounded-xl border-2 border-brand-text bg-brand-bg hover:bg-brand-surface text-brand-text font-mono font-bold text-xs sm:text-sm text-center transition-colors min-h-[44px] flex items-center justify-center"
              >
                START FREE →
              </Link>
            </div>

            {/* Merchant Pro Tier */}
            <div className="rounded-2xl border-2 border-brand-text bg-brand-text text-brand-bg p-7 sm:p-8 flex flex-col justify-between shadow-ledger-emerald">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-lime">
                    Shop Pro
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-brand-lime text-brand-text">
                    14-Day Free Trial
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-price font-display text-4xl font-bold tracking-tight text-brand-bg">
                    ₹199
                  </span>
                  <span className="text-xs text-brand-surface/80 font-mono font-price">
                    / mo · or ₹1,999/yr
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-brand-surface/80 mt-3 leading-relaxed">
                  For growing Instagram shops taking orders and bookings every day.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-brand-bg">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-bold">Unlimited</strong> active products &amp; options
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Removes VyapLink branding footer</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Print-ready QR card for your counter</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Full lifetime views &amp; order stats</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>1-tap Direct UPI payment button</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="mt-8 w-full py-3 rounded-xl bg-brand-lime hover:opacity-95 text-brand-text font-mono font-bold text-xs sm:text-sm text-center transition-opacity min-h-[44px] flex items-center justify-center gap-2"
              >
                <span>START 14-DAY FREE TRIAL</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Shop Business Tier */}
            <div className="rounded-2xl border-2 border-brand-emerald bg-brand-card p-7 sm:p-8 flex flex-col justify-between md:col-span-2 lg:col-span-1">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-emerald">
                    Shop Business
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    For Scaling Brands
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-price font-display text-4xl font-bold tracking-tight text-brand-text">
                    ₹399
                  </span>
                  <span className="text-xs text-brand-muted font-mono font-price">
                    / mo · or ₹3,999/yr
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-brand-muted mt-3 leading-relaxed">
                  For high-volume brands running Meta ads, custom domains &amp; online gateways.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-brand-text">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-bold">Everything</strong> in Shop Pro
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>yourshop.vyaplink.in + custom domain</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Meta Pixel &amp; GA4 ad conversion tracking</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Razorpay &amp; Cashfree checkout (0% fee)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Priority WhatsApp support</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="mt-8 w-full py-3 rounded-xl bg-brand-emerald hover:opacity-95 text-white font-mono font-bold text-xs sm:text-sm text-center transition-opacity min-h-[44px] flex items-center justify-center gap-2"
              >
                <span>GO BUSINESS</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Note + Closing CTA Banner */}
      <section className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          {/* Founder Note */}
          <div className="rounded-2xl border-2 border-brand-text bg-brand-card p-6 sm:p-8 shadow-ledger-sm space-y-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-emerald">
              Why We Built VyapLink
            </span>
            <p className="text-base sm:text-lg font-medium text-brand-text leading-relaxed">
              &ldquo;Most small businesses still take orders in DMs and over phone calls, because a
              website costs thousands and big platforms take a cut of every sale. We built VyapLink
              so getting your online store live takes 90 seconds, and every rupee you earn stays
              with you.&rdquo;
            </p>
            <p className="font-mono text-xs text-brand-muted">
              — Team VyapLink · Built for Indian independent sellers
            </p>
          </div>

          {/* Closing Dark Banner */}
          <div className="rounded-2xl border-2 border-brand-text bg-brand-text text-brand-bg p-8 sm:p-12 text-center space-y-5 shadow-ledger-emerald">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Your business deserves to be{' '}
              <span className="text-brand-lime">online.</span>
            </h2>
            <p className="text-sm sm:text-base text-brand-surface/80 max-w-xl mx-auto">
              Open your online store free today. No card needed, and 0% commission on every sale.
            </p>
            <div className="pt-1">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-brand-lime hover:opacity-95 text-brand-text font-mono font-bold text-xs sm:text-sm transition-opacity min-h-[48px]"
              >
                <span>OPEN YOUR FREE STORE</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer (Demo links removed — hyper-focused on brand & sign-up) */}
      <footer className="border-t border-brand-border py-10 pb-24 sm:pb-10 bg-brand-surface/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-muted">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono">
            <span className="font-bold text-brand-text">VyapLink</span>
            <span>·</span>
            <span>One link. One shop. Zero commission.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 font-mono font-semibold">
            <a
              href={VYAPLINK_BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-text transition-colors"
            >
              @vyaplink
            </a>
            <a
              href={`mailto:${VYAPLINK_BRAND.supportEmail}`}
              className="hover:text-brand-text transition-colors"
            >
              {VYAPLINK_BRAND.supportEmail}
            </a>
            <Link href="/privacy" className="hover:text-brand-text transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-brand-text transition-colors">
              Terms
            </Link>
            <Link href="/login" className="text-brand-text hover:underline">
              Create Your Shop
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Support Button */}
      <a
        href={supportWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with VyapLink support on WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-brand-emerald hover:opacity-95 text-brand-card font-mono font-bold text-xs border-2 border-brand-text shadow-ledger-sm transition-opacity min-h-[44px]"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp Support</span>
      </a>
    </div>
  );
}
