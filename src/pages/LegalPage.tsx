import { Link } from 'react-router-dom';
import { useAsync, fetchPage } from '@/lib/data';
import { usePageMeta } from '@/lib/seo';
import { useSettings } from '@/lib/store';

const metaBySlug: Record<string, { title: string; description: string }> = {
  'privacy-policy': { title: 'Privacy Policy', description: 'How KASSAN DRY FRUIT collects, uses and protects your personal information.' },
  'terms-and-conditions': { title: 'Terms & Conditions', description: 'Terms and conditions for using the KASSAN DRY FRUIT online store.' },
  'shipping-policy': { title: 'Shipping Policy', description: 'Shipping charges, timelines and delivery information.' },
  'cancellation-refund': { title: 'Cancellation & Refund Policy', description: 'How to cancel an order and when refunds apply.' },
};

export function LegalPage({ slug }: { slug: string }) {
  const { data: page, loading, error } = useAsync(() => fetchPage(slug), [slug]);
  const meta = metaBySlug[slug] ?? { title: 'Policy', description: 'KASSAN DRY FRUIT policy page.' };
  usePageMeta(meta.title, meta.description);
  const { settings } = useSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14">
      {loading && <p className="text-center text-olive">Loading…</p>}
      {error && <p className="text-center text-red-700">Could not load this page. Please try again.</p>}
      {page && (
        <>
          <h1 className="section-title">{page.title}</h1>
          <div className="mt-8 space-y-5 leading-relaxed text-forest/80 whitespace-pre-line">{page.body}</div>

          {(slug === 'privacy-policy' || slug === 'terms-and-conditions') && (
            <div className="mt-10 card p-6 text-sm text-forest/80 space-y-2">
              <h2 className="font-display text-lg font-semibold text-forest">Business Details</h2>
              <p>{settings.businessAddress || 'Business address: to be added by the store owner.'}</p>
              <p>{settings.contactEmail ? `Email: ${settings.contactEmail}` : 'Contact email: to be added by the store owner.'}</p>
              {settings.fssai && <p>FSSAI Licence: {settings.fssai}</p>}
              {settings.cosmeticLicence && <p>Cosmetics: {settings.cosmeticLicence}</p>}
            </div>
          )}
        </>
      )}
      <div className="mt-12 border-t border-forest/10 pt-6 text-sm text-olive">
        Questions about this policy? <Link to="/contact" className="text-saffron hover:underline">Contact us</Link>.
      </div>
    </div>
  );
}
