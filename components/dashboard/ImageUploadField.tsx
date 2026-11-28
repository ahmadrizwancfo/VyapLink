'use client';

import { useState, useRef } from 'react';
import {
  compressImageClient,
  CompressedImageResult,
  formatKb,
} from '@/lib/image-compressor';
import { Camera, Loader2, Trash2, CheckCircle2 } from 'lucide-react';

interface ImageUploadFieldProps {
  label?: string;
  currentUrl?: string | null;
  onCompressedFile: (result: CompressedImageResult | null, previewUrl: string | null) => void;
  aspectSquare?: boolean;
}

export function ImageUploadField({
  label = 'Upload Photo',
  currentUrl = null,
  onCompressedFile,
  aspectSquare = true,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [compressing, setCompressing] = useState(false);
  const [statsText, setStatsText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressing(true);
    setError(null);
    setStatsText(null);

    try {
      const result = await compressImageClient(file);
      const localUrl = URL.createObjectURL(result.blob);
      setPreview(localUrl);
      setStatsText(
        `Optimized: ${formatKb(result.originalBytes)} → ${formatKb(result.compressedBytes)} ${result.ext.toUpperCase()}`
      );
      onCompressedFile(result, localUrl);
    } catch (err: any) {
      setError(err?.message || 'Could not process image. Please try a JPG or PNG.');
    } finally {
      setCompressing(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setStatsText(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
    onCompressedFile(null, null);
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-dash-muted">{label}</label>

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={compressing}
          className={`relative shrink-0 overflow-hidden border-2 border-dashed border-dash-border bg-dash-bg hover:border-dash-primary/60 transition-colors flex flex-col items-center justify-center text-dash-muted ${
            aspectSquare ? 'w-20 h-20 rounded-2xl' : 'w-24 h-20 rounded-xl'
          }`}
        >
          {compressing ? (
            <Loader2 className="w-5 h-5 animate-spin text-dash-primary" />
          ) : preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <>
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-semibold">Add Photo</span>
            </>
          )}
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={compressing}
              className="px-3 py-1.5 rounded-lg bg-white border border-dash-border text-xs font-semibold text-dash-text hover:bg-slate-50 active:scale-95 transition-all"
            >
              {preview ? 'Change Image' : 'Choose Image'}
            </button>
            {preview && (
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 rounded-lg text-dash-muted hover:text-dash-destructive hover:bg-red-50 transition-colors"
                aria-label="Remove image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {statsText ? (
            <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{statsText}</span>
            </p>
          ) : (
            <p className="text-[11px] text-dash-muted">
              Auto-compressed under 200KB for fast 4G loading.
            </p>
          )}
        </div>
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
