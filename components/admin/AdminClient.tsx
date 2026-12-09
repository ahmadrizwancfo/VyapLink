'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store, StorePlan, BusinessType } from '@/lib/types';
import {
  ACCENT_PRESETS,
  BUSINESS_TYPE_OPTIONS,
  formatSlugCandidate,
  validateSlug,
} from '@/lib/constants';
import { copyTextSafe } from '@/lib/clipboard';
import { getStorePlanStatus, isStorePlanExpired } from '@/lib/store-utils';
import {
  ConciergeStarterItem,
  createConciergeStoreAction,
  overrideStorePlanAction,
  regenerateClaimTokenAction,
  toggleStoreSuspendAction,
} from '@/app/(admin)/admin/actions';
import {
  AlertTriangle,
  Ban,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

export interface AdminStoreRow extends Store {
  views: number;
  orders: number;
  productCount: number;
}

interface AdminClientProps {
  initialStores: AdminStoreRow[];
}

export function AdminClient({ initialStores }: AdminClientProps) {
  const [stores, setStores] = useState<AdminStoreRow[]>(initialStores);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<
    'all' | 'free' | 'trial' | 'pro' | 'business' | 'expiring' | 'suspended'
  >('all');
  const [suspendingId, setSuspendingId] = useState<string | null>(null);

  // Outreach DM modal/banner state
  const [outreachInfo, setOutreachInfo] = useState<{
    storeName: string;
    slug: string;
    rawToken: string;
  } | null>(null);
  const [copiedDm, setCopiedDm] = useState(false);
  const [copiedClaim, setCopiedClaim] = useState(false);

  // Concierge form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [businessType, setBusinessType] = useState<BusinessType>('food');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [tagline, setTagline] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [accentColor, setAccentColor] = useState('#DC4405');
  const [starterItems, setStarterItems] = useState<ConciergeStarterItem[]>([
    { name: 'Signature Chocolate Truffle Cake', price: 850, category: 'Cakes', dietaryType: 'veg' },
  ]);

  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [overridingId, setOverridingId] = useState<string | null>(null);
  const [regenId, setRegenId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    if (!slugManual) {
      setSlug(formatSlugCandidate(name));
    }
  }, [name, slugManual]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://vyaplink.in';

  const buildOutreachDm = (storeName: string, storeSlug: string, rawToken: string) => {
    return `Hey ${storeName} team! 👋 Loved your page on Instagram.\n\nWe pre-built a free, zero-commission online store for you so customers can browse prices and send structured orders directly to your WhatsApp:\n\n🛍️ Preview your shop: ${origin}/${storeSlug}\n🔑 Claim ownership (starts 14-day Pro trial): ${origin}/claim/${rawToken}\n\nTakes 20 seconds to claim — zero fees, zero buyer logins!`;
  };

  const handleCopyDm = async () => {
    if (!outreachInfo) return;
    const dm = buildOutreachDm(
      outreachInfo.storeName,
      outreachInfo.slug,
      outreachInfo.rawToken
    );
    const ok = await copyTextSafe(dm);
    if (ok) {
      setCopiedDm(true);
      setTimeout(() => setCopiedDm(false), 2500);
    }
  };

  const handleCopyClaimUrl = async () => {
    if (!outreachInfo) return;
    const ok = await copyTextSafe(`${origin}/claim/${outreachInfo.rawToken}`);
    if (ok) {
      setCopiedClaim(true);
      setTimeout(() => setCopiedClaim(false), 2500);
    }
  };

  const handleCreateConciergeStore = async (e: React.FormEvent) => {
    e.preventDefault();
    const slugErr = validateSlug(slug);
    if (slugErr) {
      setFormError(slugErr);
      return;
    }

    setCreating(true);
    setFormError('');

    const res = await createConciergeStoreAction({
      name,
      slug,
      businessType,
      whatsappNumber,
      city,
      tagline,
      instagramHandle,
      accentColor,
      starterItems,
    });

    setCreating(false);

    if (res.error || !res.store || !res.rawToken) {
      setFormError(res.error || 'Could not create concierge store.');
      return;
    }

    const newRow: AdminStoreRow = {
      ...(res.store as Store),
      views: 0,
      orders: 0,
      productCount: starterItems.filter((i) => i.name.trim()).length,
    };

    setStores((prev) => [newRow, ...prev]);
    setOutreachInfo({
      storeName: newRow.name,
      slug: newRow.slug,
      rawToken: res.rawToken,
    });
    setBuilderOpen(false);

    // Reset form
    setName('');
    setSlug('');
    setSlugManual(false);
    setWhatsappNumber('');
    setTagline('');
    setInstagramHandle('');
  };

  const handlePlanOverride = async (
    row: AdminStoreRow,
    newPlan: StorePlan,
    validityDays?: number | null
  ) => {
    if (row.plan === newPlan && validityDays === undefined) return;
    setOverridingId(row.id);
    setStatusNotice('');

    const planExpiresAt =
      (newPlan === 'pro' || newPlan === 'business') && validityDays
        ? new Date(Date.now() + validityDays * 86400000).toISOString()
        : validityDays === null
        ? null
        : undefined;

    const res = await overrideStorePlanAction(row.id, row.slug, newPlan, planExpiresAt);
    setOverridingId(null);

    if (res.error || !res.store) {
      setStatusNotice(`Error updating ${row.slug}: ${res.error}`);
      return;
    }

    const updated = res.store as Store;
    setStores((prev) =>
      prev.map((s) =>
        s.id === row.id
          ? {
              ...s,
              plan: updated.plan,
              trial_ends_at: updated.trial_ends_at,
              plan_expires_at: updated.plan_expires_at,
            }
          : s
      )
    );
    setStatusNotice(`Updated ${row.name} to "${newPlan.toUpperCase()}" plan.`);
  };

  const handleToggleSuspend = async (row: AdminStoreRow) => {
    const nextSuspended = !row.is_suspended;
    setSuspendingId(row.id);
    setStatusNotice('');
    const res = await toggleStoreSuspendAction(row.id, row.slug, nextSuspended);
    setSuspendingId(null);

    if (res.error || !res.store) {
      setStatusNotice(`Error updating ${row.slug}: ${res.error}`);
      return;
    }

    setStores((prev) =>
      prev.map((s) => (s.id === row.id ? { ...s, is_suspended: nextSuspended } : s))
    );
    setStatusNotice(
      nextSuspended ? `Suspended storefront /${row.slug}.` : `Reactivated storefront /${row.slug}.`
    );
  };

  const handleGenerateOutreach = async (row: AdminStoreRow) => {
    setRegenId(row.id);
    const res = await regenerateClaimTokenAction(row.id);
    setRegenId(null);

    if (res.error || !res.rawToken) {
      setStatusNotice(`Could not generate claim link: ${res.error}`);
      return;
    }

    setOutreachInfo({
      storeName: row.name,
      slug: row.slug,
      rawToken: res.rawToken,
    });
  };

  const totalViews = stores.reduce((sum, s) => sum + s.views, 0);
  const totalOrders = stores.reduce((sum, s) => sum + s.orders, 0);
  const freeCount = stores.filter((s) => getStorePlanStatus(s).effectivePlan === 'free').length;
  const trialCount = stores.filter((s) => getStorePlanStatus(s).isTrialActive).length;
  const proCount = stores.filter((s) => s.plan === 'pro' && !isStorePlanExpired(s)).length;
  const businessCount = stores.filter((s) => s.plan === 'business' && !isStorePlanExpired(s)).length;
  const estimatedMrr = proCount * 199 + businessCount * 399;
  const expiringTrialsCount = stores.filter((s) => {
    const st = getStorePlanStatus(s);
    return st.isTrialActive && st.daysLeft <= 3;
  }).length;

  const q = searchQuery.trim().toLowerCase();
  const filteredStores = stores.filter((s) => {
    if (q) {
      const hay = `${s.name} ${s.slug} ${s.city || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (planFilter === 'all') return true;
    if (planFilter === 'suspended') return Boolean(s.is_suspended);
    if (planFilter === 'expiring') {
      const st = getStorePlanStatus(s);
      return st.isTrialActive && st.daysLeft <= 3;
    }
    return getStorePlanStatus(s).effectivePlan === planFilter || s.plan === planFilter;
  });

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text pb-16">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-dash-card/95 backdrop-blur-md border-b border-dash-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
              V
            </span>
            <div>
              <h1 className="font-extrabold text-sm tracking-tight">
                VyapLink Concierge Admin
              </h1>
              <p className="text-[11px] text-dash-muted">Pre-builder &amp; Plan Control</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg border border-dash-border text-xs font-semibold text-dash-muted hover:text-dash-text bg-white"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setBuilderOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Pre-Build Store</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 bg-dash-card border border-dash-border rounded-2xl">
            <span className="text-xs font-semibold text-dash-muted">Total Stores</span>
            <span className="font-price font-extrabold text-2xl block mt-1">{stores.length}</span>
            <span className="text-[10px] text-dash-muted block mt-1">
              {freeCount} Free · {trialCount} Trial · {proCount} Pro · {businessCount} Biz
            </span>
          </div>
          <div className="p-4 bg-dash-card border border-dash-border rounded-2xl">
            <span className="text-xs font-semibold text-dash-muted">Estimated MRR</span>
            <span className="font-price font-extrabold text-2xl block mt-1 text-emerald-700">
              ₹{estimatedMrr.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-dash-muted block mt-1">
              {proCount}×₹199 + {businessCount}×₹399
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setPlanFilter((prev) => (prev === 'expiring' ? 'all' : 'expiring'))
            }
            className={`p-4 border rounded-2xl text-left transition-all ${
              planFilter === 'expiring'
                ? 'bg-amber-50 border-amber-400'
                : 'bg-dash-card border-dash-border hover:border-amber-300'
            }`}
          >
            <span className="text-xs font-semibold text-dash-muted">Trials Expiring ≤3d</span>
            <span className="font-price font-extrabold text-2xl block mt-1 text-amber-600">
              {expiringTrialsCount}
            </span>
            <span className="text-[10px] text-amber-700 font-semibold block mt-1">
              {planFilter === 'expiring' ? 'Showing expiring (tap to reset)' : 'Tap to filter'}
            </span>
          </button>
          <div className="p-4 bg-dash-card border border-dash-border rounded-2xl">
            <span className="text-xs font-semibold text-dash-muted">Views / Orders</span>
            <span className="font-price font-extrabold text-2xl block mt-1">
              {totalViews.toLocaleString('en-IN')} / {totalOrders.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-dash-muted block mt-1">Across all shops</span>
          </div>
        </div>

        {/* Outreach DM Card (Shown after creation or 1-click outreach trigger) */}
        {outreachInfo && (
          <div className="p-5 bg-indigo-50/80 border border-indigo-200 rounded-2xl space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-dash-primary" />
                <div>
                  <h2 className="font-bold text-sm text-indigo-950">
                    Magic Claim &amp; Outreach Ready for {outreachInfo.storeName}
                  </h2>
                  <p className="text-xs text-indigo-800">
                    Claim URL:{' '}
                    <code className="font-mono font-bold">
                      /claim/{outreachInfo.rawToken}
                    </code>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOutreachInfo(null)}
                className="p-1 text-indigo-700 hover:bg-indigo-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre className="p-3 bg-white border border-indigo-200 rounded-xl text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
              {buildOutreachDm(
                outreachInfo.storeName,
                outreachInfo.slug,
                outreachInfo.rawToken
              )}
            </pre>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyDm}
                className="px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
              >
                {copiedDm ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>DM Copied!</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Copy Outreach DM</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyClaimUrl}
                className="px-3.5 py-2 rounded-xl bg-white border border-indigo-300 text-indigo-950 text-xs font-bold flex items-center gap-1.5"
              >
                {copiedClaim ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Claim Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Claim Link</span>
                  </>
                )}
              </button>

              <Link
                href={`/claim/${outreachInfo.rawToken}`}
                className="px-3.5 py-2 rounded-xl bg-dash-primary text-white text-xs font-bold flex items-center gap-1.5"
              >
                <span>Open Claim Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {statusNotice && (
          <div className="p-3 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-between">
            <span>{statusNotice}</span>
            <button type="button" onClick={() => setStatusNotice('')}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-dash-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search by store name, slug, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-dash-card border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            />
          </div>
          <select
            aria-label="Filter stores by plan"
            value={planFilter}
            onChange={(e) =>
              setPlanFilter(
                e.target.value as
                  | 'all'
                  | 'free'
                  | 'trial'
                  | 'pro'
                  | 'business'
                  | 'expiring'
                  | 'suspended'
              )
            }
            className="px-3.5 py-2.5 bg-dash-card border border-dash-border rounded-xl text-xs font-bold text-dash-text focus:outline-none focus:border-dash-primary"
          >
            <option value="all">All Plans ({stores.length})</option>
            <option value="free">Free ({freeCount})</option>
            <option value="trial">Trial ({trialCount})</option>
            <option value="pro">Pro ({proCount})</option>
            <option value="business">Business ({businessCount})</option>
            <option value="expiring">Expiring Trials ≤3d ({expiringTrialsCount})</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* Dense SaaS Stores Table */}
        <div className="bg-dash-card border border-dash-border rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dash-border bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-dash-muted">
                  <th className="py-3 px-4">Store</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4 text-right">Views</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4">Plan &amp; Expiry</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dash-border text-xs">
                {filteredStores.map((row) => {
                  const expired = isStorePlanExpired(row);
                  const planStatus = getStorePlanStatus(row);
                  return (
                  <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-dash-text">{row.name}</div>
                      <div className="text-[11px] text-dash-muted capitalize">
                        {row.business_type} • {row.city || 'India'}
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold">
                      <Link
                        href={`/${row.slug}`}
                        target="_blank"
                        className="text-dash-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>/{row.slug}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>

                    <td className="py-3 px-4 text-right font-price font-bold">
                      {row.views.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-right font-price font-bold text-emerald-700">
                      {row.orders.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 space-y-1">
                      <div className="inline-flex items-center gap-1.5">
                        <select
                          aria-label={`Plan for ${row.name}`}
                          disabled={overridingId === row.id}
                          value={row.plan}
                          onChange={(e) =>
                            handlePlanOverride(row, e.target.value as StorePlan)
                          }
                          className={`px-2.5 py-1 rounded-lg border text-xs font-bold uppercase focus:outline-none ${
                            row.plan === 'business'
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : row.plan === 'pro'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : row.plan === 'trial'
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                              : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          <option value="trial">Trial</option>
                          <option value="free">Free</option>
                          <option value="pro">Pro</option>
                          <option value="business">Business</option>
                        </select>
                        {overridingId === row.id && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-dash-primary" />
                        )}
                      </div>
                      {(row.plan === 'pro' || row.plan === 'business') && (
                        <div className="flex items-center gap-1 flex-wrap text-[10px]">
                          {row.plan_expires_at ? (
                            <span
                              className={`font-semibold px-1.5 py-0.5 rounded ${
                                expired
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-slate-100 text-dash-muted'
                              }`}
                            >
                              {expired
                                ? 'Expired'
                                : `Exp ${new Date(row.plan_expires_at).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                  })}`}
                            </span>
                          ) : (
                            <span className="text-dash-muted">No expiry</span>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePlanOverride(row, row.plan, 30)}
                            className="px-1.5 py-0.5 rounded bg-dash-bg border border-dash-border hover:border-dash-primary font-bold"
                          >
                            +30d
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePlanOverride(row, row.plan, 365)}
                            className="px-1.5 py-0.5 rounded bg-dash-bg border border-dash-border hover:border-dash-primary font-bold"
                          >
                            +1yr
                          </button>
                        </div>
                      )}
                      {planStatus.isTrialActive && (
                        <div className="text-[10px] text-indigo-700 font-semibold">
                          {planStatus.daysLeft}d trial left
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 space-y-1">
                      <div>
                        {row.is_claimed ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                            Claimed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                            Unclaimed
                          </span>
                        )}
                      </div>
                      {row.is_suspended && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                          Suspended
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        {!row.is_claimed ? (
                          <button
                            type="button"
                            disabled={regenId === row.id}
                            onClick={() => handleGenerateOutreach(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-dash-primary font-bold hover:bg-indigo-100 disabled:opacity-50"
                          >
                            {regenId === row.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5" />
                            )}
                            <span>Outreach DM</span>
                          </button>
                        ) : (
                          <Link
                            href={`/${row.slug}`}
                            target="_blank"
                            className="text-dash-muted hover:text-dash-text font-semibold"
                          >
                            View →
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={suspendingId === row.id}
                          onClick={() => handleToggleSuspend(row)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors ${
                            row.is_suspended
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {row.is_suspended ? (
                            <>
                              <ShieldCheck className="w-3 h-3" />
                              <span>Reactivate</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3 h-3" />
                              <span>Suspend</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Concierge Store Pre-Builder Modal */}
      {builderOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fixed inset-0" onClick={() => setBuilderOpen(false)} />

          <div className="relative z-10 w-full max-w-lg max-h-[90dvh] bg-dash-card rounded-t-mobile-drawer sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-safe">
            <div className="px-5 py-4 border-b border-dash-border flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-dash-text">
                  Concierge Pre-Build Store
                </h2>
                <p className="text-[11px] text-dash-muted">
                  Creates an unclaimed live store + SHA-256 magic claim token
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-dash-muted hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateConciergeStore}
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Crumb & Co"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="crumbandco"
                    value={slug}
                    onChange={(e) => {
                      setSlugManual(true);
                      setSlug(formatSlugCandidate(e.target.value));
                    }}
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Vertical *
                  </label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                    style={{ fontSize: '16px' }}
                  >
                    {BUSINESS_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.emoji} {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">
                    WhatsApp (10-digit) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={whatsappNumber}
                    onChange={(e) =>
                      setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    placeholder="crumbandco"
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value.replace(/^@/, ''))}
                    className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-dash-muted">Tagline</label>
                <input
                  type="text"
                  placeholder="Custom artisanal bakes in Indiranagar"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Accent Presets */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-dash-muted mr-1">Accent:</span>
                {ACCENT_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => setAccentColor(p.hex)}
                    className={`w-6 h-6 rounded-full ${
                      accentColor === p.hex ? 'ring-2 ring-offset-2 ring-dash-text' : ''
                    }`}
                    style={{ backgroundColor: p.hex }}
                  />
                ))}
              </div>

              {/* Quick Starter Products */}
              <div className="space-y-2 pt-2 border-t border-dash-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-dash-text">
                    Starter Catalog Items
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setStarterItems((prev) => [
                        ...prev,
                        { name: '', price: 499, category: 'Featured', dietaryType: 'veg' },
                      ])
                    }
                    className="text-xs font-bold text-dash-primary"
                  >
                    + Add Row
                  </button>
                </div>

                {starterItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => {
                        const next = [...starterItems];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setStarterItems(next);
                      }}
                      className="flex-1 px-2.5 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                      style={{ fontSize: '16px' }}
                    />
                    <input
                      type="number"
                      placeholder="₹"
                      value={item.price}
                      onChange={(e) => {
                        const next = [...starterItems];
                        next[idx] = { ...next[idx], price: Number(e.target.value) };
                        setStarterItems(next);
                      }}
                      className="w-24 px-2.5 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-price"
                      style={{ fontSize: '16px' }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setStarterItems(starterItems.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 text-dash-muted hover:text-dash-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] transition-all"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Create Unclaimed Store &amp; Claim Link</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
