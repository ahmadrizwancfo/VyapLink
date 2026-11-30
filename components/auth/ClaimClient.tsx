'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BusinessType } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { claimStoreAction } from '@/app/(auth)/claim/[token]/actions';
import { OtpInput } from '@/components/auth/OtpInput';
import {
  InstagramEscapeBanner,
  useIsInAppWebView,
} from '@/components/auth/InstagramEscapeBanner';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export interface ClaimPreviewData {
  store_id: string;
  name: string;
  slug: string;
  tagline: string | null;
  city: string | null;
  business_type: BusinessType;
  logo_url: string | null;
  accent_color: string;
  product_count: number;
}

interface ClaimClientProps {
  rawToken: string;
  preview: ClaimPreviewData;
  authenticatedEmail: string | null;
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.18 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.04c-.25-.74-.39-1.53-.39-2.34s.14-1.6.39-2.34V6.22H1.03C.37 7.53 0 9.01 0 11.7s.37 4.17 1.03 5.48l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.79 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.82 1.03 6.96l4 3.14C6.01 7.16 8.76 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function ClaimClient({
  rawToken,
  preview,
  authenticatedEmail,
}: ClaimClientProps) {
  const { isInAppWebView } = useIsInAppWebView();
  const [step, setStep] = useState<'email' | 'otp' | 'ready'>(
    authenticatedEmail ? 'ready' : 'email'
  );
  const [email, setEmail] = useState(authenticatedEmail || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
        },
      });
      if (otpError) {
        setError(otpError.message);
      } else {
        setStep('otp');
        setResendSeconds(30);
      }
    } catch {
      setError('Network error sending verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndClaim = async (code: string) => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code,
        type: 'email',
      });

      if (verifyError) {
        setError('Invalid or expired 6-digit code. Please check and try again.');
        setLoading(false);
        return;
      }

      const res = await claimStoreAction(rawToken);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
      }
    } catch {
      setError('Could not complete store claim. Please try again.');
      setLoading(false);
    }
  };

  const handleAuthenticatedClaim = async () => {
    setLoading(true);
    setError('');
    const res = await claimStoreAction(rawToken);
    if (res?.error) {
      setError(res.error);
      setLoading(false);
    }
  };

  const handleGoogleClaimSignIn = async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          `/claim/${rawToken}`
        )}`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
  };

  const accent = preview.accent_color || '#DC4405';

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text p-4 sm:p-6 pb-safe">
      <div className="max-w-md mx-auto pt-4 sm:pt-10 space-y-5">
        {/* Brand Bar */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-brand-lime border-2 border-brand-text text-brand-text flex items-center justify-center font-display font-bold text-xs shadow-[2px_2px_0_#151412]">
              V
            </span>
            <span className="font-mono font-bold text-sm tracking-tight text-brand-text">
              VYAPLINK.IN
            </span>
          </Link>

          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
            Ready to Claim
          </span>
        </div>

        <InstagramEscapeBanner />

        {/* Store Preview Card */}
        <div className="bg-dash-card border border-dash-border rounded-2xl overflow-hidden shadow-sm">
          <div className="h-2 w-full" style={{ backgroundColor: accent }} />

          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-dash-border shrink-0 flex items-center justify-center">
                {preview.logo_url ? (
                  <Image
                    src={preview.logo_url}
                    alt={preview.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <span
                    className="font-extrabold text-xl text-white w-full h-full flex items-center justify-center"
                    style={{ backgroundColor: accent }}
                  >
                    {preview.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-dash-primary">
                  {preview.business_type} Store
                </span>
                <h1 className="font-extrabold text-xl text-dash-text truncate">
                  {preview.name}
                </h1>
                <p className="text-xs font-mono text-dash-muted truncate">
                  vyaplink.in/{preview.slug}
                </p>
              </div>
            </div>

            {preview.tagline && (
              <p className="text-xs text-dash-muted leading-relaxed">{preview.tagline}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-dash-text pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dash-bg border border-dash-border">
                <Package className="w-3.5 h-3.5 text-dash-primary" />
                <span>{preview.product_count} items pre-loaded</span>
              </span>
              {preview.city && (
                <span className="inline-flex items-center gap-1 text-dash-muted">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{preview.city}</span>
                </span>
              )}
            </div>

            {/* Trial Offer Box */}
            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs text-indigo-950">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-dash-primary" />
                <span>Includes Free 14-Day Pro Trial</span>
              </div>
              <p className="text-indigo-800">
                Verify your email below to transfer full ownership, unlock your dashboard, and start your 14-day Pro trial.
              </p>
            </div>

            {/* Step 1: Email Entry */}
            {step === 'email' && (
              <form onSubmit={handleSendOtp} className="space-y-3.5 pt-1">
                <div className="space-y-1.5">
                  <label
                    htmlFor="claim-email"
                    className="block text-xs font-semibold text-dash-muted"
                  >
                    Enter your Email to Claim Ownership
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-dash-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="claim-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="owner@yourshop.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 bg-dash-bg border border-dash-border rounded-xl text-dash-text placeholder:text-dash-muted/60 focus:outline-none focus:border-dash-primary focus:ring-2 focus:ring-dash-primary/15"
                      style={{ fontSize: '16px' }}
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.985] transition-all disabled:opacity-60 shadow-sm"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Send 6-Digit Code &amp; Claim</span>
                </button>

                {!isInAppWebView && (
                  <>
                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-dash-border" />
                      <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-dash-muted">
                        or
                      </span>
                      <div className="flex-grow border-t border-dash-border" />
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleClaimSignIn}
                      className="w-full py-3 px-4 rounded-xl bg-white border border-dash-border text-dash-text font-semibold text-sm hover:bg-slate-50 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                  </>
                )}
              </form>
            )}

            {/* Step 2: 6-Digit Email OTP */}
            {step === 'otp' && (
              <div className="space-y-4 pt-1">
                <p className="text-xs text-center text-dash-muted">
                  Enter the 6-digit code sent to <strong className="text-dash-text">{email}</strong>
                </p>

                <OtpInput
                  onComplete={handleVerifyAndClaim}
                  disabled={loading}
                  hasError={Boolean(error)}
                />

                {loading && (
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-dash-primary">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying code &amp; claiming store...</span>
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 text-center">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-2 border-t border-dash-border">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setError('');
                    }}
                    className="font-semibold text-dash-muted hover:text-dash-text"
                  >
                    ← Change email
                  </button>

                  <button
                    type="button"
                    disabled={resendSeconds > 0 || loading}
                    onClick={() => handleSendOtp()}
                    className="font-bold text-dash-primary disabled:text-dash-muted"
                  >
                    {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend code'}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Already Authenticated */}
            {step === 'ready' && (
              <div className="space-y-3 pt-1">
                <div className="p-3 rounded-xl bg-dash-bg border border-dash-border text-xs text-dash-muted">
                  Signed in as <strong className="text-dash-text">{email}</strong>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAuthenticatedClaim}
                  className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.985] transition-all disabled:opacity-60 shadow-sm"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Claiming Store...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Claim Store &amp; Start 14-Day Pro Trial</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <Link
              href={`/${preview.slug}`}
              target="_blank"
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-dash-border text-dash-text font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
            >
              <span>Preview Live Storefront</span>
              <ExternalLink className="w-3.5 h-3.5 text-dash-muted" />
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-dash-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-dash-success" />
          <span>1-Tap Email Code • Instant Store Ownership</span>
        </p>
      </div>
    </div>
  );
}
