import Image from 'next/image';
import { Store } from '@/lib/types';
import { MapPin } from 'lucide-react';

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
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function StoreHeader({ store }: { store: Store }) {
  const accent = store.accent_color || '#DC4405';

  return (
    <header className="relative bg-store-surface border-b border-store-border overflow-hidden">
      {/* Decorative Brand Accent Ribbon */}
      <div className="h-2 w-full" style={{ backgroundColor: accent }} />

      <div className="p-4 sm:p-5 flex gap-4 items-center">
        {/* Logo Avatar */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl overflow-hidden bg-store-surface-warm border border-store-border shadow-sm">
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
            <div className="w-full h-full flex items-center justify-center font-bold text-xl text-store-muted">
              {store.name.charAt(0)}
            </div>
          )}
        </div>

        {/* Store Title & Badges */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h1 className="font-bold text-lg sm:text-xl text-store-text truncate tracking-tight">
              {store.name}
            </h1>
            {store.plan === 'pro' && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
                Verified
              </span>
            )}
          </div>

          {store.tagline && (
            <p className="text-xs sm:text-sm text-store-muted line-clamp-2 mt-0.5 leading-relaxed">
              {store.tagline}
            </p>
          )}

          <div className="flex items-center gap-3 mt-2 text-xs text-store-muted font-medium">
            {store.city && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-store-muted/80" />
                {store.city}
              </span>
            )}
            {store.instagram_handle && (
              <a
                href={`https://instagram.com/${store.instagram_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-pink-600 hover:text-pink-700 transition-colors font-semibold"
              >
                <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
                @{store.instagram_handle}
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
