import { createClient } from './supabase/server';
import { isSupabaseConfigured } from './store-utils';
import { Store } from './types';

export async function getDashboardContext(): Promise<{
  user: { id: string; email?: string } | null;
  store: Store | null;
}> {
  if (!isSupabaseConfigured()) {
    return { user: null, store: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, store: null };
  }

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('owner_id', user.id)
    .limit(1)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email },
    store: (store as Store) || null,
  };
}
