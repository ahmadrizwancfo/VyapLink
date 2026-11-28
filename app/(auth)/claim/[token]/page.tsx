import Link from 'next/link';
import {
  createAdminClient,
  hashClaimToken,
  isServiceRoleConfigured,
} from '@/lib/supabase/admin';
import { ClaimClient, ClaimPreviewData } from '@/components/auth/ClaimClient';
import { AlertCircle } from 'lucide-react';

interface ClaimPageProps {
  params: Promise<{ token: string }>;
}

export const dynamic = 'force-dynamic';

export default async function ClaimPage({ params }: ClaimPageProps) {
  const { token } = await params;

  if (!isServiceRoleConfigured()) {
    return (
      <div className="min-h-dvh bg-dash-bg text-dash-text flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-dash-card border border-dash-border rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-bold text-lg">Supabase Service Role Key Required</h1>
          <p className="text-xs text-dash-muted leading-relaxed">
            Configure <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in{' '}
            <code className="font-mono">.env.local</code> to validate magic claim tokens locally.
          </p>
          <Link
            href="/admin"
            className="inline-block px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold"
          >
            Go to Concierge Admin
          </Link>
        </div>
      </div>
    );
  }

  const tokenHash = hashClaimToken(token);
  const admin = createAdminClient();

  // Query store_claims joined with stores via service role client
  const { data: claimRow, error } = await admin
    .from('store_claims')
    .select(
      `
      store_id,
      expires_at,
      stores!inner (
        id,
        name,
        slug,
        tagline,
        city,
        business_type,
        logo_url,
        accent_color,
        is_claimed,
        owner_id
      )
    `
    )
    .eq('token_hash', tokenHash)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  const storeObj = Array.isArray(claimRow?.stores)
    ? claimRow?.stores[0]
    : claimRow?.stores;

  if (error || !claimRow || !storeObj || storeObj.is_claimed || storeObj.owner_id !== null) {
    return (
      <div className="min-h-dvh bg-dash-bg text-dash-text flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-dash-card border border-dash-border rounded-2xl p-6 text-center space-y-3 shadow-sm">
          <AlertCircle className="w-10 h-10 text-dash-destructive mx-auto" />
          <h1 className="font-bold text-lg">Claim Link Invalid or Expired</h1>
          <p className="text-xs text-dash-muted leading-relaxed">
            This store has already been claimed or the magic claim link has expired.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold"
            >
              Open Admin Concierge
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl border border-dash-border text-xs font-semibold"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { count: productCount } = await admin
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('store_id', storeObj.id);

  const preview: ClaimPreviewData = {
    store_id: storeObj.id,
    name: storeObj.name,
    slug: storeObj.slug,
    tagline: storeObj.tagline,
    city: storeObj.city,
    business_type: storeObj.business_type,
    logo_url: storeObj.logo_url,
    accent_color: storeObj.accent_color,
    product_count: productCount || 0,
  };

  return <ClaimClient rawToken={token} preview={preview} />;
}
