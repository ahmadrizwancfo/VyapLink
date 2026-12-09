-- ============================================================================
-- VYAPLINK PHASE 2: SELLER SPEED & TRUST PACK
-- ============================================================================

-- 1. Allow 'dispatched' status on store_orders for clear tracking timeline
DO $$
DECLARE
    v_conname TEXT;
BEGIN
    SELECT c.conname INTO v_conname
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'store_orders'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%status%';

    IF v_conname IS NOT NULL THEN
        EXECUTE format('ALTER TABLE store_orders DROP CONSTRAINT %I', v_conname);
    END IF;
END $$;

ALTER TABLE store_orders
    ADD CONSTRAINT chk_store_orders_status
    CHECK (status IN ('new', 'confirmed', 'dispatched', 'completed', 'cancelled'));

-- 2. Privacy-safe public order lookup RPC (Zero PII: no phone, no address, no full name)
CREATE OR REPLACE FUNCTION get_public_order_status(p_store_id UUID, p_order_ref TEXT)
RETURNS JSONB AS $$
DECLARE
    v_order store_orders%ROWTYPE;
BEGIN
    SELECT * INTO v_order
    FROM store_orders
    WHERE store_id = p_store_id
      AND upper(order_ref) = upper(trim(p_order_ref))
    ORDER BY created_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    RETURN jsonb_build_object(
        'order_ref', v_order.order_ref,
        'status', v_order.status,
        'fulfillment_type', v_order.fulfillment_type,
        'items', v_order.items,
        'subtotal', v_order.subtotal,
        'discount_amount', v_order.discount_amount,
        'delivery_fee', v_order.delivery_fee,
        'total_amount', v_order.total_amount,
        'coupon_code', v_order.coupon_code,
        'created_at', v_order.created_at,
        'updated_at', v_order.updated_at
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;
