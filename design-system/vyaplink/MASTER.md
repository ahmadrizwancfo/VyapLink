# VyapLink Design System — Global Master Specification (v3.0)
**Project:** VyapLink ("One link. One shop. Zero commission.")  
**Document:** `design-system/vyaplink/MASTER.md`  
**Status:** LOCKED & CANONICAL (Source of Truth)  
**Target Stack:** Next.js 15+ (App Router), Tailwind CSS v3.4+, Lucide Icons  
**Primary Aesthetic (Brand & Marketing):** Bazaar Ledger × Kinetic DM-to-Receipt — Warm Newsprint Cream (`#F4EFE0`), Exposed Architectural Grid, Pitch Ink (`#151412`), Electric Acid Lime (`#C8F550`), Signal Vermilion (`#D9381E`), WhatsApp Emerald (`#146C43`)  

---

## 1. Design System Overview & Three-Surface Architecture

1. **Surface C — Brand & Landing (`/`):**
   - **Vibe:** Kinetic Swiss Ledger + Gumroad/Stripe Press energy printed on warm daylight newsprint (`#F4EFE0`). Zero sterile white, zero generic dark-mode cliché.
   - **Signature Motion:** Continuous kinetic marquee strip, floating Instagram DM bubbles, animated `VL→` conversion beam, and spring-eased WhatsApp receipt cards (`cubic-bezier(0.16, 1, 0.3, 1)`), respecting `prefers-reduced-motion`.
   - **Typography:** `Space Grotesk` (punchy geometric display headlines, `-0.04em` tracking), `Inter` (readable body), and `JetBrains Mono` (slugs, order refs, tabular `₹` pricing).

2. **Surface A — Public Storefront (`/[slug]`):**
   - **Vibe:** Warm boutique & food commerce optimized for `375px–430px` Instagram in-app WebViews (`WKWebView` / Android `WebView`).
   - **Constraints:** `100dvh` drawers, `pb-safe`, `16px` minimum input font size, FSSAI Veg/Non-Veg geometry, dynamic merchant `--store-accent`, zero buyer login.

3. **Surface B — Seller Operating System (`/dashboard`, `/onboarding`, `/claim/[token]`, `/admin`):**
   - **Vibe:** High-contrast operational SaaS with thumb-friendly mobile bottom navigation, 6-digit OTP inputs, scannable KPI cards, and 14-day Pro trial countdowns.

---

## 2. Brand & Landing Tokens (Surface C — Bazaar Ledger)

```css
:root {
  /* Surface C: Brand / Marketing (Warm Newsprint & Pitch Ink) */
  --brand-bg: #F4EFE0;                /* Warm Newsprint Cream */
  --brand-surface: #EAE2CF;           /* Oat Ledger Surface */
  --brand-surface-card: #FAF7EE;      /* Light Parchment Card */
  --brand-text: #151412;              /* Pitch Ink (Contrast > 14:1 on #F4EFE0) */
  --brand-muted: #5C5549;             /* Warm Charcoal Muted (Contrast >= 5.5:1) */
  --brand-border: #C9BEA6;            /* Exposed Grid Rule */
  --brand-lime: #C8F550;              /* Electric Acid Lime Highlight */
  --brand-vermilion: #D9381E;         /* Signal Vermilion ("price please?") */
  --brand-emerald: #146C43;           /* WhatsApp Receipt Emerald */
}
```

---

## 3. Storefront & Dashboard Tokens (Surfaces A & B — Preserved)

All `--store-*`, `--fssai-*`, `--dash-*`, and `--brand-whatsapp` tokens in `app/globals.css` and `tailwind.config.ts` remain locked so `/[slug]`, `/dashboard`, `/claim/[token]`, and `/admin` continue operating without regressions.

---

## 4. UI Anti-Patterns to Avoid

- **NO** pure `#FFFFFF` white backgrounds on the marketing surface (`/`).
- **NO** emojis as structural UI icons — use crisp Lucide vector icons with `aria-hidden="true"`.
- **NO** layout-shifting hover jumps; use hard-shadow/border/transform-only GPU animations (`60fps`) with `prefers-reduced-motion` support.
- **NO** inputs under `16px` font size on mobile WebViews.
