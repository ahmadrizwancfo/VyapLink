# VyapLink Mobile Design System — Global Master Specification
**Project:** VyapLink ("One link. One shop.")  
**Document:** `design-system/vyaplink/MASTER.md`  
**Status:** LOCKED & CANONICAL (Source of Truth)  
**Target Platforms:** Next.js 15+ (App Router), Tailwind CSS v3.4+, Radix UI / shadcn/ui primitives  
**Primary Display Target:** 375px–430px Mobile In-App WebViews (Instagram iOS `WKWebView` & Android Chrome `WebView`)  
**Secondary Display Target:** Mobile & Desktop Browsers (Responsive PWA / Admin / Dashboard)  

---

## 1. Design System Overview & Core Philosophy

VyapLink operates on a deliberate **Dual-Personality System**:

```
                         ┌───────────────────────────────────────────┐
                         │       VyapLink Design System (v1)         │
                         └─────────────────────┬─────────────────────┘
                                               │
             ┌─────────────────────────────────┴─────────────────────────────────┐
             ▼                                                                   ▼
┌────────────────────────────────────────┐          ┌────────────────────────────────────────┐
│     SURFACE A: Public Storefront       │          │       SURFACE B: Seller Operating      │
│          vyaplink.in/[slug]            │          │    /dashboard, /claim/[token], /admin  │
├────────────────────────────────────────┤          ├────────────────────────────────────────┤
│ • Warm, tactile, organic, artisanal    │          │ • Linear & modern fintech inspired     │
│ • Optimized for Instagram in-app brows │          │ • High-contrast, dense, scannable      │
│ • Trust-building boutique & food feel  │          │ • Thumb-friendly mobile bottom nav     │
│ • Zero buyer login, zero distraction   │          │ • 14-day Pro countdown, real-time KPIs │
│ • FSSAI dots, dynamic store accent     │          │ • 6-digit OTP boxes, quick product togg│
└────────────────────────────────────────┘          └────────────────────────────────────────┘
```

### 1.1 The Golden Rules of VyapLink UI
1. **The Instagram WebView First Principle:** 90%+ of buyer sessions open inside Instagram DM / Bio WebViews. If a component fails or jumps when Instagram's bottom toolbar collapses, or if an input triggers iOS auto-zoom, it is treated as a P0 blocker.
2. **Zero Buyer Friction:** No accounts, no password fields, no checkout stepper pages. The cart is an inline drawer; checkout is a single tap to WhatsApp.
3. **Indian Commerce Ergonomics:** The Rupee symbol (`₹`) is a first-class citizen with baseline-aligned tabular typography. FSSAI Veg/Non-Veg indicators strictly match legal geometry (square border + solid circle/triangle). Delivery dates and time slots reflect Indian fulfillment customs.

---

## 2. Foundational Design Tokens

### 2.1 Color Tokens & Theming System

VyapLink uses CSS custom properties defined in HSL to enable dynamic merchant accent theming while keeping core semantic tokens strictly predictable.

