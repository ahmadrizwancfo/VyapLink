'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { Store, Product, CartItem, ProductVariant } from '@/lib/types';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { getStorePlanStatus } from '@/lib/store-utils';
import {
  STORE_THEMES,
  isValidGa4Id,
  isValidMetaPixelId,
  resolveStoreLayout,
} from '@/lib/constants';
import { copyTextSafe } from '@/lib/clipboard';
import { StoreHeader } from './StoreHeader';
import { CategoryBar } from './CategoryBar';
import { ProductCard } from './ProductCard';
import { BagDrawer } from './BagDrawer';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  MessageCircle,
  PackageSearch,
  PauseCircle,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';

interface StorefrontClientProps {
  store: Store;
  products: Product[];
}

export function StorefrontClient({ store, products }: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariant, setQuickViewVariant] = useState<ProductVariant | undefined>(undefined);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [itemLinkCopied, setItemLinkCopied] = useState(false);

  // Deep-link support for Instagram Story / Reel links (?item=<productId>)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const itemId = new URLSearchParams(window.location.search).get('item');
    if (itemId) {
      const match = products.find((p) => p.id === itemId);
      if (match) {
        setQuickViewProduct(match);
        setQuickViewVariant(match.variants?.[0]);
        setActivePhotoIndex(0);
      }
    }
  }, [products]);

  const isPaused = Boolean(store.service_config?.is_paused);
  const pauseNote =
    store.service_config?.pause_note ||
    'Orders are temporarily paused. Check back soon or DM us on Instagram.';

  const storageKey = `vyaplink_cart_${store.id}`;

  // Restore saved cart from localStorage after mount (SSR-safe + WebView refresh-safe)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // Ignore storage errors in restricted WebViews
    } finally {
      setCartHydrated(true);
    }
  }, [storageKey]);

  // Persist cart changes back to localStorage
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      if (cart.length === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        window.localStorage.setItem(storageKey, JSON.stringify(cart));
      }
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, [cart, cartHydrated, storageKey]);

  const isFood = store.business_type === 'food';
  const isService = store.business_type === 'service';
  const accent = store.accent_color || '#DC4405';
  const planStatus = getStorePlanStatus(store);
  const rawPixel = store.tracking_config?.meta_pixel_id || '';
  const rawGa4 = store.tracking_config?.ga4_id || '';
  const metaPixelId = planStatus.isBusinessActive && isValidMetaPixelId(rawPixel) ? rawPixel.trim() : null;
  const ga4Id = planStatus.isBusinessActive && isValidGa4Id(rawGa4) ? rawGa4.trim().toUpperCase() : null;

  // Extract unique categories (case-insensitive deduplication)
  const categoryMap = new Map<string, string>();
  products.forEach((p) => {
    const raw = (p.category || 'General').trim();
    const key = raw.toLowerCase();
    if (!categoryMap.has(key)) {
      categoryMap.set(key, raw.charAt(0).toUpperCase() + raw.slice(1));
    }
  });
  const categories = ['All', ...Array.from(categoryMap.values())];

  // Filter products based on selected category, search query, and veg-only toggle
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    if (
      selectedCategory !== 'All' &&
      (p.category || 'General').trim().toLowerCase() !== selectedCategory.toLowerCase()
    ) {
      return false;
    }
    if (isFood && vegOnly && p.dietary_type !== 'veg') {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${p.name} ${p.description || ''} ${p.category}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  // Non-blocking page_view telemetry on initial load
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        const payload = JSON.stringify({
          storeId: store.id,
          eventType: 'page_view',
          meta: { businessType: store.business_type },
        });
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/events', blob);
      } catch (err) {
        console.warn('page_view beacon failed:', err);
      }
    }
  }, [store.id, store.business_type]);

  const handleAddToCart = (product: Product, variant?: ProductVariant) => {
    const itemPrice = variant ? variant.price : product.price;
    if (typeof window !== 'undefined') {
      const w = window as unknown as {
        fbq?: (...args: unknown[]) => void;
        gtag?: (...args: unknown[]) => void;
      };
      if (metaPixelId && typeof w.fbq === 'function') {
        w.fbq('track', 'AddToCart', {
          content_name: product.name,
          value: itemPrice,
          currency: 'INR',
        });
      }
      if (ga4Id && typeof w.gtag === 'function') {
        w.gtag('event', 'add_to_cart', {
          currency: 'INR',
          value: itemPrice,
          items: [{ item_id: product.id, item_name: product.name, price: itemPrice }],
        });
      }
    }

    setCart((prev) => {
      const variantLabel = variant?.label;
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.selectedVariant?.label === variantLabel
      );

      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          price: variant ? variant.price : product.price,
          quantity: 1,
          selectedVariant: variant || null,
          dietaryType: product.dietary_type,
          durationMins: product.duration_mins,
        },
      ];
    });
  };

  const handleUpdateQuantity = (
    productId: string,
    variantLabel: string | undefined,
    delta: number
  ) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.productId === productId && item.selectedVariant?.label === variantLabel) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartValue = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activeTheme = STORE_THEMES[store.theme_id || 'warm_editorial'] || STORE_THEMES.warm_editorial;
  const activeLayout = resolveStoreLayout(store.layout_mode, store.business_type);
  const featuredProducts = products.filter(
    (p) => p.is_featured && p.is_available && !p.is_sold_out
  );

  return (
    <div
      className="min-h-dvh w-full bg-store-bg text-store-text flex flex-col relative"
      style={
        {
          ...activeTheme.cssVars,
          '--store-accent': accent,
        } as React.CSSProperties
      }
    >
      {/* Top Announcement / Promo Bar */}
      {store.promo_banner && (
        <div
          className="px-4 py-2 text-center text-xs font-bold text-white leading-snug"
          style={{ backgroundColor: accent }}
        >
          {store.promo_banner}
        </div>
      )}

      {/* Desktop E-Commerce Top Navbar */}
      <nav className="hidden md:block sticky top-0 z-30 h-14 bg-store-surface/95 backdrop-blur-md border-b border-store-border">
        <div className="max-w-6xl mx-auto h-full px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-xl text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden relative"
              style={{ backgroundColor: accent }}
            >
              {store.logo_url ? (
                <Image src={store.logo_url} alt={store.name} fill sizes="32px" className="object-cover" />
              ) : (
                store.name.charAt(0).toUpperCase()
              )}
            </span>
            <span className="font-bold text-sm text-store-text truncate">{store.name}</span>
          </div>

          {products.length > 0 && (
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-store-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder={isService ? 'Search services...' : 'Search products...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-1.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/70 focus:outline-none focus:border-store-border-strong"
                style={{ fontSize: '16px' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-store-muted hover:text-store-text"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={`/${store.slug}/track`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-store-surface-warm border border-store-border text-xs font-bold text-store-text hover:border-store-border-strong transition-colors"
            >
              <PackageSearch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Track Order</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-white text-xs font-bold shadow-xs hover:opacity-95 active:scale-95 transition-all"
              style={{ backgroundColor: accent }}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                {totalCartCount > 0
                  ? `${totalCartCount} • ₹${Number(totalCartValue).toLocaleString('en-IN')}`
                  : isService
                  ? 'Booking'
                  : 'Bag (0)'}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Store Header */}
      <StoreHeader store={store} />

      {/* Store Paused Banner */}
      {isPaused && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-start gap-2 text-xs text-amber-900">
            <PauseCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-medium leading-relaxed">{pauseNote}</p>
          </div>
        </div>
      )}

      {/* Sticky Category Bar */}
      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        showVegToggle={isFood}
        vegOnly={vegOnly}
        onToggleVegOnly={() => setVegOnly(!vegOnly)}
      />

      {/* Mobile Search Bar (desktop uses top navbar search) */}
      {products.length > 0 && (
        <div className="md:hidden max-w-6xl w-full mx-auto px-4 pt-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-store-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={isService ? 'Search services...' : 'Search menu or products...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 bg-store-surface border border-store-border rounded-xl text-store-text placeholder:text-store-muted/70 focus:outline-none focus:border-store-border-strong"
              style={{ fontSize: '16px' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-store-muted hover:text-store-text"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Featured Picks Spotlight */}
      {featuredProducts.length > 0 && selectedCategory === 'All' && !normalizedQuery && (
        <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-store-muted">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Featured Picks</span>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {featuredProducts.map((fp) => {
              const fpPrice = fp.variants?.[0]?.price ?? fp.price;
              return (
                <button
                  key={fp.id}
                  type="button"
                  onClick={() => {
                    setQuickViewProduct(fp);
                    setQuickViewVariant(fp.variants?.[0]);
                    setActivePhotoIndex(0);
                  }}
                  className="w-40 sm:w-48 shrink-0 rounded-2xl bg-store-surface border border-store-border shadow-store-card overflow-hidden text-left hover:border-store-border-strong transition-all"
                >
                  <div className="relative w-full h-28 sm:h-32 bg-store-surface-warm">
                    {fp.image_url ? (
                      <Image
                        src={fp.image_url}
                        alt={fp.name}
                        fill
                        sizes="192px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-store-muted/35">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-bold text-store-text truncate">{fp.name}</div>
                    <div className="font-price text-xs font-extrabold text-store-text mt-0.5">
                      ₹{Number(fpPrice).toLocaleString('en-IN')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Products Feed (Responsive Multi-Column E-Commerce Grid) */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-store-muted">
            <p className="text-sm font-semibold">
              {normalizedQuery ? `No results for "${searchQuery}"` : 'No products found in this category.'}
            </p>
            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-bold text-store-accent underline mr-3"
              >
                Clear search
              </button>
            )}
            {vegOnly && (
              <button
                type="button"
                onClick={() => setVegOnly(false)}
                className="mt-2 text-xs font-bold text-store-accent underline"
              >
                Disable Veg Only filter
              </button>
            )}
          </div>
        ) : (
          <div
            className={
              activeLayout === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4'
                : 'grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4'
            }
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                businessType={store.business_type}
                accentColor={accent}
                layout={activeLayout}
                cartItems={cart}
                allProducts={products}
                onAddToCart={handleAddToCart}
                onUpdateQuantity={handleUpdateQuantity}
                onOpenQuickView={(p) => {
                  setQuickViewProduct(p);
                  setQuickViewVariant(p.variants?.[0]);
                  setActivePhotoIndex(0);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Mobile Floating Bottom Bag Sticky Bar */}
      {totalCartCount > 0 && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-4 pointer-events-none">
          <div className="max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="pointer-events-auto w-full py-3.5 px-5 rounded-2xl text-white font-bold text-sm flex items-center justify-between shadow-store-float active:scale-[0.985] transition-all"
              style={{ backgroundColor: accent }}
            >
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-2 bg-white text-store-text text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {totalCartCount}
                  </span>
                </div>
                <span>View {store.business_type === 'service' ? 'Booking' : 'Bag'}</span>
              </div>

              <span className="font-price font-bold text-base">
                ₹{Number(totalCartValue).toLocaleString('en-IN')} →
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Seller WhatsApp Inquiry Button */}
      <a
        href={`https://api.whatsapp.com/send?phone=${normalizeIndianPhone(
          store.whatsapp_number
        )}&text=${encodeURIComponent(
          `Hi ${store.name}, I have a quick question about your store...`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ask ${store.name} a question on WhatsApp`}
        className={`fixed right-4 md:right-6 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-whatsapp hover:bg-whatsapp-hover text-white font-bold text-xs shadow-store-float transition-all active:scale-95 ${
          totalCartCount > 0 ? 'bottom-20 md:bottom-6' : 'bottom-5 md:bottom-6'
        }`}
      >
        <MessageCircle className="w-4 h-4 fill-white text-white" aria-hidden="true" />
        <span>Ask on WhatsApp</span>
      </a>

      {/* Slide-Over Bag & Booking Drawer */}
      <BagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        store={store}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={() => setCart([])}
      />

      {/* Direct Product Quick-View Modal (?item=<id>) */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fixed inset-0" onClick={() => setQuickViewProduct(null)} />
          <div className="relative z-10 w-full max-w-md max-h-[85dvh] bg-store-surface rounded-t-mobile-drawer sm:rounded-2xl shadow-store-drawer flex flex-col overflow-hidden pb-safe">
            <div className="flex items-center justify-between px-4 py-3 border-b border-store-border">
              <span className="text-xs font-bold uppercase tracking-wider text-store-muted">
                {quickViewProduct.category}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const url = `${window.location.origin}/${store.slug}?item=${quickViewProduct.id}`;
                    const ok = await copyTextSafe(url);
                    if (ok) {
                      setItemLinkCopied(true);
                      setTimeout(() => setItemLinkCopied(false), 2000);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-store-bg border border-store-border text-[11px] font-bold text-store-text"
                >
                  {itemLinkCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Copied Link</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3 h-3" />
                      <span>Share Item</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(null)}
                  aria-label="Close item details"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-store-muted hover:bg-store-surface-warm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {(() => {
                const gallery = Array.from(
                  new Set(
                    [quickViewProduct.image_url, ...(quickViewProduct.gallery_urls || [])].filter(
                      Boolean
                    )
                  )
                ) as string[];
                if (gallery.length === 0) return null;
                const safeIdx = Math.min(activePhotoIndex, gallery.length - 1);
                return (
                  <div className="space-y-2">
                    <div className="relative w-full h-60 rounded-2xl overflow-hidden bg-store-surface-warm border border-store-border">
                      <Image
                        src={gallery[safeIdx]}
                        alt={`${quickViewProduct.name} photo ${safeIdx + 1}`}
                        fill
                        sizes="420px"
                        className="object-cover"
                      />
                      {gallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label="Previous photo"
                            onClick={() =>
                              setActivePhotoIndex(
                                (safeIdx - 1 + gallery.length) % gallery.length
                              )
                            }
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next photo"
                            onClick={() =>
                              setActivePhotoIndex((safeIdx + 1) % gallery.length)
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 px-2 py-1 rounded-full bg-black/45">
                            {gallery.map((_, idx) => (
                              <button
                                key={idx}
                                type="button"
                                aria-label={`Photo ${idx + 1}`}
                                onClick={() => setActivePhotoIndex(idx)}
                                className={`w-1.5 h-1.5 rounded-full transition-all ${
                                  idx === safeIdx ? 'bg-white w-3' : 'bg-white/50'
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-2">
                {quickViewProduct.is_sold_out ? (
                  <span className="inline-flex items-center text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    Sold Out
                  </span>
                ) : (
                  quickViewProduct.urgency_tag && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                      <Flame className="w-3 h-3 fill-orange-500 text-orange-600" />
                      {quickViewProduct.urgency_tag}
                    </span>
                  )
                )}
                <h2 className="font-bold text-lg text-store-text leading-snug">
                  {quickViewProduct.name}
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-price font-extrabold text-xl text-store-text">
                    ₹
                    {Number(
                      quickViewVariant ? quickViewVariant.price : quickViewProduct.price
                    ).toLocaleString('en-IN')}
                  </span>
                  {quickViewProduct.compare_at_price &&
                    quickViewProduct.compare_at_price >
                      (quickViewVariant ? quickViewVariant.price : quickViewProduct.price) && (
                      <span className="font-price text-sm line-through text-store-muted">
                        ₹{Number(quickViewProduct.compare_at_price).toLocaleString('en-IN')}
                      </span>
                    )}
                </div>
                {quickViewProduct.description && (
                  <p className="text-xs sm:text-sm text-store-muted leading-relaxed">
                    {quickViewProduct.description}
                  </p>
                )}
              </div>

              {quickViewProduct.variants && quickViewProduct.variants.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-store-muted">
                    Select Option
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.variants.map((v) => (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setQuickViewVariant(v)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          quickViewVariant?.label === v.label
                            ? 'bg-store-text text-white border-store-text'
                            : 'bg-store-bg text-store-text border-store-border'
                        }`}
                      >
                        {v.label} • ₹{v.price}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-store-border bg-store-surface">
              <button
                type="button"
                disabled={Boolean(quickViewProduct.is_sold_out)}
                onClick={() => {
                  handleAddToCart(quickViewProduct, quickViewVariant);
                  setQuickViewProduct(null);
                  setIsBagOpen(true);
                }}
                className="w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.985] transition-all disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed"
                style={quickViewProduct.is_sold_out ? undefined : { backgroundColor: accent }}
              >
                {quickViewProduct.is_sold_out ? (
                  <span>Currently Sold Out</span>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>
                      Add to {store.business_type === 'service' ? 'Booking' : 'Bag'} — ₹
                      {Number(
                        quickViewVariant ? quickViewVariant.price : quickViewProduct.price
                      ).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="py-6 px-4 text-center border-t border-store-border text-xs text-store-muted mt-auto">
        <p className="font-medium">
          {store.name} • {store.city || 'India'}
        </p>
        {!planStatus.isProActive && (
          <p className="mt-1 text-[11px] text-store-muted/70">
            Powered by{' '}
            <a
              href="/"
              className="font-bold text-store-text hover:underline"
            >
              VyapLink
            </a>
          </p>
        )}
      </footer>

      {/* Business Tier: Meta Pixel */}
      {metaPixelId && (
        <Script id={`meta-pixel-${store.id}`} strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}

      {/* Business Tier: Google Analytics 4 */}
      {ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id={`ga4-${store.id}`} strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`}
          </Script>
        </>
      )}
    </div>
  );
}
