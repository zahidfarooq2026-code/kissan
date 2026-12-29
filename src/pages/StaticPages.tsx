import { Link } from 'react-router-dom';
import { Leaf, ShieldCheck, HandHeart, Sparkles, Award, Users, MessageCircle } from 'lucide-react';
import { usePageMeta } from '@/lib/seo';
import { useSettings } from '@/lib/store';

export function OurStory() {
  usePageMeta('Our Story', 'The story behind KASSAN DRY FRUIT — a commitment to Kashmiri heritage, careful sourcing and honest quality.', undefined, '/our-story');
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Our Story</p>
      <h1 className="section-title mt-2 text-center">Rooted in Kashmir</h1>
      <div className="mx-auto mt-8 max-w-2xl space-y-5 text-forest/80 leading-relaxed">
        <p>
          KASSAN DRY FRUIT exists for one simple reason: Kashmir and the Himalayan belt produce some of the most
          remarkable natural foods in the world — and they deserve to reach your table with their character intact.
        </p>
        <p>
          We are building a brand on transparency. That means telling you where a product comes from, how it was
          harvested and processed, how to store it and how to enjoy it — and being equally honest about what we
          do not yet know. Where information needs verification before we state it, we say so.
        </p>
        <p>
          We do not invent heritage stories, founding dates or supplier relationships. Our promise is simpler and,
          we believe, more valuable: careful sourcing, honest descriptions, respectful pricing and a customer
          experience worthy of the products we sell.
        </p>
        <p>
          From the saffron fields of Kashmir to the sea buckthorn valleys of the Himalayas, our work is to find,
          handle and deliver nature's finest — thoughtfully.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Leaf, title: 'Heritage', text: 'Kashmiri produce, celebrated for centuries, presented for today.' },
          { icon: HandHeart, title: 'Care', text: 'Small batches, careful handling and honest labelling.' },
          { icon: Sparkles, title: 'Transparency', text: 'Clear origin, processing and storage information on every product.' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6 text-center">
            <Icon className="mx-auto h-7 w-7 text-saffron" />
            <h2 className="mt-3 font-display text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-forest/70">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link to="/quality" className="btn-primary">Our Quality Promise</Link>
      </div>
    </div>
  );
}

export function Quality() {
  usePageMeta('Quality & Sourcing', 'How KASSAN DRY FRUIT sources, checks and handles every product — our quality and sourcing standards.', undefined, '/quality');
  const { settings } = useSettings();
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Quality &amp; Sourcing</p>
      <h1 className="section-title mt-2 text-center">Our Quality Promise</h1>
      <div className="mx-auto mt-8 max-w-2xl space-y-5 text-forest/80 leading-relaxed">
        <p>
          Every product we list follows the same standard: know the source, handle with care, describe honestly.
          We state exactly what we can verify about a product's origin and processing — and we clearly mark
          placeholder details that the store owner will complete as the business finalises its supply chain.
        </p>
        <p>
          Where products require laboratory testing (such as shilajit heavy-metal and microbial testing), we
          present testing information only when reports are available. We never display invented test results,
          certifications or licence numbers.
        </p>
        <p>
          Food products on this site fall under applicable food-safety regulations, and our cosmetic products
          (serum and oil) follow cosmetic safety requirements including patch-test guidance. Regulatory details
          will be displayed here once registered and verified by the business.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {[
          { icon: ShieldCheck, title: 'Sourcing Standards', text: 'We buy close to the source and verify origin claims before publishing them.' },
          { icon: Award, title: 'Honest Descriptions', text: 'No exaggerated health claims, no invented certifications, ever.' },
          { icon: Users, title: 'Verified Testing', text: 'Lab results are shown only when actual reports exist for the batch.' },
          { icon: Leaf, title: 'Careful Handling', text: 'Storage and shelf-life guidance on every product so it reaches you at its best.' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <Icon className="h-7 w-7 text-saffron" />
            <h2 className="mt-3 font-display text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-forest/70 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 card p-6">
        <h2 className="font-display text-xl font-semibold">Regulatory Information</h2>
        <div className="mt-3 space-y-2 text-sm text-forest/80">
          <p>
            <span className="font-medium">FSSAI licence (food products): </span>
            {settings.fssai ? settings.fssai : <span className="italic text-olive">To be displayed once the licence number is issued to the business.</span>}
          </p>
          <p>
            <span className="font-medium">Cosmetic regulatory information: </span>
            {settings.cosmeticLicence ? settings.cosmeticLicence : <span className="italic text-olive">To be displayed once cosmetic registration details are confirmed.</span>}
          </p>
        </div>
      </div>
    </div>
  );
}

export function GiftHampers() {
  usePageMeta('Gift Hampers', 'Curated Kashmiri gift hampers — saffron, almonds, sea buckthorn and more, beautifully presented.', 'https://images.pexels.com/photos/5872362/pexels-photo-5872362.jpeg?auto=compress&cs=tinysrgb&w=1200', '/gift-hampers');
  const { whatsappLink } = useCartWhatsApp();
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Gifting</p>
      <h1 className="section-title mt-2 text-center">Gift Hampers</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-forest/75 leading-relaxed">
        A KASSAN hamper turns our finest products into a considered gift — for festivals, weddings, corporate
        gifting and celebrations. Hampers are being curated now; while they are being finalised, we can build a
        custom hamper for you over WhatsApp or email.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { name: 'The Festive Hamper', desc: 'Saffron, mamra almonds and dried berries in a deep green keepsake box.', img: 'https://images.pexels.com/photos/5872362/pexels-photo-5872362.jpeg?auto=compress&cs=tinysrgb&w=900' },
          { name: 'The Wellness Hamper', desc: 'Sea buckthorn berries, pulp and shilajit — the Himalayan wellness trio.', img: 'https://images.pexels.com/photos/20699855/pexels-photo-20699855.jpeg?auto=compress&cs=tinysrgb&w=900' },
          { name: 'The Signature Hamper', desc: 'A curated selection of the full collection, personalised with a note.', img: 'https://images.pexels.com/photos/13975271/pexels-photo-13975271.jpeg?auto=compress&cs=tinysrgb&w=900' },
        ].map((h) => (
          <div key={h.name} className="card overflow-hidden">
            <img src={h.img} alt={h.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-5">
              <h2 className="font-display text-xl font-semibold">{h.name}</h2>
              <p className="mt-2 text-sm text-forest/70 leading-relaxed">{h.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 rounded bg-white border border-forest/10 p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">Request a Custom Hamper</h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-forest/75">
          Tell us the occasion, your budget and your preferences — we will propose a hamper and confirm contents,
          pricing and delivery before anything is charged.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {whatsappLink ? (
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
            </a>
          ) : (
            <p className="text-xs italic text-olive">WhatsApp enquiries will be available once the store adds its WhatsApp number.</p>
          )}
          <Link to="/contact" className="btn-outline">Enquire by Email</Link>
        </div>
      </div>
    </div>
  );
}

import { useCart } from '@/lib/store';
function useCartWhatsApp() {
  const { whatsappLink } = useCart();
  return { whatsappLink: whatsappLink('Hello KASSAN DRY FRUIT, I would like to enquire about a custom gift hamper.') };
}
