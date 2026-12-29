import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/types';

export function AdminOverview() {
  const [stats, setStats] = useState<{
    totalOrders: number;
    totalSales: number;
    pending: number;
    delivered: number;
    cancelled: number;
    lowStock: { name: string; label: string; stock: number }[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('status, payment_status, total');
      if (ordersError) {
        setError(ordersError.message);
        return;
      }
      const { data: variants } = await supabase
        .from('product_variants')
        .select('stock, label, products(name)')
        .order('stock');
      const list = orders ?? [];
      setStats({
        totalOrders: list.length,
        totalSales: list
          .filter((o) => o.payment_status === 'paid' || o.status === 'delivered')
          .reduce((s, o) => s + Number(o.total), 0),
        pending: list.filter((o) => ['pending', 'confirmed', 'packed'].includes(o.status)).length,
        delivered: list.filter((o) => o.status === 'delivered').length,
        cancelled: list.filter((o) => o.status === 'cancelled').length,
        lowStock: (variants ?? [])
          .filter((v) => v.stock <= 10)
          .slice(0, 8)
          .map((v) => ({
            name: (v.products as unknown as { name: string } | null)?.name ?? 'Unknown',
            label: v.label,
            stock: v.stock,
          })),
      });
    })();
  }, []);

  if (error) return <p className="text-red-700">Could not load dashboard data: {error}</p>;
  if (!stats) return <p className="text-olive">Loading overview…</p>;

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders.toString() },
    { label: 'Total Sales (paid/delivered)', value: formatPrice(stats.totalSales) },
    { label: 'Pending Orders', value: stats.pending.toString() },
    { label: 'Delivered', value: stats.delivered.toString() },
    { label: 'Cancelled', value: stats.cancelled.toString() },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Store Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="border border-forest/10 bg-ivory p-5">
            <p className="text-xs uppercase tracking-wider text-olive">{c.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-forest">{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold">Low Stock Variants (≤ 10)</h2>
      {stats.lowStock.length === 0 ? (
        <p className="mt-3 text-sm text-olive">No low-stock variants right now.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-forest/15 text-left text-xs uppercase tracking-wider text-olive">
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Pack</th>
                <th className="py-2">Stock</th>
              </tr>
            </thead>
            <tbody>
              {stats.lowStock.map((v, i) => (
                <tr key={i} className="border-b border-forest/5">
                  <td className="py-2.5 pr-4">{v.name}</td>
                  <td className="py-2.5 pr-4">{v.label}</td>
                  <td className={`py-2.5 font-medium ${v.stock === 0 ? 'text-red-700' : 'text-saffron'}`}>{v.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
