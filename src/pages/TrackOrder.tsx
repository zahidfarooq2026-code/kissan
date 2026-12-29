import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PackageSearch } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';
import { formatPrice } from '@/lib/types';
import type { Order, OrderItem } from '@/lib/types';

interface TrackResult {
  order: Order;
  items: OrderItem[];
}

const statusLabel: Record<string, string> = {
  pending: 'Order Received',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function TrackOrder() {
  usePageMeta('Track Order', 'Track your KASSAN DRY FRUIT order with your order number and email.');
  const [params] = useSearchParams();
  const [number, setNumber] = useState(params.get('number') ?? '');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [searched, setSearched] = useState(false);

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    const { data, error: err } = await supabase.rpc('track_order', {
      p_order_number: number.trim(),
      p_email: email.trim(),
    });
    setBusy(false);
    setSearched(true);
    if (err) {
      setError('Tracking is temporarily unavailable. Please try again.');
      return;
    }
    if (!data) {
      setError('No order found for that order number and email combination. Please check both and try again.');
      return;
    }
    setResult(data as TrackResult);
  };

  const history = result ? (result.order.tracking_updates ?? []) : [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <p className="eyebrow text-center">Order Tracking</p>
      <h1 className="section-title mt-2 text-center">Track Your Order</h1>
      <p className="mx-auto mt-3 max-w-md text-center text-sm text-forest/70">
        Enter the order number from your confirmation along with the email used at checkout.
      </p>

      <form onSubmit={track} className="card mt-8 space-y-4 p-6">
        <div>
          <label htmlFor="t-number" className="label-text">Order Number</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/40" />
            <input id="t-number" required className="input-field pl-9" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. KD1A2B3C04" />
          </div>
        </div>
        <div>
          <label htmlFor="t-email" className="label-text">Email Used at Checkout</label>
          <input id="t-email" type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Searching…' : 'Track Order'}
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>

      {result && (
        <div className="card mt-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">{result.order.order_number}</h2>
            <span className={`text-xs px-2.5 py-1 border ${
              result.order.status === 'delivered' ? 'border-green-600 text-green-700' :
              result.order.status === 'cancelled' ? 'border-red-600 text-red-700' : 'border-saffron text-saffron'
            }`}>
              {statusLabel[result.order.status] ?? result.order.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-olive">
            Placed {new Date(result.order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · Total {formatPrice(Number(result.order.total))}
          </p>
          <p className="mt-1 text-xs text-olive">
            Payment: {result.order.payment_status} via {result.order.payment_method === 'cod' ? 'Cash on Delivery' : result.order.payment_method === 'online' ? 'online payment' : 'WhatsApp'}
          </p>

          {result.order.tracking_number ? (
            <div className="mt-4 border border-forest/15 bg-white p-4 text-sm">
              <p><span className="text-forest/70">Courier:</span> {result.order.courier_name || 'Pending assignment'}</p>
              <p><span className="text-forest/70">Tracking number:</span> {result.order.tracking_number}</p>
              <p className="mt-1 text-xs text-olive">Tracking link will activate once the courier updates start flowing.</p>
            </div>
          ) : (
            <p className="mt-4 text-xs italic text-olive">
              A tracking number will appear here once your order ships. Until our shipping partner integration is
              live, statuses are updated manually by our team.
            </p>
          )}

          {history.length > 0 && (
            <ol className="mt-5 space-y-3 border-l-2 border-saffron/40 pl-4 text-sm">
              {history.map((h, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-saffron" />
                  <p className="font-medium text-forest">{h.status}</p>
                  <p className="text-xs text-olive">{new Date(h.at).toLocaleString('en-IN')}</p>
                  {h.note && <p className="text-xs text-forest/70">{h.note}</p>}
                </li>
              ))}
            </ol>
          )}

          <ul className="mt-5 divide-y divide-forest/10 border-t border-forest/10 pt-2 text-sm">
            {result.items.map((i) => (
              <li key={i.id} className="flex justify-between py-2">
                <span>{i.product_name} ({i.variant_label}) × {i.quantity}</span>
                <span>{formatPrice(Number(i.line_total))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {searched && !result && !error && (
        <div className="mt-8 text-center text-forest/70">
          <PackageSearch className="mx-auto h-8 w-8 text-olive" />
          <p className="mt-2">Nothing found yet.</p>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-olive">
        Have an account? <Link to="/account" className="text-saffron hover:underline">View all your orders</Link>
      </p>
    </div>
  );
}
