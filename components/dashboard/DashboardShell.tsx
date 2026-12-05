'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Store } from '@/lib/types';
import { signOutAction } from '@/app/(dashboard)/actions';
import { TrialBanner } from './TrialBanner';
import { UpgradeModal } from './UpgradeModal';
import {
  BarChart3,
  ClipboardList,
  ExternalLink,
  LogOut,
  Package,
  QrCode,
  Settings,
  Zap,
} from 'lucide-react';

interface DashboardShellProps {
  store: Store;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: BarChart3 },
  { label: 'Orders', href: '/dashboard/orders', icon: ClipboardList },
  { label: 'Products', href: '/dashboard/products', icon: Package },
  { label: 'Fast Edit', href: '/dashboard/fast-edit', icon: Zap },
  { label: 'QR & Share', href: '/dashboard/qr', icon: QrCode },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function DashboardShell({ store, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-dash-card/95 backdrop-blur-md border-b border-dash-border">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-7 h-7 rounded-lg text-white flex items-center justify-center font-bold text-xs shrink-0"
              style={{ backgroundColor: store.accent_color || '#DC4405' }}
            >
              {store.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <span className="font-bold text-sm text-dash-text truncate block">
                {store.name}
              </span>
              <span className="text-[11px] text-dash-muted block truncate">
                vyaplink.in/{store.slug}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/${store.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dash-bg border border-dash-border text-xs font-bold text-dash-text hover:bg-slate-100 transition-colors"
            >
              <span>Live Shop</span>
              <ExternalLink className="w-3.5 h-3.5 text-dash-muted" />
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg text-dash-muted hover:text-dash-text hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content Area with Desktop Sidebar + Mobile Bottom Nav */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 pt-4 pb-24 md:pb-10 md:flex md:gap-6">
        {/* Desktop Compact Nav */}
        <aside className="hidden md:flex flex-col w-52 shrink-0 gap-1 pt-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-dash-card text-dash-primary border border-dash-border shadow-xs'
                    : 'text-dash-muted hover:text-dash-text hover:bg-white/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </aside>

        {/* Main Column */}
        <main className="flex-1 min-w-0 space-y-5">
          <TrialBanner store={store} onUpgradeClick={() => setUpgradeOpen(true)} />
          {children}
        </main>
      </div>

      {/* Thumb-Friendly Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-dash-card/95 backdrop-blur-md border-t border-dash-border pb-safe pt-1.5 px-2 flex justify-around items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl transition-colors ${
                isActive ? 'text-dash-primary font-bold' : 'text-dash-muted font-medium'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] sm:text-[11px] whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        store={store}
      />
    </div>
  );
}
