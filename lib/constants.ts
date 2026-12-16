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

export interface StoreThemeDefinition {
  id: 'warm_editorial' | 'minimal_white' | 'midnight_luxe' | 'soft_pastel';
  name: string;
  tagline: string;
  previewBg: string;
  previewCard: string;
  previewText: string;
  cssVars: Record<string, string>;
}

export const STORE_THEMES: Record<StoreThemeDefinition['id'], StoreThemeDefinition> = {
  warm_editorial: {
    id: 'warm_editorial',
    name: 'Warm Editorial',
    tagline: 'Cardamom cream & espresso',
    previewBg: '#FBF9F5',
    previewCard: '#FFFFFF',
    previewText: '#1C1917',
    cssVars: {
      '--store-bg': '36 33% 97%',
      '--store-surface': '0 0% 100%',
      '--store-surface-warm': '38 25% 94%',
      '--store-text': '24 10% 10%',
      '--store-muted': '24 6% 45%',
      '--store-border': '33 20% 90%',
      '--store-border-strong': '33 15% 82%',
    },
  },
  minimal_white: {
    id: 'minimal_white',
    name: 'Minimal White',
    tagline: 'Crisp gallery studio look',
    previewBg: '#FAFAFA',
    previewCard: '#FFFFFF',
    previewText: '#0A0A0A',
    cssVars: {
      '--store-bg': '0 0% 98%',
      '--store-surface': '0 0% 100%',
      '--store-surface-warm': '0 0% 95%',
      '--store-text': '0 0% 4%',
      '--store-muted': '0 0% 42%',
      '--store-border': '0 0% 91%',
      '--store-border-strong': '0 0% 82%',
    },
  },
  midnight_luxe: {
    id: 'midnight_luxe',
    name: 'Midnight Luxe',
    tagline: 'Dark obsidian & warm ivory',
    previewBg: '#121110',
    previewCard: '#1C1A18',
    previewText: '#F8F5EE',
    cssVars: {
      '--store-bg': '30 6% 7%',
      '--store-surface': '30 8% 11%',
      '--store-surface-warm': '30 7% 15%',
      '--store-text': '42 36% 95%',
      '--store-muted': '35 12% 65%',
      '--store-border': '30 8% 19%',
      '--store-border-strong': '30 8% 28%',
    },
  },
  soft_pastel: {
    id: 'soft_pastel',
    name: 'Soft Pastel',
    tagline: 'Blush linen & berry ink',
    previewBg: '#FDF6F8',
    previewCard: '#FFFFFF',
    previewText: '#23191E',
    cssVars: {
      '--store-bg': '342 54% 98%',
      '--store-surface': '0 0% 100%',
      '--store-surface-warm': '340 40% 94%',
      '--store-text': '330 17% 12%',
      '--store-muted': '330 10% 45%',
      '--store-border': '340 30% 90%',
      '--store-border-strong': '340 22% 82%',
    },
  },
};

export function resolveStoreLayout(
  layoutMode: 'auto' | 'grid' | 'list' | undefined,
  businessType: BusinessType
): 'grid' | 'list' {
  if (layoutMode === 'grid' || layoutMode === 'list') {
    return layoutMode;
  }
  return businessType === 'retail' || businessType === 'general' ? 'grid' : 'list';
}

export type OnboardingCategoryId =
  | 'food_beverages'
  | 'fashion_apparel'
  | 'beauty_cosmetics'
  | 'electronics_gadgets'
  | 'home_living'
  | 'health_wellness'
  | 'jewellery'
  | 'services_bookings'
  | 'something_else';

export interface OnboardingCategoryOption {
  id: OnboardingCategoryId;
  businessType: BusinessType;
  label: string;
  subtitle: string;
  emoji: string;
  accent: string;
}

export const ONBOARDING_CATEGORIES: OnboardingCategoryOption[] = [
  {
    id: 'food_beverages',
    businessType: 'food',
    label: 'Food & Beverages',
    subtitle: 'Veg/Non-Veg dots, weights & delivery date',
    emoji: '🍰',
    accent: '#DC4405',
  },
  {
    id: 'fashion_apparel',
    businessType: 'retail',
    label: 'Fashion & Apparel',
    subtitle: 'Sizes (S/M/L), colors & outfit sets',
    emoji: '👗',
    accent: '#E11D48',
  },
  {
    id: 'beauty_cosmetics',
    businessType: 'retail',
    label: 'Beauty & Cosmetics',
    subtitle: 'Shades, skincare kits & gift combos',
    emoji: '💄',
    accent: '#7C3AED',
  },
  {
    id: 'electronics_gadgets',
    businessType: 'retail',
    label: 'Electronics & Gadgets',
    subtitle: 'Accessories, models & warranty notes',
    emoji: '🎧',
    accent: '#1C1917',
  },
  {
    id: 'home_living',
    businessType: 'retail',
    label: 'Home & Living',
    subtitle: 'Candles, decor, bedding & hampers',
    emoji: '🪴',
    accent: '#059669',
  },
  {
    id: 'health_wellness',
    businessType: 'service',
    label: 'Health & Wellness',
    subtitle: 'Sessions, consultations & time slots',
    emoji: '🧘',
    accent: '#059669',
  },
  {
    id: 'jewellery',
    businessType: 'retail',
    label: 'Jewellery',
    subtitle: 'Ring sizes, finishes & bridal sets',
    emoji: '💍',
    accent: '#B45309',
  },
  {
    id: 'services_bookings',
    businessType: 'service',
    label: 'Services & Bookings',
    subtitle: 'Salons, MUAs, time slots & home visits',
    emoji: '✨',
    accent: '#7C3AED',
  },
  {
    id: 'something_else',
    businessType: 'general',
    label: 'Something Else',
    subtitle: 'Clean catalog with delivery & pickup',
    emoji: '🛍️',
    accent: '#059669',
  },
];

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

