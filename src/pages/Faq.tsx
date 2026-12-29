import { Link } from 'react-router-dom';
import { useAsync, fetchPage } from '@/lib/data';
import { usePageMeta } from '@/lib/seo';

export function Faq() {
  usePageMeta('FAQ', 'Frequently asked questions about KASSAN DRY FRUIT — pricing, delivery, payments, storage and more.', undefined, '/faq');
  const { data: page, loading } = useAsync(() => fetchPage('faq'), []);
  const faqs = page?.faqs ?? [];

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Help</p>
      <h1 className="section-title mt-2 text-center">Frequently Asked Questions</h1>
      {loading && <p className="mt-10 text-center text-olive">Loading…</p>}
      <div className="mt-10 space-y-3">
        {faqs.map((f, i) => (
          <details key={i} className="card p-5 group">
            <summary className="cursor-pointer font-medium text-forest list-none flex justify-between items-center">
              {f.q}
              <span className="text-saffron text-xl group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-forest/75">{f.a}</p>
          </details>
        ))}
      </div>
      {!loading && faqs.length === 0 && <p className="mt-10 text-center text-olive">FAQs will appear here soon.</p>}
      <div className="mt-10 text-center">
        <p className="text-sm text-forest/70">Didn't find your answer?</p>
        <Link to="/contact" className="btn-outline mt-3">Contact Us</Link>
      </div>
    </div>
  );
}
