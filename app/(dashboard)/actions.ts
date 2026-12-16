'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { getStorePlanStatus } from '@/lib/store-utils';
import {
  OnboardingCategoryId,
  STARTER_CATALOGS,
  STARTER_CATALOGS_BY_CATEGORY,
  isValidCustomDomain,
  isValidGa4Id,
  isValidMetaPixelId,
  normalizeCustomDomain,
  validateSlug,
} from '@/lib/constants';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import {
  BusinessType,
  DeliveryConfig,
  DietaryType,
  PaymentSettings,
  ProductVariant,
  ServiceConfig,
  StoreCoupon,
  StoreLayoutMode,
  StoreOrderStatus,
  StoreThemeId,
  TrackingConfig,
} from '@/lib/types';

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
  categoryTemplate?: OnboardingCategoryId;
  whatsappNumber: string;
  city: string;
  tagline?: string;
  instagramHandle?: string;
  logoUrl?: string | null;
  accentColor?: string;
  seedStarterItems?: boolean;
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

  const cleanInstagram = input.instagramHandle
    ? input.instagramHandle.trim().replace(/^@/, '')
    : null;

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
      instagram_handle: cleanInstagram,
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

  // Seed 3 editable starter items so the new storefront is immediately live & testable
  if (input.seedStarterItems !== false && store) {
    const starterItems =
      (input.categoryTemplate && STARTER_CATALOGS_BY_CATEGORY[input.categoryTemplate]) ||
      STARTER_CATALOGS[input.businessType] ||
      STARTER_CATALOGS.general;
    const rows = starterItems.map((item, idx) => ({
      store_id: store.id,
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      dietary_type: item.dietary_type ?? null,
      variants: item.variants ?? [],
      duration_mins: item.duration_mins ?? null,
      is_available: true,
      sort_order: idx + 1,
    }));
    await supabase.from('products').insert(rows);
  }

  revalidateTag(`store-${cleanSlug}`);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/products');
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
  galleryUrls?: string[];
  dietaryType?: DietaryType;
  variants?: ProductVariant[];
  durationMins?: number | null;
  urgencyTag?: string | null;
  upsellProductIds?: string[];
  isFeatured?: boolean;
  isSoldOut?: boolean;
  isAvailable: boolean;
}

export async function upsertProductAction(input: UpsertProductInput) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized', code: 'UNAUTHORIZED' };
  }

  if (!input.name.trim()) {
    return { error: 'Product or service name is required.' };
  }

  if (Number.isNaN(input.price) || input.price < 0) {
    return { error: 'Price must be 0 or greater.' };
  }

  const supabase = await createClient();
  const planStatus = getStorePlanStatus(store);

  // Enforce 20-product Free Tier limit before inserting or activating
  if (!planStatus.isProActive && input.isAvailable) {
    let countQuery = supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', store.id)
      .eq('is_available', true);
    if (input.id) {
      countQuery = countQuery.neq('id', input.id);
    }
    const { count } = await countQuery;
    if ((count || 0) >= 20) {
      return {
        error:
          'Free plan limit reached (20 active products max). Upgrade to Shop Pro (₹199/mo) for unlimited products.',
        code: 'FREE_LIMIT_REACHED',
      };
    }
  }

  const cleanUpsells = (input.upsellProductIds || [])
    .filter((id) => id && id !== input.id)
    .slice(0, 2);

  const cleanGallery = Array.from(
    new Set(
      [input.imageUrl, ...(input.galleryUrls || [])]
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .map((u) => u.trim())
    )
  ).slice(0, 3);

  const payload = {
    store_id: store.id,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    category: input.category.trim() || 'General',
    price: Number(input.price),
    compare_at_price:
      input.compareAtPrice && input.compareAtPrice > 0 ? Number(input.compareAtPrice) : null,
    image_url: cleanGallery[0] || null,
    gallery_urls: cleanGallery,
    dietary_type: store.business_type === 'food' ? input.dietaryType || 'veg' : null,
    variants: input.variants || [],
    duration_mins:
      store.business_type === 'service' && input.durationMins ? Number(input.durationMins) : null,
    urgency_tag: input.urgencyTag?.trim() || null,
    upsell_product_ids: cleanUpsells,
    is_featured: Boolean(input.isFeatured),
    is_sold_out: Boolean(input.isSoldOut),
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
          'Free plan limit reached (20 active items max). Pause an active item or upgrade to Pro for unlimited items.',
        code: 'FREE_LIMIT_REACHED',
      };
    }
    return { error: error.message || 'Could not save product.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard/fast-edit');
  revalidatePath('/dashboard');
  return { product: data };
}

