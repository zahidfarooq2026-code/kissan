import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSettings } from '@/lib/store';

export function AdminSettings() {
  const { refresh: _refresh } = useSettingsRefresh();
  const { settings } = useSettings();
  const [form, setForm] = useState({
    announcement: settings.announcement,
    whatsappNumber: settings.whatsappNumber,
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    businessAddress: settings.businessAddress,
    instagram: settings.instagram,
    facebook: settings.facebook,
    twitter: settings.twitter,
    youtube: settings.youtube,
    shippingFlatRate: settings.shippingFlatRate,
    freeShippingThreshold: settings.freeShippingThreshold,
    codEnabled: settings.codEnabled,
    fssai: settings.fssai,
    cosmeticLicence: settings.cosmeticLicence,
    razorpayEnabled: settings.razorpayEnabled,
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm((f) => ({
      ...f,
      announcement: settings.announcement,
      whatsappNumber: settings.whatsappNumber,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      businessAddress: settings.businessAddress,
      instagram: settings.instagram,
      facebook: settings.facebook,
      twitter: settings.twitter,
      youtube: settings.youtube,
      shippingFlatRate: settings.shippingFlatRate,
      freeShippingThreshold: settings.freeShippingThreshold,
      codEnabled: settings.codEnabled,
      fssai: settings.fssai,
      cosmeticLicence: settings.cosmeticLicence,
      razorpayEnabled: settings.razorpayEnabled,
    }));
  }, [settings]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const updates: [string, Record<string, unknown>][] = [
      ['announcement', { text: form.announcement }],
      ['whatsapp_number', { number: form.whatsappNumber.replace(/\D/g, ''), note: 'Digits only, with country code.' }],
      ['contact_email', { email: form.contactEmail }],
      ['contact_phone', { phone: form.contactPhone }],
      ['business_address', { address: form.businessAddress }],
      ['social_links', { instagram: form.instagram, facebook: form.facebook, twitter: form.twitter, youtube: form.youtube }],
      ['shipping', { flat_rate: form.shippingFlatRate, free_threshold: form.freeShippingThreshold, cod_enabled: form.codEnabled }],
      ['fssai', { licence_number: form.fssai, note: 'Do not display until issued to the business.' }],
      ['cosmetic_licence', { details: form.cosmeticLicence }],
      ['payment', { razorpay_enabled: form.razorpayEnabled, note: 'Enable only after Razorpay keys are configured and tested server-side.' }],
    ];
    for (const [key, value] of updates) {
      const { error: err } = await supabase.from('settings').update({ value, updated_at: new Date().toISOString() }).eq('key', key);
      if (err) {
        setError(`Could not save "${key}": ${err.message}`);
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const text = (key: keyof typeof form, label: string, placeholder = '') => (
    <div>
      <label htmlFor={`s-${key}`} className="label-text">{label}</label>
      <input
        id={`s-${key}`}
        className="input-field"
        placeholder={placeholder}
        value={form[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <form onSubmit={save} className="max-w-2xl space-y-8">
      <h1 className="font-display text-2xl font-semibold">Website Settings</h1>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Brand &amp; Announcement</h2>
        {text('announcement', 'Announcement bar text')}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Contact</h2>
        {text('whatsappNumber', 'WhatsApp business number (digits, with country code)', '919876543210')}
        <p className="text-xs text-olive">WhatsApp buttons across the site appear once this is set.</p>
        {text('contactEmail', 'Contact email')}
        {text('contactPhone', 'Contact phone')}
        {text('businessAddress', 'Business address')}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Social Links</h2>
        {text('instagram', 'Instagram URL')}
        {text('facebook', 'Facebook URL')}
        {text('twitter', 'Twitter / X URL')}
        {text('youtube', 'YouTube URL')}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Shipping &amp; COD</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-rate" className="label-text">Flat shipping charge (₹)</label>
            <input id="s-rate" type="number" min={0} className="input-field" value={form.shippingFlatRate} onChange={(e) => setForm({ ...form, shippingFlatRate: Number(e.target.value) })} />
          </div>
          <div>
            <label htmlFor="s-free" className="label-text">Free shipping above (₹, 0 = never free)</label>
            <input id="s-free" type="number" min={0} className="input-field" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} className="accent-[#C99A35]" />
          Enable Cash on Delivery
        </label>
        <p className="text-xs italic text-olive">
          PIN-code serviceability is only confirmed once a shipping provider (e.g. Shiprocket) is connected — the
          checkout currently makes no serviceability promises.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Payments</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.razorpayEnabled} onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })} className="accent-[#C99A35]" />
          Enable online payment (Razorpay)
        </label>
        <p className="text-xs italic text-olive">
          Only enable after the Razorpay edge function is deployed with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
          server secrets and a test payment has succeeded. The checkout never fakes a successful payment.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold">Regulatory</h2>
        {text('fssai', 'FSSAI licence number (leave empty until issued)')}
        {text('cosmeticLicence', 'Cosmetic regulatory information')}
      </section>

      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Settings
      </button>
      {saved && <p className="text-sm text-green-700">Settings saved — the storefront updates on its next load.</p>}
    </form>
  );
}

import { useContext, createContext } from 'react';
function useSettingsRefresh() {
  const ctx = createContext<{ refresh: () => void }>({ refresh: () => {} });
  return useContext(ctx);
}
