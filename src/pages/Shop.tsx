import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useAsync, fetchProducts, fetchCategories } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { usePageMeta } from '@/lib/seo';
import { formatPrice } from '@/lib/types';

type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'newest';

export function Shop() {
  usePageMeta('Shop All', 'Browse premium Kashmiri saffron, sea buckthorn products, shilajit, mamra almonds and more.', undefined, '/shop');
  const { data: products, loading, error } = useAsync(fetchProducts, []);
  const { data: categories } = useAsync(fetchCategories, []);

  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [category, setCategory] = useState(() => new URLSearchParams(window.location.search).get('category') ?? '');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('popular');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const priceCap = useMemo(() => {
    if (!products) return 5000;
    const all = products.flatMap((p) => (p.variants ?? []).map((v) => Number(v.price)));
    return all.length ? Math.ceil(Math.max(...all) / 500) * 500 : 5000;
  }, [products]);

  const filtered = useMemo(() => {
    let list = products ?? [];
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((p) => `${p.name} ${p.tagline ?? ''} ${p.description}`.toLowerCase().includes(q));
    }
    if (category) {
      const cat = (categories ?? []).find((c) => c.slug === category);
      if (cat) list = list.filter((p) => p.category_id === cat.id);
    }
    if (maxPrice !== null) {
      list = list.filter((p) => (p.variants ?? []).some((v) => Number(v.price) <= maxPrice));
    }
    if (inStockOnly) {
      list = list.filter((p) => (p.variants ?? []).some((v) => v.is_available && v.stock > 0));
    }
    const minPriceOf = (p: typeof list[number]) => Math.min(...(p.variants ?? [{ price: 0 }]).map((v) => Number(v.price)));
    switch (sort) {
      case 'price-asc': list = [...list].sort((a, b) => minPriceOf(a) - minPriceOf(b)); break;
      case 'price-desc': list = [...list].sort((a, b) => minPriceOf(b) - minPriceOf(a)); break;
      case 'newest': list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at)); break;
      case 'popular': list = [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)); break;
    }
    return list;
  }, [products, categories, query, category, maxPrice, inStockOnly, sort]);

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setMaxPrice(null);
    setInStockOnly(false);
    window.history.replaceState({}, '', '/shop');
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="label-text">Search</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="input-field pl-9"
            aria-label="Search products"
          />
        </div>
      </div>
      <div>
        <h3 className="label-text">Category</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory('')}
            className={`block w-full text-left text-sm px-3 py-1.5 transition-colors ${!category ? 'bg-forest text-ivory' : 'hover:bg-forest/5 text-forest'}`}
          >
            All Products
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug)}
              className={`block w-full text-left text-sm px-3 py-1.5 transition-colors ${category === c.slug ? 'bg-forest text-ivory' : 'hover:bg-forest/5 text-forest'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="label-text">Max Price: {maxPrice !== null ? formatPrice(maxPrice) : 'Any'}</h3>
        <input
          type="range"
          min={100}
          max={priceCap}
          step={100}
          value={maxPrice ?? priceCap}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C99A35]"
          aria-label="Maximum price"
        />
        <button onClick={() => setMaxPrice(null)} className="mt-1 text-xs text-olive underline hover:text-saffron">
          Reset price
        </button>
      </div>
      <div>
        <label className="flex items-center gap-2 text-sm text-forest">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="accent-[#C99A35]" />
          In stock only
        </label>
      </div>
      {(query || category || maxPrice !== null || inStockOnly) && (
        <button onClick={clearFilters} className="inline-flex items-center gap-1 text-sm text-saffron hover:underline">
          <X className="h-3.5 w-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="text-center">
        <p className="eyebrow">The Collection</p>
        <h1 className="section-title mt-2">Shop All</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-olive">
          Every product is described honestly, with sample prices shown during launch setup.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32">{filterPanel}</div>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3">
            <button onClick={() => setFiltersOpen(true)} className="btn-outline lg:hidden px-4 py-2 text-xs">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <p className="text-sm text-olive">{filtered.length} product{filtered.length === 1 ? '' : 's'}</p>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-forest/70">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="input-field py-2 w-auto"
                aria-label="Sort products"
              >
                <option value="popular">Popularity</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>

          {loading && <p className="py-16 text-center text-olive">Loading products…</p>}
          {error && <p className="py-16 text-center text-red-700">Could not load products. Please refresh the page.</p>}
          {!loading && !error && filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-forest">No products match your filters.</p>
              <button onClick={clearFilters} className="mt-3 text-sm text-saffron underline">Clear filters</button>
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-forest-dark/60" onClick={() => setFiltersOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-full overflow-y-auto bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="text-forest/60 hover:text-forest">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <button onClick={() => setFiltersOpen(false)} className="btn-primary mt-6 w-full">Show Results</button>
          </div>
        </div>
      )}
    </div>
  );
}
