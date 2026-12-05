-- ============================================================================
-- VYAPLINK COMPETITOR PACK: ORDER LOG, DELIVERY FEES & TRUST BADGES
-- ============================================================================

-- 1. Add delivery_config and trust_badges to stores
ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS delivery_config JSONB NOT NULL DEFAULT '{"flat_fee": 0, "free_above": null}'::jsonb,
    ADD COLUMN IF NOT EXISTS trust_badges JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Lightweight Store Orders table (saved on WhatsApp / Razorpay checkout)
CREATE TABLE IF NOT EXISTS store_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    order_ref TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    fulfillment_type TEXT NOT NULL DEFAULT 'delivery',
    address TEXT,
    customer_note TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    coupon_code TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_orders_store_created
    ON store_orders(store_id, created_at DESC);

ALTER TABLE store_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert of store_orders" ON store_orders;
CREATE POLICY "Allow public insert of store_orders"
    ON store_orders FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Owners can view own store_orders" ON store_orders;
CREATE POLICY "Owners can view own store_orders"
    ON store_orders FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM stores
            WHERE stores.id = store_orders.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );

DROP POLICY IF EXISTS "Owners can update own store_orders" ON store_orders;
CREATE POLICY "Owners can update own store_orders"
    ON store_orders FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM stores
            WHERE stores.id = store_orders.store_id AND stores.owner_id = auth.uid()
        ) OR is_admin()
    );
