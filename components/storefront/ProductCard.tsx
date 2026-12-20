'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product, BusinessType, ProductVariant, CartItem } from '@/lib/types';
import { FssaiBadge } from './FssaiBadge';
import { Plus, Minus, Clock, Flame, Check, ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  businessType: BusinessType;
  accentColor: string;
  layout?: 'grid' | 'list';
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
  layout = 'list',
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

  const renderCta = (compact = false) => {
    if (isSoldOut) {
      return (
        <button
          type="button"
          disabled
          className={`inline-flex items-center justify-center rounded-pill bg-store-surface-warm text-store-muted font-bold cursor-not-allowed shrink-0 ${
            compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
          }`}
        >
          Sold Out
        </button>
      );
    }

    if (currentQty > 0 && onUpdateQuantity) {
      return (
        <div
          className="inline-flex items-center rounded-pill border text-white shadow-xs overflow-hidden shrink-0"
          style={{ backgroundColor: accentColor, borderColor: accentColor }}
        >
          <button
            type="button"
            aria-label={`Remove one ${product.name}`}
            onClick={() => onUpdateQuantity(product.id, selectedVariant?.label, -1)}
            className={`${compact ? 'px-2 py-1' : 'px-2.5 py-1.5'} hover:bg-black/10 active:scale-95 transition-all`}
          >
            <Minus className="w-3 h-3" aria-hidden="true" />
          </button>
          <span className="font-price font-bold text-xs px-1 min-w-[18px] text-center">
            {currentQty}
          </span>
          <button
            type="button"
            aria-label={`Add one more ${product.name}`}
            onClick={() => onUpdateQuantity(product.id, selectedVariant?.label, 1)}
            className={`${compact ? 'px-2 py-1' : 'px-2.5 py-1.5'} hover:bg-black/10 active:scale-95 transition-all`}
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onAddToCart(product, selectedVariant)}
        className={`inline-flex items-center gap-1 font-bold rounded-pill text-white transition-all active:scale-95 shadow-xs shrink-0 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
        style={{ backgroundColor: accentColor }}
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{isService ? 'Book' : 'Add'}</span>
      </button>
    );
  };

  if (layout === 'grid') {
    return (
      <div className="group flex flex-col bg-store-surface rounded-2xl border border-store-border shadow-store-card overflow-hidden transition-all hover:border-store-border-strong">
        {/* Top Square Image */}
        <button
          type="button"
          onClick={() => onOpenQuickView?.(product)}
          aria-label={`View ${product.name}`}
          className="relative w-full aspect-square bg-store-surface-warm overflow-hidden cursor-pointer"
        >
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="220px"
              className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                isSoldOut ? 'opacity-55 grayscale-[35%]' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-store-muted/35">
              <ShoppingBag className="w-8 h-8" aria-hidden="true" />
            </div>
          )}

          {/* Top-Left Overlay Badge */}
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {isSoldOut ? (
              <span className="px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold uppercase">
                Sold Out
              </span>
            ) : (
              <>
                {product.urgency_tag && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-600 text-white text-[9px] font-bold shadow-xs">
                    <Flame className="w-2.5 h-2.5 fill-white" aria-hidden="true" />
                    {product.urgency_tag}
                  </span>
                )}
                {discountPct >= 5 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold">
                    {discountPct}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          {photoCount > 1 && (
            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold">
              1/{photoCount}
            </span>
          )}
        </button>

        {/* Grid Body */}
        <div className="p-3 flex-1 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              {isFood && product.dietary_type && (
                <FssaiBadge isVeg={product.dietary_type === 'veg'} />
              )}
              <span className="text-[10px] font-medium text-store-muted truncate">
                {product.category}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuickView?.(product)}
              className="text-left font-semibold text-xs sm:text-sm leading-snug text-store-text line-clamp-2 hover:underline"
            >
              {product.name}
            </button>

            {hasVariants && (
              <div className="flex gap-1 mt-2 flex-wrap">
                {product.variants.slice(0, 3).map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border transition-all ${
                      selectedVariant?.label === v.label
                        ? 'border-store-text bg-store-text text-white'
                        : 'border-store-border bg-store-surface-warm text-store-muted'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-1">
            <div className="min-w-0">
              <span className="font-price font-bold text-sm sm:text-base text-store-text block">
                ₹{Number(displayPrice).toLocaleString('en-IN')}
              </span>
              {product.compare_at_price && product.compare_at_price > displayPrice && (
                <span className="font-price text-[10px] line-through text-store-muted block">
                  ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {renderCta(true)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative bg-store-surface rounded-2xl border border-store-border shadow-store-card overflow-hidden transition-all">
      <div className="flex gap-3.5 p-3.5">
        {/* Product Information */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              {isFood && product.dietary_type && (
                <FssaiBadge isVeg={product.dietary_type === 'veg'} />
              )}
              {isSoldOut && (
                <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-store-surface-warm text-store-muted border border-store-border">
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

          <div className="flex items-center justify-between gap-2 mt-3 pt-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-price font-bold text-base text-store-text">
                ₹{Number(displayPrice).toLocaleString('en-IN')}
              </span>
              {product.compare_at_price && product.compare_at_price > displayPrice && (
                <span className="font-price text-xs line-through text-store-muted">
                  ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
                </span>
              )}
              {discountPct >= 5 && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  {discountPct}% OFF
                </span>
              )}
            </div>

            {renderCta(false)}
          </div>
        </div>

        {/* Product Image Thumbnail */}
        <button
          type="button"
          onClick={() => onOpenQuickView?.(product)}
          aria-label={`View ${product.name}`}
          className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden bg-store-surface-warm border border-store-border/60 cursor-pointer flex items-center justify-center"
        >
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="112px"
              className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                isSoldOut ? 'opacity-55 grayscale-[35%]' : ''
              }`}
            />
          ) : (
            <ShoppingBag className="w-6 h-6 text-store-muted/35" aria-hidden="true" />
          )}
          {photoCount > 1 && (
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
              1/{photoCount}
            </span>
          )}
        </button>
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
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-store-surface border border-store-border text-[11px] font-semibold text-store-text hover:border-store-accent active:scale-95 transition-all"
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
