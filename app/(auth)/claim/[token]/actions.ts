'use server';

import { cookies } from 'next/headers';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  createAdminClient,
  DEMO_OWNER_UUID,
  DEMO_STORE_COOKIE,
  hashClaimToken,
  isServiceRoleConfigured,
} from '@/lib/supabase/admin';

export async function claimStoreBypassAction(rawToken: string) {
  if (!isServiceRoleConfigured()) {
    return {
      error: 'SUPABASE_SERVICE_ROLE_KEY is missing in .env.local.',
    };
  }

  const tokenHash = hashClaimToken(rawToken);
  const admin = createAdminClient();

  // 1. Validate unexpired claim token
  const { data: claim, error: claimErr } = await admin
    .from('store_claims')
    .select('store_id, expires_at')
    .eq('token_hash', tokenHash)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (claimErr || !claim) {
    return { error: 'Invalid or expired claim token.' };
  }

  const trialEndsAt = new Date(Date.now() + 14 * 86400000).toISOString();

  // 2. Atomic ownership transfer using DEMO_OWNER_UUID
  let { data: updatedStore, error: updateErr } = await admin
    .from('stores')
    .update({
      owner_id: DEMO_OWNER_UUID,
      is_claimed: true,
      plan: 'trial',
      trial_ends_at: trialEndsAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', claim.store_id)
    .eq('is_claimed', false)
    .is('owner_id', null)
    .select('id, slug')
    .maybeSingle();

  // Fallback if auth.users FK blocks the synthetic UUID in a fresh Supabase DB
  if (updateErr?.code === '23503') {
    const retry = await admin
      .from('stores')
      .update({
        owner_id: null,
        is_claimed: true,
        plan: 'trial',
        trial_ends_at: trialEndsAt,
        updated_at: new Date().toISOString(),
      })
      .eq('id', claim.store_id)
      .eq('is_claimed', false)
      .select('id, slug')
      .maybeSingle();

    updatedStore = retry.data;
    updateErr = retry.error;
  }

  if (updateErr || !updatedStore) {
    return {
      error: updateErr?.message || 'Store could not be claimed or was already claimed.',
    };
  }

  // 3. Delete single-use claim row
  await admin.from('store_claims').delete().eq('store_id', claim.store_id);

  // 4. Persist demo store session cookie so /dashboard opens immediately during test
  const cookieStore = await cookies();
  cookieStore.set(DEMO_STORE_COOKIE, updatedStore.id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });

  revalidateTag(`store-${updatedStore.slug}`);
  revalidatePath('/admin');
  revalidatePath('/dashboard');

  redirect('/dashboard');
}
