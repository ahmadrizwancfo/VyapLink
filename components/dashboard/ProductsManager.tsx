'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Store, Product, DietaryType, ProductVariant } from '@/lib/types';
import { getStorePlanStatus, parseBulkImportLines } from '@/lib/store-utils';
import { compressImageClient, CompressedImageResult } from '@/lib/image-compressor';
import { createClient } from '@/lib/supabase/client';
import {
  upsertProductAction,
  toggleProductAvailabilityAction,
  deleteProductAction,
  reorderProductsAction,
  bulkImportProductsAction,
} from '@/app/(dashboard)/actions';
import { FssaiBadge } from '@/components/storefront/FssaiBadge';
import { ImageUploadField } from './ImageUploadField';
import { UpgradeModal } from './UpgradeModal';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Edit3,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';

interface ProductsManagerProps {
  store: Store;
  initialProducts: Product[];
}

export function ProductsManager({ store, initialProducts }: ProductsManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [limitNotice, setLimitNotice] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [dietaryType, setDietaryType] = useState<DietaryType>('veg');
  const [durationMins, setDurationMins] = useState('60');
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [compressedFile, setCompressedFile] = useState<CompressedImageResult | null>(null);
  const [extraGalleryUrls, setExtraGalleryUrls] = useState<string[]>([]);
  const [uploadingExtraPhoto, setUploadingExtraPhoto] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSoldOut, setIsSoldOut] = useState(false);
  const [urgencyTag, setUrgencyTag] = useState('');
  const [upsellProductIds, setUpsellProductIds] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);
  const [bulkError, setBulkError] = useState('');

  const planStatus = getStorePlanStatus(store);
  const activeCount = products.filter((p) => p.is_available).length;
  const isFood = store.business_type === 'food';
  const isService = store.business_type === 'service';
  const supportsVariants = store.business_type === 'food' || store.business_type === 'retail';

  const openCreateModal = () => {
    setEditingId(undefined);
    setName('');
    setDescription('');
    setCategory(isFood ? 'Menu' : isService ? 'Services' : 'Catalog');
    setPrice('');
    setCompareAtPrice('');
    setDietaryType('veg');
    setDurationMins('60');
    setVariants([]);
    setImageUrl(null);
    setCompressedFile(null);
    setExtraGalleryUrls([]);
    setIsAvailable(true);
    setIsFeatured(false);
    setIsSoldOut(false);
    setUrgencyTag('');
    setUpsellProductIds([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || '');
    setCategory(product.category || 'General');
    setPrice(String(product.price));
    setCompareAtPrice(product.compare_at_price ? String(product.compare_at_price) : '');
    setDietaryType(product.dietary_type || 'veg');
    setDurationMins(product.duration_mins ? String(product.duration_mins) : '60');
    setVariants(product.variants || []);
    setImageUrl(product.image_url);
    setCompressedFile(null);
    setExtraGalleryUrls(
      (product.gallery_urls || [])
        .filter((u) => u && u !== product.image_url)
        .slice(0, 2)
    );
    setIsAvailable(product.is_available);
    setIsFeatured(Boolean(product.is_featured));
    setIsSoldOut(Boolean(product.is_sold_out));
    setUrgencyTag(product.urgency_tag || '');
    setUpsellProductIds(product.upsell_product_ids || []);
    setFormError('');
    setModalOpen(true);
  };

  const handleExtraPhotoUpload = async (file: File | null) => {
    if (!file || extraGalleryUrls.length >= 2) return;
    setUploadingExtraPhoto(true);
    setFormError('');
    try {
      const compressed = await compressImageClient(file);
      const supabase = createClient();
      const fileId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}`;
      const objectPath = `${store.id}/${fileId}.${compressed.ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('vyaplink-media')
        .upload(objectPath, compressed.blob, {
          contentType: compressed.mimeType,
          cacheControl: '31536000',
          upsert: false,
        });
      if (uploadErr) {
        setFormError(`Gallery upload failed: ${uploadErr.message}`);
        return;
      }
      const { data } = supabase.storage.from('vyaplink-media').getPublicUrl(objectPath);
      setExtraGalleryUrls((prev) => [...prev, data.publicUrl].slice(0, 2));
    } catch {
      setFormError('Could not process extra photo.');
    } finally {
      setUploadingExtraPhoto(false);
    }
  };

  const toggleUpsellProduct = (candidateId: string) => {
    setUpsellProductIds((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId);
      }
      if (prev.length >= 2) {
        return [prev[1], candidateId];
      }
      return [...prev, candidateId];
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      let finalImageUrl = imageUrl;

      // Upload new compressed image if selected
      if (compressedFile) {
        const supabase = createClient();
        const fileId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`;
        const objectPath = `${store.id}/${fileId}.${compressedFile.ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('vyaplink-media')
          .upload(objectPath, compressedFile.blob, {
            contentType: compressedFile.mimeType,
            cacheControl: '31536000',
            upsert: false,
          });

        if (uploadErr) {
          setFormError(`Image upload failed: ${uploadErr.message}`);
          setSaving(false);
          return;
        }

        const { data } = supabase.storage.from('vyaplink-media').getPublicUrl(objectPath);
        finalImageUrl = data.publicUrl;
      }

      const cleanVariants = variants.filter((v) => v.label.trim() && !Number.isNaN(Number(v.price)));

      const res = await upsertProductAction({
        id: editingId,
        name,
        description,
        category,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        imageUrl: finalImageUrl,
        galleryUrls: extraGalleryUrls,
        dietaryType: isFood ? dietaryType : null,
        variants: cleanVariants.map((v) => ({ label: v.label.trim(), price: Number(v.price) })),
        durationMins: isService ? Number(durationMins) || 60 : null,
        isFeatured,
        isSoldOut,
        isAvailable,
        urgencyTag: urgencyTag.trim() || null,
        upsellProductIds,
      });

      if (res.error) {
        if (res.code === 'FREE_LIMIT_REACHED') {
          setModalOpen(false);
          setLimitNotice(res.error);
          setUpgradeOpen(true);
        } else {
          setFormError(res.error);
        }
        setSaving(false);
        return;
      }

      if (res.product) {
        const saved = res.product as Product;
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
        });
      }

      setModalOpen(false);
    } catch {
      setFormError('Unexpected error saving item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    setTogglingId(product.id);
    setLimitNotice('');
    const nextVal = !product.is_available;

    const res = await toggleProductAvailabilityAction(product.id, nextVal);
    setTogglingId(null);

    if (res.error) {
      if (res.code === 'FREE_LIMIT_REACHED') {
        setLimitNotice(res.error);
        setUpgradeOpen(true);
      } else {
        setLimitNotice(res.error);
      }
      return;
    }

    if (res.product) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? (res.product as Product) : p))
      );
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Delete this item permanently?')) return;
    const res = await deleteProductAction(productId);
    if (!res.error) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setProducts(next);
    await reorderProductsAction(next.map((p) => p.id));
  };

  const handleBulkImport = async () => {
    setBulkError('');
    const parsed = parseBulkImportLines(bulkText);
    if (parsed.length === 0) {
      setBulkError('Add at least one line like: Chocolate Cake, 850, Cakes');
      return;
    }
    setBulkImporting(true);
    try {
      const res = await bulkImportProductsAction(parsed);
      if (res.error) {
        if (res.code === 'FREE_LIMIT_REACHED') {
          setBulkOpen(false);
          setLimitNotice(res.error);
          setUpgradeOpen(true);
        } else {
          setBulkError(res.error);
        }
        return;
      }
      if (res.products) {
        setProducts((prev) => [...prev, ...(res.products as Product[])]);
      }
      setBulkText('');
      setBulkOpen(false);
    } catch {
      setBulkError('Failed to import products. Please try again.');
    } finally {
      setBulkImporting(false);
    }
  };

  const addVariantRow = () => {
    setVariants((prev) => [...prev, { label: '', price: Number(price) || 0 }]);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-bold text-lg text-dash-text">
            {isService ? 'Services Menu' : 'Product Catalog'}
          </h1>
          <p className="text-xs text-dash-muted">
            {planStatus.maxActiveProducts
              ? `${activeCount} of ${planStatus.maxActiveProducts} active items (Free tier)`
              : `${activeCount} active items • Unlimited`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => {
              setBulkError('');
              setBulkOpen(true);
            }}
            className="px-3 py-2.5 rounded-xl bg-dash-card border border-dash-border text-dash-text text-xs font-bold flex items-center gap-1.5 hover:bg-dash-bg transition-all"
          >
            <Upload className="w-3.5 h-3.5 text-dash-muted" />
            <span>Bulk Import</span>
          </button>

          <Link
            href="/dashboard/fast-edit"
            className="px-3 py-2.5 rounded-xl bg-dash-card border border-dash-border text-dash-text text-xs font-bold flex items-center gap-1.5 hover:bg-dash-bg transition-all"
          >
            <Zap className="w-3.5 h-3.5 text-dash-primary" />
            <span>Fast Edit</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add {isService ? 'Service' : 'Item'}</span>
          </button>
        </div>
      </div>

      {/* Limit Alert Banner */}
      {limitNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center justify-between gap-3">
          <span className="font-semibold">{limitNotice}</span>
          <button
            type="button"
            onClick={() => setUpgradeOpen(true)}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-orange-600 text-white font-bold"
          >
            Upgrade Pro
          </button>
        </div>
      )}

      {/* Product List */}
      {products.length === 0 ? (
        <div className="p-10 bg-dash-card border border-dash-border rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-dash-bg text-dash-muted flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-dash-text">Your catalog is empty</h3>
            <p className="text-xs text-dash-muted mt-1">
              Add your first {isService ? 'service' : 'product'} so customers can order on WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-dash-primary text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Item</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {products.map((product, index) => (
            <div
              key={product.id}
              className={`p-3.5 bg-dash-card border rounded-2xl flex items-center gap-3.5 transition-all ${
                product.is_available
                  ? 'border-dash-border shadow-xs'
                  : 'border-dash-border/70 opacity-70 bg-slate-50/70'
              }`}
            >
              {/* Thumbnail */}
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-dash-bg border border-dash-border shrink-0 flex items-center justify-center">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <Package className="w-5 h-5 text-dash-muted/50" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  {isFood && product.dietary_type && (
                    <FssaiBadge isVeg={product.dietary_type === 'veg'} />
                  )}
                  <h3 className="font-bold text-sm text-dash-text truncate">{product.name}</h3>
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-xs text-dash-muted flex-wrap">
                  <span className="font-price font-bold text-dash-text">
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </span>
                  <span>• {product.category}</span>
                  {isService && product.duration_mins && (
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="w-3 h-3" /> {product.duration_mins}m
                    </span>
                  )}
                  {product.variants && product.variants.length > 0 && (
                    <span className="text-[11px] bg-dash-bg px-1.5 py-0.5 rounded border border-dash-border">
                      {product.variants.length} options
                    </span>
                  )}
                  {product.is_featured && (
                    <span className="text-[10px] font-bold uppercase text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded">
                      Featured
                    </span>
                  )}
                  {!product.is_available && (
                    <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      Paused
                    </span>
                  )}
                  {product.is_available && product.is_sold_out && (
                    <span className="text-[10px] font-bold uppercase text-red-700 bg-red-100 px-1.5 py-0.5 rounded">
                      Sold Out
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  aria-label={`Move ${product.name} up`}
                  className="p-1.5 rounded-lg text-dash-muted hover:text-dash-text hover:bg-slate-100 disabled:opacity-30 transition-colors"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === products.length - 1}
                  onClick={() => handleMove(index, 1)}
                  aria-label={`Move ${product.name} down`}
                  className="p-1.5 rounded-lg text-dash-muted hover:text-dash-text hover:bg-slate-100 disabled:opacity-30 transition-colors"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                {/* Availability Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={product.is_available}
                  aria-label={`Toggle ${product.name} availability`}
                  disabled={togglingId === product.id}
                  onClick={() => handleToggleAvailability(product)}
                  className={`relative w-10 h-6 rounded-full transition-colors ${
                    product.is_available ? 'bg-dash-success' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform shadow-xs ${
                      product.is_available ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(product)}
                  className="p-2 rounded-lg text-dash-muted hover:text-dash-text hover:bg-slate-100 transition-colors"
                  aria-label="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(product.id)}
                  className="p-2 rounded-lg text-dash-muted hover:text-dash-destructive hover:bg-red-50 transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="fixed inset-0" onClick={() => setModalOpen(false)} />

          <div className="relative z-10 w-full max-w-md max-h-[90dvh] bg-dash-card rounded-t-mobile-drawer sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-safe">
            <div className="px-5 py-4 border-b border-dash-border flex items-center justify-between">
              <h2 className="font-bold text-base text-dash-text">
                {editingId ? 'Edit Item' : `New ${isService ? 'Service' : 'Product'}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-dash-muted hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
              <ImageUploadField
                label="Cover Photo"
                currentUrl={imageUrl}
                onCompressedFile={(res, previewUrl) => {
                  setCompressedFile(res);
                  if (!res && previewUrl === null) {
                    setImageUrl(null);
                  }
                }}
              />

              {/* Extra Gallery Photos (up to 2 more, 3 total) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dash-muted">
                  More Photos (Optional — up to 3 total)
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {extraGalleryUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-dash-border bg-dash-bg"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Extra ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        aria-label="Remove extra photo"
                        onClick={() =>
                          setExtraGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {extraGalleryUrls.length < 2 && (
                    <label className="w-16 h-16 rounded-xl border-2 border-dashed border-dash-border hover:border-dash-primary bg-dash-bg flex flex-col items-center justify-center cursor-pointer text-dash-muted hover:text-dash-primary transition-colors">
                      {uploadingExtraPhoto ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <ImagePlus className="w-4 h-4" />
                          <span className="text-[10px] font-semibold mt-0.5">Add</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingExtraPhoto}
                        onChange={(e) => {
                          void handleExtraPhotoUpload(e.target.files?.[0] || null);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dash-muted">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    isFood
                      ? 'e.g. Belgian Chocolate Truffle Cake'
                      : isService
                      ? 'e.g. HD Bridal Makeup'
                      : 'e.g. Kundan Choker Set'
                  }
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="850"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-price focus:outline-none focus:border-dash-primary"
                    style={{ fontSize: '16px' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    MRP / Strike (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-price focus:outline-none focus:border-dash-primary"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dash-muted">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Cakes, Bridal, Earrings"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Polymorphic Fields */}
              {isFood && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    FSSAI Dietary Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDietaryType('veg')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        dietaryType === 'veg'
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                          : 'bg-white border-dash-border text-dash-muted'
                      }`}
                    >
                      <FssaiBadge isVeg />
                      <span>Veg / Eggless</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDietaryType('non_veg')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        dietaryType === 'non_veg'
                          ? 'bg-red-50 border-red-600 text-red-800'
                          : 'bg-white border-dash-border text-dash-muted'
                      }`}
                    >
                      <FssaiBadge isVeg={false} />
                      <span>Contains Egg / Non-Veg</span>
                    </button>
                  </div>
                </div>
              )}

              {isService && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-dash-muted">
                    Service Duration (Minutes)
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {[30, 45, 60, 90, 120, 150].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMins(String(mins))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          Number(durationMins) === mins
                            ? 'bg-dash-text text-white border-dash-text'
                            : 'bg-white text-dash-muted border-dash-border'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="5"
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              )}

              {supportsVariants && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-dash-muted">
                      {isFood ? 'Weight Options (Optional)' : 'Size / Material Variants (Optional)'}
                    </label>
                    <button
                      type="button"
                      onClick={addVariantRow}
                      className="text-xs font-bold text-dash-primary hover:underline"
                    >
                      + Add Option
                    </button>
                  </div>

                  {variants.map((v, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={isFood ? '0.5 kg' : 'Size M'}
                        value={v.label}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setVariants(next);
                        }}
                        className="flex-1 px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text"
                        style={{ fontSize: '16px' }}
                      />
                      <input
                        type="number"
                        placeholder="₹ Price"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx] = { ...next[idx], price: Number(e.target.value) };
                          setVariants(next);
                        }}
                        className="w-24 px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-price"
                        style={{ fontSize: '16px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                        className="p-2 text-dash-muted hover:text-dash-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dash-muted">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Short details customers ask about..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Urgency Tag (Scarcity) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dash-muted">
                  Urgency Badge (Optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['', 'Only 2 left!', 'Selling Fast', 'Pre-orders closing soon'].map((preset) => {
                    const active = urgencyTag === preset;
                    return (
                      <button
                        key={preset || 'none'}
                        type="button"
                        onClick={() => setUrgencyTag(preset)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                          active
                            ? 'bg-orange-50 border-orange-400 text-orange-700'
                            : 'bg-dash-bg border-dash-border text-dash-muted hover:text-dash-text'
                        }`}
                      >
                        {preset || 'None'}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  placeholder="Or type custom tag (e.g. Weekend Batch Only)"
                  maxLength={40}
                  value={urgencyTag}
                  onChange={(e) => setUrgencyTag(e.target.value)}
                  className="w-full px-3.5 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Frequently Bought Together (Upsells) */}
              {products.filter((p) => p.id !== editingId).length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-dash-muted">
                      Frequently Bought Together (Pick up to 2)
                    </label>
                    <span className="text-[11px] font-bold text-dash-muted">
                      {upsellProductIds.length}/2
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl bg-dash-bg border border-dash-border">
                    {products
                      .filter((p) => p.id !== editingId)
                      .map((candidate) => {
                        const selected = upsellProductIds.includes(candidate.id);
                        return (
                          <button
                            key={candidate.id}
                            type="button"
                            onClick={() => toggleUpsellProduct(candidate.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                              selected
                                ? 'bg-dash-text text-white border-dash-text'
                                : 'bg-white text-dash-text border-dash-border hover:border-dash-primary'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}
                            {candidate.name} (₹{candidate.price})
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              <label className="flex items-center justify-between p-3 rounded-xl bg-dash-bg border border-dash-border cursor-pointer">
                <span className="text-xs font-bold text-dash-text">
                  Visible on live storefront
                </span>
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-dash-bg border border-dash-border cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-dash-text block">
                    Feature on top of shop
                  </span>
                  <span className="text-[11px] text-dash-muted">
                    Highlights this item in your Featured Picks carousel
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-dash-bg border border-dash-border cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-dash-text block">
                    Mark as Sold Out
                  </span>
                  <span className="text-[11px] text-dash-muted">
                    Stays visible on your shop with a &ldquo;Sold Out&rdquo; badge
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isSoldOut}
                  onChange={(e) => setIsSoldOut(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
              </label>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] transition-all"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingId ? 'Save Changes' : 'Save Item'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Paste / CSV Import Modal */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setBulkOpen(false)} />
          <div className="relative z-10 w-full max-w-lg max-h-[85dvh] bg-dash-card rounded-t-mobile-drawer sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden pb-safe">
            <div className="px-5 py-4 border-b border-dash-border flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-dash-text">Bulk Import Items</h2>
                <p className="text-[11px] text-dash-muted">
                  Paste lines or upload a CSV: Name, Price, Category
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-dash-muted hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-dash-muted">
                  Example: Chocolate Cake, 850, Cakes
                </span>
                <label className="px-2.5 py-1 rounded-lg bg-dash-bg border border-dash-border text-[11px] font-bold text-dash-text cursor-pointer hover:border-dash-primary">
                  Upload .CSV
                  <input
                    type="file"
                    accept=".csv,text/csv,text/plain"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await file.text();
                      setBulkText(text);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <textarea
                rows={7}
                placeholder={'Chocolate Truffle Cake, 850, Cakes\nRed Velvet Cupcake Box, 450, Cupcakes'}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-mono focus:outline-none focus:border-dash-primary"
                style={{ fontSize: '16px' }}
              />

              <p className="text-[11px] text-dash-muted">
                Detected:{' '}
                <strong className="text-dash-text">
                  {parseBulkImportLines(bulkText).length}
                </strong>{' '}
                valid items
              </p>

              {bulkError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {bulkError}
                </div>
              )}

              <button
                type="button"
                disabled={bulkImporting}
                onClick={handleBulkImport}
                className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {bulkImporting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Import Items</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        store={store}
      />
    </div>
  );
}
