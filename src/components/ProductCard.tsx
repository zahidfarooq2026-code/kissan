import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, Star, X } from 'lucide-react';
import { useCart } from '@/lib/store';
import { formatPrice, type Product } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quickView, setQuickView] = useState(false);
  const image = product.images?.[0]?.url ?? '';
  const variants = product.variants ?? [];
  const defaultVariant = variants.find((v) => v.is_available && v.stock > 0) ?? variants[0];
  const minPrice = variants.length ? Math.min(...variants.map((v) => v.price)) : 0;
  const outOfStock = variants.length > 0 && variants.every((v) => !v.is_available || v.stock === 0);

  const addToCart = () => {
    if (!defaultVariant) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: defaultVariant.id,
      variantLabel: defaultVariant.label,
      price: Number(defaultVariant.price),
      quantity: 1,
      imageUrl: image,
    });
  };

  return (
    <>
      <div className="card group overflow-hidden flex flex-col">
        <Link to={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-ivory">
          {image && (
            <img
              src={image}
              alt={product.images?.[0]?.alt ?? product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          {outOfStock && (
            <span className="absolute top-3 left-3 bg-forest text-ivory text-xs uppercase tracking-wider px-3 py-1">
              Out of Stock
            </span>
          )}
        </Link>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-xl font-semibold text-forest">
            <Link to={`/product/${product.slug}`} className="hover:text-saffron transition-colors">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-olive line-clamp-2">{product.tagline || product.description?.slice(0, 90)}</p>
          <p className="mt-3 text-base font-medium text-forest">
            {formatPrice(minPrice)}
            {variants.length > 1 && <span className="text-xs text-olive font-normal"> onwards</span>}
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              to={`/product/${product.slug}`}
              className="flex-1 inline-flex items-center justify-center border border-forest px-3 py-2 text-xs font-medium uppercase tracking-wider text-forest transition-colors hover:bg-forest hover:text-ivory"
            >
              View Product
            </Link>
            <button
              onClick={addToCart}
              disabled={outOfStock}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-forest px-3 py-2 text-xs font-medium uppercase tracking-wider text-ivory transition-colors hover:bg-saffron hover:text-forest disabled:opacity-40"
            >
              <ShoppingCart className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          <button
            onClick={() => setQuickView(true)}
            className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider text-olive hover:text-saffron transition-colors"
          >
            <Eye className="h-3.5 w-3.5" /> Quick View
          </button>
        </div>
      </div>

      {quickView && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-dark/60 p-4"
          onClick={() => setQuickView(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} quick view`}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setQuickView(false)}
              className="absolute top-4 right-4 text-forest/60 hover:text-forest"
              aria-label="Close quick view"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="grid gap-6 md:grid-cols-2">
              {image && (
                <img src={image} alt={product.name} className="aspect-square w-full object-cover" loading="lazy" />
              )}
              <div>
                <h3 className="font-display text-2xl font-semibold text-forest">{product.name}</h3>
                <p className="mt-2 text-sm text-olive leading-relaxed">{product.tagline}</p>
                <p className="mt-3 text-lg font-medium text-forest">{formatPrice(minPrice)} onwards</p>
                <ul className="mt-4 space-y-1 text-sm text-forest/80">
                  {(variants ?? []).slice(0, 5).map((v) => (
                    <li key={v.id} className="flex justify-between border-b border-forest/5 py-1">
                      <span>{v.label}</span>
                      <span>{formatPrice(Number(v.price))}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex gap-2">
                  <Link to={`/product/${product.slug}`} className="btn-outline flex-1 text-xs px-4 py-2.5">
                    Full Details
                  </Link>
                  <button onClick={addToCart} disabled={outOfStock} className="btn-primary flex-1 text-xs px-4 py-2.5">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function StarRating({ rating, className = 'h-4 w-4' }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= rating ? 'fill-saffron text-saffron' : 'text-forest/25'}`} />
      ))}
    </span>
  );
}
