# VyapLink ("One link. One shop.") — System Design Document & Technical Specification

**Document Status:** LOCKED & APPROVED (Quality Score: 8.5/10 — Audited & Hardened Post-Adversarial Review)  
**Mode:** YC Office Hours + Staff Product Engineering Review  
**Date:** 2026-11-28  
**Repository:** `VyapLink v2` (`s:\Vyaplink v2`)  
**Target Domain:** `vyaplink.in/[slug]`  

---

## 1. Executive Summary & Problem Statement

### 1.1 The Core Problem
In India, over 15 million micro-merchants and solopreneurs (home bakers, cloud kitchens, boutique fashion designers, handmade jewellers, nail artists, and bridal makeup artists) conduct business primarily on Instagram and WhatsApp. 

Their typical transaction funnel today is severely broken:
1. Merchant posts a reel or carousel on Instagram.
2. Prospective buyer DMs: *"Price please?"* or *"Is this available?"*
3. Merchant replies hours later with pricing, sizes, and menu photos.
4. Back-and-forth messaging ensues for delivery address, veg/non-veg confirmation, date availability, and payment details.
5. **Drop-off rate exceeds 70%** due to friction, slow response times, and buyer fatigue.

### 1.2 The Positioning: "One link. One shop."
VyapLink provides a hyper-fast, mobile-first, zero-friction storefront designed specifically for the Instagram bio link.

**The Anti-Marketplace Rule (Non-Negotiable):**
- **Zero directories:** We never aggregate stores into a discovery search. A merchant’s traffic is *theirs alone*.
- **Zero competitor links:** No "You might also like" or related store banners.
- **Zero buyer account barriers:** Buyers never register, never remember passwords, and never download an app.
- **Zero buyer payment gateway friction in v1:** 100% of orders format into a structured, crystal-clear WhatsApp order receipt dispatched directly to the merchant's WhatsApp chat. In v1, merchants can optionally display their personal UPI ID / QR for direct peer-to-peer payment, avoiding gateway KYC and transaction fees.

---

## 2. Demand Evidence & Status Quo

### 2.1 Demand Evidence
- **Observed Behavior:** Merchants actively spend 3–4 hours daily typing repetitive replies on WhatsApp and Instagram DMs, pasting bank UPI IDs, asking *"Are you vegetarian?"*, *"Which size?"*, or *"What date do you need the cake?"*.
- **The "Linktree" Failure:** Merchants currently use Linktree or Carrd, but these are static link aggregators, not commerce engines. Buyers click a link only to be redirected back to another DM or a bloated Google Form.
- **The "Shopify/Dukaan/Khatabook" Failure:** Shopify is desktop-first, expensive (₹1,999+/mo), requires complex shipping integrations, and forces buyers into multi-step checkout forms. Dukaan and Khatabook attempted marketplace discovery and forced payment gateway onboarding (KYC, GSTIN, 2% transaction fees), which scares off 80% of informal home entrepreneurs who operate under the ₹40L GST threshold.

### 2.2 The Status Quo Workaround & Its Cost
| Current Workaround | Pain Point / Friction | Cost to Merchant |
| :--- | :--- | :--- |
| **Instagram DM + Google Drive PDF Menu** | Buyers cannot view prices inline; PDFs don't scale on mobile; DMs get lost. | 60–70% drop-off before order confirmation. |
| **Google Forms** | Ugly, no visual cart, no quantity tallying, no automated price calculation. | Manual tallying errors, delayed responses. |
| **Direct WhatsApp Chat** | Merchant must manually ask 6 qualification questions per lead. | 3–5 hours wasted daily in repetitive text triage. |

---

## 3. Target User Persona & Narrowest Wedge

### 3.1 The Desperate Customer
- **Pooja, 28, Home Baker in Indiranagar, Bengaluru:**
  - Bakes custom artisanal cakes (₹1,200 – ₹3,500).
  - Receives 15–25 inquiries on Instagram daily.
  - Frustration: Customers message on Saturday asking for a cake delivery "today", or order without specifying eggless vs with-egg, or forget to give their delivery date.
  - Her Promotion: Increasing order capacity without hiring an assistant.
  - Her Risk: Ruined reputation from miscommunicated delivery dates or allergen mistakes.

