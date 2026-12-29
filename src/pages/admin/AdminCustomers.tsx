import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function AdminCustomers() {
  const [customers, setCustomers] = useState<{ id: string; email: string; full_name: string; phone: string; created_at: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ name: string; email: string; orders: { order_number: string; status: string; total: number; created_at: string }[] } | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: err } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
      if (err) setError(err.message);
      else setCustomers(data ?? []);
    })();
  }, []);

  const viewHistory = async (name: string, email: string) => {
    const { data } = await supabase
      .from('orders')
      .select('order_number, status, total, created_at')
      .eq('email', email)
      .order('created_at', { ascending: false });
    setHistory({ name, email, orders: (data ?? []) as { order_number: string; status: string; total: number; created_at: string }[] });
  };

  if (error) return <p className="text-red-700">{error}</p>;
  if (customers === null) return <p className="text-olive">Loading customers…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Customers</h1>
      {customers.length === 0 && <p className="mt-4 text-sm text-olive">No registered customers yet (guest checkouts appear under Orders).</p>}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-forest/15 text-left text-xs uppercase tracking-wider text-olive">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Phone</th>
              <th className="py-2 pr-4">Joined</th>
              <th className="py-2">Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-forest/5">
                <td className="py-2.5 pr-4">{c.full_name || '—'}</td>
                <td className="py-2.5 pr-4">{c.email}</td>
                <td className="py-2.5 pr-4">{c.phone || '—'}</td>
                <td className="py-2.5 pr-4">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                <td className="py-2.5">
                  <button onClick={() => viewHistory(c.full_name || c.email, c.email)} className="text-saffron hover:underline">View history</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {history && (
        <div className="mt-6 border border-forest/10 bg-ivory p-4">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-semibold">Orders for {history.name}</h2>
            <button onClick={() => setHistory(null)} className="text-sm text-olive hover:underline">Close</button>
          </div>
          {history.orders.length === 0 && <p className="mt-2 text-sm text-olive">No orders found for this email.</p>}
          <ul className="mt-2 divide-y divide-forest/10 text-sm">
            {history.orders.map((o) => (
              <li key={o.order_number} className="flex justify-between py-2">
                <span>{o.order_number} · {new Date(o.created_at).toLocaleDateString('en-IN')} · {o.status}</span>
                <span>₹{Number(o.total).toLocaleString('en-IN')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
