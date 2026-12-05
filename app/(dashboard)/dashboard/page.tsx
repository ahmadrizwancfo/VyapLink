import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { getStorePlanStatus } from '@/lib/store-utils';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { BioLinkCard } from '@/components/dashboard/BioLinkCard';
import {
  CheckCircle2,
  Circle,
  Eye,
  IndianRupee,
  MessageCircle,
  PackagePlus,
  QrCode,
  ArrowRight,
  Zap,
} from 'lucide-react';

export default async function DashboardOverviewPage() {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  const supabase = await createClient();
  const planStatus = getStorePlanStatus(store);

  // Enforce 7-day analytics window on Free tier; full history on Pro / active Trial
  let eventsQuery = supabase
    .from('store_events')
    .select('event_type, meta, created_at')
    .eq('store_id', store.id);

  if (!planStatus.isProActive) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    eventsQuery = eventsQuery.gte('created_at', sevenDaysAgo);
  }

  const [{ data: events }, { count: activeProductCount }] = await Promise.all([
    eventsQuery,
    supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', store.id)
      .eq('is_available', true),
  ]);

  let pageViews = 0;
  let whatsappOrders = 0;
  let estimatedRevenue = 0;

  (events || []).forEach((ev) => {
    if (ev.event_type === 'page_view') {
      pageViews += 1;
    } else if (ev.event_type === 'whatsapp_order') {
      whatsappOrders += 1;
      const val = Number((ev.meta as Record<string, unknown>)?.cartValue || 0);
      if (!Number.isNaN(val)) {
        estimatedRevenue += val;
      }
    }
  });

  const windowLabel = planStatus.isProActive ? 'All-time' : 'Last 7 days';
  const conversionRate =
    pageViews > 0 ? `${((whatsappOrders / pageViews) * 100).toFixed(1)}%` : '0%';

  const hasProducts = (activeProductCount || 0) > 0;
  const hasPaymentOrSocial = Boolean(store.payment_settings?.upi_id || store.instagram_handle);
  const hasFirstOrder = whatsappOrders > 0;
  const showLaunchChecklist = !hasProducts || !hasPaymentOrSocial || !hasFirstOrder;

  return (
    <div className="space-y-5">
      {/* Bio Link Card */}
      <BioLinkCard slug={store.slug} accentColor={store.accent_color} />

      {/* 3-Step Launch Checklist */}
      {showLaunchChecklist && (
        <div className="p-4 sm:p-5 bg-dash-card rounded-2xl border border-dash-border space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-dash-text">Launch Checklist</h2>
            <span className="text-[11px] font-semibold text-dash-primary bg-dash-primary/10 px-2 py-0.5 rounded-full">
              {[hasProducts, hasPaymentOrSocial, hasFirstOrder].filter(Boolean).length}/3 done
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <Link
              href="/dashboard/products"
              className="flex items-center justify-between p-2.5 rounded-xl bg-dash-bg hover:bg-slate-100 transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-dash-text">
                {hasProducts ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-dash-muted shrink-0" />
                )}
                <span>Add or customize your products</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-dash-muted" />
            </Link>

            <Link
              href="/dashboard/settings"
              className="flex items-center justify-between p-2.5 rounded-xl bg-dash-bg hover:bg-slate-100 transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-dash-text">
                {hasPaymentOrSocial ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-dash-muted shrink-0" />
                )}
                <span>Add your Direct UPI ID or Instagram handle</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-dash-muted" />
            </Link>

            <Link
              href={`/${store.slug}`}
              target="_blank"
              className="flex items-center justify-between p-2.5 rounded-xl bg-dash-bg hover:bg-slate-100 transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold text-dash-text">
                {hasFirstOrder ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-dash-muted shrink-0" />
                )}
                <span>Open your shop &amp; test a 1-tap WhatsApp order</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-dash-muted" />
            </Link>
          </div>
        </div>
      )}

      {/* Analytics Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm text-dash-text">Store Performance</h2>
        <span className="text-[11px] font-semibold text-dash-muted bg-dash-card px-2.5 py-1 rounded-full border border-dash-border">
          {windowLabel}
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard
          title="Storefront Views"
          value={pageViews.toLocaleString('en-IN')}
          subtitle="Instagram & WhatsApp clicks"
          icon={<Eye className="w-4 h-4" />}
          accentClass="text-indigo-600 bg-indigo-50"
        />
        <KpiCard
          title="WhatsApp Orders"
          value={whatsappOrders.toLocaleString('en-IN')}
          subtitle={`${conversionRate} visit-to-order rate`}
          icon={<MessageCircle className="w-4 h-4" />}
          accentClass="text-emerald-600 bg-emerald-50"
        />
        <KpiCard
          title="Est. Order Value"
          value={`₹${Math.round(estimatedRevenue).toLocaleString('en-IN')}`}
          subtitle="Total cart receipts sent"
          icon={<IndianRupee className="w-4 h-4" />}
          accentClass="text-orange-600 bg-orange-50"
        />
      </div>

      {/* Quick Operational Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <Link
          href="/dashboard/products"
          className="p-4 bg-dash-card rounded-2xl border border-dash-border hover:border-dash-primary/50 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-indigo-50 text-dash-primary flex items-center justify-center">
              <PackagePlus className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm text-dash-text">Manage Catalog</h3>
              <p className="text-xs text-dash-muted">
                {activeProductCount || 0} active items{' '}
                {planStatus.maxActiveProducts ? `/ ${planStatus.maxActiveProducts} max` : '(Unlimited)'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-dash-muted group-hover:text-dash-primary transition-colors" />
        </Link>

        <Link
          href="/dashboard/fast-edit"
          className="p-4 bg-dash-card rounded-2xl border border-dash-border hover:border-dash-primary/50 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm text-dash-text">Fast Edit</h3>
              <p className="text-xs text-dash-muted">Bulk edit prices, names &amp; photos</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-dash-muted group-hover:text-dash-primary transition-colors" />
        </Link>

        <Link
          href="/dashboard/qr"
          className="p-4 bg-dash-card rounded-2xl border border-dash-border hover:border-dash-primary/50 transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm text-dash-text">Print QR Card</h3>
              <p className="text-xs text-dash-muted">Download high-res card for boxes &amp; desks</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-dash-muted group-hover:text-dash-primary transition-colors" />
        </Link>
      </div>
    </div>
  );
}
