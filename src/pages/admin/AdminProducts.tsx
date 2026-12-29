import { useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, Save, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice, type Product, type ProductVariant, type ProductImage } from '@/lib/types';

interface FullProduct extends Product {
  variants: ProductVariant[];
  images: ProductImage[];
}

export function AdminProducts() {
  const [products, setProducts] = useState<FullProduct[] | null>(null);
  const [editing, setEditing] = useState<FullProduct | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const [{ data: prods }, { data: variants }, { data: images }, { data: cats }] = await Promise.all([
      supabase.from('products').select('*').order('sort_order'),
      supabase.from('product_variants').select('*').order('sort_order'),
      supabase.from('product_images').select('*').order('sort_order'),
      supabase.from('categories').select('*'),
    ]);
    if (prods === null) {
      setError('Could not load products.');
      return;
    }
    setProducts(
      (prods as Product[]).map((p) => ({
        ...p,
        category: (cats ?? []).find((c) => c.id === p.category_id) ?? null,
        variants: (variants ?? []).filter((v) => v.product_id === p.id),
        images: (images ?? []).filter((i) => i.product_id === p.id),
      })),
    );
  };

  useEffect(() => {
    load();
  }, []);

  const deleteProduct = async (p: FullProduct) => {
    if (!window.confirm(`Delete "${p.name}"? This also removes its variants, images and reviews.`)) return;
    const { error: err } = await supabase.from('products').delete().eq('id', p.id);
    if (err) setError(err.message);
    else await load();
  };

  if (error && !products) return <p className="text-red-700">{error}</p>;
  if (products === null) return <p className="text-olive">Loading products…</p>;

  if (editing || creating) {
    return (
      <ProductEditor
        product={editing}
        onClose={() => { setEditing(null); setCreating(false); setError(null); }}
        onSaved={async () => { setEditing(null); setCreating(false); await load(); }}
        setBusy={setBusy}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Products</h1>
        <button onClick={() => setCreating(true)} className="btn-primary px-4 py-2 text-xs">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {busy && <p className="mt-3 flex items-center gap-2 text-sm text-olive"><Loader2 className="h-4 w-4 animate-spin" /> Saving…</p>}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-forest/15 text-left text-xs uppercase tracking-wider text-olive">
              <th className="py-2 pr-4">Product</th>
              <th className="py-2 pr-4">Slug</th>
              <th className="py-2 pr-4">Packs</th>
              <th className="py-2 pr-4">Price Range</th>
              <th className="py-2 pr-4">Stock</th>
              <th className="py-2 pr-4">Available</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const prices = p.variants.map((v) => Number(v.price));
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="border-b border-forest/5">
                  <td className="py-2.5 pr-4 font-medium text-forest">{p.name}</td>
                  <td className="py-2.5 pr-4 text-olive">{p.slug}</td>
                  <td className="py-2.5 pr-4">{p.variants.length}</td>
                  <td className="py-2.5 pr-4">
                    {prices.length ? `${formatPrice(Math.min(...prices))} – ${formatPrice(Math.max(...prices))}` : '—'}
                  </td>
                  <td className={`py-2.5 pr-4 ${stock === 0 ? 'text-red-700 font-medium' : stock <= 10 ? 'text-saffron font-medium' : ''}`}>{stock}</td>
                  <td className="py-2.5 pr-4">{p.is_available ? 'Yes' : 'No'}</td>
                  <td className="py-2.5 flex gap-3">
                    <button onClick={() => setEditing(p)} className="text-saffron hover:underline">Edit</button>
                    <button onClick={() => deleteProduct(p)} className="inline-flex items-center gap-1 text-red-700 hover:underline">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductEditor({
  product,
  onClose,
  onSaved,
  setBusy,
}: {
  product: FullProduct | null;
  onClose: () => void;
  onSaved: () => void;
  setBusy: (b: boolean) => void;
}) {
  const isNew = product === null;
  const [form, setForm] = useState({
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    tagline: product?.tagline ?? '',
    description: product?.description ?? '',
    sectionsText: product ? JSON.stringify(product.sections, null, 2) : '{}',
    is_available: product?.is_available ?? true,
    is_featured: product?.is_featured ?? false,
  });
  const [variants, setVariants] = useState<Omit<ProductVariant, 'id' | 'product_id' | 'created_at'>[]>(
    product?.variants.map(({ id: _id, product_id: _p, created_at: _c, ...rest }) => rest) ?? [
      { label: '', sku: '', price: 0, compare_at_price: null, stock: 0, is_available: true, sort_order: 0 },
    ],
  );
  const [images, setImages] = useState<{ url: string; alt: string; sort_order: number }[]>(
    product?.images.map(({ id: _id, product_id: _p, created_at: _c, url, alt, sort_order }) => ({ url, alt: alt ?? '', sort_order })) ?? [],
  );
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    let sections: Record<string, unknown>;
    try {
      sections = JSON.parse(form.sectionsText || '{}');
    } catch {
      setError('The "Details sections" field must be valid JSON.');
      return;
    }
    if (!form.slug.trim()) {
      setError('Slug is required (e.g. kashmiri-saffron).');
      return;
    }
    setBusy(true);
    try {
      let productId = product?.id;
      if (isNew) {
        const { data, error: err } = await supabase
          .from('products')
          .insert({
            name: form.name,
            slug: form.slug.trim(),
            tagline: form.tagline,
            description: form.description,
            sections,
            is_available: form.is_available,
            is_featured: form.is_featured,
          })
          .select()
          .single();
        if (err || !data) throw new Error(err?.message ?? 'Insert failed.');
        productId = data.id;
      } else {
        const { error: err } = await supabase
          .from('products')
          .update({
            name: form.name,
            slug: form.slug.trim(),
            tagline: form.tagline,
            description: form.description,
            sections,
            is_available: form.is_available,
            is_featured: form.is_featured,
          })
          .eq('id', product!.id);
        if (err) throw new Error(err.message);
      }

      const existing = product?.variants ?? [];
      for (const v of variants) {
        const matched = existing.find((ev) => ev.label === v.label && ev.id);
        if (matched && v.label.trim()) {
          await supabase.from('product_variants').update({
            label: v.label, sku: v.sku, price: v.price, compare_at_price: v.compare_at_price,
            stock: v.stock, is_available: v.is_available, sort_order: v.sort_order,
          }).eq('id', matched.id);
        } else if (v.label.trim()) {
          await supabase.from('product_variants').insert({ ...v, product_id: productId! });
        }
      }
      const keptLabels = variants.map((v) => v.label).filter(Boolean);
      for (const ev of existing) {
        if (!keptLabels.includes(ev.label)) {
          await supabase.from('product_variants').delete().eq('id', ev.id);
        }
      }

      const keptUrls = images.map((i) => i.url);
      for (const img of images) {
        if (img.url.trim()) {
          await supabase.from('product_images').upsert(
            { product_id: productId!, url: img.url, alt: img.alt, sort_order: img.sort_order },
            { onConflict: 'product_id,url' },
          );
        }
      }
      for (const img of product?.images ?? []) {
        if (!keptUrls.includes(img.url)) {
          await supabase.from('product_images').delete().eq('id', img.id);
        }
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">{isNew ? 'Add Product' : `Edit: ${product!.name}`}</h1>
        <button type="button" onClick={onClose} className="text-olive hover:text-forest" aria-label="Close editor">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-text">Name *</label>
          <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label-text">Slug (URL) *</label>
          <input required className="input-field" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label-text">Short Tagline</label>
          <input className="input-field" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label-text">Main Description</label>
          <textarea rows={4} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label-text">Details Sections (JSON: {"{"}"origin": "…", "storage": "…"{"}"})</label>
          <textarea rows={8} className="input-field font-mono text-xs" value={form.sectionsText} onChange={(e) => setForm({ ...form, sectionsText: e.target.value })} />
          <p className="mt-1 text-xs text-olive">Keys map to headings like Origin &amp; Sourcing, Storage, Safety, Research, Nutrition, Ingredients…</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="accent-[#C99A35]" />
          Available to customers
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="accent-[#C99A35]" />
          Featured (bestseller sort)
        </label>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Pack Sizes &amp; Stock</h2>
          <button type="button" onClick={() => setVariants([...variants, { label: '', sku: '', price: 0, compare_at_price: null, stock: 0, is_available: true, sort_order: variants.length }])} className="btn-outline px-3 py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Pack
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <input placeholder="Label (e.g. 250 g)" className="input-field text-sm" value={v.label} onChange={(e) => setVariants(variants.map((vv, j) => j === i ? { ...vv, label: e.target.value } : vv))} />
              <input placeholder="Price ₹" type="number" min={0} className="input-field text-sm" value={v.price} onChange={(e) => setVariants(variants.map((vv, j) => j === i ? { ...vv, price: Number(e.target.value) } : vv))} />
              <input placeholder="Stock" type="number" min={0} className="input-field text-sm" value={v.stock} onChange={(e) => setVariants(variants.map((vv, j) => j === i ? { ...vv, stock: Number(e.target.value) } : vv))} />
              <label className="flex items-center gap-1.5 text-xs">
                <input type="checkbox" checked={v.is_available} onChange={(e) => setVariants(variants.map((vv, j) => j === i ? { ...vv, is_available: e.target.checked } : vv))} className="accent-[#C99A35]" />
                Available
              </label>
              <button type="button" onClick={() => setVariants(variants.filter((_, j) => j !== i))} className="text-red-700 hover:text-red-900 text-sm">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Product Images (URLs)</h2>
          <button type="button" onClick={() => setImages([...images, { url: '', alt: '', sort_order: images.length }])} className="btn-outline px-3 py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Image
          </button>
        </div>
        <p className="mt-1 text-xs text-olive">Paste image URLs (stock photos now, replace with your own product photography later).</p>
        <div className="mt-3 space-y-2">
          {images.map((img, i) => (
            <div key={i} className="flex gap-2">
              <input placeholder="Image URL" className="input-field flex-1 text-sm" value={img.url} onChange={(e) => setImages(images.map((ii, j) => j === i ? { ...ii, url: e.target.value } : ii))} />
              <input placeholder="Alt text" className="input-field w-48 text-sm" value={img.alt} onChange={(e) => setImages(images.map((ii, j) => j === i ? { ...ii, alt: e.target.value } : ii))} />
              <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="text-red-700 hover:text-red-900">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> {isNew ? 'Create Product' : 'Save Changes'}
        </button>
        <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
      </div>
    </form>
  );
}
