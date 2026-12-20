import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import { verifyRazorpaySignature } from '../lib/razorpay';
import {
  formatSlugCandidate,
  validateSlug,
  sanitizeNextPath,
  VYAPLINK_PRO_UPGRADE,
  VYAPLINK_BUSINESS_UPGRADE,
  VYAPLINK_BRAND,
  ONBOARDING_CATEGORIES,
  STARTER_CATALOGS_BY_CATEGORY,
  isValidMetaPixelId,
  isValidGa4Id,
  normalizeCustomDomain,
  isValidCustomDomain,
  STORE_THEMES,
  resolveStoreLayout,
} from '../lib/constants';
import {
  getStorePlanStatus,
  calculateCouponDiscount,
  calculateDeliveryFee,
  parseBulkImportLines,
  isStorePlanExpired,
} from '../lib/store-utils';
import { normalizeIndianPhone, buildWhatsAppDispatch, formatOrderReceipt } from '../lib/whatsapp';
import { Store, CartItem } from '../lib/types';

test('normalizeIndianPhone handles 10-digit, +91, and 91 formats', () => {
  assert.equal(normalizeIndianPhone('7858870287'), '917858870287');
  assert.equal(normalizeIndianPhone('+91 78588 70287'), '917858870287');
  assert.equal(normalizeIndianPhone('917858870287'), '917858870287');
});

