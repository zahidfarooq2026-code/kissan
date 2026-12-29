import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync, fetchProducts } from '@/lib/data';
import { Minus, Plus, Trash2, Tag, X, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/store';
import { formatPrice } from '@/lib/types';
import { usePageMeta } from '@/lib/seo';

export function CartPage() {
  usePageMeta('Shopping Cart', 'Review your KASSAN DRY FRUIT selection before checkout.');
  const {
    items, subtotal, shipping, total, coupon,
    updateQuantity, changeVariant, removeItem, clearCart,
    applyCouponCode, removeCoupon,
  } = useCart();
  const { data: products } = useAsync(fetchProducts, []);
  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponBusy(true);
    setCouponMsg(null);
    const res = await applyCouponCode(code);
    setCouponMsg(res.ok ? `Coupon ${code.toUpperCase()} applied.` : res.error ?? 'Invalid coupon.');
    if (res.ok) setCode('');
    setCouponBusy(false);
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-olive" />
        <h1 className="section-title mt-4">Your Cart is Empty</h1>
        <p className="mt-3 text-forest/70">Explore our collection of premium Kashmiri products.</p>
        <Link to="/shop" className="btn-primary mt-6">Continue Shopping <ArrowRight className="h-4 w-4" /></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <h1 className="section-title">Shopping Cart</h1>
      <p className="mt-2 text-sm text-olive">Prices shown are sample prices during launch setup.</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="card flex gap-4 p-4">
              {item.imageUrl && (
                <Link to={`/product/${item.slug}`} className="shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="h-24 w-24 object-cover" />
                </Link>
              )}
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link to={`/product/${item.slug}`} className="font-display text-lg font-semibold hover:text-saffron transition-colors">
                      {item.name}
                    </Link>
                    <p className="text-xs text-olive">{item.variantLabel} · {formatPrice(item.price)} each</p>
                  </div>
                  <p className="font-medium text-forest whitespace-nowrap">{formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-3">
                  <div className="inline-flex items-center border border-forest/20">
                    <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} className="p-1.5 hover:bg-forest/5" aria-label="Decrease quantity">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} className="p-1.5 hover:bg-forest/5" aria-label="Increase quantity">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <label className="text-xs text-olive">
                    Pack
                    <select
                      value={item.variantId}
                      onChange={(e) => {
                        const v = products
                          ?.find((p) => p.id === item.productId)?.variants
                          ?.find((vv) => vv.id === e.target.value);
                        if (!v) return;
                        changeVariant(item.productId, item.variantId, {
                          productId: item.productId,
                          slug: item.slug,
                          name: item.name,
                          variantId: v.id,
                          variantLabel: v.label,
                          price: Number(v.price),
                          quantity: item.quantity,
                          imageUrl: item.imageUrl,
                        });
                      }}
                      className="ml-2 border border-forest/20 px-2 py-1 text-xs text-forest"
                    >
                      {(products?.find((p) => p.id === item.productId)?.variants ?? [])
                        .filter((v) => v.is_available && v.stock > 0)
                        .map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label} — {formatPrice(Number(v.price))}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="ml-auto inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-900"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between pt-2">
            <Link to="/shop" className="text-sm text-saffron hover:underline">← Continue Shopping</Link>
            <button onClick={clearCart} className="inline-flex items-center gap-1 text-sm text-olive hover:text-red-700">
              <Trash2 className="h-3.5 w-3.5" /> Clear Cart
            </button>
          </div>
        </div>

        <aside className="h-fit lg:sticky lg:top-32">
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold">Order Summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-forest/70">Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {coupon && (
                <div className="flex justify-between text-green-700">
                  <dt className="inline-flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" /> {coupon.code}
                    <button onClick={() => { removeCoupon(); setCouponMsg(null); }} aria-label="Remove coupon">
                      <X className="h-3 w-3" />
                    </button>
                  </dt>
                  <dd>−{formatPrice(coupon.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-forest/70">Shipping</dt>
                <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            {!coupon && (
              <form onSubmit={handleCoupon} className="mt-5 flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Coupon code"
                  className="input-field py-2.5 text-sm uppercase"
                  aria-label="Coupon code"
                />
                <button type="submit" disabled={couponBusy || !code} className="btn-outline px-4 py-2 text-xs">Apply</button>
              </form>
            )}
            {couponMsg && <p className={`mt-2 text-xs ${couponMsg.includes('applied') ? 'text-green-700' : 'text-red-700'}`}>{couponMsg}</p>}

            <Link to="/checkout" className="btn-primary mt-6 w-full">Proceed to Checkout <ArrowRight className="h-4 w-4" /></Link>
            <p className="mt-3 text-center text-xs text-olive">
              {shipping === 0 ? 'You have free shipping on this order.' : `Free shipping on orders above ${formatPrice(1500)}*`}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
