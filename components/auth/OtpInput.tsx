'use client';

import { useState, useRef, useEffect } from 'react';

interface OtpInputProps {
  onComplete: (code: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

export function OtpInput({ onComplete, disabled = false, hasError = false }: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const commitDigits = (next: string[]) => {
    setDigits(next);
    const fullCode = next.join('');
    if (fullCode.length === 6 && !next.includes('')) {
      onComplete(fullCode);
    }
  };

  const handleChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Handle multi-digit paste or iOS SMS/Email autofill
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = [...digits];
      chars.forEach((char, offset) => {
        if (index + offset < 6) {
          next[index + offset] = char;
        }
      });
      const focusIdx = Math.min(index + chars.length, 5);
      inputRefs.current[focusIdx]?.focus();
      commitDigits(next);
      return;
    }

    const next = [...digits];
    next[index] = clean.slice(-1);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    commitDigits(next);
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    const chars = pasted.slice(0, 6).split('');
    const next = ['', '', '', '', '', ''];
    chars.forEach((char, i) => {
      next[i] = char;
    });
    const focusIdx = Math.min(chars.length, 5);
    inputRefs.current[focusIdx]?.focus();
    commitDigits(next);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
        return;
      }
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 max-w-xs mx-auto">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={6}
          disabled={disabled}
          value={digit}
          aria-label={`OTP digit ${idx + 1}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onPaste={(e) => handlePaste(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          className={`w-11 h-14 text-center font-mono font-bold bg-dash-card border-2 rounded-xl text-dash-text focus:outline-none focus:ring-2 transition-all shadow-sm disabled:opacity-50 ${
            hasError
              ? 'border-dash-destructive focus:border-dash-destructive focus:ring-dash-destructive/20'
              : 'border-dash-border focus:border-dash-primary focus:ring-dash-primary/20'
          }`}
          style={{ fontSize: '20px' }}
        />
      ))}
    </div>
  );
}