### 3.2 The Narrowest Wedge (v1 Scope)
A single dynamic URL (`vyaplink.in/crumbandco`) that loads under 800ms inside Instagram's in-app browser, lets Pooja's customer select 2 items, choose "Veg Only", pick delivery date Saturday, and hit "Send Order on WhatsApp" — delivering a perfectly itemized bill into Pooja's WhatsApp chat in **under 30 seconds**.

---

## 4. Mobile & Instagram WebView Engineering Traps

Over 90% of VyapLink traffic originates from the embedded Instagram WebView (iOS `WKWebView` and Android Chrome `WebView`). Standard web patterns fail catastrophically inside these browsers.

### 4.1 Instagram WebView OAuth Blocker on Store Claiming
- **The Vulnerability:** Concierge pre-built store claim links (`vyaplink.in/claim/[token]`) are sent via Instagram DMs. When a merchant taps the link, it opens inside Instagram’s in-app browser. **Google OAuth explicitly blocks authentication inside embedded WebViews** with `403: disallowed_useragent` (RFC 8252 / Google OAuth security policy).
- **The Solution:**
  1. **User-Agent Detection:** Detect `Instagram`, `FBAN`, `FBAV`, or `musical_ly` in `navigator.userAgent`.
  2. **In-WebView Authentication (Email OTP):** The primary claim authentication inside Instagram WebView is **Email 6-Digit OTP** (powered by Supabase Auth `signInWithOtp({ email, options: { shouldCreateUser: true } })`). The merchant enters their email and inputs a 6-digit verification code directly inside the WebView without tab switching or magic link redirects.
  3. **"Open in Browser" Escape Hatch:** Provide a prominent banner: *"Opening in Instagram browser. For Google Login, [Open in Chrome / Safari]"*. On Android, trigger via Android Intent URL (`intent://vyaplink.in/claim/TOKEN#Intent;scheme=https;package=com.android.chrome;end`); on iOS, provide a 1-tap "Copy Link to Safari" button.

### 4.2 WebView Deep-Linking, Gesture Preservation & URL Length Safety
- **The Vulnerability:** 
  1. On iOS `WKWebView`, performing an asynchronous network call (`await fetch(...)` or unawaited telemetry promises that delay thread execution) before redirecting breaks the browser's "trusted user gesture" context. iOS treats subsequent `window.location.href = whatsappUrl` as an unauthorized redirect and silently ignores it.
  2. Very large orders (e.g. 10+ items with custom notes) create URL query strings exceeding 1,800 characters. Mobile OS intent dispatchers often truncate or reject query strings beyond 2,000 characters.
