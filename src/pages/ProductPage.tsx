import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, MessageCircle, Zap, PackageCheck, ShieldCheck, MapPin, AlertTriangle, FileText } from 'lucide-react';
import { useAsync, fetchProductBySlug, fetchProducts, fetchApprovedReviews, sectionText } from '@/lib/data';
import { useCart, useSettings } from '@/lib/store';
import { formatPrice } from '@/lib/types';
import { usePageMeta, setProductStructuredData } from '@/lib/seo';
import { ProductCard, StarRating } from '@/components/ProductCard';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, loading, error } = useAsync(() => fetchProductBySlug(slug ?? ''), [slug]);
  const { data: reviews } = useAsync(() => fetchApprovedReviews(product?.id), [product?.id]);
  const { data: allProducts } = useAsync(fetchProducts, []);
  const { addItem } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [variantId, setVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setVariantId('');
    setQuantity(1);
    setActiveImage(0);
    setAdded(false);
  }, [slug]);

  const variant = useMemo(
    () => product?.variants?.find((v) => v.id === variantId) ?? product?.variants?.[0],
    [product, variantId],
  );

  useEffect(() => {
    if (product && variant) {
      setProductStructuredData({
        name: product.name,
        description: product.description || product.tagline || '',
        price: Number(variant.price),
        imageUrl: product.images?.[0]?.url ?? '',
        slug: product.slug,
      });
    }
  }, [product, variant]);

  usePageMeta(
    product ? product.name : 'Product',
    product?.tagline ?? 'Premium Kashmiri product from KASSAN DRY FRUIT.',
    product?.images?.[0]?.url,
    product ? `/product/${product.slug}` : undefined,
  );

  if (loading) return <p className="py-24 text-center text-olive">Loading product…</p>;
  if (error || !product) {
    return (
      <div className="py-24 text-center">
        <p className="text-forest">This product could not be found.</p>
        <Link to="/shop" className="btn-outline mt-4">Back to Shop</Link>
      </div>
    );
  }

  const images = product.images ?? [];
  const available = product.is_available && variant && variant.is_available && variant.stock > 0;
  const detailSections = ['origin', 'sourcing', 'harvesting', 'processing', 'taste', 'usage', 'nutrition', 'ingredients', 'specs', 'patch_test', 'skin_compatibility', 'quality', 'cosmetic_safety', 'storage']
    .map((key) => sectionText(product, key))
    .filter((s): s is { heading: string; body: string } => s !== null && s.body.trim() !== '');
  const safety = sectionText(product, 'safety');
  const research = sectionText(product, 'research');
  const related = (allProducts ?? []).filter((p) => p.id !== product.id && p.category_id === product.category_id).slice(0, 4);
  const relatedFallback = related.length ? related : (allProducts ?? []).filter((p) => p.id !== product.id).slice(0, 4);

  const buildItem = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    variantId: variant!.id,
    variantLabel: variant!.label,
    price: Number(variant!.price),
    quantity,
    imageUrl: images[0]?.url ?? null,
  });

  const handleAdd = () => {
    if (!available) return;
    addItem(buildItem());
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    if (!available) return;
    addItem(buildItem());
    navigate('/checkout');
  };

  const handleWhatsApp = () => {
    if (!settings.whatsappNumber) return;
    const pricePart = variant ? `\nPack: ${variant.label}\nQuantity: ${quantity}\nPrice: ${formatPrice(Number(variant.price) * quantity)}` : '';
    const message = `Hello KASSAN DRY FRUIT, I would like to order:\n\nProduct: ${product.name}${pricePart}\n\nFrom: ${window.location.origin}/product/${product.slug}`;
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <nav className="text-xs text-olive" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-saffron">Home</Link>
        <span className="mx-1.5">/</span>
        <Link to="/shop" className="hover:text-saffron">Shop</Link>
        <span className="mx-1.5">/</span>
        <span className="text-forest">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square overflow-hidden bg-white border border-forest/10">
            {images[activeImage] && (
              <img
                src={images[activeImage].url}
                alt={images[activeImage].alt ?? product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square overflow-hidden border-2 transition-colors ${i === activeImage ? 'border-saffron' : 'border-transparent hover:border-forest/30'}`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          <p className="mt-3 text-xs italic text-olive">
            Stock photograph shown for illustration. Actual KASSAN product photography will replace these images.
          </p>
        </div>

        {/* Buy box */}
        <div>
          {product.category && <p className="eyebrow">{product.category.name}</p>}
          <h1 className="section-title mt-1">{product.name}</h1>
          {product.tagline && <p className="mt-2 leading-relaxed text-olive">{product.tagline}</p>}

          <div className="mt-3 flex items-center gap-3">
            <StarRating rating={reviews && reviews.length ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0} />
            <span className="text-sm text-olive">
              {reviews && reviews.length ? `${reviews.length} review${reviews.length === 1 ? '' : 's'}` : 'No reviews yet'}
            </span>
          </div>

          {variant && (
            <p className="mt-5 text-3xl font-display font-semibold text-forest">
              {formatPrice(Number(variant.price))}
              {variant.compare_at_price && Number(variant.compare_at_price) > Number(variant.price) && (
                <span className="ml-2 text-base text-olive line-through font-normal">{formatPrice(Number(variant.compare_at_price))}</span>
              )}
            </p>
          )}
          <p className="mt-1 text-xs text-olive">Sample price — final pricing will be confirmed by the store before launch.</p>

          <p className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium ${available ? 'text-green-700' : 'text-red-700'}`}>
            <PackageCheck className="h-4 w-4" />
            {available ? 'In stock and available to order' : 'Currently unavailable'}
          </p>

          {/* Pack size */}
          <div className="mt-6">
            <h3 className="label-text">Pack Size</h3>
            <div className="flex flex-wrap gap-2">
              {(product.variants ?? []).map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVariantId(v.id)}
                  disabled={!v.is_available || v.stock === 0}
                  className={`border px-4 py-2 text-sm transition-colors ${
                    variant?.id === v.id
                      ? 'border-saffron bg-saffron/10 text-forest font-medium'
                      : 'border-forest/20 text-forest hover:border-forest'
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {v.label}
                  {(!v.is_available || v.stock === 0) && <span className="ml-1 text-xs text-olive">(out of stock)</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-5">
            <h3 className="label-text">Quantity</h3>
            <div className="inline-flex items-center border border-forest/20">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-2.5 hover:bg-forest/5" aria-label="Decrease quantity">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-medium" aria-live="polite">{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="p-2.5 hover:bg-forest/5" aria-label="Increase quantity">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button onClick={handleAdd} disabled={!available} className="btn-primary">
              {added ? <><ShieldCheck className="h-4 w-4" /> Added to Cart</> : <><ShoppingCart className="h-4 w-4" /> Add to Cart</>}
            </button>
            <button onClick={handleBuyNow} disabled={!available} className="btn-gold">
              <Zap className="h-4 w-4" /> Buy Now
            </button>
            {settings.whatsappNumber ? (
              <button onClick={handleWhatsApp} className="btn-outline sm:col-span-2 border-[#25D366] text-[#128C4A] hover:bg-[#25D366] hover:text-white">
                <MessageCircle className="h-4 w-4" /> Order on WhatsApp
              </button>
            ) : (
              <p className="text-xs italic text-olive sm:col-span-2">
                WhatsApp ordering will appear here once the store owner adds their WhatsApp business number.
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2 border-t border-forest/10 pt-5 text-sm text-forest/80">
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-saffron shrink-0" /> Sourced from the Kashmir and Himalayan belt — full origin details below.</p>
            <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 text-saffron shrink-0" /> Quality-checked and carefully packed before dispatch.</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-forest">About This Product</h2>
        <p className="mt-4 leading-relaxed text-forest/80">{product.description}</p>
      </section>

      {/* Detail sections */}
      {detailSections.length > 0 && (
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          {detailSections.map((s) => (
            <div key={s.heading} className="card p-6">
              <h3 className="font-display text-xl font-semibold text-forest">{s.heading}</h3>
              <p className="mt-3 text-sm leading-relaxed text-forest/80 whitespace-pre-line">{s.body}</p>
            </div>
          ))}
        </section>
      )}

      {/* Safety + research */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {safety && safety.body.trim() && (
          <div className="border border-red-200 bg-red-50 p-6">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-red-900">
              <AlertTriangle className="h-5 w-5" /> {safety.heading}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-red-900/80 whitespace-pre-line">{safety.body}</p>
          </div>
        )}
        {research && research.body.trim() && (
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-forest">
              <FileText className="h-5 w-5 text-saffron" /> {research.heading}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-forest/80 whitespace-pre-line">{research.body}</p>
          </div>
        )}
      </div>

      {/* Reviews */}
      <section className="mt-14">
        <h2 className="section-title">Customer Reviews</h2>
        {reviews && reviews.length > 0 ? (
          <>
            {reviews.some((r) => r.is_sample) && (
              <p className="mt-2 text-xs uppercase tracking-wider text-olive">
                Reviews marked "sample" are demonstration content, not verified purchases
              </p>
            )}
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {reviews.map((r) => (
                <div key={r.id} className="card p-6">
                  <div className="flex items-center justify-between">
                    <StarRating rating={r.rating} />
                    {r.is_sample && <span className="text-[10px] uppercase tracking-wider text-olive border border-olive/40 px-2 py-0.5">Sample</span>}
                  </div>
                  {r.title && <h3 className="mt-2 font-medium text-forest">{r.title}</h3>}
                  <p className="mt-1 text-sm leading-relaxed text-forest/80">{r.body}</p>
                  <p className="mt-3 text-xs text-olive">{r.author_name} · {new Date(r.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-olive">No reviews yet for this product.</p>
        )}
      </section>

      {/* Related */}
      {relatedFallback.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">You May Also Like</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedFallback.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