export interface FastEditRowInput {
  id?: string;
  name: string;
  price: number;
  category: string;
  imageUrl?: string | null;
  isAvailable: boolean;
}

export async function bulkSaveFastEditAction(rows: FastEditRowInput[]) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized', code: 'UNAUTHORIZED' };
  }

  const validRows = rows.filter((r) => r.name.trim() && !Number.isNaN(Number(r.price)) && Number(r.price) >= 0);
  if (validRows.length === 0) {
    return { error: 'Add at least one valid item with a name and price.' };
  }

  const planStatus = getStorePlanStatus(store);
  const activeIncomingCount = validRows.filter((r) => r.isAvailable).length;
  if (!planStatus.isProActive && activeIncomingCount > 20) {
    return {
      error: `Free plan allows up to 20 active products (you have ${activeIncomingCount} active). Upgrade to Shop Pro (₹199/mo) for unlimited products.`,
      code: 'FREE_LIMIT_REACHED',
    };
  }

  const supabase = await createClient();
  const toUpdate = validRows.filter((r) => Boolean(r.id));
  const toInsert = validRows.filter((r) => !r.id);

  // Update existing products in parallel
  if (toUpdate.length > 0) {
    const updateResults = await Promise.all(
      toUpdate.map((r) =>
        supabase
          .from('products')
          .update({
            name: r.name.trim(),
            price: Number(r.price),
            category: r.category.trim() || 'General',
            image_url: r.imageUrl ?? null,
            is_available: r.isAvailable,
          })
          .eq('id', r.id!)
          .eq('store_id', store.id)
      )
    );
    const failed = updateResults.find((res) => res.error);
    if (failed?.error) {
      if (failed.error.message?.includes('Free plan limit reached')) {
        return { error: failed.error.message, code: 'FREE_LIMIT_REACHED' };
      }
      return { error: failed.error.message || 'Failed updating one or more items.' };
    }
  }

  // Insert newly added rows
  if (toInsert.length > 0) {
    const { error: insertErr } = await supabase.from('products').insert(
      toInsert.map((r) => ({
        store_id: store.id,
        name: r.name.trim(),
        price: Number(r.price),
        category: r.category.trim() || 'General',
        image_url: r.imageUrl ?? null,
        dietary_type: store.business_type === 'food' ? 'veg' : null,
        is_available: r.isAvailable,
      }))
    );
    if (insertErr) {
      if (insertErr.message?.includes('Free plan limit reached')) {
        return { error: insertErr.message, code: 'FREE_LIMIT_REACHED' };
      }
      return { error: insertErr.message || 'Failed creating new items.' };
    }
  }

  const { data: freshProducts } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', store.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard/fast-edit');
  revalidatePath('/dashboard');
  return { products: freshProducts || [] };
}

export async function toggleProductAvailabilityAction(productId: string, isAvailable: boolean) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const supabase = await createClient();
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
          'Free plan limit reached (20 active items max). Pause another item or upgrade to Pro.',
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
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const supabase = await createClient();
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
  coverUrl?: string | null;
  accentColor: string;
  themeId?: StoreThemeId;
  layoutMode?: StoreLayoutMode;
  serviceConfig?: ServiceConfig;
  paymentSettings?: PaymentSettings;
  coupons?: StoreCoupon[];
  deliveryConfig?: DeliveryConfig;
  trustBadges?: string[];
  promoBanner?: string | null;
  customDomain?: string | null;
  trackingConfig?: TrackingConfig;
}

