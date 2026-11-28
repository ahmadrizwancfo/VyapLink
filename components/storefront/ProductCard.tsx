'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product, BusinessType, ProductVariant } from '@/lib/types';
import { FssaiBadge } from './FssaiBadge';
import { Plus, Check, Clock } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  businessType: BusinessType;
  accentColor: string;
  onAddToCart: (product: Product, variant?: ProductVariant) => void;
}

export function ProductCard({
  product,
  businessType,
  accentColor,
  onAddToCart,
}: ProductCardProps) {
  const hasVariants = product.variants && product.variants.length > 0;
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    hasVariants ? product.variants[0] : undefined
  );
  const [addedAnimation, setAddedAnimation] = useState(false);

  const displayPrice = selectedVariant ? selectedVariant.price : product.price;

  const handleAdd = () => {
    onAddToCart(product, selectedVariant);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 900);
  };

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
        <div className="flex items-baseline justify-between mt-3 pt-1">
          <div className="flex items-baseline gap-1.5">
            <span className="font-price font-bold text-base text-store-text">
              ₹{Number(displayPrice).toLocaleString('en-IN')}
            </span>
            {product.compare_at_price && product.compare_at_price > displayPrice && (
              <span className="text-xs text-store-muted line-through">
                ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-pill transition-all active:scale-95 shadow-xs ${
              addedAnimation
                ? 'bg-emerald-600 text-white'
                : 'text-white'
            }`}
            style={{ backgroundColor: addedAnimation ? '#059669' : accentColor }}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{isService ? 'Book' : 'Add'}</span>
              </>
            )}
          </button>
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
