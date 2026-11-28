import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
export { DEMO_STORE_COOKIE } from '../constants';

export const DEMO_OWNER_UUID = '00000000-0000-0000-0000-000000000000';

export function isServiceRoleConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      serviceKey &&
      !url.includes('demo.supabase.co') &&
      !url.includes('your-project.supabase.co') &&
      serviceKey !== 'demo-service-role-key' &&
      serviceKey !== 'your-service-role-key'
  );
}

/**
 * Dedicated Supabase service-role client (server-only).
 * Bypasses RLS and triggers like `trg_guard_store_owner_mutation` where permitted.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://demo.supabase.co';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'demo-service-role-key';

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function hashClaimToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}
