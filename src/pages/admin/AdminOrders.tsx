import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice, type Order, type OrderStatus, type PaymentStatus } from '@/lib/types';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = async () => {
    const { data, error: err } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setOrders((data as Order[]) ?? []);
  };

  useEffect(() => { load(); }, []);

  const update = async (order: Order, patch: Partial<Order>) => {
    setBusyId(order.id);
    const { error: err } = await supabase.from('orders').update(patch).eq('id', order.id);
    setBusyId(null);
    if (err) setError(err.message);
    else await load();
  };

  const setStatus = (order: Order, status: OrderStatus) => {
    const history = [...(order.tracking_updates ?? []), { status, at: new Date().toISOString() }];
    update(order, {
      status,
      ...(status === 'cancelled' ? { payment_status: 'refunded' as PaymentStatus } : {}),
      tracking_updates: history,
    });
  };

  const saveTracking = async (order: Order) => {
    const tracking = window.prompt('Enter courier name and tracking number, separated by " | "', `${order.courier_name ?? ''} | ${order.tracking_number ?? ''}`);
    if (tracking === null) return;
    const [courier, number] = tracking.split('|').map((s) => s.trim());
    await update(order, { courier_name: courier, tracking_number: number });
  };

  if (orders === null && !error) return <p className="text-olive">Loading orders…</p>;
  if (error) return <p className="text-red-700">{error}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Orders</h1>
      {(orders ?? []).length === 0 && <p className="mt-4 text-sm text-olive">No orders yet.</p>}
      <div className="mt-6 space-y-3">
        {(orders ?? []).map((o) => (
          <div key={o.id} className="border border-forest/10 bg-ivory">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium text-forest">{o.order_number}</p>
                <p className="text-xs text-olive">
                  {new Date(o.created_at).toLocaleString('en-IN')} · {o.full_name} · {o.phone} · {o.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`border px-2 py-0.5 text-xs ${o.payment_status === 'paid' ? 'border-green-600 text-green-700' : 'border-saffron text-saffron'}`}>
                  {o.payment_method.toUpperCase()} · {o.payment_status}
                </span>
                <span className="font-medium">{formatPrice(Number(o.total))}</span>
                <select
                  value={o.status}
                  disabled={busyId === o.id}
                  onChange={(e) => setStatus(o, e.target.value as OrderStatus)}
                  className="border border-forest/20 bg-white px-2 py-1.5 text-sm"
                  aria-label={`Update status for ${o.order_number}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => saveTracking(o)} className="text-xs text-saffron hover:underline">Tracking</button>
                <button onClick={() => setOpen(open === o.id ? null : o.id)} className="text-xs text-olive hover:underline">
                  {open === o.id ? 'Hide' : 'Details'}
                </button>
                {busyId === o.id && <Loader2 className="h-4 w-4 animate-spin text-olive" />}
              </div>
            </div>
            {open === o.id && (
              <div className="border-t border-forest/10 bg-white p-4 text-sm">
                <p className="text-forest/80"><strong>Address:</strong> {o.line1}{o.line2 ? `, ${o.line2}` : ''}, {o.city}, {o.state} — {o.pincode}</p>
                {o.notes && <p className="mt-1 text-forest/80"><strong>Notes:</strong> {o.notes}</p>}
                {o.payment_method === 'cod' && <p className="mt-1 text-saffron"><strong>COD amount due:</strong> {formatPrice(Number(o.cod_amount ?? o.total))}</p>}
                <ul className="mt-3 divide-y divide-forest/10">
                  {(o.order_items ?? []).map((i) => (
                    <li key={i.id} className="flex justify-between py-1.5">
                      <span>{i.product_name} ({i.variant_label}) × {i.quantity}</span>
                      <span>{formatPrice(Number(i.line_total))}</span>
                    </li>
                  ))}
                </ul>
                {o.coupon_code && <p className="mt-2 text-xs text-green-700">Coupon: {o.coupon_code} (−{formatPrice(Number(o.discount))})</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