```css
/* ==========================================================================
   VYAPLINK GLOBAL CSS TOKENS (app/globals.css)
   ========================================================================== */

:root {
  /* ------------------------------------------------------------------------
     SURFACE A: STOREFRONT BASE (Warm Boutique & Artisanal Food Palette)
     ------------------------------------------------------------------------ */
  --store-bg: 36 33% 97%;             /* #FBF9F5: Warm Linen / Cardamom Cream */
  --store-surface: 0 0% 100%;         /* #FFFFFF: Pure Card White */
  --store-surface-warm: 38 25% 94%;    /* #F5F1E8: Warm Section Tile */
  --store-text: 24 10% 10%;           /* #1C1917: Rich Espresso Charcoal (High Contrast) */
  --store-muted: 24 6% 45%;           /* #78716C: Warm Stone Grey */
  --store-border: 33 20% 90%;         /* #EFECE6: Subtle Warm Border */
  --store-border-strong: 33 15% 82%;  /* #D8D3CA: Interactive Border */

  /* Merchant Dynamic Brand Accent (Customizable per store, default = Warm Amber/Terracotta) */
  --store-accent: 24 95% 45%;         /* #DC4405: Artisanal Terracotta/Amber */
  --store-accent-contrast: 0 0% 100%; /* #FFFFFF: White on Accent */
  --store-accent-soft: 24 90% 95%;    /* #FFF3ED: Soft Accent Tint for Pills */

  /* Indian Food Commerce (FSSAI Certified Standards) */
  --fssai-veg: 142 76% 36%;           /* #15803D: FSSAI Green */
  --fssai-veg-bg: 142 70% 96%;        /* #F0FDF4: FSSAI Green Tint */
  --fssai-nonveg: 0 72% 45%;          /* #B91C1C: FSSAI Brown/Red */
  --fssai-nonveg-bg: 0 80% 97%;       /* #FEF2F2: FSSAI Red Tint */

  /* ------------------------------------------------------------------------
     SURFACE B: SELLER OPERATING SYSTEM & ADMIN (High-Contrast Clean SaaS)
     ------------------------------------------------------------------------ */
  --dash-bg: 220 20% 98%;             /* #F8FAFC: Slate 50 */
  --dash-card: 0 0% 100%;             /* #FFFFFF: Solid White */
  --dash-text: 222 47% 11%;           /* #0F172A: Slate 900 */
  --dash-muted: 215 16% 47%;          /* #64748B: Slate 500 */
  --dash-border: 214 32% 91%;         /* #E2E8F0: Slate 200 */
  --dash-primary: 238 84% 67%;        /* #6366F1: Modern Indigo */
  --dash-primary-hover: 238 84% 59%;  /* #4F46E5: Indigo 600 */
  --dash-success: 158 64% 42%;        /* #10B981: Emerald 500 (WhatsApp Conversion) */
  --dash-warning: 38 92% 50%;         /* #F59E0B: Amber 500 (Trial Urgency) */
  --dash-destructive: 0 84% 60%;      /* #EF4444: Red 500 */

  /* WhatsApp Brand Anchor */
  --brand-whatsapp: 142 70% 45%;      /* #25D366: WhatsApp Verified Green */
  --brand-whatsapp-hover: 142 72% 38%;/* #1EBE5D: WhatsApp Darker */

  /* Elevation Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-card: 0 1px 3px 0 rgb(28 25 23 / 0.06), 0 1px 2px -1px rgb(28 25 23 / 0.04);
  --shadow-float: 0 10px 25px -3px rgb(28 25 23 / 0.12), 0 4px 6px -4px rgb(28 25 23 / 0.06);
  --shadow-drawer: 0 -8px 30px 0 rgb(0 0 0 / 0.15);
}

/* Dark mode for Seller Dashboard */
.dark {
  --dash-bg: 224 71% 4%;              /* #020617: Slate 950 */
  --dash-card: 222 47% 11%;           /* #0F172A: Slate 900 */
  --dash-text: 210 40% 98%;           /* #F8FAFC: Slate 50 */
  --dash-muted: 215 20% 65%;          /* #94A3B8: Slate 400 */
  --dash-border: 217 33% 18%;         /* #1E293B: Slate 800 */
  --dash-primary: 238 84% 67%;        /* #6366F1: Indigo 500 */
}
```

### 2.2 Typography Scale & Indian Rupee (`₹`) Rendering

```
Scale Name       Size (px)   Line Height   Weight           Tracking    Best Used For
─────────────────────────────────────────────────────────────────────────────────────────────
display-store    24px        1.25          700 (Bold)       -0.02em     Storefront Hero Title
title-section    18px        1.3           600 (Semibold)   -0.01em     Category Headers, Drawers
product-title    16px        1.35          600 (Semibold)    0.00em     Product Card Title
price-inr        16px        1.0           700 (Bold)       -0.01em     ₹ Currency + Amount
body-default     15px        1.45          400 (Regular)     0.00em     Descriptions, Notes
body-sm          13px        1.4           500 (Medium)      0.00em     Lead Time, Badges, Meta
caption          11px        1.3           600 (Semibold)   +0.02em     FSSAI, Variant Tags, Caps
input-mobile     16px        1.5           400/500           0.00em     MANDATORY for all inputs!
```

