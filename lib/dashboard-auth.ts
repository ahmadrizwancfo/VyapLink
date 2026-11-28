import { cookies } from 'next/headers';
import { createClient } from './supabase/server';
import {
  createAdminClient,
  DEMO_OWNER_UUID,
  DEMO_STORE_COOKIE,
  isServiceRoleConfigured,
} from './supabase/admin';
import { isSupabaseConfigured } from './store-utils';
import { Store } from './types';

export async function getDashboardContext(): Promise<{
  user: { id: string; email?: string } | null;
  store: Store | null;
  isDemoBypass: boolean;
}> {
  const cookieStore = await cookies();
  const demoStoreId = cookieStore.get(DEMO_STORE_COOKIE)?.value;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: store } = await supabase
        .from('stores')
        .select('*')
        .eq('owner_id', user.id)
        .limit(1)
        .maybeSingle();

      return {
        user: { id: user.id, email: user.email },
        store: (store as Store) || null,
        isDemoBypass: false,
      };
    }
  }

  // Temporary local testing bypass: allow claimed store access via demo cookie
  if (demoStoreId && isServiceRoleConfigured()) {
    const admin = createAdminClient();
    const { data: store } = await admin
      .from('stores')
      .select('*')
      .eq('id', demoStoreId)
      .maybeSingle();

    if (store) {
      return {
        user: { id: DEMO_OWNER_UUID, email: 'demo-bypass@vyaplink.in' },
        store: store as Store,
        isDemoBypass: true,
      };
    }
  }

  return { user: null, store: null, isDemoBypass: false };
}

export async function getDashboardDbClient(isDemoBypass: boolean) {
  if (isDemoBypass) {
    return createAdminClient();
  }
  return createClient();
}
