-- ============================================================================
-- VYAPLINK 3RD PAID TIER: SHOP BUSINESS (₹399/mo | ₹3,999/yr)
-- ============================================================================

-- 1. Expand stores.plan CHECK constraint to include 'business'
DO $$
DECLARE
    v_conname TEXT;
BEGIN
    SELECT c.conname INTO v_conname
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'stores'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%plan%';

    IF v_conname IS NOT NULL THEN
        EXECUTE format('ALTER TABLE stores DROP CONSTRAINT %I', v_conname);
    END IF;
END $$;

ALTER TABLE stores
    ADD CONSTRAINT chk_stores_plan CHECK (plan IN ('trial', 'free', 'pro', 'business'));

-- 2. Add custom_domain and tracking_config columns on stores
ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS custom_domain TEXT UNIQUE,
    ADD COLUMN IF NOT EXISTS tracking_config JSONB NOT NULL DEFAULT '{"meta_pixel_id": null, "ga4_id": null}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_stores_custom_domain
    ON stores(custom_domain)
    WHERE custom_domain IS NOT NULL;

-- 3. Update product limit trigger so 'pro' and 'business' both have unlimited items
CREATE OR REPLACE FUNCTION trg_enforce_product_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_plan TEXT;
    v_trial_ends TIMESTAMPTZ;
    v_active_count INT;
BEGIN
    IF NEW.is_available = true THEN
        SELECT plan, trial_ends_at INTO v_plan, v_trial_ends
        FROM stores
        WHERE id = NEW.store_id
        FOR UPDATE;

        IF NOT (v_plan IN ('pro', 'business') OR (v_plan = 'trial' AND v_trial_ends > NOW())) THEN
            SELECT COUNT(*) INTO v_active_count
            FROM products
            WHERE store_id = NEW.store_id
              AND is_available = true
              AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

            IF v_active_count >= 20 THEN
                RAISE EXCEPTION 'Free plan limit reached (max 20 active products). Upgrade to Pro or pause another product.';
            END IF;
        END IF;
    END IF;
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
