import { useState } from 'react';
import { Mail, MapPin, Phone, MessageCircle, Send } from 'lucide-react';
import { usePageMeta } from '@/lib/seo';
import { useSettings, useCart } from '@/lib/store';
import { supabase } from '@/lib/supabase';

export function Contact() {
  usePageMeta('Contact Us', 'Get in touch with KASSAN DRY FRUIT — questions about products, orders, gifting and more.', undefined, '/contact');
  const { settings } = useSettings();
  const { whatsappLink } = useCart();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');

  const waLink = whatsappLink('Hello KASSAN DRY FRUIT, I have an enquiry.');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    const { error } = await supabase.from('newsletter_subscribers').insert({
      email: form.email,
      consent: true,
    });
    if (error) {
      setStatus('err');
      return;
    }
    const text = `Name: ${form.name}\nEmail: ${form.email}\nSubject: ${form.subject}\n\n${form.message}`;
    const mailto = `mailto:${settings.contactEmail || 'hello@example.com'}?subject=${encodeURIComponent(`[Website] ${form.subject || 'Enquiry'}`)}&body=${encodeURIComponent(text)}`;
    window.location.href = mailto;
    setStatus('ok');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Contact</p>
      <h1 className="section-title mt-2 text-center">We'd Love to Hear From You</h1>
      <p className="mx-auto mt-4 max-w-xl text-center text-forest/75">
        Questions about a product, an order or gifting? Reach us through any channel below.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <div className="card p-6 text-center">
          <Mail className="mx-auto h-6 w-6 text-saffron" />
          <h2 className="mt-3 text-sm font-medium uppercase tracking-wider">Email</h2>
          <p className="mt-1 text-sm text-forest/75 break-all">
            {settings.contactEmail || <span className="italic text-olive">To be added by the store</span>}
          </p>
        </div>
        <div className="card p-6 text-center">
          <Phone className="mx-auto h-6 w-6 text-saffron" />
          <h2 className="mt-3 text-sm font-medium uppercase tracking-wider">Phone</h2>
          <p className="mt-1 text-sm text-forest/75">
            {settings.contactPhone || <span className="italic text-olive">To be added by the store</span>}
          </p>
        </div>
        <div className="card p-6 text-center">
          <MapPin className="mx-auto h-6 w-6 text-saffron" />
          <h2 className="mt-3 text-sm font-medium uppercase tracking-wider">Address</h2>
          <p className="mt-1 text-sm text-forest/75">
            {settings.businessAddress || <span className="italic text-olive">To be added by the store</span>}
          </p>
        </div>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <form onSubmit={submit} className="card p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold">Send a Message</h2>
          <div>
            <label htmlFor="c-name" className="label-text">Your Name</label>
            <input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="c-email" className="label-text">Email</label>
            <input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="c-subject" className="label-text">Subject</label>
            <input id="c-subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" />
          </div>
          <div>
            <label htmlFor="c-message" className="label-text">Message</label>
            <textarea id="c-message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" />
          </div>
          <button type="submit" disabled={status === 'sending'} className="btn-primary w-full">
            <Send className="h-4 w-4" /> {status === 'sending' ? 'Opening email…' : 'Send Message'}
          </button>
          {status === 'ok' && <p className="text-sm text-green-700">Your email client has opened with the message. You can also write to us directly.</p>}
          {status === 'err' && <p className="text-sm text-red-700">Something went wrong. Please try again or use WhatsApp.</p>}
          <p className="text-xs text-olive">This also subscribes you to order-related updates; unsubscribe any time.</p>
        </form>

        <div className="space-y-4">
          {waLink && (
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-6 hover:border-saffron">
              <MessageCircle className="h-7 w-7 text-[#25D366]" />
              <div>
                <h2 className="font-display text-lg font-semibold">WhatsApp</h2>
                <p className="text-sm text-forest/70">Fastest response during business hours.</p>
              </div>
            </a>
          )}
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold">Business Hours</h2>
            <p className="mt-2 text-sm text-forest/75">
              We aim to reply within one business day. Hours will be published once the store is live.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold">Order Support</h2>
            <p className="mt-2 text-sm text-forest/75">
              For order questions, use the order tracking page with your order number and email — it shows the
              latest status we have on record.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
