import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Award, Mountain, HeartHandshake, Mail } from 'lucide-react';
import { useState } from 'react';
import { useAsync, fetchProducts, fetchCategories } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';

const HERO_IMAGE = 'https://images.pexels.com/photos/31306745/pexels-photo-31306745.jpeg?auto=compress&cs=tinysrgb&w=1920';
const EDITORIAL_1 = 'https://images.pexels.com/photos/10487658/pexels-photo-10487658.jpeg?auto=compress&cs=tinysrgb&w=1200';
const EDITORIAL_2 = 'https://images.pexels.com/photos/28553992/pexels-photo-28553992.jpeg?auto=compress&cs=tinysrgb&w=1200';
const EDITORIAL_3 = 'https://images.pexels.com/photos/4499243/pexels-photo-4499243.jpeg?auto=compress&cs=tinysrgb&w=1200';

const whyUs = [
  { icon: Mountain, title: 'Carefully Sourced', text: 'We work close to the source in Kashmir and the Himalayan belt, with care at every step.' },
  { icon: Award, title: 'Quality Focused', text: 'Every batch is checked against our quality standards before it reaches you.' },
  { icon: Leaf, title: 'Authentic Products', text: 'Honest descriptions, clear origin information and no exaggerated claims.' },
  { icon: HeartHandshake, title: 'Customer First', text: 'Responsive support on WhatsApp and email, before and after your order.' },
];

const sampleReviews = [
  { name: 'A. Sharma', rating: 5, text: 'The saffron aroma is wonderful. Packaging felt premium and delivery was smooth.', note: 'Sample review for demonstration' },
  { name: 'R. Bhat', rating: 5, text: 'Berries were fresh and well dried. I add them to my morning bowl.', note: 'Sample review for demonstration' },
  { name: 'M. Iqbal', rating: 4, text: 'Good quality almonds. Would love more pack size options.', note: 'Sample review for demonstration' },
];

