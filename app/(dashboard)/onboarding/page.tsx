'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ONBOARDING_CATEGORIES,
  OnboardingCategoryId,
  formatSlugCandidate,
  validateSlug,
} from '@/lib/constants';
import { BusinessType } from '@/lib/types';
import {
  checkSlugAvailabilityAction,
  createStoreAction,
  updateStoreSettingsAction,
} from '@/app/(dashboard)/actions';
import { createClient } from '@/lib/supabase/client';
import { CompressedImageResult } from '@/lib/image-compressor';
import { ImageUploadField } from '@/components/dashboard/ImageUploadField';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Rocket,
  Sparkles,
  XCircle,
} from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Name & Slug
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState<{
    available: boolean;
    message: string;
  } | null>(null);

  // Step 2: Business Category, WhatsApp & City
  const [selectedCategory, setSelectedCategory] = useState<OnboardingCategoryId>('food_beverages');
  const [businessType, setBusinessType] = useState<BusinessType>('food');
  const [accentColor, setAccentColor] = useState('#DC4405');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [city, setCity] = useState('');

  // Step 3: Logo, Tagline, Instagram & Starter Catalog
  const [tagline, setTagline] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [seedStarterItems, setSeedStarterItems] = useState(true);
  const [compressedLogo, setCompressedLogo] = useState<CompressedImageResult | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Auto-generate slug from business name until user edits slug directly
  useEffect(() => {
    if (!slugEditedManually) {
      setSlug(formatSlugCandidate(name));
    }
  }, [name, slugEditedManually]);

  // Debounced live slug validation + availability check
  useEffect(() => {
    if (!slug) {
      setSlugStatus(null);
      return;
    }

    const localError = validateSlug(slug);
    if (localError) {
      setSlugStatus({ available: false, message: localError });
      return;
    }

    setSlugChecking(true);
    const timer = setTimeout(async () => {
      const res = await checkSlugAvailabilityAction(slug);
      setSlugChecking(false);
      if (res.available) {
        setSlugStatus({ available: true, message: 'vyaplink.in/' + slug + ' is available!' });
      } else {
        setSlugStatus({ available: false, message: res.error || 'Unavailable' });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [slug]);

  const handleNextStep1 = () => {
    if (!name.trim()) {
      setError('Please enter your business name.');
      return;
    }
    const localError = validateSlug(slug);
    if (localError) {
      setError(localError);
      return;
    }
    if (slugStatus && !slugStatus.available) {
      setError(slugStatus.message);
      return;
    }
    setError('');
    setStep(2);
  };

  const handleNextStep2 = () => {
    const digits = whatsappNumber.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Enter a valid 10-digit Indian WhatsApp mobile number.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your city (e.g., Bengaluru, Mumbai, Jaipur).');
      return;
    }
    setError('');
    setStep(3);
  };

  const handleCreateStore = async () => {
    setSubmitting(true);
    setError('');

    try {
      const result = await createStoreAction({
        name,
        slug,
        businessType,
        categoryTemplate: selectedCategory,
        whatsappNumber,
        city,
        tagline,
        instagramHandle,
        accentColor,
        seedStarterItems,
      });

      if (result.error || !result.store) {
        setError(result.error || 'Failed to launch store.');
        setSubmitting(false);
        return;
      }

      const createdStore = result.store;

      // If user picked a logo, upload to vyaplink-media/[store.id]/[uuid].[ext]
      if (compressedLogo) {
        try {
          const supabase = createClient();
          const fileId =
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}`;
          const objectPath = `${createdStore.id}/${fileId}.${compressedLogo.ext}`;

          const { error: uploadErr } = await supabase.storage
            .from('vyaplink-media')
            .upload(objectPath, compressedLogo.blob, {
              contentType: compressedLogo.mimeType,
              upsert: false,
            });

          if (!uploadErr) {
            const { data: pubData } = supabase.storage
              .from('vyaplink-media')
              .getPublicUrl(objectPath);

            await updateStoreSettingsAction({
              name: createdStore.name,
              tagline: createdStore.tagline || undefined,
              city: createdStore.city || undefined,
              whatsappNumber: createdStore.whatsapp_number,
              accentColor: createdStore.accent_color,
              logoUrl: pubData.publicUrl,
            });
          }
        } catch (uploadCatchErr) {
          console.warn('Logo upload skipped after store creation:', uploadCatchErr);
        }
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Unexpected error creating store. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-dash-bg text-dash-text p-4 sm:p-6 pb-safe">
      <div className="max-w-md mx-auto pt-3 space-y-6">
        {/* Progress Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-md bg-brand-lime border-2 border-brand-text text-brand-text flex items-center justify-center font-display font-bold text-sm shadow-[2px_2px_0_#151412]">
                V
              </span>
              <span className="font-extrabold text-base tracking-tight">90-Second Setup</span>
            </div>
            <span className="text-xs font-bold text-dash-primary bg-dash-primary/10 px-2.5 py-1 rounded-full">
              Step {step} of 3
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i <= step ? 'bg-dash-primary' : 'bg-dash-border'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-dash-card border border-dash-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          {step === 1 && (
            <>
              <div>
                <h1 className="text-xl font-bold text-dash-text">Name your shop</h1>
                <p className="text-xs text-dash-muted mt-1">
                  Your customers will visit this link from your Instagram bio.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. La Vanilla Artisanal Bakes"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-3 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary focus:ring-2 focus:ring-dash-primary/15"
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Your Shop Link *
                  </label>
                  <div className="flex items-center bg-dash-bg border border-dash-border rounded-xl overflow-hidden focus-within:border-dash-primary focus-within:ring-2 focus-within:ring-dash-primary/15">
                    <span className="pl-3.5 pr-1 text-sm font-semibold text-dash-muted shrink-0">
                      vyaplink.in/
                    </span>
                    <input
                      type="text"
                      placeholder="lavanilla"
                      value={slug}
                      onChange={(e) => {
                        setSlugEditedManually(true);
                        setSlug(formatSlugCandidate(e.target.value));
                      }}
                      className="w-full py-3 pr-3.5 bg-transparent text-dash-text font-semibold focus:outline-none"
                      style={{ fontSize: '16px' }}
                    />
                  </div>

                  {/* Real-time Availability Badge */}
                  {slugChecking && (
                    <p className="text-xs text-dash-muted flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Checking availability...</span>
                    </p>
                  )}
                  {!slugChecking && slugStatus && (
                    <p
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        slugStatus.available ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {slugStatus.available ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{slugStatus.message}</span>
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleNextStep1}
                disabled={slugChecking}
                className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="text-xl font-bold text-dash-text">What do you sell?</h1>
                <p className="text-xs text-dash-muted mt-1">
                  VyapLink adapts your storefront features automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ONBOARDING_CATEGORIES.map((opt) => {
                  const selected = selectedCategory === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(opt.id);
                        setBusinessType(opt.businessType);
                        setAccentColor(opt.accent);
                      }}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                        selected
                          ? 'border-dash-primary bg-dash-primary/5 ring-2 ring-dash-primary/20'
                          : 'border-dash-border bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xl shrink-0">{opt.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <span className="block font-bold text-xs sm:text-sm text-dash-text truncate">
                          {opt.label}
                        </span>
                        <span className="block text-[11px] text-dash-muted mt-0.5 line-clamp-1">
                          {opt.subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Order WhatsApp Number *
                  </label>
                  <div className="flex items-center bg-dash-bg border border-dash-border rounded-xl overflow-hidden focus-within:border-dash-primary">
                    <span className="pl-3.5 pr-2 text-sm font-bold text-dash-muted border-r border-dash-border py-3">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={whatsappNumber}
                      onChange={(e) =>
                        setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      className="w-full px-3 py-3 bg-transparent text-dash-text font-semibold focus:outline-none"
                      style={{ fontSize: '16px' }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">City *</label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru, Mumbai, Jaipur"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-3 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  className="px-4 py-3.5 rounded-xl border border-dash-border font-semibold text-sm text-dash-muted hover:text-dash-text"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextStep2}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h1 className="text-xl font-bold text-dash-text">Finish your brand</h1>
                <p className="text-xs text-dash-muted mt-1">
                  Optional — you can always customize this later in Settings.
                </p>
              </div>

              <div className="space-y-4">
                <ImageUploadField
                  label="Shop Logo (Optional)"
                  onCompressedFile={(res) => setCompressedLogo(res)}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Short Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Small-batch eggless cakes & pastries"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full px-3.5 py-3 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Instagram Handle (Optional)
                  </label>
                  <div className="flex items-center bg-dash-bg border border-dash-border rounded-xl overflow-hidden focus-within:border-dash-primary">
                    <span className="pl-3.5 pr-1 text-sm font-semibold text-dash-muted">@</span>
                    <input
                      type="text"
                      placeholder="yourhandle"
                      value={instagramHandle}
                      onChange={(e) => setInstagramHandle(e.target.value.replace(/^@/, ''))}
                      className="w-full py-3 pr-3.5 bg-transparent text-dash-text focus:outline-none"
                      style={{ fontSize: '16px' }}
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-dash-bg border border-dash-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seedStarterItems}
                    onChange={(e) => setSeedStarterItems(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-orange-600 shrink-0"
                  />
                  <span className="text-xs text-dash-text leading-relaxed">
                    <strong className="font-bold">Pre-fill 3 sample items</strong> so your storefront isn&apos;t empty right away (you can edit or delete them anytime).
                  </span>
                </label>

                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-start gap-2.5 text-xs text-indigo-950">
                  <Sparkles className="w-4 h-4 text-dash-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">14-Day Pro Trial activates automatically</p>
                    <p className="text-indigo-800 mt-0.5">
                      Unlimited products, Print QR Card &amp; live WhatsApp analytics. No card required.
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setError('');
                    setStep(2);
                  }}
                  className="px-4 py-3.5 rounded-xl border border-dash-border font-semibold text-sm text-dash-muted hover:text-dash-text disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCreateStore}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-brand-text hover:opacity-95 text-brand-lime border-2 border-brand-text font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all disabled:opacity-60 shadow-ledger-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Launching Shop...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      <span>Launch vyaplink.in/{slug}</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
