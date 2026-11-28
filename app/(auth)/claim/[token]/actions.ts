'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function claimStoreAction(rawToken: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in first to claim this store.' };
  }

  const { data: claimedStore, error } = await supabase.rpc('claim_store', {
    raw_token: rawToken,
  });

  if (error || !claimedStore) {
    return {
      error: error?.message || 'Invalid or expired claim token, or store already claimed.',
    };
  }

  const slug = (claimedStore as { slug?: string }).slug;
  if (slug) {
    revalidateTag(`store-${slug}`);
  }
  revalidatePath('/admin');
  revalidatePath('/dashboard');

  redirect('/dashboard');
}
