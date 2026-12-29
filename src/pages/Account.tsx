import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Package, MapPin, User, LogOut, Plus, Trash2, Loader2, Eye } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { formatPrice, type Order, type CustomerAddress, type CustomerProfile } from '@/lib/types';
import { usePageMeta } from '@/lib/seo';

const statusLabel: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function Account() {
  usePageMeta('My Account', 'Manage your KASSAN DRY FRUIT profile, addresses and orders.');
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[] | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: ordersData }, { data: addrData }, { data: profData }] = await Promise.all([
        supabase.from('orders').select('*, order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('customer_addresses').select('*'),
        supabase.from('customers').select('*').eq('user_id', user.id).maybeSingle(),
      ]);
      setOrders((ordersData as Order[]) ?? []);
      setAddresses((addrData as CustomerAddress[]) ?? []);
      setProfile((profData as CustomerProfile | null) ?? null);
      if (!profData) {
        await supabase.from('customers').insert({
          user_id: user.id,
          email: user.email ?? '',
          full_name: (user.user_metadata?.full_name as string) ?? '',
          phone: (user.user_metadata?.mobile as string) ?? '',
        });
      }
    })();
  }, [user]);

  if (authLoading) return <p className="py-24 text-center text-olive">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    await supabase
      .from('customers')
      .update({ full_name: profile.full_name, phone: profile.phone })
      .eq('user_id', user.id);
    await supabase.auth.updateUser({ data: { full_name: profile.full_name, mobile: profile.phone } });
    setSavingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const tabs = [
    { key: 'orders' as const, label: 'Orders', icon: Package },
    { key: 'addresses' as const, label: 'Addresses', icon: MapPin },
    { key: 'profile' as const, label: 'Profile', icon: User },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="section-title">My Account</h1>
        <button
          onClick={async () => { await signOut(); navigate('/'); }}
          className="inline-flex items-center gap-1.5 text-sm text-olive hover:text-red-700"
        >
          <LogOut className="h-4 w-4" /> Log Out
        </button>
      </div>
      <p className="mt-1 text-sm text-olive">{user.email}</p>

      <div className="mt-6 flex gap-2 border-b border-forest/10">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setDetailOrder(null); }}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm transition-colors border-b-2 -mb-px ${
              tab === key ? 'border-saffron text-forest font-medium' : 'border-transparent text-olive hover:text-forest'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* Orders */}
      {tab === 'orders' && (
        <div className="mt-6">
          {orders === null && <p className="text-olive">Loading orders…</p>}
          {orders && orders.length === 0 && (
            <div className="card p-8 text-center">
              <Package className="mx-auto h-8 w-8 text-olive" />
              <p className="mt-3 text-forest/70">No orders yet.</p>
              <Link to="/shop" className="btn-primary mt-4">Start Shopping</Link>
            </div>
          )}
          {orders && orders.length > 0 && !detailOrder && (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium text-forest">{o.order_number}</p>
                    <p className="text-xs text-olive">
                      {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.order_items?.length ?? 0} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-1 border ${
                      o.status === 'delivered' ? 'border-green-600 text-green-700' :
                      o.status === 'cancelled' ? 'border-red-600 text-red-700' : 'border-saffron text-saffron'
                    }`}>
                      {statusLabel[o.status] ?? o.status} · {o.payment_status}
                    </span>
                    <span className="font-medium">{formatPrice(Number(o.total))}</span>
                    <button onClick={() => setDetailOrder(o)} className="inline-flex items-center gap-1 text-xs text-saffron hover:underline">
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {detailOrder && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Order {detailOrder.order_number}</h2>
                <button onClick={() => setDetailOrder(null)} className="text-sm text-olive hover:text-forest">← Back to orders</button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <h3 className="label-text">Status</h3>
                  <p>{statusLabel[detailOrder.status] ?? detailOrder.status} · Payment: {detailOrder.payment_status} ({detailOrder.payment_method === 'cod' ? 'Cash on Delivery' : detailOrder.payment_method === 'online' ? 'Online' : 'WhatsApp'})</p>
                  {detailOrder.tracking_number && <p className="mt-1">Tracking: {detailOrder.tracking_number} ({detailOrder.courier_name || 'courier pending'})</p>}
                </div>
                <div>
                  <h3 className="label-text">Delivery Address</h3>
                  <p>{detailOrder.full_name}, {detailOrder.phone}</p>
                  <p>{detailOrder.line1}{detailOrder.line2 ? `, ${detailOrder.line2}` : ''}, {detailOrder.city}, {detailOrder.state} — {detailOrder.pincode}</p>
                </div>
              </div>
              <ul className="mt-5 divide-y divide-forest/10 text-sm">
                {(detailOrder.order_items ?? []).map((i) => (
                  <li key={i.id} className="flex justify-between py-2.5">
                    <span>{i.product_name} ({i.variant_label}) × {i.quantity}</span>
                    <span>{formatPrice(Number(i.line_total))}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-1.5 border-t border-forest/10 pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-forest/70">Subtotal</dt><dd>{formatPrice(Number(detailOrder.subtotal))}</dd></div>
                {Number(detailOrder.discount) > 0 && <div className="flex justify-between text-green-700"><dt>Discount</dt><dd>−{formatPrice(Number(detailOrder.discount))}</dd></div>}
                <div className="flex justify-between"><dt className="text-forest/70">Shipping</dt><dd>{Number(detailOrder.shipping) === 0 ? 'Free' : formatPrice(Number(detailOrder.shipping))}</dd></div>
                <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(Number(detailOrder.total))}</dd></div>
              </dl>
            </div>
          )}
        </div>
      )}

      {/* Addresses */}
      {tab === 'addresses' && <AddressesTab addresses={addresses} setAddresses={setAddresses} />}

      {/* Profile */}
      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="card mt-6 max-w-md space-y-4 p-6">
          <h2 className="font-display text-xl font-semibold">Profile Details</h2>
          <div>
            <label htmlFor="p-name" className="label-text">Full Name</label>
            <input id="p-name" className="input-field" value={profile?.full_name ?? ''} onChange={(e) => setProfile((p) => p ? { ...p, full_name: e.target.value } : p)} />
          </div>
          <div>
            <label htmlFor="p-phone" className="label-text">Mobile</label>
            <input id="p-phone" className="input-field" value={profile?.phone ?? ''} onChange={(e) => setProfile((p) => p ? { ...p, phone: e.target.value } : p)} inputMode="numeric" />
          </div>
          <div>
            <label htmlFor="p-email" className="label-text">Email (read-only)</label>
            <input id="p-email" disabled className="input-field bg-forest/5" value={user.email ?? ''} />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary w-full">
            {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Changes
          </button>
          {profileSaved && <p className="text-sm text-green-700">Profile updated.</p>}
        </form>
      )}
    </div>
  );
}

function AddressesTab({ addresses, setAddresses }: { addresses: CustomerAddress[] | null; setAddresses: (a: CustomerAddress[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ label: 'Home', full_name: '', phone: '', line1: '', city: '', state: '', pincode: '' });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.from('customer_addresses').insert(form).select();
    setBusy(false);
    if (!error && data) {
      setAddresses([...(addresses ?? []), ...(data as CustomerAddress[])]);
      setAdding(false);
      setForm({ label: 'Home', full_name: '', phone: '', line1: '', city: '', state: '', pincode: '' });
    }
  };

  const remove = async (id: string) => {
    await supabase.from('customer_addresses').delete().eq('id', id);
    setAddresses((addresses ?? []).filter((a) => a.id !== id));
  };

  return (
    <div className="mt-6">
      <div className="flex justify-between">
        <h2 className="font-display text-xl font-semibold">Saved Addresses</h2>
        {!adding && (
          <button onClick={() => setAdding(true)} className="btn-outline px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Address
          </button>
        )}
      </div>
      {addresses === null && <p className="mt-4 text-olive">Loading…</p>}
      {addresses && addresses.length === 0 && !adding && <p className="mt-4 text-sm text-olive">No saved addresses yet.</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {(addresses ?? []).map((a) => (
          <div key={a.id} className="card p-4 text-sm">
            <div className="flex justify-between">
              <p className="font-medium text-forest">{a.label}</p>
              <button onClick={() => remove(a.id)} className="text-red-700 hover:text-red-900" aria-label="Delete address">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-forest/75">{a.full_name} · {a.phone}</p>
            <p className="text-forest/75">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} — {a.pincode}</p>
          </div>
        ))}
      </div>
      {adding && (
        <form onSubmit={save} className="card mt-4 grid max-w-lg gap-3 p-6 sm:grid-cols-2">
          {([
            ['label', 'Label', 'text'],
            ['full_name', 'Full Name', 'text'],
            ['phone', 'Mobile', 'text'],
            ['pincode', 'PIN Code', 'text'],
            ['city', 'City', 'text'],
            ['state', 'State', 'text'],
          ] as const).map(([key, label, type]) => (
            <div key={key}>
              <label htmlFor={`a-${key}`} className="label-text">{label}</label>
              <input id={`a-${key}`} required type={type} className="input-field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="a-line1" className="label-text">Address</label>
            <textarea id="a-line1" required rows={2} className="input-field" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="btn-primary flex-1">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Address</button>
            <button type="button" onClick={() => setAdding(false)} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
