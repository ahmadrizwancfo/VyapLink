import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'var(--brand-bg)',
          surface: 'var(--brand-surface)',
          card: 'var(--brand-surface-card)',
          text: 'var(--brand-text)',
          muted: 'var(--brand-muted)',
          border: 'var(--brand-border)',
          lime: 'var(--brand-lime)',
          vermilion: 'var(--brand-vermilion)',
          emerald: 'var(--brand-emerald)',
        },
        store: {
          bg: 'hsl(var(--store-bg) / <alpha-value>)',
          surface: 'hsl(var(--store-surface) / <alpha-value>)',
          'surface-warm': 'hsl(var(--store-surface-warm) / <alpha-value>)',
          text: 'hsl(var(--store-text) / <alpha-value>)',
          muted: 'hsl(var(--store-muted) / <alpha-value>)',
          border: 'hsl(var(--store-border) / <alpha-value>)',
          'border-strong': 'hsl(var(--store-border-strong) / <alpha-value>)',
          accent: 'var(--store-accent, #DC4405)',
          'accent-soft': 'var(--store-accent-soft, #FFF3ED)',
        },
        fssai: {
          veg: 'hsl(var(--fssai-veg) / <alpha-value>)',
          'veg-bg': 'hsl(var(--fssai-veg-bg) / <alpha-value>)',
          nonveg: 'hsl(var(--fssai-nonveg) / <alpha-value>)',
          'nonveg-bg': 'hsl(var(--fssai-nonveg-bg) / <alpha-value>)',
        },
        dash: {
          bg: 'hsl(var(--dash-bg) / <alpha-value>)',
          card: 'hsl(var(--dash-card) / <alpha-value>)',
          text: 'hsl(var(--dash-text) / <alpha-value>)',
          muted: 'hsl(var(--dash-muted) / <alpha-value>)',
          border: 'hsl(var(--dash-border) / <alpha-value>)',
          primary: 'hsl(var(--dash-primary) / <alpha-value>)',
          'primary-hover': 'hsl(var(--dash-primary-hover) / <alpha-value>)',
          success: 'hsl(var(--dash-success) / <alpha-value>)',
          warning: 'hsl(var(--dash-warning) / <alpha-value>)',
          destructive: 'hsl(var(--dash-destructive) / <alpha-value>)',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          hover: '#1EBE5D',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      borderRadius: {
        'mobile-card': '14px',
        'mobile-drawer': '24px',
        pill: '9999px',
      },
      boxShadow: {
        'store-card': '0 1px 3px 0 rgb(28 25 23 / 0.06), 0 1px 2px -1px rgb(28 25 23 / 0.04)',
        'store-drawer': '0 -8px 30px 0 rgb(0 0 0 / 0.15)',
        'store-float': '0 10px 25px -3px rgb(28 25 23 / 0.12), 0 4px 6px -4px rgb(28 25 23 / 0.06)',
        'ledger': '5px 5px 0 #151412',
        'ledger-sm': '3px 3px 0 #151412',
        'ledger-emerald': '5px 5px 0 #146C43',
      },
      keyframes: {
        'drawer-slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'drawer-slide-up': 'drawer-slide-up 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fade-in 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
