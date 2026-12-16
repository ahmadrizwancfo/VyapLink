'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Store } from '@/lib/types';
import { copyTextSafe } from '@/lib/clipboard';
import { Check, MapPin, PackageSearch, Share2, ShieldCheck } from 'lucide-react';

function InstagramIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function StoreHeader({ store }: { store: Store }) {
  const accent = store.accent_color || '#DC4405';
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : `https://vyaplink.in/${store.slug}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: store.name,
          text: store.tagline || `Order from ${store.name} on VyapLink`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    await copyTextSafe(shareUrl);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  return (
    <header className="relative bg-store-surface border-b border-store-border overflow-hidden">
      {/* Editorial Cover Banner */}
      <div
        className="relative h-32 sm:h-36 w-full overflow-hidden"
        style={
          store.cover_url
            ? undefined
            : {
                background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 48%, #1C1917 100%)`,
              }
        }
      >
        {store.cover_url ? (
          <Image
            src={store.cover_url}
            alt={`${store.name} cover`}
            fill
            sizes="480px"
            className="object-cover"
            priority
          />
        ) : (
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.45) 0%, transparent 55%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />

        {/* Top-Right Quick Actions over Cover */}
        <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
          <Link
            href={`/${store.slug}/track`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-bold text-white hover:bg-black/65 transition-colors"
          >
            <PackageSearch className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Track Order</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share store link"
            className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/65 transition-colors"
          >
            {shared ? (
              <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            ) : (
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Brand Identity Block */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 relative">
        <div className="flex items-end justify-between gap-3 -mt-9 mb-3">
          <div className="relative w-18 h-18 sm:w-20 sm:h-20 w-[72px] h-[72px] shrink-0 rounded-2xl overflow-hidden bg-store-surface-warm border-2 border-store-surface ring-2 ring-store-border shadow-md">
            {store.logo_url ? (
              <Image
                src={store.logo_url}
                alt={store.name}
                fill
                sizes="80px"
                className="object-cover"
                priority
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center font-extrabold text-2xl text-white"
                style={{ backgroundColor: accent }}
              >
                {store.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {store.instagram_handle && (
            <a
              href={`https://instagram.com/${store.instagram_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-store-surface-warm border border-store-border text-xs font-semibold text-store-text hover:border-store-border-strong transition-colors"
            >
              <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
              <span>@{store.instagram_handle}</span>
            </a>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-bold text-xl sm:text-2xl text-store-text tracking-tight leading-tight">
              {store.name}
            </h1>
            {(store.plan === 'pro' || store.plan === 'business') && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900">
                Verified
              </span>
            )}
          </div>

          {store.tagline && (
            <p className="text-xs sm:text-sm text-store-muted leading-relaxed">
              {store.tagline}
            </p>
          )}

          {store.city && (
            <div className="flex items-center gap-1 text-xs text-store-muted font-medium pt-0.5">
              <MapPin className="w-3.5 h-3.5 text-store-muted/80" aria-hidden="true" />
              <span>{store.city}</span>
            </div>
          )}

          {store.trust_badges && store.trust_badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {store.trust_badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-store-surface-warm border border-store-border text-[10px] font-semibold text-store-text"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
