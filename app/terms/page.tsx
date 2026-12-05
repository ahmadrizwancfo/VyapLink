import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { VyapLinkLogo } from '@/components/VyapLinkLogo';
import { VYAPLINK_BRAND } from '@/lib/constants';

export const metadata = {
  title: 'Terms of Service — VyapLink',
  description: 'Simple, plain-English terms for using VyapLink.',
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-brand-bg text-brand-text">
      <header className="border-b border-brand-border bg-brand-bg/90 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <VyapLinkLogo size={28} variant="badge" label="VyapLink" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-brand-muted hover:text-brand-text"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="space-y-2 border-b border-brand-border pb-6">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-emerald">
            Legal
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs font-mono text-brand-muted">Last updated: December 2026</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">1. Your Online Store</h2>
          <p>
            VyapLink provides online store links and WhatsApp order tools for Indian sellers. You
            own your store content, product photos, pricing, and customer relationships.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">2. Zero Commission &amp; Plans</h2>
          <p>
            VyapLink charges 0% commission on orders. Starter plans are free for up to 20 active
            products. Shop Pro (₹199/month or ₹1,999/year) starts with a 14-day free trial and
            unlocks unlimited products, custom QR cards, and watermark removal.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">3. Seller Responsibility</h2>
          <p>
            Sellers are responsible for the accuracy of their product descriptions, food safety
            (Veg/Non-Veg) labels, pricing, delivery timelines, and legal compliance for items sold
            through their store.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">4. Support</h2>
          <p>
            Questions? Reach us anytime at{' '}
            <a
              href={`mailto:${VYAPLINK_BRAND.supportEmail}`}
              className="font-semibold text-brand-text underline"
            >
              {VYAPLINK_BRAND.supportEmail}
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