> [!CRITICAL]
> **Indian Rupee (`₹` U+20B9) Typography Rule:**
> We use **Plus Jakarta Sans** with a system fallback stack (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`). Always use `tabular-nums` for prices so totals and quantities never jitter on counter changes.
> ```css
> .font-price {
>   font-family: var(--font-jakarta), system-ui, sans-serif;
>   font-variant-numeric: tabular-nums;
>   font-feature-settings: "cv02", "cv03", "tnum";
> }
> ```

### 2.3 Viewport Height & Safe Area Tokens

Instagram's browser features dynamic chrome (a URL header and a floating bottom tab bar). To prevent layout clipping:

```css
/* Tailwind Class Equivalents */
.h-webview-screen {
  height: 100dvh; /* Dynamic viewport height */
}

.max-h-webview-drawer {
  max-height: 85dvh;
}

.pb-safe {
  padding-bottom: max(1.25rem, env(safe-area-inset-bottom, 1.25rem));
}

.pt-safe {
  padding-top: max(0.75rem, env(safe-area-inset-top, 0.75rem));
}

.sticky-bottom-bar {
  position: sticky;
  bottom: 0;
  padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
}
```

---

## 3. Tailwind CSS Configuration Extension

Add this configuration into `tailwind.config.ts`:

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        store: {
          bg: 'hsl(var(--store-bg))',
          surface: 'hsl(var(--store-surface))',
          'surface-warm': 'hsl(var(--store-surface-warm))',
          text: 'hsl(var(--store-text))',
          muted: 'hsl(var(--store-muted))',
          border: 'hsl(var(--store-border))',
          'border-strong': 'hsl(var(--store-border-strong))',
          accent: 'hsl(var(--store-accent))',
          'accent-contrast': 'hsl(var(--store-accent-contrast))',
          'accent-soft': 'hsl(var(--store-accent-soft))',
        },
        fssai: {
          veg: 'hsl(var(--fssai-veg))',
          'veg-bg': 'hsl(var(--fssai-veg-bg))',
          nonveg: 'hsl(var(--fssai-nonveg))',
          'nonveg-bg': 'hsl(var(--fssai-nonveg-bg))',
        },
        dash: {
          bg: 'hsl(var(--dash-bg))',
          card: 'hsl(var(--dash-card))',
          text: 'hsl(var(--dash-text))',
          muted: 'hsl(var(--dash-muted))',
          border: 'hsl(var(--dash-border))',
          primary: 'hsl(var(--dash-primary))',
          'primary-hover': 'hsl(var(--dash-primary-hover))',
          success: 'hsl(var(--dash-success))',
          warning: 'hsl(var(--dash-warning))',
          destructive: 'hsl(var(--dash-destructive))',
        },
        whatsapp: {
          DEFAULT: 'hsl(var(--brand-whatsapp))',
          hover: 'hsl(var(--brand-whatsapp-hover))',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      spacing: {
        'safe-bottom': 'max(1rem, env(safe-area-inset-bottom, 1rem))',
        'safe-top': 'max(0.75rem, env(safe-area-inset-top, 0.75rem))',
      },
      height: {
        dvh: '100dvh',
      },
      maxHeight: {
        'drawer-mobile': '85dvh',
      },
      borderRadius: {
        'mobile-card': '14px',
        'mobile-drawer': '24px',
        'pill': '9999px',
      },
      boxShadow: {
        'store-card': 'var(--shadow-card)',
        'store-drawer': 'var(--shadow-drawer)',
        'store-float': 'var(--shadow-float)',
      },
      keyframes: {
        'drawer-slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'toast-slide-down': {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'drawer-slide-up': 'drawer-slide-up 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        'toast-slide-down': 'toast-slide-down 200ms ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 4. Component Architecture — Surface A: Public Storefront (`/[slug]`)

All Storefront UI components are constrained to a mobile viewport container: `max-w-md mx-auto min-h-dvh bg-store-bg text-store-text antialiased`.

### 4.1 FSSAI Certified Veg / Non-Veg Indicator Badges
Compliant with Food Safety & Standards Authority of India (FSSAI) Packaging & Labeling Regulations:

```tsx
// components/storefront/FssaiBadge.tsx
export function FssaiBadge({ isVeg }: { isVeg: boolean }) {
  if (isVeg) {
    return (
      <span 
        className="inline-flex items-center justify-center w-4 h-4 border-[1.5px] border-fssai-veg rounded-[3px] bg-white p-[2px]" 
        title="Pure Vegetarian (FSSAI)"
        aria-label="Vegetarian"
      >
        <span className="w-2 h-2 rounded-full bg-fssai-veg" />
      </span>
    );
  }

  return (
    <span 
      className="inline-flex items-center justify-center w-4 h-4 border-[1.5px] border-fssai-nonveg rounded-[3px] bg-white p-[2px]" 
      title="Non-Vegetarian (FSSAI)"
      aria-label="Non-Vegetarian"
    >
      {/* FSSAI Standard Triangle for Non-Veg */}
      <span className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[7px] border-b-fssai-nonveg" />
    </span>
  );
}
```

### 4.2 Sticky Category Bar & "Veg Only" Filter Chip
Positioned immediately below the store brand hero; sticks smoothly when scrolling through products:

```tsx
// components/storefront/CategoryBar.tsx
'use client';

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  showVegToggle,
  vegOnly,
  onToggleVegOnly,
}: {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  showVegToggle: boolean;
  vegOnly: boolean;
  onToggleVegOnly: () => void;
}) {
  return (
    <div className="sticky top-0 z-20 bg-store-bg/95 backdrop-blur-md border-b border-store-border px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
      {/* Veg Only Quick Pill (Food Stores) */}
      {showVegToggle && (
        <button
          type="button"
          onClick={onToggleVegOnly}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-semibold transition-all border ${
            vegOnly
              ? 'bg-fssai-veg-bg text-fssai-veg border-fssai-veg shadow-sm'
              : 'bg-white text-store-muted border-store-border hover:border-store-border-strong'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-fssai-veg" />
          Veg Only
        </button>
      )}

      {/* Category Tabs */}
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onSelectCategory(cat)}
          className={`shrink-0 px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all ${
            selectedCategory === cat
              ? 'bg-store-text text-white font-semibold shadow-sm'
              : 'bg-white text-store-muted border border-store-border hover:text-store-text'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
```

### 4.3 Mobile Product Card (Warm & Tactile)
Engineered for fast scanning, crisp aspect ratios, and instant touch feedback:

```tsx
// components/storefront/ProductCard.tsx
import Image from 'next/image';
import { FssaiBadge } from './FssaiBadge';

export function ProductCard({
  product,
  businessType,
  onSelect,
}: {
  product: any;
  businessType: 'food' | 'service' | 'retail' | 'general';
  onSelect: () => void;
}) {
  const isFood = businessType === 'food';
  const isService = businessType === 'service';
  const hasImage = product.images && product.images.length > 0;

  return (
    <div 
      onClick={onSelect}
      className="group relative flex gap-3.5 p-3.5 bg-store-surface rounded-mobile-card border border-store-border shadow-store-card active:scale-[0.985] transition-transform duration-100 cursor-pointer"
    >
      {/* Left / Top Information */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          {/* FSSAI Badge or Service Badge */}
          <div className="flex items-center gap-2 mb-1.5">
            {isFood && typeof product.metadata?.is_veg === 'boolean' && (
              <FssaiBadge isVeg={product.metadata.is_veg} />
            )}
            {isService && product.metadata?.duration_minutes && (
              <span className="inline-flex items-center text-[11px] font-semibold text-store-muted bg-store-surface-warm px-2 py-0.5 rounded-md">
                ⏱️ {product.metadata.duration_minutes} mins
              </span>
            )}
            {product.metadata?.badge && (
              <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-store-accent bg-store-accent-soft px-1.5 py-0.5 rounded">
                {product.metadata.badge}
              </span>
            )}
          </div>

          <h3 className="font-semibold text-sm leading-snug text-store-text line-clamp-2">
            {product.title}
          </h3>

          {product.description && (
            <p className="text-xs text-store-muted line-clamp-2 mt-1 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        {/* Price & Action */}
        <div className="flex items-baseline justify-between mt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="font-price font-bold text-base text-store-text">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs text-store-muted line-through">
                ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold rounded-pill bg-store-accent-soft text-store-accent border border-store-accent/20 active:bg-store-accent active:text-white transition-colors"
          >
            {isService ? 'Book' : 'Add +'}
          </button>
        </div>
      </div>

      {/* Product Image Thumbnail */}
      {hasImage && (
        <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-store-surface-warm border border-store-border/60">
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            sizes="96px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
    </div>
  );
}
```

### 4.4 Slide-Over Bag & Booking Drawer (`100dvh` Safe)
Renders the cart or booking form as a native-feeling bottom sheet with touch drag-handle:

```tsx
// components/storefront/CartDrawer.tsx
'use client';

import { useEffect, useRef } from 'react';

export function CartDrawer({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Backdrop tap to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Drawer Container */}
      <div 
        ref={drawerRef}
        className="relative z-10 w-full max-w-md max-h-[85dvh] bg-store-surface rounded-t-mobile-drawer shadow-store-drawer flex flex-col overflow-hidden animate-drawer-slide-up"
      >
        {/* Drag Handle Indicator */}
        <div className="w-full flex items-center justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1 rounded-full bg-store-border-strong" />
        </div>

        {/* Header */}
        <div className="px-5 py-2.5 border-b border-store-border flex items-center justify-between">
          <h2 className="font-bold text-base text-store-text">{title}</h2>
          <button 
            type="button" 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-store-muted hover:bg-store-surface-warm active:scale-95 transition-all text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
}
```

### 4.5 Mandatory 16px Inputs & Indian Form Fields
Prevents iOS Safari auto-zoom on input focus:

```tsx
// components/ui/StoreInput.tsx
export function StoreInput({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-store-muted">
        {label}
      </label>
      <input
        {...props}
        className="w-full text-base px-3.5 py-2.5 bg-store-bg border border-store-border rounded-xl text-store-text placeholder:text-store-muted/60 focus:outline-none focus:border-store-accent focus:ring-1 focus:ring-store-accent transition-all"
        style={{ fontSize: '16px' }} // HARD GUARANTEE: Never drops below 16px!
      />
      {error && <p className="text-xs text-fssai-nonveg font-medium">{error}</p>}
    </div>
  );
}
```

---

## 5. Component Architecture — Surface B: Seller Dashboard & Admin

Linear-inspired, high-density, dark/light operational UI designed for 1-hand mobile phone management.

### 5.1 6-Digit Email OTP Input (WebView Resilient)
Engineered for auto-advance, backspace handling, and multi-digit paste:

```tsx
// components/auth/OtpInput.tsx
'use client';

import { useState, useRef } from 'react';

export function OtpInput({ onComplete }: { onComplete: (code: string) => void }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Support pasting multiple digits
    if (clean.length > 1) {
      const pasteDigits = clean.slice(0, 6).split('');
      const next = [...digits];
      pasteDigits.forEach((d, i) => {
        next[i] = d;
      });
      setDigits(next);
      const targetIndex = Math.min(pasteDigits.length, 5);
      inputRefs.current[targetIndex]?.focus();
      if (pasteDigits.length === 6) onComplete(pasteDigits.join(''));
      return;
    }

    const next = [...digits];
    next[index] = clean.slice(-1);
    setDigits(next);

    // Auto advance
    if (index < 5 && clean) {
      inputRefs.current[index + 1]?.focus();
    }

    const fullCode = next.join('');
    if (fullCode.length === 6 && !next.includes('')) {
      onComplete(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 max-w-xs mx-auto">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => (inputRefs.current[idx] = el)}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={digit}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          className="w-11 h-14 text-center font-mono font-bold text-xl bg-dash-card border-2 border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary focus:ring-2 focus:ring-dash-primary/20 transition-all shadow-sm"
          style={{ fontSize: '20px' }}
        />
      ))}
    </div>
  );
}
```

### 5.2 Instagram WebView "Open in Safari/Chrome" Banner
Renders conditionally on `/claim/[token]` to guide merchants if they prefer Google Login:

```tsx
// components/auth/InstagramEscapeBanner.tsx
'use client';

import { useState, useEffect } from 'react';

export function InstagramEscapeBanner() {
  const [isInstagram, setIsInstagram] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || '';
    if (/Instagram|FBAN|FBAV/i.test(ua)) {
      setIsInstagram(true);
    }
  }, []);

  if (!isInstagram) return null;

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mb-5 p-3.5 bg-dash-warning/10 border border-dash-warning/30 rounded-xl text-xs text-dash-text space-y-2">
      <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-400">
        <span>⚠️</span>
        <span>Opened inside Instagram Browser</span>
      </div>
      <p className="text-dash-muted leading-relaxed">
        Google Login is blocked inside Instagram. You can use <strong>Email OTP</strong> below, or switch to your phone's browser:
      </p>
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={copyLink}
          className="px-3 py-1.5 rounded-lg bg-dash-card border border-dash-border font-semibold shadow-sm active:scale-95 transition-all"
        >
          {copied ? '✅ Link Copied!' : '📋 Copy Link for Chrome/Safari'}
        </button>
      </div>
    </div>
  );
}
```

### 5.3 14-Day Pro Trial Countdown Ribbon & KPI Card

```tsx
// components/dashboard/TrialBanner.tsx
export function TrialBanner({ daysLeft }: { daysLeft: number }) {
  const isExpiringSoon = daysLeft <= 3;

  return (
    <div className={`p-4 rounded-xl border flex items-center justify-between ${
      isExpiringSoon 
        ? 'bg-dash-warning/10 border-dash-warning/40 text-amber-900 dark:text-amber-300'
        : 'bg-dash-primary/10 border-dash-primary/30 text-indigo-900 dark:text-indigo-300'
    }`}>
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider">
          <span>⚡</span>
          <span>Pro Trial Active</span>
        </div>
        <p className="text-sm font-semibold">
          {daysLeft > 0 ? `${daysLeft} days remaining` : 'Trial ended'}
        </p>
      </div>

      <button
        type="button"
        className="px-3.5 py-1.5 rounded-lg bg-dash-text text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-sm"
      >
        Upgrade (₹199)
      </button>
    </div>
  );
}

// components/dashboard/KpiCard.tsx
export function KpiCard({
  title,
  value,
  trend,
  icon,
}: {
  title: string;
  value: string;
  trend?: string;
  icon: string;
}) {
  return (
    <div className="p-4 bg-dash-card rounded-xl border border-dash-border shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs text-dash-muted">
        <span className="font-medium">{title}</span>
        <span className="text-base">{icon}</span>
      </div>
      <div className="mt-2 flex items-baseline justify-between">
        <span className="font-price font-bold text-2xl text-dash-text">{value}</span>
        {trend && (
          <span className="text-[11px] font-semibold text-dash-success bg-dash-success/10 px-1.5 py-0.5 rounded">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
```

### 5.4 Mobile Bottom Operating Bar (`/dashboard`)
Thumb-zone navigation strictly aligned with modern mobile ergonomics:

```tsx
// components/dashboard/BottomNav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function BottomNav({ storeSlug }: { storeSlug: string }) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: '📊' },
    { label: 'Products', href: '/dashboard/products', icon: '📦' },
    { label: 'QR Card', href: '/dashboard/qr', icon: '🖨️' },
    { label: 'Settings', href: '/dashboard/settings', icon: '⚙️' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-dash-card/95 backdrop-blur-md border-t border-dash-border pb-safe pt-1.5 px-6 flex justify-around items-center">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-1 transition-all ${
              isActive ? 'text-dash-primary font-bold' : 'text-dash-muted font-medium'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-[11px]">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
```

---

## 6. Next.js App Router Guidelines (`--stack nextjs`)

Enforce these staff engineering patterns across all routes:

1. **Server Component Shell with Leaf Client Interactions:**
   - `app/[slug]/page.tsx` must remain a **Server Component** (`async function StorefrontPage`). It performs the initial cache-tagged fetch and renders semantic HTML (zero client-side loading spinners for initial page paints).
   - Only interactive components (`CartDrawer`, `ProductSelectionModal`, `VegOnlyFilter`, `WhatsAppCheckoutCTA`) carry `'use client'`.
2. **On-Demand Edge Invalidation:**
   ```typescript
   // app/[slug]/page.tsx
   import { unstable_cache } from 'next/cache';
   import { createClient } from '@supabase/supabase-js';

   // CRITICAL: Cookie-less client inside unstable_cache
   const publicSupabase = createClient(
     process.env.NEXT_PUBLIC_SUPABASE_URL!,
     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
   );

   export const getCachedStore = (slug: string) =>
     unstable_cache(
       async () => {
         const { data } = await publicSupabase.from('stores').select('*').eq('slug', slug).single();
         return data;
       },
       [`store-${slug}`],
       { tags: [`store-${slug}`], revalidate: 3600 }
     )();
   ```
3. **Optimized Remote Images (`next.config.ts`):**
   ```typescript
   // next.config.ts
   const nextConfig = {
     images: {
       remotePatterns: [
         {
           protocol: 'https',
           hostname: '*.supabase.co',
           pathname: '/storage/v1/object/public/store-assets/**',
         },
       ],
       formats: ['image/avif', 'image/webp'],
     },
   };
   export default nextConfig;
   ```

---

## 7. UI/UX Anti-Patterns & Iron Laws

These anti-patterns are strictly forbidden in PRs:

| Anti-Pattern | Why It Is Banned | Correct VyapLink Implementation |
| :--- | :--- | :--- |
| **`h-screen` or `100vh` on mobile drawers** | Instagram's dynamic toolbar cuts off the bottom 60px of the bag drawer. | Use `h-dvh` and `max-h-[85dvh]` with `pb-safe`. |
| **Input `font-size` < 16px (`text-xs` / `text-sm`)** | iOS Safari forces an aggressive viewport auto-zoom, breaking page margins. | Enforce `text-base` (minimum 16px / 1rem) on all `<input>` and `<textarea>` elements. |
| **Multi-step checkout wizards** | Indian micro-commerce drop-off exceeds 70% per added checkout step. | Single slide-over drawer with items, fulfillment toggle, date picker, and direct WhatsApp CTA. |
| **Awaiting network analytics before WhatsApp navigation** | Destroys the iOS user activation gesture; browser silently cancels WhatsApp opening. | Use `navigator.sendBeacon` (fire-and-forget) + synchronous `window.location.href = whatsappUrl`. |
| **Raw Google OAuth on Instagram DM links** | Google blocks OAuth with `403: disallowed_useragent` in embedded WebViews. | Email 6-Digit OTP as the primary in-WebView authentication mechanism. |
| **Desktop-first tables or grids on Storefront** | 90%+ of traffic is on vertical 375px–430px smartphone displays. | Single-column card streams with compact horizontal aspect ratios. |
| **Missing FSSAI geometric specifications** | Indian food regulations mandate explicit geometry (square border + filled circle/triangle). | Use exact SVG/CSS geometry matching FSSAI standards. |
| **Missing Rupee currency symbol alignment** | `Rs.` or unstyled `₹` causes vertical text misalignment and layout shifts. | Use `font-price` with `tabular-nums` and standard Unicode `₹`. |

---

## 8. Verification & Audit Checklist

Before declaring any storefront or dashboard view production-ready, verify:
- [ ] Tested on 375px (iPhone SE/mini), 390px (iPhone 14/15/16), and 412px (Samsung Galaxy/Pixel).
- [ ] Verified inside iOS Instagram in-app browser (`WKWebView`) with collapsing toolbar.
- [ ] Verified input focus does not zoom the viewport on iOS Safari.
- [ ] Verified WhatsApp receipt opens smoothly without losing trusted user gesture.
- [ ] Verified `Copy Order Text` fallback works when clipboard permissions are restricted.
- [ ] Verified FSSAI Veg and Non-Veg dots display correct green/red geometry.
- [ ] Verified 6-digit OTP box allows seamless pasting and backspace navigation.
- [ ] Verified Print QR Card downloads as clean, high-resolution SVG/PNG.