- **The Solution:**
  1. **URL Length Guard & Auto-Clipboard Fallback:**
     ```typescript
     const encodedReceipt = encodeURIComponent(orderReceiptText);
     const isLongPayload = encodedReceipt.length > 1800;

     // 1. If payload is dangerously long, auto-copy full receipt to clipboard
     if (isLongPayload) {
       copyToClipboard(orderReceiptText);
       showToast("Full order copied to clipboard! Opening WhatsApp...");
     }

     // 2. Format URL (use truncated summary if text is huge)
     const textParam = isLongPayload 
       ? encodeURIComponent(`🛍️ *NEW ORDER — ${store.name}*\n(Full receipt copied to clipboard — please paste below!)\n\n💰 Total: ₹${totalAmount}\nOrder Ref: #${orderRef}`)
       : encodedReceipt;

     const whatsappUrl = `https://api.whatsapp.com/send?phone=${normalizedPhone}&text=${textParam}`;

     // 3. Fire-and-forget non-blocking beacon (zero gesture delay)
     if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
       const blob = new Blob([JSON.stringify({ storeId: store.id, cartValue: totalAmount, eventType: 'whatsapp_order' })], { type: 'application/json' });
       navigator.sendBeacon('/api/events', blob);
     }

     // 4. Synchronous navigation preserving iOS user activation
     window.location.href = whatsappUrl;
     ```
  2. **Universal 1-Tap Fallback:** Beside the WhatsApp button, render an explicit `Copy Order Text` button. When tapped, it copies the formatted text to clipboard (using `navigator.clipboard.writeText` with `document.execCommand('copy')` fallback for WebViews) and displays an explicit WhatsApp launch link.

### 4.3 Viewport Dynamic Height (`100dvh`) & iOS Input Auto-Zoom
- **The Vulnerability:**
  - Instagram's mobile browser features dynamic top and bottom navigation toolbars that expand/collapse on scroll. CSS `height: 100vh` causes bottom drawers (cart and checkout sheets) to hide behind the toolbar.
  - On iOS, focusing on any input with `font-size < 16px` forces an automatic viewport zoom that destroys layout boundaries.
- **The Solution:**
  - Enforce `h-[100dvh]` and `max-h-[85dvh]` on drawers, paired with `pb-[env(safe-area-inset-bottom,1.5rem)]`.
  - Enforce `text-base` (minimum `16px` / `1rem`) on all form inputs, date selectors, and textarea notes.

### 4.4 Client-Side Image Compression (Safari Canvas Fallback)
- **The Vulnerability:** 
  - Standard iPhone Safari and iOS `WKWebView` do **not** reliably encode to `image/webp` via `canvas.toBlob('image/webp')` — they silently return an uncompressed `image/png` blob, exceeding the 200KB quota.
  - iPhone camera roll files are often multi-megabyte HEIC formats.
- **The Solution:**
  - File input is restricted to `<input type="file" accept="image/jpeg,image/png,image/webp">`.
  - Compression inspects `blob.type`:
    ```typescript
    canvas.toBlob((blob) => {
      if (!blob) return;
      if (blob.type === 'image/webp') {
        uploadBlob(blob, `${fileId}.webp`);
      } else {
        // Fallback to JPEG for iOS Safari
        canvas.toBlob((jpegBlob) => {
          if (jpegBlob) uploadBlob(jpegBlob, `${fileId}.jpg`);
        }, 'image/jpeg', 0.80);
      }
    }, 'image/webp', 0.80);
    ```
  - Max bounding box: `1200px × 1200px`. Bounded file size: `< 200 KB`.

---

## 5. Polymorphic Storefront Specification (`business_type`)

VyapLink serves four distinct verticals through a single unified engine by tailoring UI components, bag drawers, and WhatsApp receipts to the store's `business_type`.

```
                        ┌────────────────────────┐
                        │   Storefront Engine    │
                        │    vyaplink.in/[slug]  │
                        └───────────┬────────────┘
                                    │
           ┌────────────────────────┼────────────────────────┬────────────────────────┐
           ▼                        ▼                        ▼                        ▼
      【 FOOD 】               【 SERVICE 】             【 RETAIL 】             【 GENERAL 】
  (Bakers, Kitchens)         (Salons, MUAs)         (Boutiques, Jewels)      (All Other SMBs)
  • FSSAI Green/Red dot     • Duration badges        • Variant Pills          • Standard Stepper
  • "Veg Only" pill toggle    (e.g., "75 mins")        (Size / Material)      • Delivery / Pickup
  • Weight variant options  • Total time counter     • Dynamic price delta    • Order Notes
  • Mandatory Date Picker   • Booking Request Sheet  • Cart variant selection • Simple Cart Drawer
    (Delivery/Pickup day)     (Date + 3 Windows)
                            • Studio vs Home Visit
```

### 5.1 Polymorphic Metadata Contracts (TypeScript & Zod)

```typescript
import { z } from 'zod';

// Base Product
export interface BaseProduct {
  id: string;
  store_id: string;
  title: string;
  description: string | null;
  price: number; // in INR (e.g. 850.00)
  compare_at_price: number | null;
  images: string[];
  category: string;
  is_active: boolean;
  sort_order: number;
}

// 1. FOOD METADATA
export const FoodMetadataSchema = z.object({
  is_veg: z.boolean(),
  weight_options: z.array(z.object({
    label: z.string(), // e.g. "0.5 kg", "1.0 kg"
    price_delta: z.number() // e.g. 0, 450
  })).optional(),
  prep_lead_hours: z.number().default(0) // Minimum hours notice required (Asia/Kolkata)
});
export type FoodProductMetadata = z.infer<typeof FoodMetadataSchema>;

// 2. SERVICE METADATA
export const ServiceMetadataSchema = z.object({
  duration_minutes: z.number(), // e.g. 60
  home_visit_available: z.boolean().default(false)
});
export type ServiceProductMetadata = z.infer<typeof ServiceMetadataSchema>;

// 3. RETAIL METADATA (Variant Selection, No Inventory Drift)
export const RetailMetadataSchema = z.object({
  variants: z.array(z.object({
    id: z.string(),
    name: z.string(), // e.g. "Size", "Material", "Color"
    options: z.array(z.object({
      label: z.string(), // e.g. "Small", "Gold Plated"
      price_delta: z.number().default(0)
    }))
  })).optional()
});
export type RetailProductMetadata = z.infer<typeof RetailMetadataSchema>;