export function Home() {
  usePageMeta('The Finest of Kashmir', 'Premium Kashmiri dry fruits, saffron, sea buckthorn and Himalayan wellness products from KASSAN DRY FRUIT.', HERO_IMAGE, '/');
  const { data: products } = useAsync(fetchProducts, []);
  const { data: categories } = useAsync(fetchCategories, []);
  const { addItem } = useCart();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [subStatus, setSubStatus] = useState<'idle' | 'ok' | 'err'>('idle');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !consent) { setSubStatus('err'); return; }
    const { error } = await supabase.from('newsletter_subscribers').insert({ email, consent: true });
    setSubStatus(error ? 'err' : 'ok');
    if (!error) setEmail('');
  };

  const categoryImages: Record<string, string> = {
    'sea-buckthorn': EDITORIAL_2,
    saffron: EDITORIAL_1,
    wellness: 'https://images.pexels.com/photos/7615819/pexels-photo-7615819.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'dry-fruits': EDITORIAL_3,
  };

  const firstVariant = (p: NonNullable<typeof products>[number]) => p.variants?.[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
        <img src={HERO_IMAGE} alt="Himalayan mountains" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-dark/70 via-forest-dark/40 to-forest-dark/80" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 py-24 text-center text-ivory">
          <p className="eyebrow text-saffron-light">Premium Kashmiri &amp; Himalayan</p>
          <h1 className="mt-3 font-display text-5xl font-semibold md:text-6xl">The Finest of Kashmir</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ivory/85 leading-relaxed">
            Discover nature's finest treasures, thoughtfully sourced from Kashmir and the Himalayas.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/shop" className="btn-gold">Explore Collection <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/our-story" className="btn-outline border-ivory text-ivory hover:bg-ivory hover:text-forest">
              Discover Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="text-center">
          <p className="eyebrow">Curated Selections</p>
          <h2 className="section-title mt-2">Shop by Category</h2>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(categories ?? []).map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden"
            >
              <img
                src={categoryImages[cat.slug] ?? EDITORIAL_3}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/85 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 text-ivory">
                <h3 className="font-display text-xl font-semibold">{cat.name}</h3>
                <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-wider text-saffron-light">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="eyebrow">The Collection</p>
            <h2 className="section-title mt-2">Our Bestsellers</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-olive">
              Sample prices are shown while the store completes its launch setup.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(products ?? []).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Our story teaser */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <img src={EDITORIAL_1} alt="Kashmiri saffron threads" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <img
              src={EDITORIAL_2}
              alt="Sea buckthorn berries"
              loading="lazy"
              className="absolute -bottom-6 -right-2 hidden w-2/5 border-4 border-ivory object-cover aspect-square md:block"
            />
          </div>
          <div>
            <p className="eyebrow">Our Story</p>
            <h2 className="section-title mt-2">Rooted in Kashmir, Guided by Care</h2>
            <p className="mt-5 leading-relaxed text-forest/80">
              KASSAN DRY FRUIT was created to bring the exceptional produce of Kashmir and the Himalayan belt to
              your table — saffron, sea buckthorn, mountain almonds and more. We believe premium means honest:
              clear origins, careful handling and quality checks at every step, without invented claims.
            </p>
            <p className="mt-4 leading-relaxed text-forest/80">
              Every pack is described exactly as it is. What we source, how it is handled, and how to use it well.
            </p>
            <Link to="/our-story" className="btn-outline mt-7">Read Our Story <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-forest text-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="eyebrow text-saffron-light">Why Choose Us</p>
            <h2 className="section-title mt-2 text-ivory">The KASSAN Standard</h2>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyUs.map(({ icon: Icon, title, text }) => (
              <div key={title} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-saffron/50">
                  <Icon className="h-6 w-6 text-saffron" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial collection */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="text-center">
          <p className="eyebrow">Editorial</p>
          <h2 className="section-title mt-2">Kashmir's Finest Collection</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { img: EDITORIAL_1, title: 'Saffron, the Golden Spice', text: 'Deep crimson threads with an unmistakable aroma — the soul of Kashmiri kitchens.' },
            { img: EDITORIAL_2, title: 'Sea Buckthorn, Himalayan Gold', text: 'Vivid orange berries from the high valleys, treasured for generations.' },
            { img: EDITORIAL_3, title: 'The Mountain Pantry', text: 'Almonds, walnuts and dried fruits selected for their natural character.' },
          ].map((item) => (
            <Link to="/shop" key={item.title} className="group relative block aspect-[3/4] overflow-hidden">
              <img src={item.img} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 p-6 text-ivory">
                <h3 className="font-display text-2xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-ivory/75 leading-relaxed">{item.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="eyebrow">Kind Words</p>
            <h2 className="section-title mt-2">What Our Customers Say</h2>
            <p className="mt-3 text-xs uppercase tracking-wider text-olive">
              Demonstration content — sample reviews, not verified customer reviews
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {sampleReviews.map((r) => (
              <div key={r.name} className="card p-6">
                <div className="flex gap-0.5 text-saffron" aria-label={`${r.rating} stars`}>
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < r.rating ? 'text-saffron' : 'text-forest/20'}>★</span>
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-forest/80">"{r.text}"</p>
                <p className="mt-4 text-sm font-medium text-forest">{r.name}</p>
                <p className="text-xs italic text-olive">{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="bg-forest px-6 py-12 text-center text-ivory md:px-16">
          <Mail className="mx-auto h-8 w-8 text-saffron" />
          <h2 className="section-title mt-3 text-ivory">Stay in Touch</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-ivory/70">
            New harvests, seasonal offers and stories from the valley. Unsubscribe any time.
          </p>
          <form onSubmit={subscribe} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => { setEmail(e.target.value); setSubStatus('idle'); }}
              placeholder="Your email address"
              aria-label="Email address"
              className="flex-1 bg-white/10 border border-ivory/20 px-4 py-3 text-sm text-ivory placeholder-ivory/40 focus:outline-none focus:border-saffron"
            />
            <button type="submit" disabled={!consent} className="btn-gold disabled:opacity-40">Subscribe</button>
          </form>
          <label className="mx-auto mt-4 flex max-w-md items-start justify-center gap-2 text-xs text-ivory/60">
            <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setSubStatus('idle'); }} className="mt-0.5 accent-[#C99A35]" />
            I consent to receiving marketing emails.
          </label>
          {subStatus === 'ok' && <p className="mt-3 text-sm text-saffron">Thank you for subscribing.</p>}
          {subStatus === 'err' && <p className="mt-3 text-sm text-red-300">Please enter your email and tick the consent box.</p>}
        </div>
      </section>
    </div>
  );
}
