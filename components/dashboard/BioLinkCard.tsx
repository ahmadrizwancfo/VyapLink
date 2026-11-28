'use client';

import { useState } from 'react';
import Link from 'next/link';
import { copyTextSafe } from '@/lib/clipboard';
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react';

interface BioLinkCardProps {
  slug: string;
  accentColor: string;
}

export function BioLinkCard({ slug, accentColor }: BioLinkCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/${slug}`
        : `https://vyaplink.in/${slug}`;
    const ok = await copyTextSafe(fullUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="p-4 sm:p-5 bg-dash-card rounded-2xl border border-dash-border shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-lg text-white flex items-center justify-center"
            style={{ backgroundColor: accentColor }}
          >
            <Link2 className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-bold text-sm text-dash-text">Your Instagram Bio Link</h2>
            <p className="text-[11px] text-dash-muted">
              Paste this in your Instagram profile &amp; WhatsApp status
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-dash-bg border border-dash-border font-mono text-xs sm:text-sm font-bold text-dash-text flex items-center justify-between">
          <span className="truncate">vyaplink.in/{slug}</span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-dash-text text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <Link
            href={`/${slug}`}
            target="_blank"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-dash-border text-xs font-bold text-dash-text hover:bg-slate-50 flex items-center justify-center gap-1.5"
          >
            <span>Open</span>
            <ExternalLink className="w-3.5 h-3.5 text-dash-muted" />
          </Link>
        </div>
      </div>
    </div>
  );
}