// 4. GENERAL METADATA
export const GeneralMetadataSchema = z.object({
  badge: z.string().optional() // e.g. "Bestseller", "New"
});
export type GeneralProductMetadata = z.infer<typeof GeneralMetadataSchema>;
```

### 5.2 Store Settings & Payment Settings Contracts

```typescript
export interface StoreSettings {
  currency: 'INR';
  accepting_orders: boolean;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  veg_only_filter_enabled: boolean;
  time_slots_enabled: boolean; // Morning (10-1), Afternoon (1-5), Evening (5-8)
  home_visit_enabled: boolean;
  min_order_amount?: number;
  delivery_charge?: number;
}

export interface StorePaymentSettings {
  upi_id: string | null; // e.g. "merchant@okaxis"
  upi_merchant_name: string | null;
  enable_upi_qr: boolean; // Displays direct P2P UPI QR on storefront bag
}
```

---

## 6. WhatsApp Message Templates (India-Optimized)

All four verticals output clean, itemized receipts with standard Unicode anchors.

### 6.1 Food Template
```text
🛍️ *NEW ORDER — CRUMB & CO*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #VL-8492
Customer: Riya Sharma (9876543210)

📦 *ITEMS ORDERED:*
• 🟢 1x Belgian Chocolate Cake (0.5kg) — ₹850
• 🟢 2x Biscoff Cupcakes — ₹240
━━━━━━━━━━━━━━━━━━━━
💰 *TOTAL ESTIMATE:* ₹1,090

🗓️ *DELIVERY DETAILS:*
• Type: Home Delivery
• Required Date: Saturday, 29 Nov 2026
• Address: Flat 402, Sunrise Apts, Indiranagar, Bengaluru - 560038
• Note: Please write "Happy Birthday Rohan" on cake.

_Sent via VyapLink (vyaplink.in/crumbandco)_
```

### 6.2 Service / Booking Template
```text
📅 *APPOINTMENT REQUEST — GLAM BY SNEHA*
━━━━━━━━━━━━━━━━━━━━
Booking Ref: #VL-3910
Client: Priya Patel (9812345678)

💅 *REQUESTED SERVICES:*
• 1x HD Bridal Makeup — ₹12,000 (⏱️ 120 mins)
• 1x Saree Draping — ₹1,500 (⏱️ 30 mins)
━━━━━━━━━━━━━━━━━━━━
⏱️ *TOTAL ESTIMATED DURATION:* 150 mins
💰 *TOTAL VALUE:* ₹13,500

🗓️ *PREFERRED TIMING:*
• Date: Sunday, 06 Dec 2026
• Window: Morning (10:00 AM – 01:00 PM)
• Location: Home Visit
• Address: Villa 14, Palm Meadows, Whitefield, Bengaluru
• Specific Time Note: Need makeup ready by 12:30 PM sharp for muhuratham.

_Sent via VyapLink (vyaplink.in/glambysneha)_
```

### 6.3 Retail Template
```text
🛍️ *NEW ORDER — STUDIO AURA JEWELS*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #VL-5521
Customer: Ananya Sen (9988776655)

📦 *ITEMS ORDERED:*
• 1x Kundan Choker Set — ₹2,499 (Color: Emerald Green)
• 1x Temple Pearl Earrings — ₹899 (Material: Gold Plated)
━━━━━━━━━━━━━━━━━━━━
💰 *TOTAL AMOUNT:* ₹3,398

📍 *SHIPPING DETAILS:*
• Type: Courier Delivery
• Address: 12B Lake View Road, Kolkata - 700029
• Landmark: Near Menoka Cinema
• Note: Please send gift wrapping.

_Sent via VyapLink (vyaplink.in/studioaura)_
```

### 6.4 General Catalog Template
```text
🛍️ *NEW ORDER — THE CRAFT ROOM*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #VL-2104
Customer: Vikram Malhotra (9765432109)

📦 *ITEMS ORDERED:*
• 2x Handcrafted Soy Candle — ₹700 (₹350 each)
• 1x Ceramic Coffee Mug — ₹450
━━━━━━━━━━━━━━━━━━━━
💰 *TOTAL AMOUNT:* ₹1,150