test('buildWhatsAppDispatch enforces 1,800-char URL guard for massive carts', () => {
  const store: Store = {
    id: '11111111-1111-1111-1111-111111111111',
    owner_id: null,
    slug: 'lavanilla',
    name: 'La Vanilla Bakes',
    tagline: null,
    city: 'Bengaluru',
    business_type: 'food',
    whatsapp_number: '917858870287',
    instagram_handle: 'lavanillabakes',
    logo_url: null,
    accent_color: '#DC4405',
    service_config: { slots: ['morning'], modes: ['studio'] },
    payment_settings: { mode: 'none', upi_id: null, razorpay_key_id: null, cashfree_app_id: null },
    plan: 'pro',
    trial_ends_at: new Date(Date.now() + 86400000).toISOString(),
    is_claimed: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const hugeItems: CartItem[] = Array.from({ length: 25 }, (_, i) => ({
    productId: `prod-${i}`,
    productName: `Artisanal Belgian Dark Chocolate Truffle Cake Special Edition #${i + 1}`,
    price: 850,
    quantity: 2,
    selectedVariant: { label: '1.0 kg', price: 1600 },
    dietaryType: 'veg',
    durationMins: null,
  }));

  const res = buildWhatsAppDispatch(store, hugeItems, {
    customerName: 'Aarav',
    customerPhone: '9876543210',
    fulfillmentType: 'delivery',
    date: '2026-12-01',
    address: 'Indiranagar 100ft Road, Bengaluru',
  });

  assert.equal(res.isTooLong, true);
  assert.ok(res.whatsappUrl.startsWith('https://api.whatsapp.com/send?phone=917858870287&text='));
  assert.ok(res.whatsappUrl.includes(encodeURIComponent('Full itemized bill copied to clipboard')));
});

test('getStorePlanStatus computes pro, active trial, and expired free limits accurately', () => {
  const proStatus = getStorePlanStatus({
    plan: 'pro',
    trial_ends_at: new Date(Date.now() - 86400000).toISOString(),
  });
  assert.equal(proStatus.isProActive, true);
  assert.equal(proStatus.maxActiveProducts, null);

  const activeTrial = getStorePlanStatus({
    plan: 'trial',
    trial_ends_at: new Date(Date.now() + 5 * 86400000).toISOString(),
  });
  assert.equal(activeTrial.isProActive, true);
  assert.equal(activeTrial.isTrialActive, true);
  assert.ok(activeTrial.daysLeft >= 5);

  const expiredTrial = getStorePlanStatus({
    plan: 'trial',
    trial_ends_at: new Date(Date.now() - 86400000).toISOString(),
  });
  assert.equal(expiredTrial.isProActive, false);
  assert.equal(expiredTrial.effectivePlan, 'free');
  assert.equal(expiredTrial.maxActiveProducts, 20);
});

test('validateSlug, formatSlugCandidate, and sanitizeNextPath reject unsafe inputs', () => {
  assert.equal(formatSlugCandidate('La Vanilla Bakes!'), 'la-vanilla-bakes');
  assert.equal(validateSlug('la-vanilla-bakes'), null);
  assert.ok(validateSlug('admin')?.includes('reserved'));
  assert.ok(validateSlug('ab')?.includes('at least 3'));

  assert.equal(sanitizeNextPath('/dashboard/products'), '/dashboard/products');
  assert.equal(sanitizeNextPath('https://evil.com'), '/dashboard');
  assert.equal(sanitizeNextPath('//evil.com'), '/dashboard');
});

test('Production contact and billing defaults match configured brand details', () => {
  assert.equal(VYAPLINK_BRAND.supportWhatsapp, '917858870287');
  assert.equal(VYAPLINK_BRAND.upiId, '909774794@ybl');
  assert.equal(VYAPLINK_BRAND.instagramUrl, 'https://instagram.com/vyaplink');
  assert.equal(VYAPLINK_BRAND.supportEmail, 'vyaplink@gmail.com');
  assert.equal(VYAPLINK_PRO_UPGRADE.whatsappNumber, '917858870287');
  assert.equal(VYAPLINK_PRO_UPGRADE.upiId, '909774794@ybl');
});

test('All 9 onboarding categories map to valid DB businessType and starter templates', () => {
  assert.equal(ONBOARDING_CATEGORIES.length, 9);
  const allowedTypes = new Set(['food', 'service', 'retail', 'general']);
  for (const cat of ONBOARDING_CATEGORIES) {
    assert.ok(allowedTypes.has(cat.businessType));
    const items = STARTER_CATALOGS_BY_CATEGORY[cat.id];
    assert.ok(Array.isArray(items) && items.length >= 2);
  }
});

test('calculateCouponDiscount and formatOrderReceipt apply flat and percent discounts cleanly', () => {
  assert.equal(
    calculateCouponDiscount(500, {
      code: 'DIWALI50',
      type: 'flat',
      value: 50,
      is_active: true,
    }),
    50
  );
  assert.equal(
    calculateCouponDiscount(500, {
      code: 'WELCOME10',
      type: 'percent',
      value: 10,
      is_active: true,
    }),
    50
  );
  assert.equal(
    calculateCouponDiscount(40, {
      code: 'BIG100',
      type: 'flat',
      value: 100,
      is_active: true,
    }),
    40
  );
  assert.equal(
    calculateCouponDiscount(500, {
      code: 'PAUSED',
      type: 'flat',
      value: 50,
      is_active: false,
    }),
    0
  );

  const store: Store = {
    id: '22222222-2222-2222-2222-222222222222',
    owner_id: null,
    slug: 'test-bakery',
    name: 'Test Bakery',
    tagline: null,
    city: 'Mumbai',
    business_type: 'food',
    whatsapp_number: '917858870287',
    instagram_handle: null,
    logo_url: null,
    accent_color: '#DC4405',
    service_config: { slots: ['morning'], modes: ['studio'] },
    payment_settings: { mode: 'none', upi_id: null, razorpay_key_id: null, cashfree_app_id: null },
    plan: 'pro',
    trial_ends_at: new Date(Date.now() + 86400000).toISOString(),
    is_claimed: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const receipt = formatOrderReceipt(
    store,
    [
      {
        productId: 'p1',
        productName: 'Chocolate Cake',
        price: 500,
        quantity: 1,
      },
    ],
    {
      customerName: 'Riya',
      customerPhone: '9876543210',
      fulfillmentType: 'pickup',
      date: '2026-12-10',
      couponCode: 'DIWALI50',
      discountAmount: 50,
    },
    'VL-TEST1'
  );

  assert.ok(receipt.includes('DIWALI50'));
  assert.ok(receipt.includes('-₹50'));
  assert.ok(receipt.includes('₹450'));
});

test('Shop Business (3rd tier) plan status, pricing, and domain/tracking validators work cleanly', () => {
  const biz = getStorePlanStatus({
    plan: 'business',
    trial_ends_at: new Date(Date.now() - 86400000).toISOString(),
  });
  assert.equal(biz.effectivePlan, 'business');
  assert.equal(biz.isBusinessActive, true);
  assert.equal(biz.isProActive, true);
  assert.equal(biz.maxActiveProducts, null);

  assert.equal(VYAPLINK_BUSINESS_UPGRADE.monthlyPrice, 399);
  assert.equal(VYAPLINK_BUSINESS_UPGRADE.yearlyPrice, 3999);

  assert.equal(isValidMetaPixelId('123456789012345'), true);
  assert.equal(isValidMetaPixelId('<script>alert(1)</script>'), false);

  assert.equal(isValidGa4Id('G-AB12CD34EF'), true);
  assert.equal(isValidGa4Id('BAD-123'), false);

  assert.equal(normalizeCustomDomain('https://Shop.YourBrand.com/'), 'shop.yourbrand.com');
  assert.equal(isValidCustomDomain('shop.yourbrand.com'), true);
  assert.equal(isValidCustomDomain('not a domain'), false);
});

test('calculateDeliveryFee applies flat fee, free threshold, and pickup exemption cleanly', () => {
  const cfg = { flat_fee: 60, free_above: 999 };
  assert.equal(calculateDeliveryFee(500, cfg, 'delivery'), 60);
  assert.equal(calculateDeliveryFee(999, cfg, 'delivery'), 0);
  assert.equal(calculateDeliveryFee(500, cfg, 'pickup'), 0);
  assert.equal(calculateDeliveryFee(500, cfg, 'studio'), 0);
});

test('parseBulkImportLines parses CSV and pasted product lines cleanly', () => {
  const raw = `
Name, Price, Category
Chocolate Truffle Cake, ₹850, Cakes
"Red Velvet Cupcake", 450
Invalid Line Without Price
Sourdough Loaf, 280, Breads
`;
  const parsed = parseBulkImportLines(raw);
  assert.equal(parsed.length, 3);
  assert.deepEqual(parsed[0], { name: 'Chocolate Truffle Cake', price: 850, category: 'Cakes' });
  assert.deepEqual(parsed[1], { name: 'Red Velvet Cupcake', price: 450, category: 'General' });
  assert.deepEqual(parsed[2], { name: 'Sourdough Loaf', price: 280, category: 'Breads' });
});

test('isStorePlanExpired detects expired vs active paid subscriptions cleanly', () => {
  assert.equal(isStorePlanExpired({ plan: 'pro', plan_expires_at: null }), false);
  assert.equal(
    isStorePlanExpired({
      plan: 'pro',
      plan_expires_at: new Date(Date.now() + 86400000).toISOString(),
    }),
    false
  );
  assert.equal(
    isStorePlanExpired({
      plan: 'business',
      plan_expires_at: new Date(Date.now() - 86400000).toISOString(),
    }),
    true
  );
  assert.equal(
    isStorePlanExpired({
      plan: 'free',
      plan_expires_at: new Date(Date.now() - 86400000).toISOString(),
    }),
    false
  );
});

test('STORE_THEMES and resolveStoreLayout provide 4 themes and smart category defaults', () => {
  assert.equal(Object.keys(STORE_THEMES).length, 4);
  assert.equal(resolveStoreLayout('auto', 'retail'), 'grid');
  assert.equal(resolveStoreLayout('auto', 'general'), 'grid');
  assert.equal(resolveStoreLayout('auto', 'food'), 'list');
  assert.equal(resolveStoreLayout('auto', 'service'), 'list');
  assert.equal(resolveStoreLayout('grid', 'food'), 'grid');
  assert.equal(resolveStoreLayout('list', 'retail'), 'list');
});

test('verifyRazorpaySignature validates HMAC-SHA256 signatures and rejects tampering', () => {
  const secret = 'test_secret_123';
  const orderId = 'order_ABC123';
  const paymentId = 'pay_XYZ789';
  const validSig = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(verifyRazorpaySignature(orderId, paymentId, validSig, secret), true);
  assert.equal(verifyRazorpaySignature(orderId, paymentId, 'tampered_sig', secret), false);
  assert.equal(verifyRazorpaySignature('', paymentId, validSig, secret), false);
});
