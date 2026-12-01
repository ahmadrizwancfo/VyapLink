import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { VyapLinkLogo } from '@/components/VyapLinkLogo';
import { VYAPLINK_BRAND } from '@/lib/constants';

export const metadata = {
  title: 'Privacy Policy — VyapLink',
  description: 'How VyapLink handles seller and customer data.',
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-brand-muted">Last updated: December 2026</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">1. What We Collect</h2>
          <p>
            When you create a VyapLink online store, we collect your email address (for 1-tap login),
            your store name, city, WhatsApp number, optional Instagram handle, optional UPI ID, and the
            products or services you upload.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">2. Customer Orders &amp; Privacy</h2>
          <p>
            VyapLink does not require buyers to create an account or log in. When a buyer taps
            &ldquo;Send Order via WhatsApp&rdquo;, their order details go directly from their phone
            to the seller&apos;s WhatsApp. We only record anonymous visit and order counts so sellers
            can see basic store stats.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">3. Payments</h2>
          <p>
            VyapLink takes 0% commission and never holds seller funds. Any direct UPI payment goes
            straight from the buyer&apos;s UPI app to the seller&apos;s bank account.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-brand-muted">
          <h2 className="text-base font-bold text-brand-text">4. Contact &amp; Data Deletion</h2>
          <p>
            You can update or delete your store data anytime from your dashboard, or email us at{' '}
            <a
              href={`mailto:${VYAPLINK_BRAND.supportEmail}`}
              className="font-semibold text-brand-text underline"
            >
              {VYAPLINK_BRAND.supportEmail}
            </a>{' '}
            to request full account deletion.
          </p>
        </section>
      </main>
    </div>
  );
}
