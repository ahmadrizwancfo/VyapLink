-- ============================================================================
-- VYAPLINK PHASE 1: BUYER CONVERSION PACK
-- ============================================================================

-- 1. Storefront top announcement / promo bar
ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS promo_banner TEXT;

-- 2. Product Sold Out flag (visible with badge, separate from Hidden) & 3-photo gallery
ALTER TABLE products
    ADD COLUMN IF NOT EXISTS is_sold_out BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb;
