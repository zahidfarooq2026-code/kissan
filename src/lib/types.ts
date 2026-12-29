export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string;
  sku: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  is_available: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  created_at: string;
}

export interface ProductSection {
  heading: string;
  body: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  category_id: string | null;
  description: string;
  sections: Record<string, string | { heading?: string; body: string }> | Record<string, never>;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  category?: Category | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  variantLabel: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
}

export interface CouponResult {
  ok: boolean;
  error?: string;
  code?: string;
  type?: 'percent' | 'fixed';
  value?: number;
  discount?: number;
}

export type PaymentMethod = 'online' | 'cod' | 'whatsapp';
export type OrderStatus = 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  cod_amount: number | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  tracking_number: string | null;
  courier_name: string | null;
  tracking_updates: { status: string; at: string; note?: string }[];
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface CustomerProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  phone: string;
}

export interface CustomerAddress {
  id: string;
  customer_id: string;
  label: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  title: string | null;
  body: string;
  is_approved: boolean;
  is_sample: boolean;
  created_at: string;
}

export interface SettingsRow {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface StoreSettings {
  announcement: string;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  instagram: string;
  facebook: string;
  twitter: string;
  youtube: string;
  shippingFlatRate: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  fssai: string;
  cosmeticLicence: string;
  razorpayEnabled: boolean;
  brandName: string;
  brandTagline: string;
  brandDescription: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string;
  is_published: boolean;
  published_at: string;
}

export interface PageRow {
  id: string;
  slug: string;
  title: string;
  body: string;
  faqs: { q: string; a: string }[] | null;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  announcement: 'Discover the Finest of Kashmir',
  whatsappNumber: '',
  contactEmail: '',
  contactPhone: '',
  businessAddress: '',
  instagram: '',
  facebook: '',
  twitter: '',
  youtube: '',
  shippingFlatRate: 79,
  freeShippingThreshold: 1500,
  codEnabled: true,
  fssai: '',
  cosmeticLicence: '',
  razorpayEnabled: false,
  brandName: 'KASSAN DRY FRUIT',
  brandTagline: 'The Finest of Kashmir',
  brandDescription: 'Premium Kashmiri and Himalayan dry fruits, saffron and natural wellness products.',
};

export function formatPrice(value: number): string {
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}
