import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/store-utils';
import { ClaimClient, ClaimPreviewData } from '@/components/auth/ClaimClient';
import { AlertCircle } from 'lucide-react';

interface ClaimPageProps {
  params: Promise<{ token: string }>;
}

export const dynamic = 'force-dynamic';

export default async function ClaimPage({ params }: ClaimPageProps) {
  const { token } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-dvh bg-dash-bg text-dash-text flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-dash-card border border-dash-border rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-bold text-lg">Supabase Configuration Required</h1>
          <p className="text-xs text-dash-muted leading-relaxed">
            Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your environment.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: preview, error }, { data: { user } }] = await Promise.all([
    supabase.rpc('get_claim_preview', { raw_token: token }),
    supabase.auth.getUser(),
  ]);

  if (error || !preview) {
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
              href="/login"
              className="px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold"
            >
              Seller Login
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

  return (
    <ClaimClient
      rawToken={token}
      preview={preview as ClaimPreviewData}
      authenticatedEmail={user?.email || null}
    />
  );
}
