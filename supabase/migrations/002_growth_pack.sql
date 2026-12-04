-- ============================================================================
-- VYAPLINK GROWTH & CONVERSION PACK MIGRATION (002)
-- ============================================================================

-- 1. Update Free Plan Limit Trigger from 5 to 20 active products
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

        -- If not Pro and trial has expired, enforce max 20 active items
        IF NOT (v_plan = 'pro' OR (v_plan = 'trial' AND v_trial_ends > NOW())) THEN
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

-- 2. Add Urgency Tags & Frequently Bought Together (Upsells) to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS urgency_tag TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS upsell_product_ids UUID[] NOT NULL DEFAULT '{}';

-- 3. Add Simple Discount Coupons JSONB to stores
ALTER TABLE stores ADD COLUMN IF NOT EXISTS coupons JSONB NOT NULL DEFAULT '[]'::jsonb;
