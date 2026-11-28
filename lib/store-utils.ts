import { Store } from './types';

export interface StorePlanStatus {
  effectivePlan: 'pro' | 'trial' | 'free';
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

  if (store.plan === 'pro') {
    return {
      effectivePlan: 'pro',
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
      isProActive: true,
      isTrialActive: true,
      isTrialExpired: false,
      daysLeft,
      maxActiveProducts: null,
    };
  }

  return {
    effectivePlan: 'free',
    isProActive: false,
    isTrialActive: false,
    isTrialExpired: store.plan === 'trial' && trialEndsMs <= now,
    daysLeft: 0,
    maxActiveProducts: 5,
  };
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