📍 *DELIVERY / PICKUP:*
• Type: Store Pickup
• Customer Note: Will pick up on Friday afternoon.

_Sent via VyapLink (vyaplink.in/craftroom)_
```

---

## 7. Growth & Monetization Architecture

### 7.1 Tier Structure & Limits
| Tier | Pricing | Features & Restrictions |
| :--- | :--- | :--- |
| **14-Day Pro Trial** | **₹0** (automatic upon signup or claim) | • Unlimited active products.<br>• Full analytics dashboard (views, orders, ₹ value).<br>• Downloadable high-res Print QR Card (300 DPI SVG/PNG).<br>• No "Powered by VyapLink" watermark.<br>• Banner & logo upload. |
| **Free Tier** | **₹0 / forever** (auto-downgrade after 14 days) | • **Max 5 active products** (excess products automatically paused, never deleted).<br>• "Powered by VyapLink" footer badge with referral link.<br>• Standard 7-day analytics. |
| **Pro Tier** | **₹199 / month** or **₹1,999 / year** | • **Unlimited active products**.<br>• Removes "Powered by VyapLink" watermark.<br>• Lifetime analytics history.<br>• Downloadable Print QR Card.<br>• Priority UPI payment settings display. |

### 7.2 The 90-Second Concierge Flywheel (`/admin` + `/claim/[token]`)
1. **VyapLink Concierge Team (`/admin`):**
   - Growth associate finds an active Instagram merchant (e.g. `@crumb_and_co`).
   - Associate uploads 5 photos, sets titles and prices in 90 seconds.
   - System creates a pre-built store with `owner_id = NULL`, `is_claimed = FALSE`, and a cryptographically secure token stored in the private `store_claims` table.
2. **The Instagram DM Pitch:**
   - Associate DMs: *"Loved your cakes! We set up your one-link shop so customers can order without DM back-and-forth: vyaplink.in/crumbandco. Claim your store here: vyaplink.in/claim/xyz789"*
3. **The Instant Claim Flow (`/claim/[token]`):**
   - Inside Instagram WebView: Merchant authenticates via 6-digit Email OTP.
   - Database executes atomic `claim_store(claim_token)` RPC.
   - Sets `owner_id = auth.uid()`, `is_claimed = true`, deletes the claim token, starts the 14-day Pro Trial, and redirects to `/dashboard`.
4. **v1 Pro Upgrade Mechanism (Zero Gateway Friction):**
   - In v1, merchants wanting to upgrade to Pro tap "Upgrade to Pro" in `/dashboard`.
   - Displays VyapLink official UPI QR + reference code.
   - Merchant scans & pays via GPay/PhonePe/Paytm and taps "Confirm Payment on WhatsApp".
   - Admin receives the ping and toggles `tier = 'pro'` via `/admin` (or service_role API). This avoids merchant KYC, payment gateway onboarding, and chargeback overhead for the first 100 paying customers!

---

## 8. Database Schema & Hardened Security Architecture (Postgres + Supabase RLS)

### 8.1 Schema Definition

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ENUMS
CREATE TYPE business_type_enum AS ENUM ('food', 'service', 'retail', 'general');
CREATE TYPE store_tier_enum AS ENUM ('free', 'pro');
CREATE TYPE event_type_enum AS ENUM ('page_view', 'whatsapp_order', 'copy_order');

-- 1. STORES TABLE
CREATE TABLE stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    tagline TEXT,
    business_type business_type_enum NOT NULL DEFAULT 'general',
    phone TEXT NOT NULL, -- 10 digits or 91-prefixed
    city TEXT,
    address TEXT,
    logo_url TEXT,
    banner_url TEXT,
    tier store_tier_enum NOT NULL DEFAULT 'free',
    pro_trial_ends_at TIMESTAMPTZ,
    is_claimed BOOLEAN NOT NULL DEFAULT true,
    settings JSONB NOT NULL DEFAULT '{
        "currency": "INR",
        "accepting_orders": true,
        "delivery_enabled": true,
        "pickup_enabled": true,
        "veg_only_filter_enabled": false,
        "time_slots_enabled": true,
        "home_visit_enabled": false
    }'::jsonb,
    payment_settings JSONB NOT NULL DEFAULT '{
        "upi_id": null,
        "upi_merchant_name": null,
        "enable_upi_qr": false
    }'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Strict Slug & Phone Constraints
    CONSTRAINT chk_store_slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
    CONSTRAINT chk_store_slug_not_reserved CHECK (slug NOT IN (
        'admin', 'claim', 'dashboard', 'api', 'login', 'signup', 'onboarding', 
        'auth', 'terms', 'privacy', 'about', 'help', 'static', 'assets', 
        'favicon.ico', 'robots.txt', 'sitemap.xml', 'pricing'
    )),
    CONSTRAINT chk_store_phone_format CHECK (phone ~ '^(91)?[6-9]\d{9}$')
);

CREATE INDEX idx_stores_slug ON stores(slug);
CREATE INDEX idx_stores_owner_id ON stores(owner_id);

-- 2. PRIVATE STORE CLAIMS TABLE (Separated from stores to prevent token leaks)
CREATE TABLE store_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_store_claims_hash ON store_claims(token_hash);

-- 3. PRODUCTS TABLE
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    compare_at_price NUMERIC(10, 2),
    images TEXT[] NOT NULL DEFAULT '{}',
    category TEXT NOT NULL DEFAULT 'General',
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_product_price_non_negative CHECK (price >= 0),
    CONSTRAINT chk_product_compare_price_non_negative CHECK (compare_at_price IS NULL OR compare_at_price >= 0)
);

CREATE INDEX idx_products_store_active ON products(store_id, is_active, sort_order, created_at);

-- 4. STORE_EVENTS TABLE
CREATE TABLE store_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    event_type event_type_enum NOT NULL,
    event_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_store_events_store_date ON store_events(store_id, created_at DESC);

-- 5. ADMIN USERS TABLE
CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 8.2 Security Functions & Strict RLS Policies

```sql
-- Security Definer Admin Helper with hardened search_path
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM admin_users a
        JOIN auth.users u ON u.id = auth.uid()
        WHERE lower(a.email) = lower(u.email)
          AND u.email_confirmed_at IS NOT NULL
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, extensions, pg_temp;

