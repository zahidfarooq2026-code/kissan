import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { DEFAULT_SETTINGS, type CartItem, type StoreSettings } from './types';

const CART_KEY = 'kassan_cart_v1';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

interface SettingsContextValue {
  settings: StoreSettings;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.from('settings').select('key, value');
      if (!cancelled && !error && data) {
        const map = Object.fromEntries(data.map((r) => [r.key, r.value])) as Record<string, Record<string, unknown>>;
        setSettings(mapToSettings(map));
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return <SettingsContext.Provider value={{ settings, loading }}>{children}</SettingsContext.Provider>;
}

function mapToSettings(map: Record<string, Record<string, unknown>>): StoreSettings {
  const s = (k: string, f: string) => {
    const v = map[k]?.[f];
    return typeof v === 'string' ? v : '';
  };
  const n = (k: string, f: string, fallback = 0) => {
    const v = map[k]?.[f];
    return typeof v === 'number' ? v : fallback;
  };
  const b = (k: string, f: string) => map[k]?.[f] === true;
  return {
    announcement: s('announcement', 'text') || DEFAULT_SETTINGS.announcement,
    whatsappNumber: s('whatsapp_number', 'number'),
    contactEmail: s('contact_email', 'email'),
    contactPhone: s('contact_phone', 'phone'),
    businessAddress: s('business_address', 'address'),
    instagram: s('social_links', 'instagram'),
    facebook: s('social_links', 'facebook'),
    twitter: s('social_links', 'twitter'),
    youtube: s('social_links', 'youtube'),
    shippingFlatRate: n('shipping', 'flat_rate', 79),
    freeShippingThreshold: n('shipping', 'free_threshold', 1500),
    codEnabled: map['shipping'] ? b('shipping', 'cod_enabled') : DEFAULT_SETTINGS.codEnabled,
    fssai: s('fssai', 'licence_number'),
    cosmeticLicence: s('cosmetic_licence', 'details'),
    razorpayEnabled: map['payment'] ? b('payment', 'razorpay_enabled') : false,
    brandName: s('brand', 'name') || DEFAULT_SETTINGS.brandName,
    brandTagline: s('brand', 'tagline') || DEFAULT_SETTINGS.brandTagline,
    brandDescription: s('brand', 'description') || DEFAULT_SETTINGS.brandDescription,
  };
}

export function useSettings() {
  return useContext(SettingsContext);
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  coupon: { code: string; discount: number } | null;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  changeVariant: (productId: string, oldVariantId: string, newItem: CartItem) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  whatsappLink: (message: string) => string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const { settings } = useSettings();

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

  const shipping = useMemo(() => {
    if (items.length === 0) return 0;
    if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) return 0;
    return settings.shippingFlatRate;
  }, [items.length, subtotal, settings]);

  const total = Math.max(0, subtotal - (coupon?.discount ?? 0)) + shipping;

  const value: CartContextValue = {
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal,
    shipping,
    total,
    coupon,
    addItem: (item) =>
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === item.productId && i.variantId === item.variantId);
        if (existing) {
          return prev.map((i) =>
            i.productId === item.productId && i.variantId === item.variantId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i,
          );
        }
        return [...prev, item];
      }),
    removeItem: (productId, variantId) =>
      setItems((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId))),
    updateQuantity: (productId, variantId, quantity) =>
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
          : prev.map((i) => (i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i)),
      ),
    changeVariant: (productId, oldVariantId, newItem) =>
      setItems((prev) => {
        const withoutOld = prev.filter((i) => !(i.productId === productId && i.variantId === oldVariantId));
        const existing = withoutOld.find((i) => i.productId === newItem.productId && i.variantId === newItem.variantId);
        if (existing) {
          return withoutOld.map((i) =>
            i.productId === newItem.productId && i.variantId === newItem.variantId
              ? { ...i, quantity: i.quantity + newItem.quantity }
              : i,
          );
        }
        return [...withoutOld, newItem];
      }),
    clearCart: () => {
      setItems([]);
      setCoupon(null);
    },
    applyCouponCode: async (code) => {
      const { data, error } = await supabase.rpc('apply_coupon', { p_code: code, p_subtotal: subtotal });
      if (error) return { ok: false, error: 'Could not validate the coupon. Please try again.' };
      const result = data as { ok: boolean; error?: string; code?: string; discount?: number };
      if (!result || !result.ok) return { ok: false, error: result?.error ?? 'Invalid coupon.' };
      setCoupon({ code: result.code!, discount: result.discount! });
      return { ok: true };
    },
    removeCoupon: () => setCoupon(null),
    whatsappLink: (message) => {
      if (!settings.whatsappNumber) return null;
      return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
