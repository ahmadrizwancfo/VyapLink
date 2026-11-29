import { BusinessType } from './types';

export const RESERVED_SLUGS = [
  'admin',
  'claim',
  'dashboard',
  'api',
  'login',
  'signup',
  'onboarding',
  'auth',
  'terms',
  'privacy',
  'about',
  'help',
  'static',
  'assets',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'pricing',
] as const;

export const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;

export function formatSlugCandidate(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

export function validateSlug(slug: string): string | null {
  if (!slug) return 'Store link is required';
  if (slug.length < 3) return 'Store link must be at least 3 characters';
  if (slug.length > 50) return 'Store link must be 50 characters or fewer';
  if (!SLUG_REGEX.test(slug)) {
    return 'Use only lowercase letters, numbers, and hyphens (cannot start or end with hyphen)';
  }
  if ((RESERVED_SLUGS as readonly string[]).includes(slug)) {
    return `"${slug}" is a reserved system path. Please choose another link.`;
  }
  return null;
}

export function sanitizeNextPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return fallback;
  }
  return next;
}

export const ACCENT_PRESETS = [
  { name: 'Terracotta', hex: '#DC4405' },
  { name: 'Royal Plum', hex: '#7C3AED' },
  { name: 'Jaipur Amber', hex: '#B45309' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Rosewood', hex: '#E11D48' },
  { name: 'Espresso', hex: '#1C1917' },
] as const;

export const BUSINESS_TYPE_OPTIONS: Array<{
  id: BusinessType;
  label: string;
  subtitle: string;
  emoji: string;
  accent: string;
}> = [
  {
    id: 'food',
    label: 'Food & Bakery',
    subtitle: 'Veg/Non-Veg dots, weights & delivery date',
    emoji: '🍰',
    accent: '#DC4405',
  },
  {
    id: 'service',
    label: 'Salon & Services',
    subtitle: 'Duration badges, time slots & home visit',
    emoji: '💄',
    accent: '#7C3AED',
  },
  {
    id: 'retail',
    label: 'Fashion & Jewellery',
    subtitle: 'Size, color & material variant pills',
    emoji: '💍',
    accent: '#B45309',
  },
  {
    id: 'general',
    label: 'General Store',
    subtitle: 'Clean catalog with delivery & pickup notes',
    emoji: '🛍️',
    accent: '#059669',
  },
];

export const VYAPLINK_BRAND = {
  instagramUrl: 'https://instagram.com/vyaplink',
  supportEmail: 'vyaplink@gmail.com',
  supportWhatsapp: '917858870287',
  upiId: '909774794@ybl',
};

export const VYAPLINK_PRO_UPGRADE = {
  upiId: process.env.NEXT_PUBLIC_VYAPLINK_UPI_ID || VYAPLINK_BRAND.upiId,
  merchantName: 'VyapLink Technologies',
  whatsappNumber: process.env.NEXT_PUBLIC_VYAPLINK_SUPPORT_WA || VYAPLINK_BRAND.supportWhatsapp,
  monthlyPrice: 199,
  yearlyPrice: 1999,
};