export async function updateStoreSettingsAction(input: UpdateStoreSettingsInput) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const planStatus = getStorePlanStatus(store);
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

  const requestedMode = input.paymentSettings?.mode || 'none';
  const cleanUpi = input.paymentSettings?.upi_id?.trim() || null;
  const cleanRazorpayKey = input.paymentSettings?.razorpay_key_id?.trim() || null;
  const cleanCashfreeAppId = input.paymentSettings?.cashfree_app_id?.trim() || null;

  if (requestedMode === 'upi' && (!cleanUpi || !cleanUpi.includes('@'))) {
    return { error: 'Please enter a valid UPI ID (e.g. yourname@okaxis or 9876543210@ybl).' };
  }
  if ((requestedMode === 'razorpay' || requestedMode === 'cashfree') && !planStatus.isBusinessActive) {
    return { error: 'Payment Gateway (Razorpay / Cashfree) requires the Shop Business plan (₹399/mo).' };
  }
  if (requestedMode === 'razorpay' && (!cleanRazorpayKey || !/^rzp_(live|test)_[A-Za-z0-9]{6,32}$/.test(cleanRazorpayKey))) {
    return { error: 'Enter a valid Razorpay Key ID (starts with rzp_live_ or rzp_test_).' };
  }
  if (requestedMode === 'cashfree' && (!cleanCashfreeAppId || cleanCashfreeAppId.length < 6)) {
    return { error: 'Enter a valid Cashfree App ID.' };
  }

  const nextPaymentSettings: PaymentSettings = input.paymentSettings
    ? {
        ...store.payment_settings,
        mode:
          requestedMode === 'upi' && cleanUpi
            ? 'upi'
            : requestedMode === 'razorpay' && cleanRazorpayKey
            ? 'razorpay'
            : requestedMode === 'cashfree' && cleanCashfreeAppId
            ? 'cashfree'
            : 'none',
        upi_id: cleanUpi,
        razorpay_key_id: cleanRazorpayKey,
        cashfree_app_id: cleanCashfreeAppId,
      }
    : store.payment_settings;

  let nextCustomDomain = store.custom_domain || null;
  if (input.customDomain !== undefined) {
    const normalizedDomain = input.customDomain ? normalizeCustomDomain(input.customDomain) : '';
    if (normalizedDomain) {
      if (!planStatus.isBusinessActive) {
        return { error: 'Custom domains require the Shop Business plan (₹399/mo).' };
      }
      if (normalizedDomain === 'vyaplink.in' || normalizedDomain.endsWith('.vyaplink.in')) {
        return { error: 'Your vyaplink.in subdomain is automatic — enter your own domain like shop.yourbrand.com.' };
      }
      if (!isValidCustomDomain(normalizedDomain)) {
        return { error: 'Enter a valid domain (e.g. shop.yourbrand.com).' };
      }
      nextCustomDomain = normalizedDomain;
    } else {
      nextCustomDomain = null;
    }
  }

  let nextTrackingConfig = store.tracking_config || { meta_pixel_id: null, ga4_id: null };
  if (input.trackingConfig !== undefined) {
    const rawPixel = input.trackingConfig.meta_pixel_id?.trim() || '';
    const rawGa4 = input.trackingConfig.ga4_id?.trim().toUpperCase() || '';
    if ((rawPixel || rawGa4) && !planStatus.isBusinessActive) {
      return { error: 'Meta Pixel & GA4 tracking require the Shop Business plan (₹399/mo).' };
    }
    if (rawPixel && !isValidMetaPixelId(rawPixel)) {
      return { error: 'Meta Pixel ID must be 10–20 digits (e.g. 123456789012345).' };
    }
    if (rawGa4 && !isValidGa4Id(rawGa4)) {
      return { error: 'GA4 Measurement ID must look like G-XXXXXXXXXX.' };
    }
    nextTrackingConfig = {
      meta_pixel_id: rawPixel || null,
      ga4_id: rawGa4 || null,
    };
  }

  const cleanCoupons = input.coupons
    ? input.coupons
        .map((c) => ({
          code: c.code.trim().toUpperCase().replace(/\s+/g, ''),
          type: c.type === 'percent' ? ('percent' as const) : ('flat' as const),
          value: Math.max(0, Number(c.value) || 0),
          is_active: Boolean(c.is_active),
        }))
        .filter((c) => c.code.length >= 2 && c.value > 0)
    : store.coupons || [];

  const cleanDeliveryConfig: DeliveryConfig = input.deliveryConfig
    ? {
        flat_fee: Math.max(0, Math.round(Number(input.deliveryConfig.flat_fee) || 0)),
        free_above:
          input.deliveryConfig.free_above && Number(input.deliveryConfig.free_above) > 0
            ? Math.round(Number(input.deliveryConfig.free_above))
            : null,
        min_order_amount:
          input.deliveryConfig.min_order_amount && Number(input.deliveryConfig.min_order_amount) > 0
            ? Math.round(Number(input.deliveryConfig.min_order_amount))
            : null,
      }
    : store.delivery_config || { flat_fee: 0, free_above: null, min_order_amount: null };

  const cleanTrustBadges = input.trustBadges
    ? Array.from(new Set(input.trustBadges.map((b) => b.trim()).filter(Boolean))).slice(0, 5)
    : store.trust_badges || [];

  const cleanPromoBanner =
    input.promoBanner !== undefined
      ? input.promoBanner?.trim().slice(0, 120) || null
      : store.promo_banner || null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('stores')
    .update({
      name: input.name.trim(),
      tagline: input.tagline?.trim() || null,
      city: input.city?.trim() || null,
      whatsapp_number: normalizedPhone,
      instagram_handle: cleanInstagram,
      logo_url: input.logoUrl !== undefined ? input.logoUrl : store.logo_url,
      cover_url: input.coverUrl !== undefined ? input.coverUrl : store.cover_url || null,
      accent_color: input.accentColor || store.accent_color,
      theme_id: input.themeId || store.theme_id || 'warm_editorial',
      layout_mode: input.layoutMode || store.layout_mode || 'auto',
      service_config: input.serviceConfig || store.service_config,
      payment_settings: nextPaymentSettings,
      coupons: cleanCoupons,
      delivery_config: cleanDeliveryConfig,
      trust_badges: cleanTrustBadges,
      promo_banner: cleanPromoBanner,
      custom_domain: nextCustomDomain,
      tracking_config: nextTrackingConfig,
    })
    .eq('id', store.id)
    .eq('owner_id', user.id)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { error: 'That custom domain is already connected to another store.' };
    }
    return { error: error.message || 'Failed to update store settings.' };
  }

  revalidateTag(`store-${store.slug}`);
  if (store.custom_domain) {
    revalidateTag(`domain-${store.custom_domain.toLowerCase()}`);
  }
  if (nextCustomDomain) {
    revalidateTag(`domain-${nextCustomDomain.toLowerCase()}`);
  }
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/settings');
  revalidatePath('/dashboard/qr');
  return { store: data };
}

