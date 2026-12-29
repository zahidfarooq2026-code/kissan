import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, MessageCircle, Lock, Loader2 } from 'lucide-react';
import { useCart, useSettings } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/types';
import { usePageMeta } from '@/lib/seo';

type PaymentChoice = 'online' | 'cod' | 'whatsapp';

interface FormData {
  fullName: string;
  mobile: string;
  email: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const emptyForm: FormData = { fullName: '', mobile: '', email: '', line1: '', city: '', state: '', pincode: '', notes: '' };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: (r: Record<string, string>) => void) => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function Checkout() {
  usePageMeta('Checkout', 'Complete your KASSAN DRY FRUIT order — secure checkout with online payment, COD or WhatsApp.');
  const { items, subtotal, shipping, total, coupon, clearCart, whatsappLink } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [payment, setPayment] = useState<PaymentChoice>(settings.razorpayEnabled ? 'online' : 'cod');
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const codAllowed = settings.codEnabled;
  const onlineAllowed = settings.razorpayEnabled;

  useMemo(() => {
    if (user && !form.email) setForm((f) => ({ ...f, email: user.email ?? '' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const validate = (): boolean => {
    const er: Partial<FormData> = {};
    if (form.fullName.trim().length < 2) er.fullName = 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) er.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email address.';
    if (form.line1.trim().length < 8) er.line1 = 'Please enter your complete address.';
    if (form.city.trim().length < 2) er.city = 'Please enter your city.';
    if (form.state.trim().length < 2) er.state = 'Please enter your state.';
    if (!/^\d{6}$/.test(form.pincode.trim())) er.pincode = 'Enter a valid 6-digit PIN code.';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const saveOrder = async (paymentMethod: PaymentChoice, paymentStatus: 'pending' | 'paid') => {
    const orderNumber = `KD${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`;
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        email: form.email.trim().toLowerCase(),
        full_name: form.fullName.trim(),
        phone: form.mobile.trim(),
        line1: form.line1.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        notes: form.notes.trim() || null,
        subtotal,
        discount: coupon?.discount ?? 0,
        shipping,
        total,
        coupon_code: coupon?.code ?? null,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        status: 'pending',
        cod_amount: paymentMethod === 'cod' ? total : null,
        tracking_updates: [{ status: 'Order placed', at: new Date().toISOString() }],
      })
      .select()
      .single();

    if (orderError || !order) throw new Error(orderError?.message ?? 'Could not save your order. Please try again.');

    const { error: itemsError } = await supabase.from('order_items').insert(
      items.map((i) => ({
        order_id: order.id,
        product_id: i.productId,
        product_name: i.name,
        variant_label: i.variantLabel,
        unit_price: i.price,
        quantity: i.quantity,
        line_total: i.price * i.quantity,
      })),
    );
    if (itemsError) throw new Error('Order saved but items could not be recorded. Please contact support with your order number.');

    return order as { id: string; order_number: string };
  };

  const placeOrder = async () => {
    setPlaceError(null);
    if (items.length === 0) {
      setPlaceError('Your cart is empty.');
      return;
    }
    if (!validate()) return;
    setPlacing(true);
    try {
      if (payment === 'whatsapp') {
        await saveOrder('whatsapp', 'pending');
        const lines = items.map((i) => `• ${i.name} (${i.variantLabel}) × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`);
        const msg = [
          `Hello KASSAN DRY FRUIT, I would like to confirm this order:`,
          ``,
          ...lines,
          coupon ? `Coupon: ${coupon.code} (−${formatPrice(coupon.discount)})` : '',
          `Shipping: ${shipping === 0 ? 'Free' : formatPrice(shipping)}`,
          `Total: ${formatPrice(total)}`,
          ``,
          `Name: ${form.fullName}`,
          `Mobile: ${form.mobile}`,
          `Address: ${form.line1}, ${form.city}, ${form.state} — ${form.pincode}`,
        ].filter(Boolean).join('\n');
        const link = whatsappLink(msg);
        clearCart();
        navigate(`/order-confirmation?order=${'pending'}&method=whatsapp`);
        if (link) window.open(link, '_blank', 'noopener');
        return;
      }

      if (payment === 'cod') {
        const order = await saveOrder('cod', 'pending');
        clearCart();
        navigate(`/order-confirmation?number=${order.order_number}&method=cod`);
        return;
      }

      if (payment === 'online') {
        const order = await saveOrder('online', 'pending');
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token ?? import.meta.env.VITE_SUPABASE_ANON_KEY;
        const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay-checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            action: 'create',
            amount: Math.round(total * 100),
            orderNumber: order.order_number,
          }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.keyId || !payload?.razorpayOrderId) {
          setPlacing(false);
          setPlaceError(
            payload?.error ??
              'Online payment is not available right now. Your order is saved as pending — use COD or WhatsApp to complete it.',
          );
          return;
        }

        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setPlacing(false);
          setPlaceError('Could not reach the payment gateway. Please check your connection and try again.');
          return;
        }

        clearCart();
        const rzp = new window.Razorpay({
          key: payload.keyId,
          amount: payload.amount,
          currency: payload.currency,
          name: 'KASSAN DRY FRUIT',
          description: `Order ${order.order_number}`,
          order_id: payload.razorpayOrderId,
          prefill: { name: form.fullName, email: form.email, contact: form.mobile },
          theme: { color: '#173D2B' },
          handler: async (response: Record<string, string>) => {
            const verifyRes = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay-checkout`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                action: 'verify',
                orderNumber: order.order_number,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyBody = await verifyRes.json().catch(() => null);
            navigate(
              verifyRes.ok && verifyBody?.ok
                ? `/order-confirmation?number=${order.order_number}&method=online&paid=1`
                : `/order-confirmation?number=${order.order_number}&method=online&rzp=unverified`,
            );
          },
          modal: {
            ondismiss: () => {
              navigate(`/order-confirmation?number=${order.order_number}&method=online&rzp=dismissed`);
            },
          },
        });
        rzp.open();
        return;
      }
    } catch (e) {
      setPlaceError(e instanceof Error ? e.message : 'Could not place your order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="section-title">Nothing to Check Out</h1>
        <p className="mt-3 text-forest/70">Add products to your cart first.</p>
        <Link to="/shop" className="btn-primary mt-6">Browse Shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <h1 className="section-title">Checkout</h1>
      {!user && (
        <p className="mt-2 text-sm text-olive">
          Checking out as a guest.{' '}
          <Link to="/login" className="text-saffron hover:underline">Log in</Link> or{' '}
          <Link to="/register" className="text-saffron hover:underline">create an account</Link> to save your details and track orders easily.
        </p>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {/* Contact + address */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Delivery Details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="label-text">Full Name *</label>
                <input id="co-name" className="input-field" value={form.fullName} onChange={set('fullName')} autoComplete="name" />
                {errors.fullName && <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="co-mobile" className="label-text">Mobile Number *</label>
                <input id="co-mobile" className="input-field" value={form.mobile} onChange={set('mobile')} inputMode="numeric" autoComplete="tel" placeholder="10-digit number" />
                {errors.mobile && <p className="mt-1 text-xs text-red-700">{errors.mobile}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-email" className="label-text">Email Address *</label>
                <input id="co-email" type="email" className="input-field" value={form.email} onChange={set('email')} autoComplete="email" />
                {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-line1" className="label-text">Full Shipping Address *</label>
                <textarea id="co-line1" rows={3} className="input-field" value={form.line1} onChange={set('line1')} autoComplete="street-address" />
                {errors.line1 && <p className="mt-1 text-xs text-red-700">{errors.line1}</p>}
              </div>
              <div>
                <label htmlFor="co-city" className="label-text">City *</label>
                <input id="co-city" className="input-field" value={form.city} onChange={set('city')} autoComplete="address-level2" />
                {errors.city && <p className="mt-1 text-xs text-red-700">{errors.city}</p>}
              </div>
              <div>
                <label htmlFor="co-state" className="label-text">State *</label>
                <input id="co-state" className="input-field" value={form.state} onChange={set('state')} autoComplete="address-level1" />
                {errors.state && <p className="mt-1 text-xs text-red-700">{errors.state}</p>}
              </div>
              <div>
                <label htmlFor="co-pin" className="label-text">PIN Code *</label>
                <input id="co-pin" className="input-field" value={form.pincode} onChange={set('pincode')} inputMode="numeric" maxLength={6} autoComplete="postal-code" />
                {errors.pincode && <p className="mt-1 text-xs text-red-700">{errors.pincode}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-notes" className="label-text">Order Notes (optional)</label>
                <textarea id="co-notes" rows={2} className="input-field" value={form.notes} onChange={set('notes')} placeholder="Landmark, delivery preferences…" />
              </div>
            </div>
            <p className="mt-3 text-xs italic text-olive">
              PIN-code serviceability will be confirmed by our shipping partner during dispatch — we do not promise
              delivery to any PIN code before that check.
            </p>
          </section>

          {/* Payment */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold">Payment Method</h2>
            <div className="mt-4 space-y-3">
              <label className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${payment === 'online' ? 'border-saffron bg-saffron/5' : 'border-forest/15'} ${!onlineAllowed ? 'opacity-50' : ''}`}>
                <input type="radio" name="payment" checked={payment === 'online'} onChange={() => onlineAllowed && setPayment('online')} disabled={!onlineAllowed} className="mt-1 accent-[#C99A35]" />
                <CreditCard className="mt-0.5 h-5 w-5 text-saffron" />
                <span>
                  <span className="block text-sm font-medium">Online Payment</span>
                  <span className="block text-xs text-olive">
                    {onlineAllowed
                      ? 'Pay securely via Razorpay (cards, UPI, netbanking).'
                      : 'Online payment is not active yet — the store owner must configure and test Razorpay first.'}
                  </span>
                </span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${payment === 'cod' ? 'border-saffron bg-saffron/5' : 'border-forest/15'} ${!codAllowed ? 'opacity-50' : ''}`}>
                <input type="radio" name="payment" checked={payment === 'cod'} onChange={() => codAllowed && setPayment('cod')} disabled={!codAllowed} className="mt-1 accent-[#C99A35]" />
                <Banknote className="mt-0.5 h-5 w-5 text-saffron" />
                <span>
                  <span className="block text-sm font-medium">Cash on Delivery</span>
                  <span className="block text-xs text-olive">
                    {codAllowed ? `Pay ${formatPrice(total)} in cash when your order arrives. Payment marked as pending until delivery.` : 'COD is currently disabled by the store.'}
                  </span>
                </span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${payment === 'whatsapp' ? 'border-saffron bg-saffron/5' : 'border-forest/15'} ${!settings.whatsappNumber ? 'opacity-50' : ''}`}>
                <input type="radio" name="payment" checked={payment === 'whatsapp'} onChange={() => settings.whatsappNumber && setPayment('whatsapp')} disabled={!settings.whatsappNumber} className="mt-1 accent-[#C99A35]" />
                <MessageCircle className="mt-0.5 h-5 w-5 text-[#25D366]" />
                <span>
                  <span className="block text-sm font-medium">Order via WhatsApp</span>
                  <span className="block text-xs text-olive">
                    {settings.whatsappNumber
                      ? 'We will open WhatsApp with your order details prefilled, to confirm together.'
                      : 'WhatsApp ordering activates once the store adds its WhatsApp business number.'}
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit lg:sticky lg:top-32">
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold">Order Summary</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {items.map((i) => (
                <li key={`${i.productId}-${i.variantId}`} className="flex justify-between gap-3">
                  <span className="text-forest/80">{i.name} <span className="text-olive">({i.variantLabel}) × {i.quantity}</span></span>
                  <span className="whitespace-nowrap">{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-forest/10 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-forest/70">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              {coupon && (
                <div className="flex justify-between text-green-700"><dt>Discount ({coupon.code})</dt><dd>−{formatPrice(coupon.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-forest/70">Shipping</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
              <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <button onClick={placeOrder} disabled={placing} className="btn-primary mt-6 w-full">
              {placing ? <><Loader2 className="h-4 w-4 animate-spin" /> Placing Order…</> : <><Lock className="h-4 w-4" /> Place Order</>}
            </button>
            {placeError && <p className="mt-3 text-sm text-red-700">{placeError}</p>}
            <p className="mt-3 text-xs text-olive">
              By placing an order you agree to our <Link to="/terms" className="underline">Terms</Link>,{' '}
              <Link to="/shipping-policy" className="underline">Shipping</Link> and{' '}
              <Link to="/cancellation-refund" className="underline">Refund</Link> policies.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
