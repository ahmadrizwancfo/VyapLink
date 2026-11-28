'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext, getDashboardDbClient } from '@/lib/dashboard-auth';
import { validateSlug } from '@/lib/constants';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { BusinessType, DietaryType, ProductVariant, ServiceConfig } from '@/lib/types';

export async function checkSlugAvailabilityAction(rawSlug: string): Promise<{
  available: boolean;
  error?: string;
}> {
  const slug = rawSlug.trim().toLowerCase();
  const validationErr = validateSlug(slug);
  if (validationErr) {
    return { available: false, error: validationErr };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('stores')
    .select('id')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    return { available: false, error: 'Could not verify slug availability.' };
  }

  if (data) {
    return { available: false, error: 'This store link is already taken.' };
  }

  return { available: true };
}

export interface CreateStoreInput {
  name: string;
  slug: string;
  businessType: BusinessType;
  whatsappNumber: string;
  city: string;
  tagline?: string;
  logoUrl?: string | null;
  accentColor?: string;
}

export async function createStoreAction(input: CreateStoreInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be signed in to create a store.' };
  }

  const cleanSlug = input.slug.trim().toLowerCase();
  const slugError = validateSlug(cleanSlug);
  if (slugError) {
    return { error: slugError };
  }

  const normalizedPhone = normalizeIndianPhone(input.whatsappNumber);
  if (!/^(91)?[6-9]\d{9}$/.test(normalizedPhone)) {
    return { error: 'Please enter a valid 10-digit Indian WhatsApp mobile number.' };
  }

  if (!input.name.trim()) {
    return { error: 'Business name is required.' };
  }

  const { data: store, error } = await supabase
    .from('stores')
    .insert({
      owner_id: user.id,
      slug: cleanSlug,
      name: input.name.trim(),
      tagline: input.tagline?.trim() || null,
      city: input.city.trim() || null,
      business_type: input.businessType,
      whatsapp_number: normalizedPhone,
      logo_url: input.logoUrl || null,
      accent_color: input.accentColor || '#DC4405',
      is_claimed: true,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { error: 'That store link was just claimed. Please pick another.' };
    }
    return { error: error.message || 'Could not create store.' };
  }

  revalidateTag(`store-${cleanSlug}`);
  revalidatePath('/dashboard');
  return { store };
}

export interface UpsertProductInput {
  id?: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  compareAtPrice?: number | null;
  imageUrl?: string | null;
  dietaryType?: DietaryType;
  variants?: ProductVariant[];
  durationMins?: number | null;
  isAvailable: boolean;
}

export async function upsertProductAction(input: UpsertProductInput) {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized', code: 'UNAUTHORIZED' };
  }

  if (!input.name.trim()) {
    return { error: 'Product or service name is required.' };
  }

  if (Number.isNaN(input.price) || input.price < 0) {
    return { error: 'Price must be 0 or greater.' };
  }

  const supabase = await getDashboardDbClient(isDemoBypass);
  const payload = {
    store_id: store.id,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    category: input.category.trim() || 'General',
    price: Number(input.price),
    compare_at_price:
      input.compareAtPrice && input.compareAtPrice > 0 ? Number(input.compareAtPrice) : null,
    image_url: input.imageUrl || null,
    dietary_type: store.business_type === 'food' ? input.dietaryType || 'veg' : null,
    variants: input.variants || [],
    duration_mins:
      store.business_type === 'service' && input.durationMins ? Number(input.durationMins) : null,
    is_available: input.isAvailable,
  };

  const query = input.id
    ? supabase
        .from('products')
        .update(payload)
        .eq('id', input.id)
        .eq('store_id', store.id)
        .select('*')
        .single()
    : supabase.from('products').insert(payload).select('*').single();

  const { data, error } = await query;

  if (error) {
    if (error.message?.includes('Free plan limit reached')) {
      return {
        error:
          'Free plan limit reached (5 active items max). Pause an active item or upgrade to Pro for unlimited items.',
        code: 'FREE_LIMIT_REACHED',
      };
    }
    return { error: error.message || 'Could not save product.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard');
  return { product: data };
}

export async function toggleProductAvailabilityAction(productId: string, isAvailable: boolean) {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const supabase = await getDashboardDbClient(isDemoBypass);
  const { data, error } = await supabase
    .from('products')
    .update({ is_available: isAvailable })
    .eq('id', productId)
    .eq('store_id', store.id)
    .select('*')
    .single();

  if (error) {
    if (error.message?.includes('Free plan limit reached')) {
      return {
        error:
          'Free plan limit reached (5 active items max). Pause another item or upgrade to Pro.',
        code: 'FREE_LIMIT_REACHED',
      };
    }
    return { error: error.message || 'Could not update availability.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  return { product: data };
}

export async function deleteProductAction(productId: string) {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const supabase = await getDashboardDbClient(isDemoBypass);
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)
    .eq('store_id', store.id);

  if (error) {
    return { error: error.message || 'Could not delete item.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  return { success: true };
}

export interface UpdateStoreSettingsInput {
  name: string;
  tagline?: string;
  city?: string;
  whatsappNumber: string;
  instagramHandle?: string;
  logoUrl?: string | null;
  accentColor: string;
  serviceConfig?: ServiceConfig;
}

export async function updateStoreSettingsAction(input: UpdateStoreSettingsInput) {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const normalizedPhone = normalizeIndianPhone(input.whatsappNumber);
  if (!/^(91)?[6-9]\d{9}$/.test(normalizedPhone)) {
    return { error: 'Please enter a valid 10-digit Indian mobile number.' };
  }

  if (!input.name.trim()) {
    return { error: 'Store name is required.' };
  }

  const cleanInstagram = input.instagramHandle
    ? input.instagramHandle.trim().replace(/^@/, '')
    : null;

  const supabase = await getDashboardDbClient(isDemoBypass);
  let updateQuery = supabase
    .from('stores')
    .update({
      name: input.name.trim(),
      tagline: input.tagline?.trim() || null,
      city: input.city?.trim() || null,
      whatsapp_number: normalizedPhone,
      instagram_handle: cleanInstagram,
      logo_url: input.logoUrl !== undefined ? input.logoUrl : store.logo_url,
      accent_color: input.accentColor || store.accent_color,
      service_config: input.serviceConfig || store.service_config,
    })
    .eq('id', store.id);

  if (!isDemoBypass) {
    updateQuery = updateQuery.eq('owner_id', user.id);
  }

  const { data, error } = await updateQuery.select('*').single();

  if (error) {
    return { error: error.message || 'Failed to update store settings.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/settings');
  revalidatePath('/dashboard/qr');
  return { store: data };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