-- Enable RLS on all tables
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- STORE CLAIMS POLICIES (Strict default deny - zero public access)
CREATE POLICY "Admins have access to store_claims"
    ON store_claims FOR ALL
    USING (is_admin());

-- STORES POLICIES
-- Public storefront reads
CREATE POLICY "Public stores are readable by all"
    ON stores FOR SELECT
    USING (true);

-- Authenticated merchants can insert their own new store
CREATE POLICY "Users can create own store"
    ON stores FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL AND 
        owner_id = auth.uid() AND 
        tier = 'free' AND 
        is_claimed = true
    );

-- Store owners can update their store details
CREATE POLICY "Owners can update own store"
    ON stores FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Admins have full access
CREATE POLICY "Admins have full access to stores"
    ON stores FOR ALL
    USING (is_admin());

-- TRIGGER 1: Automatically initialize 14-day Pro trial on self-serve store INSERT
CREATE OR REPLACE FUNCTION init_store_defaults()
RETURNS TRIGGER AS $$
BEGIN
    IF (auth.role() = 'service_role' OR is_admin()) THEN
        RETURN NEW;
    END IF;

    -- Force tier to free and grant 14-day Pro Trial
    NEW.tier := 'free';
    NEW.is_claimed := true;
    NEW.pro_trial_ends_at := NOW() + INTERVAL '14 days';
    NEW.created_at := NOW();
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_init_store_defaults
    BEFORE INSERT ON stores
    FOR EACH ROW
    EXECUTE FUNCTION init_store_defaults();

-- TRIGGER 2: Guard store mutation using IS DISTINCT FROM (NULL-safe)
CREATE OR REPLACE FUNCTION guard_store_owner_mutation()
RETURNS TRIGGER AS $$
BEGIN
    -- If caller is service_role or admin, allow
    IF (auth.role() = 'service_role' OR is_admin()) THEN
        RETURN NEW;
    END IF;

    -- Block owners from tampering with tier, trial dates, or claim status (IS DISTINCT FROM handles NULL correctly)
    IF NEW.tier IS DISTINCT FROM OLD.tier THEN
        RAISE EXCEPTION 'Cannot modify store tier directly. Upgrade via billing.';
    END IF;
    IF NEW.pro_trial_ends_at IS DISTINCT FROM OLD.pro_trial_ends_at THEN
        RAISE EXCEPTION 'Cannot modify trial duration directly.';
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.is_claimed IS DISTINCT FROM OLD.is_claimed THEN
        RAISE EXCEPTION 'Cannot modify store ownership directly.';
    END IF;

    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_guard_store_owner_mutation
    BEFORE UPDATE ON stores
    FOR EACH ROW
    EXECUTE FUNCTION guard_store_owner_mutation();

