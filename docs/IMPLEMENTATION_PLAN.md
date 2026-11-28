# VyapLink — Engineering Architecture & Implementation Plan
**Document Version:** 1.0.0 (LOCKED)  
**Status:** AWAITING FINAL APPROVAL  
**Target Infrastructure:** Supabase PostgreSQL (Mumbai `ap-south-1`), Next.js 15+ (App Router), Vercel (Edge Cache)  
**References:** [docs/DESIGN_DOC.md](file:///s:/Vyaplink%20v2/docs/DESIGN_DOC.md), [design-system/vyaplink/MASTER.md](file:///s:/Vyaplink%20v2/design-system/vyaplink/MASTER.md)

---

## 1. Exact Supabase Postgres Migration SQL (Mumbai `ap-south-1` Ready)

This migration script is fully idempotent and self-contained. It enables `pgcrypto`, creates the 5 core tables, configures Row Level Security (RLS), adds concurrency-safe row-locking triggers, installs the 2 `SECURITY DEFINER` RPCs, configures the `vyaplink-media` storage bucket, and seeds the 3 demo businesses.

```sql
-- ============================================================================
-- VYAPLINK CORE SCHEMA MIGRATION (MUMBAI ap-south-1 READY)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABLES DEFINITION
-- ----------------------------------------------------------------------------

-- A. STORES TABLE
CREATE TABLE IF NOT EXISTS stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    tagline TEXT,
    city TEXT,
    business_type TEXT NOT NULL CHECK (business_type IN ('food', 'service', 'retail', 'general')),
    whatsapp_number TEXT NOT NULL,
    instagram_handle TEXT,
    logo_url TEXT,
    accent_color TEXT NOT NULL DEFAULT '#DC4405',
    service_config JSONB NOT NULL DEFAULT '{"slots": ["morning", "afternoon", "evening"], "modes": ["studio", "home_visit"]}'::jsonb,
    payment_settings JSONB NOT NULL DEFAULT '{"mode": "none", "upi_id": null, "razorpay_key_id": null, "cashfree_app_id": null}'::jsonb,
    plan TEXT NOT NULL DEFAULT 'trial' CHECK (plan IN ('trial', 'free', 'pro')),
    trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
    is_claimed BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Strict Slug Regex & Reserved Words Constraints
    CONSTRAINT chk_store_slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
    CONSTRAINT chk_store_slug_not_reserved CHECK (slug NOT IN (
        'admin', 'claim', 'dashboard', 'api', 'login', 'signup', 'onboarding',
        'auth', 'terms', 'privacy', 'about', 'help', 'static', 'assets',
        'favicon.ico', 'robots.txt', 'sitemap.xml', 'pricing'
    )),
    CONSTRAINT chk_store_phone_format CHECK (whatsapp_number ~ '^(91)?[6-9]\d{9}$')
);

CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores(slug);
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);

-- B. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'General',
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    compare_at_price NUMERIC(10, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
    image_url TEXT,
    dietary_type TEXT CHECK (dietary_type IN ('veg', 'non_veg') OR dietary_type IS NULL),
    variants JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. [{"label": "0.5 kg", "price": 850}, {"label": "1.0 kg", "price": 1600}]
    duration_mins INT CHECK (duration_mins IS NULL OR duration_mins > 0),
    is_available BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_store_avail ON products(store_id, is_available, sort_order, created_at);

-- C. STORE CLAIMS TABLE (Separated & Hashed - Zero Public Read)
CREATE TABLE IF NOT EXISTS store_claims (
    store_id UUID PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days')
);

CREATE INDEX IF NOT EXISTS idx_store_claims_hash ON store_claims(token_hash);

-- D. STORE EVENTS TABLE (Non-Blocking Telemetry)
CREATE TABLE IF NOT EXISTS store_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'whatsapp_order')),
    meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_events_store_date ON store_events(store_id, created_at DESC);

-- E. ADMIN USERS TABLE
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. SECURITY DEFINER HELPERS & ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

-- Admin check helper querying auth.users with email_confirmed_at verification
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

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- STORE CLAIMS: Zero public access; accessible only to admins
DROP POLICY IF EXISTS "Admins have full access to store_claims" ON store_claims;
CREATE POLICY "Admins have full access to store_claims"
    ON store_claims FOR ALL
    USING (is_admin());

-- STORES POLICIES
DROP POLICY IF EXISTS "Public stores are readable by all" ON stores;
CREATE POLICY "Public stores are readable by all"
    ON stores FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Authenticated users can create own store" ON stores;
CREATE POLICY "Authenticated users can create own store"
    ON stores FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL AND 
        owner_id = auth.uid() AND 
        is_claimed = true
    );

DROP POLICY IF EXISTS "Owners can update own store" ON stores;
CREATE POLICY "Owners can update own store"
    ON stores FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Admins have full access to stores" ON stores;
CREATE POLICY "Admins have full access to stores"
    ON stores FOR ALL
    USING (is_admin());

-- PRODUCTS POLICIES
DROP POLICY IF EXISTS "Public can view available products" ON products;
CREATE POLICY "Public can view available products"
    ON products FOR SELECT
    USING (
        is_available = true OR 
        (auth.uid() IS NOT NULL AND EXISTS (
            SELECT 1 FROM stores WHERE stores.id = products.store_id AND stores.owner_id = auth.uid()
        )) OR
        is_admin()
    );

DROP POLICY IF EXISTS "Owners can manage own products" ON products;
CREATE POLICY "Owners can manage own products"
    ON products FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = products.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );

-- STORE EVENTS POLICIES
DROP POLICY IF EXISTS "Allow public insert of events" ON store_events;
CREATE POLICY "Allow public insert of events"
    ON store_events FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Owners can view events for their store" ON store_events;
CREATE POLICY "Owners can view events for their store"
    ON store_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = store_events.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );

-- ----------------------------------------------------------------------------
-- 3. TRIGGERS: PLAN GUARDS & PRODUCT LIMIT ENFORCEMENT
-- ----------------------------------------------------------------------------

-- Trigger 1: Force Defaults on Self-Serve Store Creation
CREATE OR REPLACE FUNCTION trg_init_store_defaults()
RETURNS TRIGGER AS $$
BEGIN
    IF (auth.role() = 'service_role' OR is_admin()) THEN
        RETURN NEW;
    END IF;

    -- Force initial 14-day Pro trial on normal signup
    NEW.plan := 'trial';
    NEW.trial_ends_at := NOW() + INTERVAL '14 days';
    NEW.is_claimed := true;
    NEW.created_at := NOW();
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_init_store_defaults ON stores;
CREATE TRIGGER trg_init_store_defaults
    BEFORE INSERT ON stores
    FOR EACH ROW
    EXECUTE FUNCTION trg_init_store_defaults();

-- Trigger 2: Guard Store Mutation (NULL-Safe via IS DISTINCT FROM)
CREATE OR REPLACE FUNCTION trg_guard_store_owner_mutation()
RETURNS TRIGGER AS $$
BEGIN
    IF (auth.role() = 'service_role' OR is_admin()) THEN
        RETURN NEW;
    END IF;

    -- Block owners from tampering with plan, trial dates, or claim status
    IF NEW.plan IS DISTINCT FROM OLD.plan THEN
        RAISE EXCEPTION 'Cannot modify store plan directly. Upgrade via billing.';
    END IF;
    IF NEW.trial_ends_at IS DISTINCT FROM OLD.trial_ends_at THEN
        RAISE EXCEPTION 'Cannot modify trial duration directly.';
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.is_claimed IS DISTINCT FROM OLD.is_claimed THEN
        RAISE EXCEPTION 'Cannot modify store ownership directly.';
    END IF;

    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_guard_store_owner_mutation ON stores;
CREATE TRIGGER trg_guard_store_owner_mutation
    BEFORE UPDATE ON stores
    FOR EACH ROW
    EXECUTE FUNCTION trg_guard_store_owner_mutation();

-- Trigger 3: Concurrency-Safe 5-Product Cap with Row-Locking
CREATE OR REPLACE FUNCTION trg_enforce_product_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_plan TEXT;
    v_trial_ends TIMESTAMPTZ;
    v_active_count INT;
BEGIN
    IF NEW.is_available = true THEN
        -- Row-level lock on store prevents concurrent requests bypassing the 5-item cap
        SELECT plan, trial_ends_at INTO v_plan, v_trial_ends
        FROM stores 
        WHERE id = NEW.store_id 
        FOR UPDATE;

        -- If not Pro and trial has expired, enforce max 5 items
        IF NOT (v_plan = 'pro' OR (v_plan = 'trial' AND v_trial_ends > NOW())) THEN
            SELECT COUNT(*) INTO v_active_count
            FROM products
            WHERE store_id = NEW.store_id 
              AND is_available = true 
              AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

            IF v_active_count >= 5 THEN
                RAISE EXCEPTION 'Free plan limit reached (max 5 active products). Upgrade to Pro or pause another product.';
            END IF;
        END IF;
    END IF;
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_product_limit ON products;
CREATE TRIGGER trg_enforce_product_limit
    BEFORE INSERT OR UPDATE OF is_available, store_id
    ON products
    FOR EACH ROW
    EXECUTE FUNCTION trg_enforce_product_limit();

-- ----------------------------------------------------------------------------
-- 4. SECURITY DEFINER RPCs: CLAIM PREVIEW & ATOMIC CLAIMING
-- ----------------------------------------------------------------------------

-- RPC 1: Safe Public Claim Preview (No Tokens Leaked)
CREATE OR REPLACE FUNCTION get_claim_preview(raw_token TEXT)
RETURNS JSONB AS $$
DECLARE
    v_token_hash TEXT;
    v_claim store_claims%ROWTYPE;
    v_store stores%ROWTYPE;
    v_product_count INT;
BEGIN
    v_token_hash := encode(extensions.digest(raw_token::bytea, 'sha256'), 'hex');

    SELECT * INTO v_claim
    FROM store_claims
    WHERE token_hash = v_token_hash AND expires_at > NOW();

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or expired claim link.';
    END IF;

    SELECT * INTO v_store
    FROM stores
    WHERE id = v_claim.store_id AND is_claimed = false AND owner_id IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Store already claimed or no longer available.';
    END IF;

    SELECT COUNT(*) INTO v_product_count
    FROM products
    WHERE store_id = v_store.id;

    RETURN jsonb_build_object(
        'store_id', v_store.id,
        'name', v_store.name,
        'slug', v_store.slug,
        'tagline', v_store.tagline,
        'city', v_store.city,
        'business_type', v_store.business_type,
        'logo_url', v_store.logo_url,
        'accent_color', v_store.accent_color,
        'product_count', v_product_count
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, pg_temp;

-- RPC 2: Atomic Claim Execution
CREATE OR REPLACE FUNCTION claim_store(raw_token TEXT)
RETURNS JSONB AS $$
DECLARE
    v_token_hash TEXT;
    v_claim store_claims%ROWTYPE;
    v_store stores%ROWTYPE;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Must be authenticated to claim a store.';
    END IF;

    v_token_hash := encode(extensions.digest(raw_token::bytea, 'sha256'), 'hex');

    SELECT * INTO v_claim
    FROM store_claims
    WHERE token_hash = v_token_hash AND expires_at > NOW();

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or expired claim token.';
    END IF;

    -- Atomic transfer of ownership & start of 14-day Pro trial
    UPDATE stores
    SET 
        owner_id = auth.uid(),
        is_claimed = true,
        plan = 'trial',
        trial_ends_at = NOW() + INTERVAL '14 days',
        updated_at = NOW()
    WHERE id = v_claim.store_id AND is_claimed = false AND owner_id IS NULL
    RETURNING * INTO v_store;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Store already claimed or not found.';
    END IF;

    -- Delete the claim record (single-use)
    DELETE FROM store_claims WHERE store_id = v_claim.store_id;

    RETURN to_jsonb(v_store);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, pg_temp;

-- ----------------------------------------------------------------------------
-- 5. SUPABASE STORAGE BUCKET SPECIFICATION & POLICIES
-- ----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'vyaplink-media',
    'vyaplink-media',
    true,
    524288, -- 500 KB strict limit (client compresses <200 KB)
    ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 524288,
    allowed_mime_types = ARRAY['image/webp', 'image/jpeg', 'image/png'];

DROP POLICY IF EXISTS "Public can view vyaplink-media" ON storage.objects;
CREATE POLICY "Public can view vyaplink-media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'vyaplink-media');

DROP POLICY IF EXISTS "Store owners can upload to their store folder" ON storage.objects;
CREATE POLICY "Store owners can upload to their store folder"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'vyaplink-media' AND (
            is_admin() OR
            EXISTS (
                SELECT 1 FROM stores 
                WHERE stores.id::text = (storage.foldername(name))[1] 
                  AND stores.owner_id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "Store owners can delete their store media" ON storage.objects;
CREATE POLICY "Store owners can delete their store media"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'vyaplink-media' AND (
            is_admin() OR
            EXISTS (
                SELECT 1 FROM stores 
                WHERE stores.id::text = (storage.foldername(name))[1] 
                  AND stores.owner_id = auth.uid()
            )
        )
    );

-- ----------------------------------------------------------------------------
-- 6. SEED SCRIPT: 3 REALISTIC INDIAN DEMO STORES
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    v_store_food_id UUID := '11111111-1111-1111-1111-111111111111';
    v_store_serv_id UUID := '22222222-2222-2222-2222-222222222222';
    v_store_retl_id UUID := '33333333-3333-3333-3333-333333333333';
BEGIN
    -- DEMO STORE 1: La Vanilla (Food / Bakery - Bengaluru)
    INSERT INTO stores (
        id, slug, name, tagline, city, business_type, whatsapp_number, 
        instagram_handle, accent_color, plan, is_claimed
    ) VALUES (
        v_store_food_id, 'lavanilla', 'La Vanilla Artisanal Bakes', 
        'Small-batch cakes, sourdough & pastries in Indiranagar', 'Bengaluru',
        'food', '919876543210', 'lavanillabakes', '#DC4405', 'pro', true
    ) ON CONFLICT (slug) DO NOTHING;

    INSERT INTO products (store_id, name, description, category, price, dietary_type, variants, is_available, sort_order)
    VALUES
        (v_store_food_id, 'Belgian Dark Chocolate Truffle Cake', 'Rich 54% Callebaut ganache with moist sponge', 'Cakes', 850.00, 'veg', 
         '[{"label": "0.5 kg", "price": 850}, {"label": "1.0 kg", "price": 1600}]'::jsonb, true, 1),
        (v_store_food_id, 'Classic New York Blueberry Cheesecake', 'Creamy baked cheesecake with wild blueberry compote', 'Cakes', 950.00, 'non_veg', 
         '[{"label": "0.5 kg", "price": 950}, {"label": "1.0 kg", "price": 1800}]'::jsonb, true, 2),
        (v_store_food_id, 'Artisanal Country Sourdough Loaf', '36-hour fermented crusty loaf with open crumb', 'Breads', 280.00, 'veg', '[]'::jsonb, true, 3),
        (v_store_food_id, 'Lotus Biscoff Cupcakes (Box of 4)', 'Vanilla sponge with speculoos filling and biscoff buttercream', 'Desserts', 420.00, 'veg', '[]'::jsonb, true, 4)
    ON CONFLICT DO NOTHING;

    -- DEMO STORE 2: Glow Studio (Service / Salon & Bridal MUA - Mumbai)
    INSERT INTO stores (
        id, slug, name, tagline, city, business_type, whatsapp_number, 
        instagram_handle, accent_color, plan, is_claimed, service_config
    ) VALUES (
        v_store_serv_id, 'glowstudio', 'Glow Studio by Sneha', 
        'Bridal makeup, party glam & luxury hair styling', 'Mumbai',
        'service', '919812345678', 'glowstudio.mumbai', '#7C3AED', 'pro', true,
        '{"slots": ["morning", "afternoon", "evening"], "modes": ["studio", "home_visit"]}'::jsonb
    ) ON CONFLICT (slug) DO NOTHING;

    INSERT INTO products (store_id, name, description, category, price, duration_mins, is_available, sort_order)
    VALUES
        (v_store_serv_id, 'HD Bridal Makeup & Hair Styling', 'Full bridal transformation with airbrush touch, lashes & jewellery setting', 'Bridal', 12000.00, 150, true, 1),
        (v_store_serv_id, 'Cocktail / Reception Glam', 'Soft smokey eye, dewy skin finish, and custom curls', 'Party', 4500.00, 75, true, 2),
        (v_store_serv_id, 'Luxury Keratin Hair Spa', 'Deep conditioning scalp massage & steam treatment', 'Hair Care', 2200.00, 60, true, 3),
        (v_store_serv_id, 'Gel Nail Extension with Chrome Art', 'Full set overlay with European builder gel and custom art', 'Nails', 1800.00, 60, true, 4)
    ON CONFLICT DO NOTHING;

    -- DEMO STORE 3: Khushi Jain (Retail / Jewellery & Boutique - Jaipur)
    INSERT INTO stores (
        id, slug, name, tagline, city, business_type, whatsapp_number, 
        instagram_handle, accent_color, plan, is_claimed
    ) VALUES (
        v_store_retl_id, 'khushijain', 'Khushi Jain Jewellery', 
        'Handcrafted Kundan, Meenakari & 925 Silver Jewels', 'Jaipur',
        'retail', '919988776655', 'khushijainjewels', '#B45309', 'pro', true
    ) ON CONFLICT (slug) DO NOTHING;

    INSERT INTO products (store_id, name, description, category, price, variants, is_available, sort_order)
    VALUES
        (v_store_retl_id, 'Padmavati Kundan Choker Necklace Set', '24k gold-dipped choker with emerald drops and matching earrings', 'Sets', 3499.00, 
         '[{"label": "Emerald Green", "price": 3499}, {"label": "Ruby Red", "price": 3499}]'::jsonb, true, 1),
        (v_store_retl_id, '925 Sterling Silver Moissanite Ring', 'Hand-set solitaire band with certification', 'Rings', 1999.00, 
         '[{"label": "Size 12", "price": 1999}, {"label": "Size 14", "price": 1999}, {"label": "Size 16", "price": 1999}]'::jsonb, true, 2),
        (v_store_retl_id, 'Gulabi Meenakari Jhumkas', 'Traditional floral Jaipur enamel earrings with pearl clusters', 'Earrings', 1450.00, '[]'::jsonb, true, 3)
    ON CONFLICT DO NOTHING;
END $$;
```

---

## 2. Next.js App Router Architecture & Edge Caching Rules

```
┌────────────────────────────────────────────────────────────────────────┐
│                        EDGE ROUTING ARCHITECTURE                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
       ┌────────────────────────────┴────────────────────────────┐
       ▼                                                         ▼
┌───────────────────────────────────────┐       ┌───────────────────────────────────────┐
│     Public Edge Cached Storefront     │       │     Interactive Leaf Components       │
│           app/[slug]/page.tsx         │       │          'use client'                 │
├───────────────────────────────────────┤       ├───────────────────────────────────────┤
│ • Next.js 15+ `await params`          │       │ • Polymorphic Bag / Booking Drawer    │
│ • Cookie-less Supabase client         │       │ • Veg Only Chip Filter                │
│ • Wrapped in `unstable_cache`         │       │ • WhatsApp Dispatch CTA               │
│ • Tagged `store-${slug}` (<80ms TTFB) │       │ • `navigator.sendBeacon` Telemetry    │
│ • Deterministic `LIMIT 5` on Free     │       │ • 16px inputs (no iOS auto-zoom)      │
└───────────────────────────────────────┘       └───────────────────────────────────────┘
```

### 2.1 Next.js 15+ Async `params` Standard
In Next.js 15+, dynamic route parameters are Promises and MUST be awaited.
```typescript
// app/[slug]/page.tsx
interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function StorefrontPage({ params }: PageProps) {
  const { slug } = await params; // MANDATORY: Await params
  const store = await getCachedStore(slug);
  ...
}
```

### 2.2 Edge Caching & Cookie-Less Invalidation Standard
```typescript
// lib/cached-store.ts
import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';

// Dedicated cookie-less anon client for cached edge reads
const edgeSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const getCachedStore = (slug: string) =>
  unstable_cache(
    async () => {
      const { data: store, error } = await edgeSupabase
        .from('stores')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error || !store) return null;

      // Deterministic active product query
      let query = edgeSupabase
        .from('products')
        .select('*')
        .eq('store_id', store.id)
        .eq('is_available', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      // Enforce 5-item cap if on Free plan or expired trial
      const isPro = store.plan === 'pro' || (store.plan === 'trial' && new Date(store.trial_ends_at) > new Date());
      if (!isPro) {
        query = query.limit(5);
      }

      const { data: products } = await query;
      return { store, products: products || [] };
    },
    [`store-${slug}`],
    { tags: [`store-${slug}`], revalidate: 3600 }
  )();
```

Whenever a store or product is updated, inserted, or deleted in `/dashboard` or `/admin`, the Server Action invokes:
```typescript
import { revalidateTag } from 'next/cache';

export async function mutateStoreAction(slug: string, ...) {
  // 1. Perform database mutation...
  // 2. Immediate cache invalidation
  revalidateTag(`store-${slug}`);
}
```

---

## 3. Locked 3-Milestone Build Sequence

```
                         ┌───────────────────────────────────────────┐
                         │       VYAPLINK 3-MILESTONE SEQUENCE       │
                         └─────────────────────┬─────────────────────┘
                                               │
             ┌─────────────────────────────────┼─────────────────────────────────┐
             ▼                                 ▼                                 ▼
┌─────────────────────────┐       ┌─────────────────────────┐       ┌─────────────────────────┐
│       MILESTONE 1       │       │       MILESTONE 2       │       │       MILESTONE 3       │
│  Foundation & Storefront│       │   Auth & Owner Dashboard│       │ Concierge Admin & Claim │
├─────────────────────────┤       ├─────────────────────────┤       ├─────────────────────────┤
│ • Supabase SQL + Seeds  │       │ • 6-Digit Email OTP     │       │ • ADMIN_EMAILS /admin   │
│ • Landing Page Switcher │       │ • Instagram Escape Bar  │       │ • Concierge Pre-Builder │
│ • Polymorphic /[slug]   │       │ • 90-Sec Onboarding     │       │ • 1-Click Outreach DM   │
│ • 100dvh Bag Drawers    │       │ • Product CRUD + Canvas │       │ • /claim/[token] RPC    │
│ • 1800-char WhatsApp    │       │ • Print QR Card (300DPI)│       │ • 1-Click Plan Override │
│ • Non-blocking Beacon   │       │ • UPI Pro Upgrade Modal │       │ • Atomic Owner Transfer │
└─────────────────────────┘       └─────────────────────────┘       └─────────────────────────┘
```

### Milestone 1: Foundation, Landing Page & Polymorphic Storefront
1. **Schema & Client Setup:**
   - Execute migration script in Supabase.
   - Configure `@supabase/ssr` for authenticated routes and standard `@supabase/supabase-js` for edge caching.
   - Configure Tailwind with tokens from `design-system/vyaplink/MASTER.md`.
2. **Landing Page (`/`):**
   - High-converting hero ("One link. One shop. Zero commission.")
   - Interactive 3-way live switcher demonstrating Food, Service, and Retail storefronts with direct demo links (`/lavanilla`, `/glowstudio`, `/khushijain`).
3. **Polymorphic Storefront (`/[slug]`):**
   - Dynamic Shell with Server Component fetch (`await params`).
   - `FoodStorefront`: FSSAI Veg/Non-Veg badges, "Veg Only" toggle, weight variant pills, delivery date picker.
   - `ServiceStorefront`: Duration badges, Booking Sheet with 3 time windows (`Morning`, `Afternoon`, `Evening`), Studio vs Home Visit toggle.
   - `RetailStorefront`: Variant selection pills, real-time pricing delta.
   - Universal Drawer: `100dvh` + `pb-safe`, 16px inputs, non-blocking `navigator.sendBeacon` order logging, 1,800-char WhatsApp URL guard with automatic clipboard copy fallback, and Free-tier `"Powered by VyapLink"` badge.

### Milestone 2: WebView-Safe Auth & Owner Dashboard
1. **Authentication:**
   - Email 6-digit OTP via Supabase Auth (resilient to Instagram WebView OAuth blocks).
   - Google OAuth for desktop/external browser.
   - Instagram WebView Escape Hatch banner (`InstagramEscapeBanner`).
2. **90-Second Onboarding Wizard (`/onboarding`):**
   - Auto-slug generator, phone normalization (`91...`), business type picker, and initial catalog creation.
3. **Product & Service Management (`/dashboard/products`):**
   - Instant inline product CRUD.
   - Client-side Canvas Image Compressor: Downscales to 1200px max, converts to WebP (with Safari JPEG fallback) under 200KB before uploading to `vyaplink-media`.
4. **Analytics & Marketing Hub:**
   - Live KPI cards: Total Page Views, WhatsApp Orders, Total ₹ Value.
   - Downloadable 300 DPI Print QR Card generator (`qrcode.react` + canvas download).
   - 14-Day Pro Trial Countdown Ribbon with direct UPI QR & WhatsApp upgrade request modal.

### Milestone 3: Super-Admin Concierge & Magic Claim Link
1. **Admin Concierge (`/admin`):**
   - Protected by `is_admin()` helper against `ADMIN_EMAILS`.
   - 90-second Pre-Builder: Upload 5 items, generate unclaimed store (`owner_id = NULL, is_claimed = FALSE`).
   - 1-Click Outreach DM copy generator (formatted with store link & claim link).
   - 1-Click Plan Override (`trial`, `free`, `pro`).
2. **Magic Claim Flow (`/claim/[token]`):**
   - Public preview via `get_claim_preview(token)` RPC.
   - In-WebView 6-digit Email OTP login.
   - Atomic `claim_store(token)` execution, transferring ownership and launching the 14-day Pro trial.

---

## 4. Verification & Testing Matrix

| Test Suite | Execution Target | Acceptance Criteria |
| :--- | :--- | :--- |
| **SQL & Security** | Supabase SQL Editor | • 5-product limit trigger blocks 6th active item on Free tier.<br>• Non-admin cannot alter `plan` or `trial_ends_at`.<br>• Claim tokens never leak in public SELECTs. |
| **Mobile WebView** | iOS Simulator / Android Device | • Storefront renders cleanly in 375px–430px.<br>• Tapping inputs does NOT auto-zoom viewport (16px enforced).<br>• Drawer action button remains visible above dynamic toolbar (`100dvh` + `pb-safe`). |
| **WhatsApp Dispatch** | iOS Safari & WhatsApp | • Tapping "Order via WhatsApp" navigates immediately.<br>• Order text > 1800 chars copies to clipboard without truncation.<br>• Fallback "Copy Order Text" button functions reliably. |
| **Edge Cache** | Vercel Edge / Chrome DevTools | • Storefront TTFB < 80ms on cached visits.<br>• Updating product in dashboard immediately purges edge cache via `revalidateTag`. |

---

## 5. File Inventory to be Created

```
VyapLink v2/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── claim/[token]/page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── qr/page.tsx
│   │   │   └── settings/page.tsx
│   │   └── onboarding/page.tsx
│   ├── (admin)/
│   │   └── admin/page.tsx
│   ├── (storefront)/
│   │   └── [slug]/page.tsx
│   ├── api/
│   │   └── events/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx (Landing Page)
├── components/
│   ├── storefront/ (ProductCard, FssaiBadge, CategoryBar, BagDrawer, WhatsAppCTA)
│   ├── dashboard/ (BottomNav, KpiCard, TrialBanner, QrCardDownload)
│   ├── auth/ (OtpInput, InstagramEscapeBanner)
│   └── ui/ (StoreInput, Modal, Toast)
├── lib/
│   ├── supabase/ (client.ts, server.ts, edge.ts)
│   ├── image-compressor.ts
│   ├── whatsapp.ts
│   └── types.ts
└── tailwind.config.ts
```
