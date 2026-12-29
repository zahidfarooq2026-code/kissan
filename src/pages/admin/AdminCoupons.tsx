import { useEffect, useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/types';

interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  expires_at: string | null;
  is_active: boolean;
  times_used: number;
}

export function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ code: '', type: 'percent' as 'percent' | 'fixed', value: 10, min_order: 0, expires_at: '' });

  const load = async () => {
    const { data, error: err } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setCoupons((data as Coupon[]) ?? []);
  };

  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('coupons').insert({
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: form.value,
      min_order: form.min_order,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    });
    setBusy(false);
    if (err) setError(err.message.includes('duplicate') ? 'A coupon with that code already exists.' : err.message);
    else {
      setForm({ code: '', type: 'percent', value: 10, min_order: 0, expires_at: '' });
      await load();
    }
  };

  const toggle = async (c: Coupon) => {
    await supabase.from('coupons').update({ is_active: !c.is_active }).eq('id', c.id);
    await load();
  };

  const remove = async (c: Coupon) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    await supabase.from('coupons').delete().eq('id', c.id);
    await load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Coupons</h1>

      <form onSubmit={create} className="mt-5 grid max-w-2xl gap-3 border border-forest/10 bg-ivory p-4 sm:grid-cols-5">
        <div className="sm:col-span-1">
          <label className="label-text">Code</label>
          <input required className="input-field uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="WELCOME10" />
        </div>
        <div>
          <label className="label-text">Type</label>
          <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'percent' | 'fixed' })}>
            <option value="percent">Percent %</option>
            <option value="fixed">Fixed ₹</option>
          </select>
        </div>
        <div>
          <label className="label-text">Value</label>
          <input type="number" min={1} required className="input-field" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label-text">Min order ₹</label>
          <input type="number" min={0} className="input-field" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: Number(e.target.value) })} />
        </div>
        <div>
          <label className="label-text">Expires</label>
          <input type="date" className="input-field" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
        </div>
        <button type="submit" disabled={busy} className="btn-primary sm:col-span-5 text-xs py-2.5">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create Coupon
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-forest/15 text-left text-xs uppercase tracking-wider text-olive">
              <th className="py-2 pr-4">Code</th>
              <th className="py-2 pr-4">Discount</th>
              <th className="py-2 pr-4">Min order</th>
              <th className="py-2 pr-4">Expires</th>
              <th className="py-2 pr-4">Used</th>
              <th className="py-2 pr-4">Active</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(coupons ?? []).map((c) => (
              <tr key={c.id} className="border-b border-forest/5">
                <td className="py-2.5 pr-4 font-medium">{c.code}</td>
                <td className="py-2.5 pr-4">{c.type === 'percent' ? `${c.value}%` : formatPrice(Number(c.value))}</td>
                <td className="py-2.5 pr-4">{formatPrice(Number(c.min_order))}</td>
                <td className="py-2.5 pr-4">{c.expires_at ? new Date(c.expires_at).toLocaleDateString('en-IN') : 'Never'}</td>
                <td className="py-2.5 pr-4">{c.times_used}</td>
                <td className="py-2.5 pr-4">
                  <button onClick={() => toggle(c)} className={`text-xs px-2 py-0.5 border ${c.is_active ? 'border-green-600 text-green-700' : 'border-olive text-olive'}`}>
                    {c.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="py-2.5">
                  <button onClick={() => remove(c)} className="text-red-700 hover:underline"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {coupons !== null && coupons.length === 0 && <p className="mt-3 text-sm text-olive">No coupons yet.</p>}
    </div>
  );
}