-- PRODUCTS POLICIES
CREATE POLICY "Public can view active products"
    ON products FOR SELECT
    USING (
        is_active = true OR 
        (auth.uid() IS NOT NULL AND EXISTS (
            SELECT 1 FROM stores WHERE stores.id = products.store_id AND stores.owner_id = auth.uid()
        )) OR
        is_admin()
    );

CREATE POLICY "Owners can manage own products"
    ON products FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = products.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );

-- STORE EVENTS POLICIES (Logged through /api/events service endpoint or client insert)
CREATE POLICY "Allow public insert of events"
    ON store_events FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Owners can view events for their store"
    ON store_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = store_events.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );
```

### 8.3 Hardened Product Limit Trigger & Atomic Claiming RPC

```sql
-- Trigger Function: Enforce 5-Product Cap with Row-Level Lock
CREATE OR REPLACE FUNCTION check_store_product_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_tier store_tier_enum;
    v_trial_ends TIMESTAMPTZ;
    v_active_count INT;
BEGIN
    IF NEW.is_active = true THEN
        -- Row lock on parent store prevents concurrent race condition bypassing the cap
        SELECT tier, pro_trial_ends_at INTO v_tier, v_trial_ends
        FROM stores 
        WHERE id = NEW.store_id 
        FOR UPDATE;

        -- If not on active Pro plan or valid Pro trial
        IF NOT (v_tier = 'pro' OR (v_trial_ends IS NOT NULL AND v_trial_ends > NOW())) THEN
            SELECT COUNT(*) INTO v_active_count
            FROM products
            WHERE store_id = NEW.store_id 
              AND is_active = true 
              AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

            IF v_active_count >= 5 THEN
                RAISE EXCEPTION 'Free tier limit reached: Maximum 5 active products allowed. Upgrade to Pro for unlimited products.';
            END IF;
        END IF;
    END IF;
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enforce_product_limit
    BEFORE INSERT OR UPDATE OF is_active, store_id
    ON products
    FOR EACH ROW
    EXECUTE FUNCTION check_store_product_limit();

-- Atomic Store Claiming RPC (High-Entropy Token Hash Validation with extensions.digest)
CREATE OR REPLACE FUNCTION claim_store(p_raw_token TEXT)
RETURNS JSONB AS $$
DECLARE
    v_token_hash TEXT;
    v_claim RECORD;
    v_store stores%ROWTYPE;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Must be authenticated to claim a store.';
    END IF;

    -- Compute SHA-256 hash using extensions.digest
    v_token_hash := encode(extensions.digest(p_raw_token::bytea, 'sha256'), 'hex');

    -- Validate claim token in private store_claims table
    SELECT * INTO v_claim
    FROM store_claims
    WHERE token_hash = v_token_hash AND expires_at > NOW();

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or expired claim token.';
    END IF;

    -- Atomically assign ownership & start 14-day Pro Trial
    UPDATE stores
    SET 
        owner_id = auth.uid(),
        is_claimed = true,
        pro_trial_ends_at = NOW() + INTERVAL '14 days',
        updated_at = NOW()
    WHERE id = v_claim.store_id AND is_claimed = false AND owner_id IS NULL
    RETURNING * INTO v_store;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Store already claimed or not found.';
    END IF;

    -- Delete claim token (single-use)
    DELETE FROM store_claims WHERE id = v_claim.id;

    RETURN to_jsonb(v_store);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, pg_temp;
