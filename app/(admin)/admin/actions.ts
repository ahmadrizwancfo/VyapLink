'use server';

import crypto from 'crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { nanoid } from 'nanoid';
import { createClient } from '@/lib/supabase/server';
import { validateSlug } from '@/lib/constants';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { BusinessType, StorePlan, DietaryType } from '@/lib/types';

export interface ConciergeStarterItem {
  name: string;
  price: number;
  category: string;
  dietaryType?: DietaryType;
  durationMins?: number | null;
}

export interface CreateConciergeStoreInput {
  name: string;
  slug: string;
  businessType: BusinessType;
  whatsappNumber: string;
  city: string;
  tagline?: string;
  instagramHandle?: string;
  accentColor?: string;
  starterItems?: ConciergeStarterItem[];
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

async function requireAdminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase: null, error: 'Unauthorized: Sign in required.' };
  }

  const { data: isAdmin, error: adminErr } = await supabase.rpc('is_admin');
  if (adminErr || !isAdmin) {
    return { supabase: null, error: 'Forbidden: Admin access required.' };
  }

  return { supabase, error: null };
}

export async function createConciergeStoreAction(input: CreateConciergeStoreInput) {
  const { supabase, error: authErr } = await requireAdminClient();
  if (!supabase || authErr) {
    return { error: authErr || 'Unauthorized' };
  }

  const cleanSlug = input.slug.trim().toLowerCase();
  const slugErr = validateSlug(cleanSlug);
  if (slugErr) {
    return { error: slugErr };
  }

  if (!input.name.trim()) {
    return { error: 'Business name is required.' };
  }

  const normalizedPhone = normalizeIndianPhone(input.whatsappNumber);
  if (!/^(91)?[6-9]\d{9}$/.test(normalizedPhone)) {
    return { error: 'Enter a valid 10-digit Indian WhatsApp mobile number.' };
  }

  // 1. Insert unclaimed store with owner_id = null, is_claimed = false (permitted by is_admin() RLS + trigger)
  const { data: store, error: storeErr } = await supabase
    .from('stores')
    .insert({
      owner_id: null,
      slug: cleanSlug,
      name: input.name.trim(),
      tagline: input.tagline?.trim() || null,
      city: input.city.trim() || null,
      business_type: input.businessType,
      whatsapp_number: normalizedPhone,
      instagram_handle: input.instagramHandle?.trim().replace(/^@/, '') || null,
      accent_color: input.accentColor || '#DC4405',
      plan: 'trial',
      trial_ends_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      is_claimed: false,
    })
    .select('*')
    .single();

  if (storeErr || !store) {
    if (storeErr?.code === '23505') {
      return { error: `Slug "${cleanSlug}" already exists.` };
    }
    return { error: storeErr?.message || 'Failed to create concierge store.' };
  }

  // 2. Insert starter products if provided
  const validItems = (input.starterItems || []).filter((item) => item.name.trim());
  if (validItems.length > 0) {
    const productRows = validItems.map((item, idx) => ({
      store_id: store.id,
      name: item.name.trim(),
      category: item.category.trim() || 'Featured',
      price: Number(item.price) || 0,
      dietary_type: input.businessType === 'food' ? item.dietaryType || 'veg' : null,
      duration_mins:
        input.businessType === 'service' ? Number(item.durationMins) || 60 : null,
      is_available: true,
      sort_order: idx + 1,
    }));

    await supabase.from('products').insert(productRows);
  }

  // 3. Generate raw token with nanoid, hash with SHA-256, insert into store_claims
  const rawToken = nanoid(24);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();

  const { error: claimErr } = await supabase.from('store_claims').insert({
    store_id: store.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  if (claimErr) {
    return { error: `Store created, but claim token failed: ${claimErr.message}` };
  }

  revalidateTag(`store-${cleanSlug}`);
  revalidatePath('/admin');
  return { store, rawToken };
}

export async function overrideStorePlanAction(
  storeId: string,
  slug: string,
  plan: StorePlan,
  planExpiresAt?: string | null
) {
  const { supabase, error: authErr } = await requireAdminClient();
  if (!supabase || authErr) {
    return { error: authErr || 'Unauthorized' };
  }

  const updates: Record<string, unknown> = {
    plan,
    updated_at: new Date().toISOString(),
  };

  if (plan === 'trial') {
    updates.trial_ends_at = new Date(Date.now() + 14 * 86400000).toISOString();
    updates.plan_expires_at = null;
  } else if (plan === 'free') {
    updates.plan_expires_at = null;
  } else if (planExpiresAt !== undefined) {
    updates.plan_expires_at = planExpiresAt || null;
  }

  const { data: store, error } = await supabase
    .from('stores')
    .update(updates)
    .eq('id', storeId)
    .select('*')
    .single();

  if (error) {
    return { error: error.message || 'Plan override failed.' };
  }

  revalidateTag(`store-${slug}`);
  revalidatePath('/admin');
  revalidatePath('/dashboard');
  return { store };
}

export async function toggleStoreSuspendAction(
  storeId: string,
  slug: string,
  isSuspended: boolean
) {
  const { supabase, error: authErr } = await requireAdminClient();
  if (!supabase || authErr) {
    return { error: authErr || 'Unauthorized' };
  }

  const { data: store, error } = await supabase
    .from('stores')
    .update({
      is_suspended: isSuspended,
      updated_at: new Date().toISOString(),
    })
    .eq('id', storeId)
    .select('*')
    .single();

  if (error) {
    return { error: error.message || 'Could not update store suspension status.' };
  }

  revalidateTag(`store-${slug}`);
  revalidatePath('/admin');
  return { store };
}

export async function regenerateClaimTokenAction(storeId: string) {
  const { supabase, error: authErr } = await requireAdminClient();
  if (!supabase || authErr) {
    return { error: authErr || 'Unauthorized' };
  }

  const rawToken = nanoid(24);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();

  const { error } = await supabase
    .from('store_claims')
    .upsert(
      {
        store_id: storeId,
        token_hash: tokenHash,
        expires_at: expiresAt,
      },
      { onConflict: 'store_id' }
    );

  if (error) {
    return { error: error.message || 'Could not generate claim link.' };
  }

  return { rawToken };
}
