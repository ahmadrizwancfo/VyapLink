import { DeliveryConfig, Store, StoreCoupon } from './types';

export interface StorePlanStatus {
  effectivePlan: 'business' | 'pro' | 'trial' | 'free';
  isBusinessActive: boolean;
  isProActive: boolean;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  daysLeft: number;
  maxActiveProducts: number | null; // null means unlimited
}

export function getStorePlanStatus(store: Pick<Store, 'plan' | 'trial_ends_at'>): StorePlanStatus {
  const now = Date.now();
  const trialEndsMs = store.trial_ends_at ? new Date(store.trial_ends_at).getTime() : 0;
  const msRemaining = Math.max(0, trialEndsMs - now);
  const daysLeft = Math.ceil(msRemaining / (1000 * 60 * 60 * 24));

  if (store.plan === 'business') {
    return {
      effectivePlan: 'business',
      isBusinessActive: true,
      isProActive: true,
      isTrialActive: false,
      isTrialExpired: false,
      daysLeft: 0,
      maxActiveProducts: null,
    };
  }

  if (store.plan === 'pro') {
    return {
      effectivePlan: 'pro',
      isBusinessActive: false,
      isProActive: true,
      isTrialActive: false,
      isTrialExpired: false,
      daysLeft: 0,
      maxActiveProducts: null,
    };
  }

  if (store.plan === 'trial' && trialEndsMs > now) {
    return {
      effectivePlan: 'trial',
      isBusinessActive: false,
      isProActive: true,
      isTrialActive: true,
      isTrialExpired: false,
      daysLeft,
      maxActiveProducts: null,
    };
  }

  return {
    effectivePlan: 'free',
    isBusinessActive: false,
    isProActive: false,
    isTrialActive: false,
    isTrialExpired: store.plan === 'trial' && trialEndsMs <= now,
    daysLeft: 0,
    maxActiveProducts: 20,
  };
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: StoreCoupon | null | undefined
): number {
  if (!coupon || !coupon.is_active || subtotal <= 0 || coupon.value <= 0) {
    return 0;
  }
  if (coupon.type === 'percent') {
    const pct = Math.min(100, coupon.value);
    return Math.min(subtotal, Math.round((subtotal * pct) / 100));
  }
  return Math.min(subtotal, Math.round(coupon.value));
}

export function calculateDeliveryFee(
  subtotalAfterDiscount: number,
  deliveryConfig: DeliveryConfig | null | undefined,
  fulfillmentType: 'delivery' | 'pickup' | 'studio' | 'home_visit'
): number {
  if (!deliveryConfig || fulfillmentType === 'pickup' || fulfillmentType === 'studio') {
    return 0;
  }
  const flatFee = Math.max(0, Number(deliveryConfig.flat_fee) || 0);
  if (flatFee <= 0) {
    return 0;
  }
  const freeAbove =
    deliveryConfig.free_above && deliveryConfig.free_above > 0
      ? Number(deliveryConfig.free_above)
      : null;
  if (freeAbove !== null && subtotalAfterDiscount >= freeAbove) {
    return 0;
  }
  return Math.round(flatFee);
}

export function isStorePlanExpired(
  store: Pick<Store, 'plan' | 'plan_expires_at'>
): boolean {
  if ((store.plan !== 'pro' && store.plan !== 'business') || !store.plan_expires_at) {
    return false;
  }
  return new Date(store.plan_expires_at).getTime() <= Date.now();
}

export interface BulkImportRow {
  name: string;
  price: number;
  category: string;
}

export function parseBulkImportLines(raw: string): BulkImportRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: BulkImportRow[] = [];
  for (const line of lines) {
    const parts = line.includes('\t') ? line.split('\t') : line.split(',');
    if (parts.length < 2) continue;

    const cleanName = parts[0].replace(/^["']|["']$/g, '').trim();
    const rawPrice = parts[1].replace(/^["']|["']$/g, '').replace(/[₹,\s]/g, '').trim();
    const cleanCategory = (parts[2] || '').replace(/^["']|["']$/g, '').trim() || 'General';

    if (!cleanName || /^name$/i.test(cleanName)) continue;
    const price = Number(rawPrice);
    if (!Number.isFinite(price) || price < 0) continue;

    parsed.push({
      name: cleanName.slice(0, 120),
      price: Math.round(price * 100) / 100,
      category: cleanCategory.slice(0, 60),
    });
  }
  return parsed;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes('demo.supabase.co') &&
      !url.includes('your-project.supabase.co') &&
      key !== 'demo-anon-key'
  );
}
