export type BusinessType = 'food' | 'service' | 'retail' | 'general';
export type StorePlan = 'trial' | 'free' | 'pro' | 'business';
export type DietaryType = 'veg' | 'non_veg' | null;
export type StoreThemeId = 'warm_editorial' | 'minimal_white' | 'midnight_luxe' | 'soft_pastel';
export type StoreLayoutMode = 'auto' | 'grid' | 'list';

export interface ProductVariant {
  label: string;
  price: number;
}

export interface ServiceConfig {
  slots: ('morning' | 'afternoon' | 'evening')[];
  modes: ('studio' | 'home_visit')[];
  is_paused?: boolean;
  pause_note?: string | null;
}

export interface PaymentSettings {
  mode: 'none' | 'upi' | 'razorpay' | 'cashfree';
  upi_id?: string | null;
  razorpay_key_id?: string | null;
  cashfree_app_id?: string | null;
}

export interface StoreCoupon {
  code: string;
  type: 'flat' | 'percent';
  value: number;
  is_active: boolean;
}

export interface TrackingConfig {
  meta_pixel_id?: string | null;
  ga4_id?: string | null;
}

export interface DeliveryConfig {
  flat_fee: number;
  free_above?: number | null;
  min_order_amount?: number | null;
}

export type StoreOrderStatus = 'new' | 'confirmed' | 'dispatched' | 'completed' | 'cancelled';

export interface StoreOrder {
  id: string;
  store_id: string;
  order_ref: string;
  customer_name: string;
  customer_phone: string;
  fulfillment_type: string;
  address?: string | null;
  customer_note?: string | null;
  items: CartItem[];
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_amount: number;
  coupon_code?: string | null;
  status: StoreOrderStatus;
  created_at: string;
  updated_at: string;
}

export interface Store {
  id: string;
  owner_id: string | null;
  slug: string;
  name: string;
  tagline: string | null;
  city: string | null;
  business_type: BusinessType;
  whatsapp_number: string;
  instagram_handle: string | null;
  logo_url: string | null;
  cover_url?: string | null;
  accent_color: string;
  theme_id?: StoreThemeId;
  layout_mode?: StoreLayoutMode;
  service_config: ServiceConfig;
  payment_settings: PaymentSettings;
  coupons?: StoreCoupon[];
  delivery_config?: DeliveryConfig;
  trust_badges?: string[];
  promo_banner?: string | null;
  custom_domain?: string | null;
  tracking_config?: TrackingConfig;
  plan: StorePlan;
  trial_ends_at: string;
  plan_expires_at?: string | null;
  is_suspended?: boolean;
  is_claimed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  gallery_urls?: string[] | null;
  dietary_type: DietaryType;
  variants: ProductVariant[];
  duration_mins: number | null;
  urgency_tag?: string | null;
  upsell_product_ids?: string[] | null;
  is_featured?: boolean;
  is_sold_out?: boolean;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  selectedVariant?: ProductVariant | null;
  dietaryType?: DietaryType;
  durationMins?: number | null;
}

export interface StoreEventPayload {
  storeId: string;
  eventType: 'page_view' | 'whatsapp_order';
  meta?: Record<string, unknown>;
}
