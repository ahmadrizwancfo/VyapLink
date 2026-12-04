'use client';

import { useState } from 'react';
import { Product, Store } from '@/lib/types';
import { getStorePlanStatus } from '@/lib/store-utils';
import { compressImageClient } from '@/lib/image-compressor';
import { createClient } from '@/lib/supabase/client';
import { bulkSaveFastEditAction } from '@/app/(dashboard)/actions';
import { UpgradeModal } from './UpgradeModal';
import {
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Zap,
} from 'lucide-react';

interface FastEditClientProps {
  store: Store;
  initialProducts: Product[];
}

interface EditableRow {
  localKey: string;
  id?: string;
  name: string;
  price: string;
  category: string;
  imageUrl: string | null;
  isAvailable: boolean;
  uploading?: boolean;
}

function toEditableRow(p: Product): EditableRow {
  return {
    localKey: p.id,
    id: p.id,
    name: p.name,
    price: String(p.price),
    category: p.category || 'General',
    imageUrl: p.image_url,
    isAvailable: p.is_available,
  };
}

function createEmptyRow(defaultCategory = 'General'): EditableRow {
  return {
    localKey: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    price: '',
    category: defaultCategory,
    imageUrl: null,
    isAvailable: true,
  };
}

export function FastEditClient({ store, initialProducts }: FastEditClientProps) {
  const [rows, setRows] = useState<EditableRow[]>(() =>
    initialProducts.length > 0
      ? initialProducts.map(toEditableRow)
      : [createEmptyRow(), createEmptyRow(), createEmptyRow()]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const planStatus = getStorePlanStatus(store);
  const activeCount = rows.filter((r) => r.name.trim() && r.isAvailable).length;

  const updateRow = (localKey: string, patch: Partial<EditableRow>) => {
    setRows((prev) =>
      prev.map((row) => (row.localKey === localKey ? { ...row, ...patch } : row))
    );
  };

  const addRows = (count = 1) => {
    const lastCategory = rows[rows.length - 1]?.category || 'General';
    setRows((prev) => [
      ...prev,
      ...Array.from({ length: count }, () => createEmptyRow(lastCategory)),
    ]);
  };

  const removeUnsavedRow = (localKey: string) => {
    setRows((prev) => prev.filter((r) => r.localKey !== localKey));
  };

  const handleRowImageChange = async (localKey: string, file: File | null) => {
    if (!file) return;
    updateRow(localKey, { uploading: true });
    setError('');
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
        setError(`Image upload failed: ${uploadErr.message}`);
        updateRow(localKey, { uploading: false });
        return;
      }

      const { data: urlData } = supabase.storage
        .from('vyaplink-media')
        .getPublicUrl(objectPath);

      updateRow(localKey, { imageUrl: urlData.publicUrl, uploading: false });
    } catch {
      setError('Could not process image. Please try a JPG or PNG photo.');
      updateRow(localKey, { uploading: false });
    }
  };

  const handleSaveAll = async () => {
    setError('');
    setSavedMsg('');

    const filledRows = rows.filter((r) => r.name.trim() !== '' || r.id);
    if (filledRows.length === 0) {
      setError('Add at least one item name and price before saving.');
      return;
    }

    for (const row of filledRows) {
      if (!row.name.trim()) {
        setError('Every existing product must have a name.');
        return;
      }
      const numPrice = Number(row.price);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        setError(`Enter a valid ₹ price for "${row.name.trim()}".`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await bulkSaveFastEditAction(
        filledRows.map((r) => ({
          id: r.id,
          name: r.name.trim(),
          price: Number(r.price),
          category: r.category.trim() || 'General',
          imageUrl: r.imageUrl,
          isAvailable: r.isAvailable,
        }))
      );

      if (res.error) {
        if (res.code === 'FREE_LIMIT_REACHED') {
          setUpgradeOpen(true);
        }
        setError(res.error);
        return;
      }

      if (res.products) {
        setRows(res.products.map(toEditableRow));
      }
      setSavedMsg(`Saved ${filledRows.length} item${filledRows.length === 1 ? '' : 's'}!`);
      setTimeout(() => setSavedMsg(''), 3500);
    } catch {
      setError('Failed to save catalog changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-lg text-dash-text flex items-center gap-2">
            <Zap className="w-4 h-4 text-dash-primary" />
            <span>Fast Edit Catalog</span>
          </h1>
          <p className="text-xs text-dash-muted">
            Type names, prices &amp; upload photos across multiple items, then hit Save All.
            {planStatus.effectivePlan === 'free' && (
              <span className="ml-1 font-semibold text-dash-text">
                ({activeCount}/{planStatus.maxActiveProducts} active on Free tier)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addRows(3)}
            className="px-3 py-2 rounded-xl bg-dash-card border border-dash-border text-xs font-bold text-dash-text hover:bg-dash-bg transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+3 Rows</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 shadow-xs"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save All</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          {planStatus.effectivePlan === 'free' && (
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-brand-text text-brand-lime text-[11px] font-bold"
            >
              Upgrade Pro
            </button>
          )}
        </div>
      )}

      {savedMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Spreadsheet Grid */}
      <div className="bg-dash-card border border-dash-border rounded-2xl overflow-hidden shadow-xs">
        <div className="hidden md:grid md:grid-cols-12 gap-2 px-4 py-2.5 bg-dash-bg border-b border-dash-border text-[11px] font-bold uppercase tracking-wider text-dash-muted">
          <div className="col-span-1">Photo</div>
          <div className="col-span-4">Item Name *</div>
          <div className="col-span-2">Price (₹) *</div>
          <div className="col-span-3">Category</div>
          <div className="col-span-2 text-right">Live</div>
        </div>

        <div className="divide-y divide-dash-border">
          {rows.map((row, idx) => (
            <div
              key={row.localKey}
              className="p-3 sm:px-4 sm:py-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center hover:bg-dash-bg/40 transition-colors"
            >
              {/* Photo */}
              <div className="md:col-span-1 flex items-center justify-between md:justify-start gap-2">
                <label className="relative w-12 h-12 rounded-xl border border-dash-border bg-dash-bg flex items-center justify-center overflow-hidden cursor-pointer hover:border-dash-primary transition-colors shrink-0">
                  {row.uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-dash-primary" />
                  ) : row.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={row.imageUrl}
                      alt={row.name || `Item ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="w-4 h-4 text-dash-muted" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleRowImageChange(row.localKey, e.target.files?.[0] || null)
                    }
                  />
                </label>

                <span className="md:hidden text-[11px] font-bold text-dash-muted">
                  Row #{idx + 1} {row.id ? '(Saved)' : '(New)'}
                </span>
              </div>

              {/* Name */}
              <div className="md:col-span-4">
                <input
                  type="text"
                  placeholder="Product or service name"
                  value={row.name}
                  onChange={(e) => updateRow(row.localKey, { name: e.target.value })}
                  className="w-full px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-medium focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Price */}
              <div className="md:col-span-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  placeholder="₹ Price"
                  value={row.price}
                  onChange={(e) => updateRow(row.localKey, { price: e.target.value })}
                  className="w-full px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text font-semibold focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Category */}
              <div className="md:col-span-3">
                <input
                  type="text"
                  placeholder="Category"
                  value={row.category}
                  onChange={(e) => updateRow(row.localKey, { category: e.target.value })}
                  className="w-full px-3 py-2 bg-dash-bg border border-dash-border rounded-xl text-dash-text focus:outline-none focus:border-dash-primary"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {/* Visible + Delete unsaved */}
              <div className="md:col-span-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateRow(row.localKey, { isAvailable: !row.isAvailable })
                  }
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
                    row.isAvailable
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-dash-bg border-dash-border text-dash-muted'
                  }`}
                >
                  {row.isAvailable ? 'Visible' : 'Hidden'}
                </button>
                {!row.id && rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeUnsavedRow(row.localKey)}
                    aria-label="Remove blank row"
                    className="p-1.5 rounded-lg text-dash-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Sticky Save Bar */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => addRows(1)}
          className="px-3.5 py-2.5 rounded-xl bg-dash-card border border-dash-border text-xs font-bold text-dash-text hover:bg-dash-bg transition-colors flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Row</span>
        </button>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-dash-text text-white text-sm font-bold flex items-center gap-2 hover:opacity-95 active:scale-95 transition-all disabled:opacity-60 shadow-sm"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save All Changes</span>
        </button>
      </div>

      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        store={store}
      />
    </div>
  );
}