export async function updateOrderStatusAction(orderId: string, status: StoreOrderStatus) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('store_orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .eq('store_id', store.id)
    .select('*')
    .single();

  if (error) {
    return { error: error.message || 'Could not update order status.' };
  }

  revalidatePath('/dashboard/orders');
  return { order: data };
}

export async function reorderProductsAction(orderedIds: string[]) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized' };
  }

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { error: 'No items to reorder.' };
  }

  const supabase = await createClient();
  const updates = orderedIds.map((id, index) =>
    supabase
      .from('products')
      .update({ sort_order: index })
      .eq('id', id)
      .eq('store_id', store.id)
  );

  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return { error: failed.error.message || 'Could not reorder items.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard/fast-edit');
  return { success: true };
}

export async function bulkImportProductsAction(
  items: Array<{ name: string; price: number; category?: string }>
) {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    return { error: 'Unauthorized', code: 'UNAUTHORIZED' };
  }

  const validItems = items
    .map((item) => ({
      name: item.name.trim(),
      price: Number(item.price),
      category: item.category?.trim() || 'General',
    }))
    .filter((item) => item.name.length > 0 && Number.isFinite(item.price) && item.price >= 0);

  if (validItems.length === 0) {
    return { error: 'No valid products found. Use format: Product Name, Price, Category' };
  }

  const supabase = await createClient();
  const planStatus = getStorePlanStatus(store);

  if (!planStatus.isProActive) {
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', store.id)
      .eq('is_available', true);

    const existingActive = count || 0;
    if (existingActive + validItems.length > 20) {
      return {
        error: `Free plan allows up to 20 active products (you have ${existingActive}, trying to import ${validItems.length}). Upgrade to Shop Pro (₹199/mo) for unlimited products.`,
        code: 'FREE_LIMIT_REACHED',
      };
    }
  }

  const { data: maxOrderRow } = await supabase
    .from('products')
    .select('sort_order')
    .eq('store_id', store.id)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const baseOrder = (maxOrderRow?.sort_order ?? -1) + 1;

  const { data: inserted, error } = await supabase
    .from('products')
    .insert(
      validItems.map((item, idx) => ({
        store_id: store.id,
        name: item.name.slice(0, 120),
        price: item.price,
        category: item.category.slice(0, 60),
        dietary_type: store.business_type === 'food' ? 'veg' : null,
        is_available: true,
        sort_order: baseOrder + idx,
      }))
    )
    .select('*');

  if (error) {
    if (error.message?.includes('Free plan limit reached')) {
      return {
        error:
          'Free plan limit reached (20 active items max). Upgrade to Shop Pro (₹199/mo) for unlimited items.',
        code: 'FREE_LIMIT_REACHED',
      };
    }
    return { error: error.message || 'Bulk import failed.' };
  }

  revalidateTag(`store-${store.slug}`);
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard/fast-edit');
  revalidatePath('/dashboard');
  return { products: inserted || [] };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
