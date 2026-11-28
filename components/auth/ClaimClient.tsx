'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BusinessType } from '@/lib/types';
import { claimStoreBypassAction } from '@/app/(auth)/claim/[token]/actions';
import { InstagramEscapeBanner } from '@/components/auth/InstagramEscapeBanner';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export interface ClaimPreviewData {
  store_id: string;
  name: string;
  slug: string;
  tagline: string | null;
  city: string | null;
  business_type: BusinessType;
  logo_url: string | null;
  accent_color: string;
  product_count: number;
}

interface ClaimClientProps {
  rawToken: string;
  preview: ClaimPreviewData;
}

export function ClaimClient({ rawToken, preview }: ClaimClientProps) {
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState('');

  const handleClaim = async () => {
    setClaiming(true);
    setError('');
    const res = await claimStoreBypassAction(rawToken);
    if (res?.error) {
      setError(res.error);
      setClaiming(false);
    }
  };

  const accent = preview.accent_color || '#DC4405';

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text p-4 sm:p-6 pb-safe">
      <div className="max-w-md mx-auto pt-4 sm:pt-10 space-y-5">
        {/* Brand Bar */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
              V
            </span>
            <span className="font-extrabold text-sm tracking-tight">VyapLink</span>
          </Link>

          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
            Ready to Claim
          </span>
        </div>

        <InstagramEscapeBanner />

        {/* Store Preview Card */}
        <div className="bg-dash-card border border-dash-border rounded-2xl overflow-hidden shadow-sm">
          <div className="h-2 w-full" style={{ backgroundColor: accent }} />

          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-dash-border shrink-0 flex items-center justify-center">
                {preview.logo_url ? (
                  <Image
                    src={preview.logo_url}
                    alt={preview.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <span
                    className="font-extrabold text-xl text-white w-full h-full flex items-center justify-center"
                    style={{ backgroundColor: accent }}
                  >
                    {preview.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-dash-primary">
                  {preview.business_type} Store
                </span>
                <h1 className="font-extrabold text-xl text-dash-text truncate">
                  {preview.name}
                </h1>
                <p className="text-xs font-mono text-dash-muted truncate">
                  vyaplink.in/{preview.slug}
                </p>
              </div>
            </div>

            {preview.tagline && (
              <p className="text-xs text-dash-muted leading-relaxed">{preview.tagline}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-dash-text pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dash-bg border border-dash-border">
                <Package className="w-3.5 h-3.5 text-dash-primary" />
                <span>{preview.product_count} items pre-loaded</span>
              </span>
              {preview.city && (
                <span className="inline-flex items-center gap-1 text-dash-muted">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{preview.city}</span>
                </span>
              )}
            </div>

            {/* Trial Offer Box */}
            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs text-indigo-950">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-dash-primary" />
                <span>Includes Free 14-Day Pro Trial</span>
              </div>
              <p className="text-indigo-800">
                Claiming transfers full ownership to you, unlocks your seller dashboard, and keeps all items live on WhatsApp.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={claiming}
                onClick={handleClaim}
                className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.985] transition-all disabled:opacity-60 shadow-sm"
              >
                {claiming ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transferring Ownership...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Claim Store (Bypass Auth Demo)</span>
                  </>
                )}
              </button>

              <Link
                href={`/${preview.slug}`}
                target="_blank"
                className="w-full py-2.5 px-4 rounded-xl bg-white border border-dash-border text-dash-text font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
              >
                <span>Preview Live Storefront</span>
                <ExternalLink className="w-3.5 h-3.5 text-dash-muted" />
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-dash-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-dash-success" />
          <span>Local Auth-Bypass Mode • Atomic Service-Role Transfer</span>
        </p>
      </div>
    </div>
  );
}
