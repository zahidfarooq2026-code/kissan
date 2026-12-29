import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Product, Category, PageRow, Post, Review } from './types';

export async function fetchProducts(): Promise<Product[]> {
  const [{ data: products, error }, { data: variants }, { data: images }, { data: categories }] = await Promise.all([
    supabase.from('products').select('*').eq('is_available', true).order('sort_order'),
    supabase.from('product_variants').select('*').order('sort_order'),
    supabase.from('product_images').select('*').order('sort_order'),
    supabase.from('categories').select('*').order('sort_order'),
  ]);
  if (error) throw new Error(error.message);
  return (products ?? []).map((p) => ({
    ...p,
    category: categories?.find((c) => c.id === p.category_id) ?? null,
    variants: (variants ?? []).filter((v) => v.product_id === p.id),
    images: (images ?? []).filter((i) => i.product_id === p.id),
  }));
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const products = await fetchProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order');
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchPage(slug: string): Promise<PageRow | null> {
  const { data, error } = await supabase.from('pages').select('*').eq('slug', slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  const { data, error } = await supabase.from('posts').select('*').eq('slug', slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchApprovedReviews(productId?: string): Promise<Review[]> {
  let query = supabase.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false });
  if (productId) query = query.eq('product_id', productId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): { data: T | null; loading: boolean; error: string | null } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const result = await fn();
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Something went wrong.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}

export function sectionText(product: Product, key: string): { heading: string; body: string } | null {
  const raw = (product.sections as Record<string, unknown>)?.[key];
  if (!raw) return null;
  if (typeof raw === 'string') return { heading: headingFor(key), body: raw };
  if (typeof raw === 'object' && raw !== null && 'body' in (raw as Record<string, unknown>)) {
    const obj = raw as { heading?: string; body: string };
    return { heading: obj.heading ?? headingFor(key), body: obj.body };
  }
  return null;
}

function headingFor(key: string): string {
  const map: Record<string, string> = {
    origin: 'Origin & Sourcing',
    sourcing: 'Sourcing',
    harvesting: 'Harvesting',
    processing: 'Processing',
    taste: 'Taste & Texture',
    usage: 'How to Use',
    storage: 'Storage',
    safety: 'Safety Information',
    research: 'Research & Evidence',
    nutrition: 'Nutritional Information',
    ingredients: 'Ingredients',
    patch_test: 'Patch Test Recommendation',
    cosmetic_safety: 'Cosmetic Safety',
    skin_compatibility: 'Skin Compatibility',
    specs: 'Specifications',
    quality: 'Quality & Testing',
  };
  return map[key] ?? key;
}
