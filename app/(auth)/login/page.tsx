'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { sanitizeNextPath } from '@/lib/constants';
import { isSupabaseConfigured } from '@/lib/store-utils';
import { OtpInput } from '@/components/auth/OtpInput';
import {
  InstagramEscapeBanner,
  useIsInAppWebView,
} from '@/components/auth/InstagramEscapeBanner';
import { ArrowLeft, Loader2, Mail, ShieldCheck, Sparkles } from 'lucide-react';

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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/dashboard');
  const setupParam = searchParams.get('setup');
  const callbackError = searchParams.get('error');

  const { isInAppWebView } = useIsInAppWebView();
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    callbackError ? 'Sign-in could not be completed. Please try Email OTP.' : ''
  );
  const [resendSeconds, setResendSeconds] = useState(0);

  const supabaseReady = isSupabaseConfigured();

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

    if (!supabaseReady) {
      setError(
        'Connect your Supabase URL and Anon Key in .env.local to activate live OTP sign-in.'
      );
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
      setError('Network error sending OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code: string) => {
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

      router.push(nextPath);
      router.refresh();
    } catch {
      setError('Could not verify code. Please try again.');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabaseReady) {
      setError('Configure Supabase credentials in .env.local first.');
      return;
    }
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto pt-4 sm:pt-10">
        {/* Top Back Link & Brand */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-dash-muted hover:text-dash-text transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-brand-lime border-2 border-brand-text text-brand-text flex items-center justify-center font-display font-bold text-xs shadow-[2px_2px_0_#151412]">
              V
            </span>
            <span className="font-mono font-bold text-sm tracking-tight text-brand-text">
              VYAPLINK.IN
            </span>
          </div>
        </div>

        {/* Instagram WebView Detection Banner */}
        <InstagramEscapeBanner />

        {(!supabaseReady || setupParam === 'required') && (
          <div className="mb-4 p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 space-y-1">
            <p className="font-bold">Supabase environment setup needed for auth</p>
            <p className="text-indigo-800">
              Add real <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> &{' '}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{' '}
              <code className="font-mono">.env.local</code> and run{' '}
              <code className="font-mono">supabase/migrations/001_initial_schema.sql</code>.
            </p>
          </div>
        )}

        {/* Auth Card */}
        <div className="bg-dash-card border border-dash-border rounded-2xl p-6 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dash-primary/10 text-dash-primary text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>14-Day Pro Trial Included</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-dash-text">
              {step === 'email' ? 'Sign in or create your shop' : 'Enter 6-digit code'}
            </h1>
            <p className="text-xs text-dash-muted leading-relaxed">
              {step === 'email'
                ? 'Works seamlessly inside Instagram browser & Safari. No password needed.'
                : `We sent a 6-digit login code to ${email}`}
            </p>
          </div>

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email-input" className="block text-xs font-semibold text-dash-muted">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-dash-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="email-input"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@yourshop.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 bg-dash-bg border border-dash-border rounded-xl text-dash-text placeholder:text-dash-muted/60 focus:outline-none focus:border-dash-primary focus:ring-2 focus:ring-dash-primary/15 transition-all"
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
                className="w-full py-3 px-4 rounded-xl bg-dash-text text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Send 6-Digit Login Code</span>
              </button>

              {/* Secondary Google OAuth — hidden inside Instagram/Facebook WebViews */}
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
                    onClick={handleGoogleSignIn}
                    className="w-full py-3 px-4 rounded-xl bg-white border border-dash-border text-dash-text font-semibold text-sm hover:bg-slate-50 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>
                </>
              )}
            </form>
          ) : (
            <div className="space-y-5">
              <OtpInput onComplete={handleVerifyOtp} disabled={loading} hasError={Boolean(error)} />

              {loading && (
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-dash-primary">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying code...</span>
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
        </div>

        <p className="mt-5 text-center text-[11px] text-dash-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-dash-success" />
          <span>1-Tap Email Code • Zero commission on orders</span>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-dash-bg flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-dash-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
