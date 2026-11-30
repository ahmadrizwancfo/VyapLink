import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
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
          <span>● VYAPLINK.IN/LAVANILLA · ₹1,600 ORDER</span>
          <span className="text-brand-lime">0% COMMISSION</span>
          <span>● VYAPLINK.IN/GLOWSTUDIO · ₹12,000 BOOKING</span>
          <span className="text-brand-lime">90s SETUP</span>
          <span>● VYAPLINK.IN/KHUSHIJAIN · ₹3,499 ORDER</span>
          <span className="text-brand-lime">INSTAGRAM WEBVIEW NATIVE</span>
          <span>● VYAPLINK.IN/LAVANILLA · ₹1,600 ORDER</span>
          <span className="text-brand-lime">0% COMMISSION</span>
          <span>● VYAPLINK.IN/GLOWSTUDIO · ₹12,000 BOOKING</span>
        </div>
      </div>

      {/* Architectural Sticky Header */}
      <header className="sticky top-0 z-50 bg-brand-bg/90 backdrop-blur-md border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-brand-lime border-2 border-brand-text flex items-center justify-center font-display font-bold text-sm text-brand-text shadow-[2px_2px_0_#151412]">
              V
            </span>
            <span className="font-mono font-bold text-sm tracking-tight text-brand-text">
              VYAPLINK.IN
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            <a
              href="#demo"
              className="font-mono text-xs font-semibold text-brand-muted hover:text-brand-text transition-colors hidden sm:inline-block"
            >
              Verticals
            </a>
            <a
              href="#pricing"
              className="font-mono text-xs font-semibold text-brand-muted hover:text-brand-text transition-colors hidden sm:inline-block"
            >
              Pricing
            </a>
            <Link
              href="/lavanilla"
              className="font-mono text-xs font-semibold text-brand-muted hover:text-brand-text transition-colors hidden md:inline-flex items-center gap-1"
            >
              <span>/lavanilla</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-brand-text text-brand-lime hover:opacity-90 border border-brand-text shadow-[2px_2px_0_#146C43] transition-opacity min-h-[36px] inline-flex items-center"
            >
              Seller Login →
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section: Swiss Poster Typography + Kinetic DM-to-Receipt Conveyor */}
      <section className="border-b border-brand-border">
        <div className="max-w-6xl mx-auto border-x border-brand-border">
          {/* Upper Poster Headline Block */}
          <div className="p-6 sm:p-10 md:p-14 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime border border-brand-text font-mono text-[11px] font-bold uppercase tracking-wider text-brand-text">
                <span className="w-2 h-2 rounded-full bg-brand-emerald" aria-hidden="true" />
                NO. 001 / DM-TO-WHATSAPP ENGINE
              </span>
              <span className="font-mono text-[11px] text-brand-muted uppercase tracking-wider">
                Built for Indian Bakers, Salons &amp; Boutiques
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.5rem,7.2vw,5.25rem)] font-bold tracking-[-0.04em] leading-[0.95] text-brand-text uppercase max-w-5xl">
              Stop replying{' '}
              <span className="text-brand-vermilion">&ldquo;price please?&rdquo;</span>{' '}
              50 times a day.
            </h1>

            <div className="grid md:grid-cols-12 gap-6 items-end">
              <p className="md:col-span-7 text-base sm:text-xl text-brand-muted leading-relaxed max-w-2xl">
                <strong className="text-brand-text font-semibold">
                  One link. One shop. Zero commission.
                </strong>{' '}
                Turn your Instagram bio into a 1-tap WhatsApp storefront in 90 seconds.
              </p>

              <div className="md:col-span-5 flex flex-col sm:flex-row md:justify-end gap-3">
                <Link
                  href="/login"
                  className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs sm:text-sm bg-brand-text text-brand-lime border-2 border-brand-text shadow-ledger-emerald hover:opacity-95 inline-flex items-center justify-center gap-2 transition-opacity min-h-[48px]"
                >
                  <span>LAUNCH YOUR SHOP</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/lavanilla"
                  className="px-6 py-3.5 rounded-xl font-mono font-bold text-xs sm:text-sm bg-brand-card hover:bg-brand-surface border-2 border-brand-text text-brand-text inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
                >
                  <span>TRY /LAVANILLA</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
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
                  Join 50+ early bakers, studios, and creators.
                </p>
              </div>

              <div className="flex items-center gap-6 font-mono text-xs font-bold text-brand-text">
                <span>0% FEE</span>
                <span>·</span>
                <span>NO BUYER LOGIN</span>
                <span>·</span>
                <span>90s SETUP</span>
              </div>
            </div>
          </div>

          {/* Interactive Kinetic DM-to-Receipt Conveyor */}
          <DmToReceiptHero />
        </div>
      </section>

      {/* Interactive Vertical Demo Switcher */}
      <section id="demo" className="py-16 sm:py-24 border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-vermilion">
              02 / Polymorphic Storefronts
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              One engine. Three vertical interfaces.
            </h2>
            <p className="text-sm sm:text-base text-brand-muted mt-3 leading-relaxed">
              A home baker needs FSSAI dots and cake dates. A makeup artist needs time slots. Click any vertical to inspect the live mobile interface.
            </p>
          </div>

          <IphoneDemoSwitcher />
        </div>
      </section>

      {/* Exposed Architectural Capabilities Grid */}
      <section className="py-14 sm:py-20 border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-10">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-emerald">
              03 / Engineered for Indian DMs
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              Zero friction from bio tap to WhatsApp.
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
                  Instagram In-App Browser Native
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7 max-w-lg">
                  90% of buyers tap your bio link inside Instagram. Dynamic{' '}
                  <code className="font-mono text-brand-text bg-brand-surface px-1.5 py-0.5 rounded">
                    100dvh
                  </code>{' '}
                  drawers and{' '}
                  <code className="font-mono text-brand-text bg-brand-surface px-1.5 py-0.5 rounded">
                    16px
                  </code>{' '}
                  inputs prevent iOS auto-zoom and clipped checkout buttons.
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
                  Clean WhatsApp Receipts
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Buyers land in your WhatsApp with item names, variants, quantities, delivery date, and exact ₹ total pre-filled.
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
                  300 DPI Counter QR
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Download a print-ready standee card for pop-ups, studio desks, and cake boxes in one click.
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
                  Passwordless Seller Auth
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  6-digit Email OTP &amp; Google Sign-In so you can update prices or toggle stock from your phone in seconds.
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
                  Direct Peer-to-Peer UPI
                </h3>
                <p className="text-sm text-brand-muted mt-2 leading-7">
                  Money settles directly into your bank account. VyapLink never sits between you and your cashflow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-vermilion">
              04 / Pricing
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-brand-text mt-2">
              Keep 100% of every order.
            </h2>
            <p className="text-sm sm:text-base text-brand-muted mt-3">
              No GMV cuts. No per-order fees. Flat predictable SaaS pricing.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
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
                  For home bakers and solo creators testing their first WhatsApp catalog.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-brand-text">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>Up to 5 active products</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>WhatsApp direct checkout</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-emerald shrink-0" aria-hidden="true" />
                    <span>7-day storefront analytics</span>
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

            {/* Merchant Pro Tier (Pitch Ink + Acid Lime Ledger Card) */}
            <div className="rounded-2xl border-2 border-brand-text bg-brand-text text-brand-bg p-7 sm:p-8 flex flex-col justify-between shadow-ledger-emerald">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-lime">
                    Merchant Pro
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
                  For active Instagram brands processing daily orders and bookings.
                </p>

                <ul className="mt-7 space-y-3 text-xs sm:text-sm text-brand-bg">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-bold">Unlimited</strong> active products &amp; variants
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Removes VyapLink branding watermark</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>300 DPI print-ready QR counter card</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Full lifetime views &amp; order analytics</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-brand-lime shrink-0" aria-hidden="true" />
                    <span>Direct UPI peer-to-peer display</span>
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
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-border py-10 pb-24 sm:pb-10 bg-brand-surface/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-muted">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono">
            <span className="font-bold text-brand-text">VYAPLINK.IN</span>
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
            <Link href="/lavanilla" className="hover:text-brand-text transition-colors">
              /lavanilla
            </Link>
            <Link href="/glowstudio" className="hover:text-brand-text transition-colors">
              /glowstudio
            </Link>
            <Link href="/khushijain" className="hover:text-brand-text transition-colors">
              /khushijain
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
