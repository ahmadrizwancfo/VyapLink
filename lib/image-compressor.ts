'use client';

import { createClient } from './supabase/client';

const MAX_DIMENSION = 1200;
const MAX_SIZE_BYTES = 200 * 1024; // 200 KB target

export interface CompressedImageResult {
  blob: Blob;
  ext: 'webp' | 'jpg';
  mimeType: 'image/webp' | 'image/jpeg';
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function drawResizedCanvas(
  source: ImageBitmap | HTMLImageElement,
  targetWidth: number,
  targetHeight: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Fill white background for transparent PNGs before JPEG fallback
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  return canvas;
}

/**
 * Compresses an image client-side to <200KB before Supabase Storage upload.
 * Attempts WebP at quality 0.82 first, inspects `blob.type` (catching iOS Safari's
 * silent PNG fallback), and falls back to JPEG stepping down quality until <200KB.
 */
export async function compressImageClient(file: File): Promise<CompressedImageResult> {
  let source: ImageBitmap | HTMLImageElement;
  let origWidth = 0;
  let origHeight = 0;

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      source = bitmap;
      origWidth = bitmap.width;
      origHeight = bitmap.height;
    } catch {
      const img = await loadImageElement(file);
      source = img;
      origWidth = img.naturalWidth;
      origHeight = img.naturalHeight;
    }
  } else {
    const img = await loadImageElement(file);
    source = img;
    origWidth = img.naturalWidth;
    origHeight = img.naturalHeight;
  }

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(origWidth, origHeight));
    let width = Math.max(1, Math.round(origWidth * scale));
    let height = Math.max(1, Math.round(origHeight * scale));
    let canvas = drawResizedCanvas(source, width, height);

    // 1. Try WebP at 0.82
    const webpBlob = await canvasToBlob(canvas, 'image/webp', 0.82);
    if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size <= MAX_SIZE_BYTES) {
      return {
        blob: webpBlob,
        ext: 'webp',
        mimeType: 'image/webp',
        originalBytes: file.size,
        compressedBytes: webpBlob.size,
        width,
        height,
      };
    }

    // If WebP is supported and just slightly > 200KB, try 0.68 WebP
    if (webpBlob && webpBlob.type === 'image/webp') {
      const smallerWebp = await canvasToBlob(canvas, 'image/webp', 0.68);
      if (smallerWebp && smallerWebp.type === 'image/webp' && smallerWebp.size <= MAX_SIZE_BYTES) {
        return {
          blob: smallerWebp,
          ext: 'webp',
          mimeType: 'image/webp',
          originalBytes: file.size,
          compressedBytes: smallerWebp.size,
          width,
          height,
        };
      }
    }

    // 2. Safari iOS / Fallback path: JPEG iterative quality reduction
    const qualities = [0.82, 0.72, 0.62, 0.52, 0.42];
    let bestBlob: Blob | null = null;

    for (const q of qualities) {
      const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', q);
      if (jpegBlob) {
        bestBlob = jpegBlob;
        if (jpegBlob.size <= MAX_SIZE_BYTES) {
          return {
            blob: jpegBlob,
            ext: 'jpg',
            mimeType: 'image/jpeg',
            originalBytes: file.size,
            compressedBytes: jpegBlob.size,
            width,
            height,
          };
        }
      }
    }

    // 3. If still >200KB, downscale to 800px max dimension and retry JPEG
    const scale2 = Math.min(1, 800 / Math.max(origWidth, origHeight));
    width = Math.max(1, Math.round(origWidth * scale2));
    height = Math.max(1, Math.round(origHeight * scale2));
    canvas = drawResizedCanvas(source, width, height);

    for (const q of [0.75, 0.6, 0.45]) {
      const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', q);
      if (jpegBlob) {
        bestBlob = jpegBlob;
        if (jpegBlob.size <= MAX_SIZE_BYTES) {
          break;
        }
      }
    }

    if (!bestBlob) {
      throw new Error('Image compression failed to produce a valid blob');
    }

    return {
      blob: bestBlob,
      ext: 'jpg',
      mimeType: 'image/jpeg',
      originalBytes: file.size,
      compressedBytes: bestBlob.size,
      width,
      height,
    };
  } finally {
    if ('close' in source && typeof source.close === 'function') {
      source.close();
    }
  }
}

export async function uploadStoreMedia(
  file: File,
  storeId: string
): Promise<{ publicUrl: string; stats: CompressedImageResult }> {
  const stats = await compressImageClient(file);
  const supabase = createClient();

  const fileId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const objectPath = `${storeId}/${fileId}.${stats.ext}`;

  const { error } = await supabase.storage
    .from('vyaplink-media')
    .upload(objectPath, stats.blob, {
      contentType: stats.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload image to storage');
  }

  const { data } = supabase.storage.from('vyaplink-media').getPublicUrl(objectPath);
  return { publicUrl: data.publicUrl, stats };
}

export function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}
