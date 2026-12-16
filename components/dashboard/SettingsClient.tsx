'use client';

import { useState } from 'react';
import { Store, ServiceConfig, StoreCoupon, StoreLayoutMode, StoreThemeId } from '@/lib/types';
import { ACCENT_PRESETS, STORE_THEMES, TRUST_BADGE_PRESETS } from '@/lib/constants';
import { getStorePlanStatus } from '@/lib/store-utils';
import { CompressedImageResult } from '@/lib/image-compressor';
import { createClient } from '@/lib/supabase/client';
import { updateStoreSettingsAction } from '@/app/(dashboard)/actions';
import { ImageUploadField } from './ImageUploadField';
import { UpgradeModal } from './UpgradeModal';
import {
  Check,
  CreditCard,
  Loader2,
  PauseCircle,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';

interface SettingsClientProps {
  store: Store;
}

export function SettingsClient({ store }: SettingsClientProps) {
  const [name, setName] = useState(store.name);
  const [tagline, setTagline] = useState(store.tagline || '');
  const [city, setCity] = useState(store.city || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    store.whatsapp_number.replace(/^91/, '')
  );
  const [instagramHandle, setInstagramHandle] = useState(store.instagram_handle || '');
  const [accentColor, setAccentColor] = useState(store.accent_color || '#DC4405');
  const [themeId, setThemeId] = useState<StoreThemeId>(store.theme_id || 'warm_editorial');
  const [layoutMode, setLayoutMode] = useState<StoreLayoutMode>(store.layout_mode || 'auto');
  const [logoUrl, setLogoUrl] = useState<string | null>(store.logo_url);
  const [compressedLogo, setCompressedLogo] = useState<CompressedImageResult | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(store.cover_url || null);
  const [compressedCover, setCompressedCover] = useState<CompressedImageResult | null>(null);

  const [serviceConfig, setServiceConfig] = useState<ServiceConfig>(
    store.service_config || {
      slots: ['morning', 'afternoon', 'evening'],
      modes: ['studio', 'home_visit'],
    }
  );
  const [isPaused, setIsPaused] = useState(Boolean(store.service_config?.is_paused));
  const [pauseNote, setPauseNote] = useState(store.service_config?.pause_note || '');
  const [paymentMode, setPaymentMode] = useState<'none' | 'upi' | 'razorpay' | 'cashfree'>(
    store.payment_settings?.mode || 'none'
  );
  const [upiId, setUpiId] = useState(store.payment_settings?.upi_id || '');
  const [razorpayKeyId, setRazorpayKeyId] = useState(
    store.payment_settings?.razorpay_key_id || ''
  );
  const [cashfreeAppId, setCashfreeAppId] = useState(
    store.payment_settings?.cashfree_app_id || ''
  );
  const [customDomain, setCustomDomain] = useState(store.custom_domain || '');
  const [metaPixelId, setMetaPixelId] = useState(store.tracking_config?.meta_pixel_id || '');
  const [ga4Id, setGa4Id] = useState(store.tracking_config?.ga4_id || '');
  const [flatDeliveryFee, setFlatDeliveryFee] = useState(
    store.delivery_config?.flat_fee ? String(store.delivery_config.flat_fee) : ''
  );
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState(
    store.delivery_config?.free_above ? String(store.delivery_config.free_above) : ''
  );
  const [minOrderAmount, setMinOrderAmount] = useState(
    store.delivery_config?.min_order_amount ? String(store.delivery_config.min_order_amount) : ''
  );
  const [promoBanner, setPromoBanner] = useState(store.promo_banner || '');
  const [trustBadges, setTrustBadges] = useState<string[]>(store.trust_badges || []);
  const [coupons, setCoupons] = useState<StoreCoupon[]>(store.coupons || []);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'flat' | 'percent'>('flat');
  const [newCouponValue, setNewCouponValue] = useState('');

  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState('');
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const planStatus = getStorePlanStatus(store);

  const toggleSlot = (slot: 'morning' | 'afternoon' | 'evening') => {
    setServiceConfig((prev) => {
      const exists = prev.slots.includes(slot);
      const nextSlots = exists
        ? prev.slots.filter((s) => s !== slot)
        : [...prev.slots, slot];
      return { ...prev, slots: nextSlots.length > 0 ? nextSlots : [slot] };
    });
  };

  const toggleMode = (mode: 'studio' | 'home_visit') => {
    setServiceConfig((prev) => {
      const exists = prev.modes.includes(mode);
      const nextModes = exists
        ? prev.modes.filter((m) => m !== mode)
        : [...prev.modes, mode];
      return { ...prev, modes: nextModes.length > 0 ? nextModes : [mode] };
    });
  };

  const toggleTrustBadge = (badge: string) => {
    setTrustBadges((prev) =>
      prev.includes(badge) ? prev.filter((b) => b !== badge) : [...prev, badge].slice(0, 5)
    );
  };

  const addCoupon = () => {
    const cleanCode = newCouponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const numericValue = Number(newCouponValue);
    if (!cleanCode || !Number.isFinite(numericValue) || numericValue <= 0) return;

    const clampedValue = newCouponType === 'percent' ? Math.min(100, numericValue) : numericValue;
    setCoupons((prev) => {
      const filtered = prev.filter((c) => c.code.toUpperCase() !== cleanCode);
      return [
        ...filtered,
        {
          code: cleanCode,
          type: newCouponType,
          value: clampedValue,
          is_active: true,
        },
      ];
    });
    setNewCouponCode('');
    setNewCouponValue('');
  };

  const toggleCouponActive = (code: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, is_active: !c.is_active } : c))
    );
  };

  const removeCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedToast(false);

    try {
      let finalLogoUrl = logoUrl;

      if (compressedLogo) {
        const supabase = createClient();
        const fileId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`;
        const objectPath = `${store.id}/${fileId}.${compressedLogo.ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('vyaplink-media')
          .upload(objectPath, compressedLogo.blob, {
            contentType: compressedLogo.mimeType,
            cacheControl: '31536000',
            upsert: false,
          });

        if (uploadErr) {
          setError(`Logo upload failed: ${uploadErr.message}`);
          setSaving(false);
          return;
        }

        const { data } = supabase.storage.from('vyaplink-media').getPublicUrl(objectPath);
        finalLogoUrl = data.publicUrl;
        setLogoUrl(finalLogoUrl);
        setCompressedLogo(null);
      }

      let finalCoverUrl = coverUrl;
      if (compressedCover) {
        const supabase = createClient();
        const fileId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`;
        const objectPath = `${store.id}/cover-${fileId}.${compressedCover.ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('vyaplink-media')
          .upload(objectPath, compressedCover.blob, {
            contentType: compressedCover.mimeType,
            cacheControl: '31536000',
            upsert: false,
          });
        if (uploadErr) {
          setError(`Cover upload failed: ${uploadErr.message}`);
          setSaving(false);
          return;
        }
        const { data } = supabase.storage.from('vyaplink-media').getPublicUrl(objectPath);
        finalCoverUrl = data.publicUrl;
        setCoverUrl(finalCoverUrl);
        setCompressedCover(null);
      }

      const res = await updateStoreSettingsAction({
        name,
        tagline,
        city,
        whatsappNumber,
        instagramHandle,
        logoUrl: finalLogoUrl,
        coverUrl: finalCoverUrl,
        accentColor,
        themeId,
        layoutMode,
        serviceConfig: {
          ...serviceConfig,
          is_paused: isPaused,
          pause_note: pauseNote.trim() || null,
        },
        paymentSettings: {
          mode: paymentMode,
          upi_id: upiId.trim() || null,
          razorpay_key_id: razorpayKeyId.trim() || null,
          cashfree_app_id: cashfreeAppId.trim() || null,
        },
        coupons,
        deliveryConfig: {
          flat_fee: Math.max(0, Number(flatDeliveryFee) || 0),
          free_above:
            Number(freeDeliveryAbove) > 0 ? Math.round(Number(freeDeliveryAbove)) : null,
          min_order_amount:
            Number(minOrderAmount) > 0 ? Math.round(Number(minOrderAmount)) : null,
        },
        trustBadges,
        promoBanner: promoBanner.trim() || null,
        customDomain: customDomain.trim() || null,
        trackingConfig: {
          meta_pixel_id: metaPixelId.trim() || null,
          ga4_id: ga4Id.trim().toUpperCase() || null,
        },
      });

      if (res.error) {
        setError(res.error);
      } else {
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 3000);
      }
    } catch {
      setError('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-bold text-lg text-dash-text">Store Settings</h1>
        <p className="text-xs text-dash-muted">
          Changes update your live storefront at vyaplink.in/{store.slug} immediately.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile Card */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-4">
          <h2 className="font-bold text-sm text-dash-text">Shop Profile &amp; Branding</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploadField
              label="Store Logo"
              currentUrl={logoUrl}
              onCompressedFile={(res, previewUrl) => {
                setCompressedLogo(res);
                if (!res && previewUrl === null) {
                  setLogoUrl(null);
                }
              }}
            />

            <ImageUploadField
              label="Cover Banner (Optional)"
              currentUrl={coverUrl}
              onCompressedFile={(res, previewUrl) => {
                setCompressedCover(res);
                if (!res && previewUrl === null) {
                  setCoverUrl(null);
                }
              }}
            />
          </div>

          {/* Storefront Theme Picker */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-semibold text-dash-muted">
              Storefront Theme &amp; Vibe
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.values(STORE_THEMES).map((theme) => {
                const active = themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemeId(theme.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-dash-primary ring-2 ring-dash-primary/25 bg-dash-bg'
                        : 'border-dash-border bg-white hover:border-dash-primary/50'
                    }`}
                  >
                    <div
                      className="w-full h-8 rounded-lg border border-black/10 mb-2 flex items-center px-2 gap-1.5"
                      style={{ backgroundColor: theme.previewBg }}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      <span
                        className="h-2 w-10 rounded-full opacity-80"
                        style={{ backgroundColor: theme.previewText }}
                      />
                    </div>
                    <div className="text-xs font-bold text-dash-text">{theme.name}</div>
                    <div className="text-[10px] text-dash-muted truncate">{theme.tagline}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Layout Mode */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-semibold text-dash-muted">
              Product Card Layout
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'auto', label: 'Smart Auto', sub: 'Best for category' },
                  { id: 'grid', label: 'Boutique Grid', sub: '2-column photos' },
                  { id: 'list', label: 'Classic Menu', sub: 'Compact rows' },
                ] as const
              ).map((opt) => {
                const active = layoutMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayoutMode(opt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-dash-text text-white border-dash-text'
                        : 'bg-dash-bg text-dash-text border-dash-border hover:border-dash-primary'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[10px] opacity-75">{opt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-dash-muted">Business Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-dash-muted">Tagline</label>
            <input
              type="text"
              placeholder="Short description shown under your shop name"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                WhatsApp Number *
              </label>
              <div className="flex items-center bg-dash-bg border border-dash-border rounded-xl overflow-hidden">
                <span className="pl-3 pr-2 text-xs font-bold text-dash-muted border-r border-dash-border py-2.5">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={whatsappNumber}
                  onChange={(e) =>
                    setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  className="w-full px-3 py-2.5 bg-transparent text-dash-text font-semibold focus:outline-none"
                  style={{ fontSize: '16px' }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-dash-muted">
              Instagram Handle
            </label>
            <div className="flex items-center bg-dash-bg border border-dash-border rounded-xl overflow-hidden">
              <span className="pl-3.5 pr-1 text-sm font-semibold text-dash-muted">@</span>
              <input
                type="text"
                placeholder="yourhandle"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value.replace(/^@/, ''))}
                className="w-full py-2.5 pr-3.5 bg-transparent text-dash-text focus:outline-none"
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>

          {/* Accent Color Presets */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-semibold text-dash-muted">
              Storefront Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setAccentColor(preset.hex)}
                  title={preset.name}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform ${
                    accentColor === preset.hex
                      ? 'ring-2 ring-offset-2 ring-dash-text scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                >
                  {accentColor === preset.hex && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Service Config (Only for Service Stores) */}
        {store.business_type === 'service' && (
          <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-dash-text">Booking Slots &amp; Modes</h2>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-dash-muted">
                Available Time Windows
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'morning', label: 'Morning (10am–1pm)' },
                    { id: 'afternoon', label: 'Afternoon (1pm–5pm)' },
                    { id: 'evening', label: 'Evening (5pm–8pm)' },
                  ] as const
                ).map((s) => {
                  const active = serviceConfig.slots.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSlot(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-dash-text text-white border-dash-text'
                          : 'bg-dash-bg text-dash-muted border-dash-border'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-dash-muted">
                Service Location Modes
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'studio', label: 'In-Studio Visit' },
                    { id: 'home_visit', label: 'Home Visit' },
                  ] as const
                ).map((m) => {
                  const active = serviceConfig.modes.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-dash-text text-white border-dash-text'
                          : 'bg-dash-bg text-dash-muted border-dash-border'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Payments: Direct UPI (Free/Pro) & Payment Gateways (Business) */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3.5">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <div>
              <h2 className="font-bold text-sm text-dash-text">Online Payments (0% VyapLink Fee)</h2>
              <p className="text-[11px] text-dash-muted">
                Accept 1-tap UPI on all plans, or Razorpay / Cashfree on Shop Business.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'none', label: 'WhatsApp Only', bizOnly: false },
                { id: 'upi', label: 'Direct UPI', bizOnly: false },
                { id: 'razorpay', label: 'Razorpay', bizOnly: true },
                { id: 'cashfree', label: 'Cashfree', bizOnly: true },
              ] as const
            ).map((opt) => {
              const locked = opt.bizOnly && !planStatus.isBusinessActive;
              const active = paymentMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      setUpgradeOpen(true);
                      return;
                    }
                    setPaymentMode(opt.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    active
                      ? 'bg-dash-text text-white border-dash-text'
                      : 'bg-dash-bg text-dash-text border-dash-border hover:border-dash-primary'
                  }`}
                >
                  <span>{opt.label}</span>
                  {locked && (
                    <span className="block text-[9px] font-semibold text-orange-600">
                      Business
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {paymentMode === 'upi' && (
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-semibold text-dash-muted">
                Your UPI ID *
              </label>
              <input
                type="text"
                placeholder="e.g. yourname@okaxis or 9876543210@ybl"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
          )}

          {paymentMode === 'razorpay' && (
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-semibold text-dash-muted">
                Razorpay Key ID *
              </label>
              <input
                type="text"
                placeholder="rzp_live_xxxxxxxxxxxxxx"
                value={razorpayKeyId}
                onChange={(e) => setRazorpayKeyId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
              <p className="text-[11px] text-dash-muted">
                Opens Razorpay Checkout (UPI, Cards, Netbanking) inside your buyer&apos;s bag.
              </p>
            </div>
          )}

          {paymentMode === 'cashfree' && (
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-semibold text-dash-muted">
                Cashfree App ID *
              </label>
              <input
                type="text"
                placeholder="Your Cashfree App ID"
                value={cashfreeAppId}
                onChange={(e) => setCashfreeAppId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
          )}
        </div>

        {/* Shop Business: Custom Domain, Subdomain & Ad Tracking */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-sm text-dash-text">
                Custom Domain &amp; Ad Tracking
              </h2>
              <p className="text-[11px] text-dash-muted">
                Branded URL ({store.slug}.vyaplink.in / yourdomain.com) + Meta Pixel &amp; GA4.
              </p>
            </div>
            {!planStatus.isBusinessActive && (
              <button
                type="button"
                onClick={() => setUpgradeOpen(true)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-[11px] font-bold"
              >
                Business • ₹399/mo
              </button>
            )}
          </div>

          <div className="p-3 rounded-xl bg-dash-bg border border-dash-border text-xs flex items-center justify-between gap-2">
            <div>
              <span className="font-semibold text-dash-muted block text-[11px]">
                Branded Subdomain
              </span>
              <span className="font-mono font-bold text-dash-text">
                https://{store.slug}.vyaplink.in
              </span>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                planStatus.isBusinessActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {planStatus.isBusinessActive ? 'Active' : 'Business Plan'}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-dash-muted">
              Custom Domain (Optional)
            </label>
            <input
              type="text"
              disabled={!planStatus.isBusinessActive}
              placeholder="e.g. shop.yourbrand.com"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary disabled:opacity-60"
              style={{ fontSize: '16px' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                Meta Pixel ID
              </label>
              <input
                type="text"
                disabled={!planStatus.isBusinessActive}
                placeholder="e.g. 123456789012345"
                value={metaPixelId}
                onChange={(e) => setMetaPixelId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary disabled:opacity-60"
                style={{ fontSize: '16px' }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                Google Analytics 4 ID
              </label>
              <input
                type="text"
                disabled={!planStatus.isBusinessActive}
                placeholder="e.g. G-XXXXXXXXXX"
                value={ga4Id}
                onChange={(e) => setGa4Id(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary disabled:opacity-60"
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>
        </div>

        {/* Store Availability / Pause Mode */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PauseCircle className="w-4 h-4 text-amber-600" />
              <div>
                <h2 className="font-bold text-sm text-dash-text">Pause Store Orders</h2>
                <p className="text-[11px] text-dash-muted">
                  Temporarily pause checkout when booked out or on vacation.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isPaused}
                onChange={(e) => setIsPaused(e.target.checked)}
                className="w-4 h-4 rounded accent-amber-600"
              />
            </label>
          </div>

          {isPaused && (
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-semibold text-dash-muted">
                Notice Shown to Buyers
              </label>
              <input
                type="text"
                placeholder="e.g. Booked out this weekend — taking pre-orders from Monday!"
                value={pauseNote}
                onChange={(e) => setPauseNote(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
          )}
        </div>

        {/* Discount Coupons */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-sm text-dash-text flex items-center gap-2">
                <Tag className="w-4 h-4 text-dash-primary" />
                <span>Discount Coupons</span>
              </h2>
              <p className="text-xs text-dash-muted mt-0.5">
                Create simple promo codes like DIWALI50 or WELCOME10 for buyers at checkout.
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-dash-bg border border-dash-border text-dash-muted">
              {coupons.filter((c) => c.is_active).length} active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="CODE (e.g. WELCOME10)"
              value={newCouponCode}
              onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
              maxLength={20}
              className="sm:col-span-5 px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-semibold uppercase focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            />
            <select
              value={newCouponType}
              onChange={(e) => setNewCouponType(e.target.value as 'flat' | 'percent')}
              className="sm:col-span-3 px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-semibold focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            >
              <option value="flat">Flat ₹ Off</option>
              <option value="percent">% Off</option>
            </select>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max={newCouponType === 'percent' ? 100 : 100000}
              placeholder={newCouponType === 'percent' ? '10 (%)' : '50 (₹)'}
              value={newCouponValue}
              onChange={(e) => setNewCouponValue(e.target.value)}
              className="sm:col-span-2 px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
              style={{ fontSize: '16px' }}
            />
            <button
              type="button"
              onClick={addCoupon}
              className="sm:col-span-2 py-2 px-3 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center justify-center gap-1 hover:opacity-90 active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {coupons.length > 0 && (
            <div className="space-y-2 pt-1">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-dash-bg border border-dash-border"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-white border border-dash-border text-dash-text">
                      {c.code}
                    </span>
                    <span className="text-xs font-semibold text-dash-muted">
                      {c.type === 'percent'
                        ? `${c.value}% OFF`
                        : `₹${c.value} OFF`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCouponActive(c.code)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-colors ${
                        c.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-dash-border text-dash-muted'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCoupon(c.code)}
                      aria-label={`Remove ${c.code}`}
                      className="p-1.5 rounded-lg text-dash-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delivery Fee & Free Shipping Threshold */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-dash-primary" />
            <div>
              <h2 className="font-bold text-sm text-dash-text">Delivery Fee &amp; Free Shipping</h2>
              <p className="text-[11px] text-dash-muted">
                Show buyers a &ldquo;Free delivery above ₹X&rdquo; progress bar in their bag.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                Flat Delivery Fee (₹)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="0 (Free)"
                value={flatDeliveryFee}
                onChange={(e) => setFlatDeliveryFee(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="e.g. 999 (Optional)"
                value={freeDeliveryAbove}
                onChange={(e) => setFreeDeliveryAbove(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-dash-muted">
                Min Order for Delivery (₹)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="e.g. 250 (Optional)"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>
        </div>

        {/* Top Announcement / Promo Bar */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-sm text-dash-text">Top Announcement / Promo Bar</h2>
              <p className="text-[11px] text-dash-muted">
                Shown at the very top of your shop to highlight offers or coupon codes.
              </p>
            </div>
            {coupons.some((c) => c.is_active) && !promoBanner && (
              <button
                type="button"
                onClick={() => {
                  const active = coupons.find((c) => c.is_active);
                  if (active) {
                    const offer =
                      active.type === 'percent' ? `${active.value}% OFF` : `₹${active.value} OFF`;
                    setPromoBanner(`🎉 ${offer} — Tap code ${active.code} in your bag!`);
                  }
                }}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-dash-bg border border-dash-border text-[11px] font-bold text-dash-text hover:border-dash-primary"
              >
                Auto-fill Coupon
              </button>
            )}
          </div>
          <input
            type="text"
            maxLength={120}
            placeholder="e.g. Flat ₹50 OFF today — Use code DIWALI50"
            value={promoBanner}
            onChange={(e) => setPromoBanner(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
            style={{ fontSize: '16px' }}
          />
        </div>

        {/* Storefront Trust Badges */}
        <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <div>
              <h2 className="font-bold text-sm text-dash-text">Storefront Trust Badges</h2>
              <p className="text-[11px] text-dash-muted">
                Pick badges shown under your shop header to boost prepaid UPI confidence.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TRUST_BADGE_PRESETS.map((badge) => {
              const active = trustBadges.includes(badge);
              return (
                <button
                  key={badge}
                  type="button"
                  onClick={() => toggleTrustBadge(badge)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : 'bg-dash-bg border-dash-border text-dash-muted hover:text-dash-text'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {badge}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {savedToast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Settings saved &amp; storefront cache refreshed!</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 shadow-sm"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Store Settings</span>
        </button>
      </form>

      {/* Subscription Card */}
      <div className="p-5 bg-dash-card border border-dash-border rounded-2xl shadow-xs flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 font-bold text-sm text-dash-text">
            <Sparkles className="w-4 h-4 text-orange-600" />
            <span>
              Plan:{' '}
              {planStatus.effectivePlan === 'business'
                ? 'Shop Business'
                : planStatus.effectivePlan === 'pro'
                ? 'Shop Pro'
                : planStatus.isTrialActive
                ? `Pro Trial (${planStatus.daysLeft}d left)`
                : 'Free (20 items max)'}
            </span>
          </div>
          <p className="text-xs text-dash-muted mt-0.5">
            Pro ₹199/mo (unlimited items) • Business ₹399/mo (custom domain, Pixel &amp; payment gateway).
          </p>
        </div>

        {planStatus.effectivePlan !== 'business' && (
          <button
            type="button"
            onClick={() => setUpgradeOpen(true)}
            className="shrink-0 px-4 py-2 rounded-xl bg-brand-text text-brand-lime text-xs font-bold hover:opacity-90 active:scale-95 transition-all"
          >
            Upgrade
          </button>
        )}
      </div>

      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        store={store}
      />
    </div>
  );
}
