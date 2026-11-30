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

export interface StarterCatalogItem {
  name: string;
  description: string;
  category: string;
  price: number;
  dietary_type?: 'veg' | 'non_veg' | null;
  variants?: { label: string; price: number }[];
  duration_mins?: number | null;
}

export const STARTER_CATALOGS: Record<BusinessType, StarterCatalogItem[]> = {
  food: [
    {
      name: 'Belgian Chocolate Truffle Cake',
      description: 'Sample item — tap Edit to replace with your own specialty',
      category: 'Cakes',
      price: 850,
      dietary_type: 'veg',
      variants: [
        { label: '0.5 kg', price: 850 },
        { label: '1.0 kg', price: 1600 },
      ],
    },
    {
      name: 'Fudge Brownie Box (Pack of 4)',
      description: 'Sample item — customize price, photo & description',
      category: 'Desserts',
      price: 420,
      dietary_type: 'veg',
      variants: [],
    },
    {
      name: 'Classic Blueberry Cheesecake',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'Cakes',
      price: 950,
      dietary_type: 'non_veg',
      variants: [],
    },
  ],
  service: [
    {
      name: 'Bridal Makeup & Hair Styling',
      description: 'Sample service — tap Edit to set your own package & duration',
      category: 'Bridal',
      price: 12000,
      duration_mins: 150,
    },
    {
      name: 'Party / Reception Glam',
      description: 'Sample service — customize pricing and time slots',
      category: 'Party',
      price: 4500,
      duration_mins: 75,
    },
    {
      name: 'Hair Spa & Blowdry',
      description: 'Sample service — pause or delete anytime from Catalog',
      category: 'Hair Care',
      price: 1800,
      duration_mins: 60,
    },
  ],
  retail: [
    {
      name: 'Handcrafted Kundan Choker Set',
      description: 'Sample product — tap Edit to upload your product photo',
      category: 'Sets',
      price: 2999,
      variants: [
        { label: 'Emerald', price: 2999 },
        { label: 'Ruby', price: 2999 },
      ],
    },
    {
      name: '925 Silver Statement Ring',
      description: 'Sample product — customize sizes, shades & price',
      category: 'Rings',
      price: 1499,
      variants: [
        { label: 'Size 12', price: 1499 },
        { label: 'Size 14', price: 1499 },
      ],
    },
    {
      name: 'Festive Pearl Jhumkas',
      description: 'Sample product — pause or delete anytime from Catalog',
      category: 'Earrings',
      price: 999,
      variants: [],
    },
  ],
  general: [
    {
      name: 'Signature Bestseller Item',
      description: 'Sample item — tap Edit to add your product photo & details',
      category: 'Featured',
      price: 999,
      variants: [],
    },
    {
      name: 'Custom Gift Hamper',
      description: 'Sample item — customize variants and pricing',
      category: 'Gifts',
      price: 1499,
      variants: [
        { label: 'Standard', price: 1499 },
        { label: 'Deluxe', price: 2199 },
      ],
    },
    {
      name: 'Starter Pack',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'General',
      price: 599,
      variants: [],
    },
  ],
};
