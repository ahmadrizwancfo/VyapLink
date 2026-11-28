'use client';

import { useState, useEffect } from 'react';
import { copyTextSafe } from '@/lib/clipboard';
import { AlertTriangle, Check, Copy, ExternalLink } from 'lucide-react';

export function useIsInAppWebView(): { isInAppWebView: boolean; isAndroid: boolean } {
  const [state, setState] = useState({ isInAppWebView: false, isAndroid: false });

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const isInAppWebView = /Instagram|FBAN|FBAV|musical_ly/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    setState({ isInAppWebView, isAndroid });
  }, []);

  return state;
}

export function InstagramEscapeBanner() {
  const { isInAppWebView, isAndroid } = useIsInAppWebView();
  const [copied, setCopied] = useState(false);

  if (!isInAppWebView) return null;

  const handleCopyLink = async () => {
    const ok = await copyTextSafe(window.location.href);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const getAndroidIntentUrl = () => {
    if (typeof window === 'undefined') return '#';
    const hostAndPath = `${window.location.host}${window.location.pathname}${window.location.search}`;
    return `intent://${hostAndPath}#Intent;scheme=https;package=com.android.chrome;end`;
  };

  return (
    <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-slate-900 space-y-2">
      <div className="flex items-center gap-2 font-bold text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>Opened inside Instagram Browser</span>
      </div>
      <p className="text-amber-800/90 leading-relaxed">
        Google blocks login inside Instagram&apos;s browser. Sign in seamlessly with{' '}
        <strong>6-digit Email OTP</strong> below, or open in Chrome/Safari:
      </p>
      <div className="flex flex-wrap gap-2 pt-0.5">
        {isAndroid && (
          <a
            href={getAndroidIntentUrl()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold shadow-xs active:scale-95 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in Chrome</span>
          </a>
        )}
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 font-semibold shadow-xs active:scale-95 transition-all"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link for Safari/Chrome</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
