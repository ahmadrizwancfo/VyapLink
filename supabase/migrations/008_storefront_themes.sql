-- ============================================================================
-- VYAPLINK STOREFRONT VISUAL TRANSFORMATION: THEMES, COVER BANNER & FEATURED
-- ============================================================================

ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS theme_id TEXT NOT NULL DEFAULT 'warm_editorial'
        CHECK (theme_id IN ('warm_editorial', 'minimal_white', 'midnight_luxe', 'soft_pastel')),
    ADD COLUMN IF NOT EXISTS layout_mode TEXT NOT NULL DEFAULT 'auto'
        CHECK (layout_mode IN ('auto', 'grid', 'list')),
    ADD COLUMN IF NOT EXISTS cover_url TEXT;

ALTER TABLE products
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
