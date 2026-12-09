'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product, BusinessType, ProductVariant, CartItem } from '@/lib/types';
import { FssaiBadge } from './FssaiBadge';
import { Plus, Minus, Clock, Flame, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  businessType: BusinessType;
  accentColor: string;
  cartItems?: CartItem[];
  allProducts?: Product[];
  onAddToCart: (product: Product, variant?: ProductVariant) => void;
  onUpdateQuantity?: (productId: string, variantLabel: string | undefined, delta: number) => void;
  onOpenQuickView?: (product: Product) => void;
}

export function ProductCard({
  product,
  businessType,
  accentColor,
  cartItems = [],
  allProducts = [],
  onAddToCart,
  onUpdateQuantity,
  onOpenQuickView,
}: ProductCardProps) {
  const hasVariants = product.variants && product.variants.length > 0;
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    hasVariants ? product.variants[0] : undefined
  );

  const displayPrice = selectedVariant ? selectedVariant.price : product.price;
  const discountPct =
    product.compare_at_price && product.compare_at_price > displayPrice
      ? Math.round(((product.compare_at_price - displayPrice) / product.compare_at_price) * 100)
      : 0;

  const activeCartItem = cartItems.find(
    (item) =>
      item.productId === product.id &&
      item.selectedVariant?.label === selectedVariant?.label
  );
  const currentQty = activeCartItem?.quantity || 0;

  const isService = businessType === 'service';
  const isFood = businessType === 'food';
  const isSoldOut = Boolean(product.is_sold_out);
  const photoCount = Array.from(
    new Set([product.image_url, ...(product.gallery_urls || [])].filter(Boolean))
  ).length;

  const upsellItems = (product.upsell_product_ids || [])
    .map((id) =>
      allProducts.find(
        (p) => p.id === id && p.is_available && !p.is_sold_out && p.id !== product.id
      )
    )
    .filter((p): p is Product => Boolean(p))
    .slice(0, 2);

  return (
    <div className="group relative bg-store-surface rounded-mobile-card border border-store-border shadow-store-card overflow-hidden transition-all">
      <div className="flex gap-3.5 p-3.5">
        {/* Product Information */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            {/* Metadata badges */}
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              {isFood && product.dietary_type && (
                <FssaiBadge isVeg={product.dietary_type === 'veg'} />
              )}
              {isSoldOut && (
                <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  Sold Out
                </span>
              )}
              {!isSoldOut && product.urgency_tag && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                  <Flame className="w-2.5 h-2.5 fill-orange-500 text-orange-600" aria-hidden="true" />
                  {product.urgency_tag}
                </span>
              )}
            {isService && product.duration_mins && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-store-muted bg-store-surface-warm px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3" />
                {product.duration_mins} mins
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenQuickView?.(product)}
            className="text-left font-semibold text-sm leading-snug text-store-text hover:underline focus:outline-none"
          >
            {product.name}
          </button>

          {product.description && (
            <p className="text-xs text-store-muted line-clamp-2 mt-1 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Variant Selector Pills */}
          {hasVariants && (
            <div className="flex gap-1.5 mt-2.5 flex-wrap">
              {product.variants.map((v) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-all ${
                    selectedVariant?.label === v.label
                      ? 'border-store-text bg-store-text text-white shadow-xs'
                      : 'border-store-border bg-store-surface-warm text-store-muted hover:border-store-border-strong'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & CTA */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-price font-bold text-base text-store-text">
              ₹{Number(displayPrice).toLocaleString('en-IN')}
            </span>
            {product.compare_at_price && product.compare_at_price > displayPrice && (
              <span className="text-xs text-store-muted line-through">
                ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
              </span>
            )}
            {discountPct >= 5 && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                {discountPct}% OFF
              </span>
            )}
          </div>

          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-pill bg-slate-200 text-slate-600 cursor-not-allowed shrink-0"
            >
              Sold Out
            </button>
          ) : currentQty > 0 && onUpdateQuantity ? (
            <div
              className="inline-flex items-center rounded-pill border text-white shadow-xs overflow-hidden shrink-0"
              style={{ backgroundColor: accentColor, borderColor: accentColor }}
            >
              <button
                type="button"
                aria-label={`Remove one ${product.name}`}
                onClick={() => onUpdateQuantity(product.id, selectedVariant?.label, -1)}
                className="px-2.5 py-1.5 hover:bg-black/10 active:scale-95 transition-all"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-price font-bold text-xs px-1.5 min-w-[20px] text-center">
                {currentQty}
              </span>
              <button
                type="button"
                aria-label={`Add one more ${product.name}`}
                onClick={() => onUpdateQuantity(product.id, selectedVariant?.label, 1)}
                className="px-2.5 py-1.5 hover:bg-black/10 active:scale-95 transition-all"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(product, selectedVariant)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-pill text-white transition-all active:scale-95 shadow-xs shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isService ? 'Book' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Image Thumbnail */}
      {product.image_url && (
        <button
          type="button"
          onClick={() => onOpenQuickView?.(product)}
          aria-label={`View ${product.name}`}
          className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-store-surface-warm border border-store-border/60 cursor-pointer"
        >
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="96px"
            className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
              isSoldOut ? 'opacity-60 grayscale-[30%]' : ''
            }`}
          />
          {photoCount > 1 && (
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
              1/{photoCount}
            </span>
          )}
        </button>
      )}
      </div>

      {/* Frequently Bought Together Upsells */}
      {upsellItems.length > 0 && (
        <div className="px-3.5 py-2.5 bg-store-surface-warm/70 border-t border-store-border/70 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-store-muted">
            Frequently Bought Together
          </p>
          <div className="flex flex-wrap gap-2">
            {upsellItems.map((upsell) => {
              const upsellVariant = upsell.variants?.[0];
              const upsellPrice = upsellVariant ? upsellVariant.price : upsell.price;
              const inBag = cartItems.some((item) => item.productId === upsell.id);
              return (
                <button
                  key={upsell.id}
                  type="button"
                  onClick={() => onAddToCart(upsell, upsellVariant)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-store-border text-[11px] font-semibold text-store-text hover:border-store-accent active:scale-95 transition-all"
                >
                  <span className="truncate max-w-[140px]">{upsell.name}</span>
                  <span className="font-price font-bold text-store-muted">₹{upsellPrice}</span>
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    {inBag ? (
                      <>
                        <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-2.5 h-2.5" aria-hidden="true" />
                        Add
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
