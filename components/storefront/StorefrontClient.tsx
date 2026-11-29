'use client';

import { useState, useEffect } from 'react';
import { Store, Product, CartItem, ProductVariant } from '@/lib/types';
import { StoreHeader } from './StoreHeader';
import { CategoryBar } from './CategoryBar';
import { ProductCard } from './ProductCard';
import { BagDrawer } from './BagDrawer';
import { ShoppingBag } from 'lucide-react';

interface StorefrontClientProps {
  store: Store;
  products: Product[];
}

export function StorefrontClient({ store, products }: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);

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
  const accent = store.accent_color || '#DC4405';

  // Extract unique categories
  const rawCategories = Array.from(new Set(products.map((p) => p.category)));
  const categories = ['All', ...rawCategories];

  // Filter products based on selected category and veg-only toggle
  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== 'All' && p.category !== selectedCategory) {
      return false;
    }
    if (isFood && vegOnly && p.dietary_type !== 'veg') {
      return false;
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

  return (
    <div className="min-h-dvh max-w-md mx-auto bg-store-bg text-store-text flex flex-col relative shadow-xl">
      {/* Store Header */}
      <StoreHeader store={store} />

      {/* Sticky Category Bar */}
      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        showVegToggle={isFood}
        vegOnly={vegOnly}
        onToggleVegOnly={() => setVegOnly(!vegOnly)}
      />

      {/* Products Feed */}
      <main className="flex-1 p-4 space-y-3.5 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-store-muted">
            <p className="text-sm font-semibold">No products found in this category.</p>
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
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              businessType={store.business_type}
              accentColor={accent}
              onAddToCart={handleAddToCart}
            />
          ))
        )}
      </main>

      {/* Floating Bottom Bag Sticky Bar */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-4 pointer-events-none">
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

      {/* Slide-Over Bag & Booking Drawer */}
      <BagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        store={store}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={() => setCart([])}
      />

      {/* Footer Branding */}
      <footer className="py-6 px-4 text-center border-t border-store-border text-xs text-store-muted mt-auto">
        <p className="font-medium">
          {store.name} • {store.city || 'India'}
        </p>
        <p className="mt-1 text-[11px] text-store-muted/70">
          Powered by{' '}
          <a
            href="/"
            className="font-bold text-store-text hover:underline"
          >
            VyapLink
          </a>
        </p>
      </footer>
    </div>
  );
}
