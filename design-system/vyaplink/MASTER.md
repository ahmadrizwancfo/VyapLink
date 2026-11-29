# VyapLink Design System — Global Master Specification (v2.0)
**Project:** VyapLink ("One link. One shop. Zero commission.")  
**Document:** `design-system/vyaplink/MASTER.md`  
**Status:** LOCKED & CANONICAL (Source of Truth)  
**Target Stack:** Next.js 15+ (App Router), Tailwind CSS v3.4+, Lucide Icons  
**Primary Aesthetic (Brand & Marketing):** Stripe meets Linear — Ultra-minimal, Obsidian Monochrome, Typography-First, Electric Indigo Accent  

---

## 1. Design System Overview & Three-Surface Architecture

VyapLink intentionally separates **Brand & Acquisition** from **Buyer Commerce** and **Seller Operations** so each surface converts at peak efficiency:

1. **Surface C — Brand & Landing (`/`):**
   - **Vibe:** Stripe meets Linear. Deep obsidian (`#070709`), hairline `1px` borders (`border-white/[0.08]`), Bento-box grids, subtle glassmorphism (`backdrop-blur-xl`), and a single electric indigo accent (`#6366F1` / `#818CF8`) with precision emerald (`#10B981`) for live status.
   - **Typography:** Sharp geometric **`Inter`** with tight display tracking (`-0.04em`), paired with **`Instrument Serif`** for editorial contrast and **`JetBrains Mono`** for slugs, metrics, and tabular `₹` pricing.
   - **Copywriting:** Ruthless, direct, pain-point-first ("Stop answering 'price please?' 50 times a day."). Zero SaaS fluff.

2. **Surface A — Public Storefront (`/[slug]`):**
   - **Vibe:** High-trust Indian boutique & food commerce optimized for `375px–430px` Instagram in-app WebViews (`WKWebView` / Android `WebView`).
   - **Constraints:** `100dvh` drawers, `pb-safe`, `16px` minimum input font size (prevents iOS Safari auto-zoom), FSSAI Veg/Non-Veg geometry, dynamic merchant `--store-accent`, zero buyer login.

3. **Surface B — Seller Operating System (`/dashboard`, `/onboarding`, `/claim/[token]`, `/admin`):**
   - **Vibe:** High-contrast operational SaaS with thumb-friendly mobile bottom navigation, 6-digit OTP inputs, scannable KPI cards, and 14-day Pro trial countdowns.

---

## 2. Brand & Landing Tokens (Surface C — Obsidian & Electric Indigo)

```css
:root {
  /* Surface C: Brand / Marketing (Obsidian Monochrome) */
  --brand-bg: #070709;                /* Deep Obsidian Canvas */
  --brand-surface: #0C0C10;           /* Elevated Bento Card */
  --brand-surface-hover: #121218;     /* Interactive Card Hover */
  --brand-text: #FAFAFA;              /* Crisp Primary Ink */
  --brand-muted: #A1A1AA;             /* Zinc 400 Secondary Ink (Contrast >= 7:1 on #070709) */
  --brand-subtle: #71717A;            /* Zinc 500 Micro Labels */
  --brand-border: rgba(255, 255, 255, 0.08);
  --brand-border-strong: rgba(255, 255, 255, 0.16);

  /* Single Electric Accent */
  --brand-accent: #6366F1;            /* Electric Indigo */
  --brand-accent-bright: #818CF8;     /* Indigo Highlight */
  --brand-accent-glow: rgba(99, 102, 241, 0.28);

  /* Precision Status */
  --brand-emerald: #10B981;           /* Live / WhatsApp / Zero-Fee Anchor */
}
```

### Typography Rules
- **Display Hero:** `Inter`, `700`/`800`, `tracking-[-0.04em]`, `leading-[0.98]`, responsive `clamp(2.75rem, 7vw, 5.25rem)`.
- **Editorial Contrast:** `Instrument Serif` (`font-serif italic`) reserved for single high-impact accent phrases.
- **Technical / Slugs / Prices:** `JetBrains Mono` (`font-mono`) and `tabular-nums` (`font-price`) for `vyaplink.in/slug` and `₹199` / `₹1,999` pricing.
- **Input Anti-Zoom Rule:** Every `<input>`, `<select>`, and `<textarea>` on mobile MUST remain `>= 16px`.

---

## 3. Storefront & Dashboard Tokens (Surfaces A & B — Preserved)

All existing `--store-*`, `--fssai-*`, `--dash-*`, and `--brand-whatsapp` tokens in `app/globals.css` and `tailwind.config.ts` remain locked so `/[slug]`, `/dashboard`, `/claim/[token]`, and `/admin` continue operating without visual regressions.

### Safe Area & Viewport Utilities
- `.pb-safe` -> `padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));`
- `.pt-safe` -> `padding-top: max(0.75rem, env(safe-area-inset-top, 0.75rem));`
- `.font-price` -> `font-variant-numeric: tabular-nums; font-feature-settings: "cv02", "cv03", "tnum";`
- Drawers: `h-dvh` / `max-h-[85dvh]` for Instagram WebView toolbar stability.

---

## 4. Landing Page Component Spec (`app/page.tsx`)

1. **Navigation:** Sticky `bg-[#070709]/80 backdrop-blur-xl border-b border-white/[0.08]`. Monochrome geometric mark + `VyapLink` wordmark. Concise links (`Verticals`, `Pricing`, `Live Demo`, `Seller Login`).
2. **Hero:** Full-bleed obsidian canvas with subtle `48px` hairline grid and top radial indigo spotlight. Massive typographic stack for `"One link. One shop. Zero commission."` + ruthless subcopy + glowing electric indigo primary CTA.
3. **Interactive iPhone Vertical Switcher:**
   - Vertical selector pills (`01 Food & Bakery`, `02 Salon & Service`, `03 Jewellery & Retail`) on the left.
   - Realistic iPhone hardware frame (`rounded-[44px] border-[6px] border-zinc-800`) on the right that transitions cleanly between `/lavanilla`, `/glowstudio`, and `/khushijain` polymorphic UIs (FSSAI badges + delivery date vs. duration + time slots vs. size/material variants).
4. **Bento-Box Capabilities Grid:** 1px bordered dark glassmorphic tiles with top specular edge (`shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]`).
5. **Elite Fintech Pricing:** Starter (`₹0`) vs. Merchant Pro (`₹199/mo` or `₹1,999/yr`) featuring electric indigo border glow, specular top edge, and `14-Day Free Trial` badge.

---

## 5. UI Anti-Patterns to Avoid (Strictly Enforced)

- **NO** emojis (`🍰`, `💄`, `💍`, `🟢`) as structural UI icons — use crisp vector Lucide/SVG icons with `aria-hidden="true"` on decorative icons.
- **NO** generic orange (`#EA580C` / `#DC4405`) on the VyapLink brand/landing surface (reserve `#DC4405` strictly as a merchant store accent default on `/lavanilla`).
- **NO** bubbly `bg-stone-50` + `rounded-3xl` white SaaS template cards on `/`.
- **NO** layout-shifting hover jumps (`scale-105` on cards); use border/glow/opacity transitions (`150–200ms`).
- **NO** low-contrast dark-on-dark text (`#52525B` for body copy); keep readable body copy at `#A1A1AA` or brighter (`>= 4.5:1` contrast).
- **NO** verbose marketing fluff ("blazing-fast", "tailored for...", "Explore Free Features").
