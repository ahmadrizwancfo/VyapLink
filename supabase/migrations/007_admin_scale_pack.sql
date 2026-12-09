-- ============================================================================
-- VYAPLINK PHASE 3: FOUNDER ADMIN SCALE PACK
-- ============================================================================

-- 1. Add subscription expiry & moderation columns on stores
ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN NOT NULL DEFAULT false;

-- 2. Protect plan_expires_at and is_suspended from non-admin owner mutation
CREATE OR REPLACE FUNCTION trg_guard_store_owner_mutation()
RETURNS TRIGGER AS $$
BEGIN
    IF (auth.role() = 'service_role' OR is_admin()) THEN
        RETURN NEW;
    END IF;

    IF NEW.plan IS DISTINCT FROM OLD.plan THEN
        RAISE EXCEPTION 'Cannot modify store plan directly. Upgrade via billing.';
    END IF;
    IF NEW.trial_ends_at IS DISTINCT FROM OLD.trial_ends_at THEN
        RAISE EXCEPTION 'Cannot modify trial duration directly.';
    END IF;
    IF NEW.plan_expires_at IS DISTINCT FROM OLD.plan_expires_at THEN
        RAISE EXCEPTION 'Cannot modify subscription expiry directly.';
    END IF;
    IF NEW.is_suspended IS DISTINCT FROM OLD.is_suspended THEN
        RAISE EXCEPTION 'Cannot modify store suspension status directly.';
    END IF;
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.is_claimed IS DISTINCT FROM OLD.is_claimed THEN
        RAISE EXCEPTION 'Cannot modify store ownership directly.';
    END IF;

    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
