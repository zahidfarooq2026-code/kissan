import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Logo } from './Logo';
import { useSettings } from '@/lib/store';
import { supabase } from '@/lib/supabase';

export function Footer() {
  const { settings } = useSettings();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !consent) {
      setStatus('error');
      return;
    }
    const { error } = await supabase.from('newsletter_subscribers').insert({ email, consent: true });
    setStatus(error ? 'error' : 'success');
    if (!error) setEmail('');
  };

  const socials = [
    { href: settings.instagram, icon: Instagram, label: 'Instagram' },
    { href: settings.facebook, icon: Facebook, label: 'Facebook' },
    { href: settings.twitter, icon: Twitter, label: 'Twitter' },
    { href: settings.youtube, icon: Youtube, label: 'YouTube' },
  ].filter((s) => s.href);

  return (
    <footer className="bg-forest-dark text-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-ivory/70">{settings.brandDescription}</p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-3">
                {socials.map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="p-2 text-ivory/70 hover:text-saffron transition-colors"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-saffron">Quick Links</h3>
            <ul className="mt-4 space-y-2 text-sm text-ivory/70">
              <li><Link to="/shop" className="hover:text-saffron transition-colors">Shop All</Link></li>
              <li><Link to="/our-story" className="hover:text-saffron transition-colors">Our Story</Link></li>
              <li><Link to="/quality" className="hover:text-saffron transition-colors">Quality &amp; Sourcing</Link></li>
              <li><Link to="/gift-hampers" className="hover:text-saffron transition-colors">Gift Hampers</Link></li>
              <li><Link to="/journal" className="hover:text-saffron transition-colors">Journal</Link></li>
              <li><Link to="/contact" className="hover:text-saffron transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-saffron transition-colors">FAQ</Link></li>
              <li><Link to="/track-order" className="hover:text-saffron transition-colors">Track Order</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-saffron">Policies</h3>
            <ul className="mt-4 space-y-2 text-sm text-ivory/70">
              <li><Link to="/privacy-policy" className="hover:text-saffron transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-saffron transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-saffron transition-colors">Shipping Policy</Link></li>
              <li><Link to="/cancellation-refund" className="hover:text-saffron transition-colors">Cancellation &amp; Refund</Link></li>
            </ul>
            <div className="mt-5 space-y-2 text-sm text-ivory/70">
              {settings.contactEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-saffron" /> {settings.contactEmail}
                </p>
              )}
              {settings.contactPhone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-saffron" /> {settings.contactPhone}
                </p>
              )}
              {settings.businessAddress && (
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-saffron shrink-0" /> {settings.businessAddress}
                </p>
              )}
              {!settings.contactEmail && !settings.contactPhone && !settings.businessAddress && (
                <p className="text-ivory/50 italic">Contact details will appear here once set in the admin dashboard.</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-saffron">Newsletter</h3>
            <p className="mt-4 text-sm text-ivory/70">
              Join our list for new harvests, offers and stories from Kashmir.
            </p>
            <form onSubmit={subscribe} className="mt-4 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
                placeholder="Your email address"
                className="w-full bg-white/10 border border-ivory/20 px-4 py-2.5 text-sm text-ivory placeholder-ivory/40 focus:outline-none focus:border-saffron"
                aria-label="Email address"
              />
              <label className="flex items-start gap-2 text-xs text-ivory/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => { setConsent(e.target.checked); setStatus('idle'); }}
                  className="mt-0.5 accent-[#C99A35]"
                />
                I agree to receive email updates and understand I can unsubscribe at any time.
              </label>
              <button type="submit" disabled={!consent} className="btn-gold w-full">
                <Send className="h-4 w-4" /> Subscribe
              </button>
              {status === 'success' && <p className="text-xs text-saffron">Thank you for subscribing.</p>}
              {status === 'error' && <p className="text-xs text-red-300">Please enter a valid email and tick consent.</p>}
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-ivory/10 pt-6 text-center text-xs text-ivory/50">
          <p>© {new Date().getFullYear()} KASSAN DRY FRUIT. All rights reserved.</p>
          {settings.fssai && <p className="mt-1">FSSAI Licence: {settings.fssai}</p>}
          {settings.cosmeticLicence && <p className="mt-1">{settings.cosmeticLicence}</p>}
        </div>
      </div>
    </footer>
  );
}