export const VYAPLINK_BUSINESS_UPGRADE = {
  upiId: process.env.NEXT_PUBLIC_VYAPLINK_UPI_ID || VYAPLINK_BRAND.upiId,
  merchantName: 'VyapLink Technologies',
  whatsappNumber: process.env.NEXT_PUBLIC_VYAPLINK_SUPPORT_WA || VYAPLINK_BRAND.supportWhatsapp,
  monthlyPrice: 399,
  yearlyPrice: 3999,
};

export const TRUST_BADGE_PRESETS = [
  '100% Fresh & Handmade',
  'Verified IG Seller',
  'Pan-India Shipping',
  'UPI & COD Accepted',
  'Easy WhatsApp Support',
] as const;

export function isValidMetaPixelId(id: string): boolean {
  return /^\d{10,20}$/.test(id.trim());
}

export function isValidGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]{6,15}$/.test(id.trim().toUpperCase());
}

export function normalizeCustomDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '');
}

export function isValidCustomDomain(domain: string): boolean {
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(domain);
}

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

export const STARTER_CATALOGS_BY_CATEGORY: Record<OnboardingCategoryId, StarterCatalogItem[]> = {
  food_beverages: STARTER_CATALOGS.food,
  fashion_apparel: [
    {
      name: 'Cotton Chikankari Kurti Set',
      description: 'Sample item — tap Edit to add your own photos & sizes',
      category: 'Kurtis',
      price: 1499,
      variants: [
        { label: 'S', price: 1499 },
        { label: 'M', price: 1499 },
        { label: 'L', price: 1499 },
      ],
    },
    {
      name: 'Linen Co-ord Set',
      description: 'Sample item — customize fabric details and price',
      category: 'Co-ords',
      price: 1899,
      variants: [
        { label: 'Ivory', price: 1899 },
        { label: 'Sage', price: 1899 },
      ],
    },
    {
      name: 'Handblock Dupatta',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'Dupattas',
      price: 699,
      variants: [],
    },
  ],
  beauty_cosmetics: [
    {
      name: 'Vitamin C Glow Facial Serum',
      description: 'Sample item — tap Edit to add ingredients & your photo',
      category: 'Skincare',
      price: 799,
      variants: [
        { label: '30 ml', price: 799 },
        { label: '50 ml', price: 1199 },
      ],
    },
    {
      name: 'Velvet Matte Lip Tint',
      description: 'Sample item — customize shades and pricing',
      category: 'Lips',
      price: 499,
      variants: [
        { label: 'Rosewood', price: 499 },
        { label: 'Berry', price: 499 },
      ],
    },
    {
      name: 'Bridal Glow Gift Box',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'Combos',
      price: 1999,
      variants: [],
    },
  ],
  electronics_gadgets: [
    {
      name: 'MagSafe Wireless Earbuds Case',
      description: 'Sample item — tap Edit to add model compatibility & photo',
      category: 'Audio',
      price: 899,
      variants: [
        { label: 'Matte Black', price: 899 },
        { label: 'Midnight Blue', price: 899 },
      ],
    },
    {
      name: 'Foldable Aluminium Phone Stand',
      description: 'Sample item — customize specs and pricing',
      category: 'Desk Gear',
      price: 649,
      variants: [],
    },
    {
      name: '20W Fast Braided Type-C Cable',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'Cables',
      price: 399,
      variants: [
        { label: '1m', price: 399 },
        { label: '2m', price: 499 },
      ],
    },
  ],
  home_living: [
    {
      name: 'Hand-Poured Soy Wax Candle',
      description: 'Sample item — tap Edit to add scents & your photo',
      category: 'Candles',
      price: 549,
      variants: [
        { label: 'Vanilla Oud', price: 549 },
        { label: 'Jasmine', price: 549 },
      ],
    },
    {
      name: 'Tufted Cotton Cushion Cover (Set of 2)',
      description: 'Sample item — customize dimensions and price',
      category: 'Decor',
      price: 999,
      variants: [],
    },
    {
      name: 'Ceramic Matte Vase',
      description: 'Sample item — pause or delete anytime from Catalog',
      category: 'Vases',
      price: 799,
      variants: [],
    },
  ],
  health_wellness: [
    {
      name: '1-on-1 Nutrition & Diet Consultation',
      description: 'Sample session — tap Edit to set your duration & slots',
      category: 'Consultations',
      price: 1200,
      duration_mins: 45,
    },
    {
      name: 'Personal Yoga & Mobility Session',
      description: 'Sample session — customize in-studio or online options',
      category: 'Yoga',
      price: 800,
      duration_mins: 60,
    },
    {
      name: 'Relaxing Deep Tissue Therapy',
      description: 'Sample session — pause or delete anytime from Catalog',
      category: 'Therapy',
      price: 1800,
      duration_mins: 60,
    },
  ],
  jewellery: STARTER_CATALOGS.retail,
  services_bookings: STARTER_CATALOGS.service,
  something_else: STARTER_CATALOGS.general,
};
