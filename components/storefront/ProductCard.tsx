'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product, BusinessType, ProductVariant, CartItem } from '@/lib/types';
import { FssaiBadge } from './FssaiBadge';
import { Plus, Minus, Clock } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  businessType: BusinessType;
  accentColor: string;
  cartItems?: CartItem[];
  onAddToCart: (product: Product, variant?: ProductVariant) => void;
  onUpdateQuantity?: (productId: string, variantLabel: string | undefined, delta: number) => void;
}

export function ProductCard({
  product,
  businessType,
  accentColor,
  cartItems = [],
  onAddToCart,
  onUpdateQuantity,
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

  return (
    <div className="group relative flex gap-3.5 p-3.5 bg-store-surface rounded-mobile-card border border-store-border shadow-store-card transition-all">
      {/* Product Information */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          {/* Metadata badges */}
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            {isFood && product.dietary_type && (
              <FssaiBadge isVeg={product.dietary_type === 'veg'} />
            )}
            {isService && product.duration_mins && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-store-muted bg-store-surface-warm px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3" />
                {product.duration_mins} mins
              </span>
            )}
          </div>

          <h3 className="font-semibold text-sm leading-snug text-store-text">
            {product.name}
          </h3>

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

          {currentQty > 0 && onUpdateQuantity ? (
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
        <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-store-surface-warm border border-store-border/60">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="96px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
    </div>
  );
}
