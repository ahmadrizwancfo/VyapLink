import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getDashboardContext, getDashboardDbClient } from '@/lib/dashboard-auth';
import { getStorePlanStatus } from '@/lib/store-utils';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { BioLinkCard } from '@/components/dashboard/BioLinkCard';
import {
  Eye,
  IndianRupee,
  MessageCircle,
  PackagePlus,
  QrCode,
  ArrowRight,
} from 'lucide-react';

export default async function DashboardOverviewPage() {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  const supabase = await getDashboardDbClient(isDemoBypass);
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

  return (
    <div className="space-y-5">
      {/* Bio Link Card */}
      <BioLinkCard slug={store.slug} accentColor={store.accent_color} />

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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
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
