'use client';

import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Store } from '@/lib/types';
import { copyTextSafe } from '@/lib/clipboard';
import { Check, Copy, Download, QrCode } from 'lucide-react';

interface QrCardGeneratorProps {
  store: Store;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function QrCardGenerator({ store }: QrCardGeneratorProps) {
  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const storeUrl = `https://vyaplink.in/${store.slug}`;
  const accent = store.accent_color || '#DC4405';

  const handleCopyUrl = async () => {
    const ok = await copyTextSafe(storeUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadPng = () => {
    const qrCanvas = qrCanvasRef.current?.querySelector('canvas');
    if (!qrCanvas) return;

    const width = 1080;
    const height = 1500;
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // 1. Warm cream card background
    ctx.fillStyle = '#FBF9F5';
    ctx.fillRect(0, 0, width, height);

    // 2. Top brand accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 44);

    // 3. Store Name & City
    ctx.fillStyle = '#1C1917';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px system-ui, -apple-system, sans-serif';
    ctx.fillText(store.name.slice(0, 26), width / 2, 175);

    if (store.city) {
      ctx.fillStyle = '#78716C';
      ctx.font = '600 34px system-ui, -apple-system, sans-serif';
      ctx.fillText(store.city, width / 2, 235);
    }

    // 4. White QR container card
    const boxSize = 720;
    const boxX = (width - boxSize) / 2;
    const boxY = 300;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, boxX, boxY, boxSize, boxSize, 48);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#EFECE6';
    ctx.stroke();

    // 5. High-res QR matrix
    const qrSize = 590;
    const qrX = (width - qrSize) / 2;
    const qrY = boxY + (boxSize - qrSize) / 2;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    ctx.imageSmoothingEnabled = true;

    // 6. Store link pill
    const pillW = 640;
    const pillH = 86;
    const pillX = (width - pillW) / 2;
    const pillY = 1090;
    ctx.fillStyle = '#1C1917';
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 43);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px ui-monospace, monospace';
    ctx.fillText(`vyaplink.in/${store.slug}`, width / 2, pillY + 55);

    // 7. Call-to-action footer
    ctx.fillStyle = accent;
    ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
    ctx.fillText('Scan to Order on WhatsApp', width / 2, 1275);

    ctx.fillStyle = '#78716C';
    ctx.font = '500 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('Instant menu • Zero app download', width / 2, 1335);

    ctx.fillStyle = '#A8A29E';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText('Powered by VyapLink', width / 2, 1435);

    const dataUrl = out.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `vyaplink-${store.slug}-qr-card.png`;
    link.href = dataUrl;
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-bold text-lg text-dash-text">Print QR Card &amp; Share</h1>
        <p className="text-xs text-dash-muted">
          Place this on cake boxes, courier packages, or your salon desk to drive repeat WhatsApp orders.
        </p>
      </div>

      {/* Branded Card Preview */}
      <div className="max-w-xs mx-auto bg-[#FBF9F5] rounded-3xl border border-[#EFECE6] shadow-lg overflow-hidden text-center">
        <div className="h-3 w-full" style={{ backgroundColor: accent }} />

        <div className="p-6 space-y-5">
          <div>
            <h2 className="font-extrabold text-lg text-[#1C1917] leading-tight">
              {store.name}
            </h2>
            {store.city && <p className="text-xs font-medium text-[#78716C] mt-0.5">{store.city}</p>}
          </div>

          <div
            ref={qrCanvasRef}
            className="p-4 bg-white rounded-2xl border border-[#EFECE6] inline-flex items-center justify-center shadow-xs"
          >
            <QRCodeCanvas
              value={storeUrl}
              size={220}
              level="H"
              bgColor="#FFFFFF"
              fgColor="#1C1917"
            />
          </div>

          <div className="space-y-2.5">
            <div className="inline-block px-4 py-1.5 rounded-full bg-[#1C1917] text-white font-mono text-xs font-bold">
              vyaplink.in/{store.slug}
            </div>

            <div>
              <p className="font-extrabold text-sm" style={{ color: accent }}>
                Scan to Order on WhatsApp
              </p>
              <p className="text-[11px] text-[#78716C] mt-0.5">
                Instant menu • Zero app download
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="max-w-xs mx-auto space-y-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="w-full py-3.5 px-4 rounded-xl bg-dash-text text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.985] transition-all shadow-sm"
        >
          {downloaded ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Downloaded High-Res PNG!</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download Print QR Card (PNG)</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleCopyUrl}
          className="w-full py-3 px-4 rounded-xl bg-dash-card border border-dash-border text-dash-text font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-50 active:scale-[0.99] transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">Shop Link Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-dash-muted" />
              <span>Copy Link: vyaplink.in/{store.slug}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