```

### 8.4 Supabase Storage Bucket & RLS Spec

- **Bucket Name:** `store-assets` (Public: `true`, Max File Size: `500KB`, Allowed MIME: `image/webp, image/jpeg, image/png`).
- **Object Path Scheme:** `[store_id]/products/[file_id].[webp|jpg]` and `[store_id]/brand/[file_id].[webp|jpg]`.
- **Storage Policies:**
  ```sql
  -- Anyone can view store assets
  CREATE POLICY "Public store assets view"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'store-assets');

  -- Store owners can upload and delete their store's assets
  CREATE POLICY "Store owners can upload store assets"
      ON storage.objects FOR INSERT
      WITH CHECK (
          bucket_id = 'store-assets' AND
          (
              EXISTS (
                  SELECT 1 FROM stores 
                  WHERE stores.id::text = (storage.foldername(name))[1] 
                    AND stores.owner_id = auth.uid()
              ) OR is_admin()
          )
      );

  CREATE POLICY "Store owners can delete store assets"
      ON storage.objects FOR DELETE
      USING (
          bucket_id = 'store-assets' AND
          (
              EXISTS (
                  SELECT 1 FROM stores 
                  WHERE stores.id::text = (storage.foldername(name))[1] 
                    AND stores.owner_id = auth.uid()
              ) OR is_admin()
          )
      );
  ```

---

## 9. Next.js App Router Architecture & Edge Caching

To guarantee sub-800ms load times inside 4G mobile WebViews in India:
1. **Server Location:** Co-locate compute and database in **Mumbai (`ap-south-1` / `bom1`)**.
2. **On-Demand Tag Revalidation with Cookie-Less Supabase Client:**
   - Storefront route: `app/[slug]/page.tsx` fetches store and products wrapped in Next.js `unstable_cache` tagged with `store-${slug}`.
   - **Crucial Rule:** The fetcher inside `unstable_cache` uses a cookie-less Supabase client (`createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)`) to prevent runtime cookie-access errors.
   - Dynamic TTFB from edge: **< 80ms**.
   - When merchant saves changes in `/dashboard`, the server action invokes `revalidateTag('store-' + slug)`, ensuring instant live updates without sacrificing cache speed.
3. **Deterministic Defensive Auto-Downgrade Query:**
   If a merchant's Pro trial expires and they remain on Free, the public storefront query deterministically caps active products:
   ```typescript
   // Deterministic ordering guarantees active products do not shift unpredictably
   const rawProducts = await supabase
     .from('products')
     .select('*')
     .eq('store_id', store.id)
     .eq('is_active', true)
     .order('sort_order', { ascending: true })
     .order('created_at', { ascending: true });

   const isProActive = store.tier === 'pro' || (store.pro_trial_ends_at && new Date(store.pro_trial_ends_at) > new Date());
   const activeProducts = isProActive 
     ? rawProducts.data 
     : (rawProducts.data || []).slice(0, 5); // Fallback defensive cap
   ```

---

## 10. Route Inventory & Reserved Slugs

### 10.1 System Reserved Slugs
The following slugs are strictly prohibited from registration:
`['admin', 'claim', 'dashboard', 'api', 'login', 'signup', 'onboarding', 'auth', 'terms', 'privacy', 'about', 'help', 'static', 'assets', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'pricing']`

### 10.2 Application Routes
| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | High-converting landing page explaining "One link. One shop." with a live demo store link. |
| `/[slug]` | Public | Polymorphic storefront (Food / Service / Retail / General). |
| `/claim/[token]` | Public / Auth | Concierge claim landing page with in-WebView Email OTP and Chrome escape hatch. |
| `/login` | Public | Merchant auth (Email OTP + Google OAuth). |
| `/onboarding` | Authenticated | 90-second store creator (name, slug, business_type, phone). |
| `/dashboard` | Store Owner | Main hub: live stats, trial timer, product manager, and QR Card generator. |
| `/admin` | Admin (`is_admin()`) | Concierge pre-builder: upload 5 products, generate live store + claim link. |
| `/api/events` | Public | Non-blocking `sendBeacon` endpoint for analytics. |

---

## 11. Concrete Assignment for the Founder

**Do NOT start by writing application code in isolation.**

### Your Assignment for Monday Morning:
1. **Find 5 Real Instagram Sellers in Bengaluru / Mumbai:**
   - 2 Home Bakers (Food)
   - 1 Bridal MUA / Nail Artist (Service)
   - 2 Handmade Jewellery / Thrift Boutiques (Retail)
2. **Conduct the 3-Question WhatsApp Audit:**
   - Message them as a customer.
   - Count how many messages and how many minutes it takes before you know the final price and delivery availability.
   - Record their exact questions (e.g. *"Veg or non-veg?"*, *"What time do you need it?"*).
3. **Show them this spec:**
   - Show them the WhatsApp receipt format from Section 6.
   - Ask: *"If your Instagram bio link gave you this exact WhatsApp message whenever someone wanted to order, would you put this link in your bio today?"*
   - If 4 out of 5 say yes without hesitation, the product engine is validated.
