import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { useAsync, fetchPosts, fetchPostBySlug } from '@/lib/data';
import { usePageMeta } from '@/lib/seo';

export function Journal() {
  usePageMeta('Journal', 'Stories, guides and notes from the world of Kashmiri dry fruits, saffron and Himalayan wellness.', undefined, '/journal');
  const { data: posts, loading } = useAsync(fetchPosts, []);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
      <p className="eyebrow text-center">Journal</p>
      <h1 className="section-title mt-2 text-center">Stories from the Valley</h1>
      {loading && <p className="mt-10 text-center text-olive">Loading stories…</p>}
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {(posts ?? []).map((post) => (
          <article key={post.id} className="card overflow-hidden flex flex-col">
            {post.cover_image && (
              <Link to={`/journal/${post.slug}`}>
                <img src={post.cover_image} alt={post.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105" />
              </Link>
            )}
            <div className="flex flex-1 flex-col p-5">
              <p className="flex items-center gap-1.5 text-xs text-olive">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(post.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold">
                <Link to={`/journal/${post.slug}`} className="hover:text-saffron transition-colors">{post.title}</Link>
              </h2>
              <p className={`mt-2 text-sm text-forest/70 leading-relaxed ${expanded === post.id ? '' : 'line-clamp-3'}`}>{post.excerpt}</p>
              <div className="mt-auto pt-4">
                <Link to={`/journal/${post.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-saffron hover:gap-2 transition-all">
                  Read More <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!loading && (posts ?? []).length === 0 && (
        <p className="mt-10 text-center text-olive">Stories will appear here soon.</p>
      )}
      {expanded && <button onClick={() => setExpanded(null)} className="sr-only">Collapse</button>}
    </div>
  );
}

export function JournalPost() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, loading, error } = useAsync(() => fetchPostBySlug(slug ?? ''), [slug]);
  usePageMeta(post?.title ?? 'Journal', post?.excerpt ?? 'From the KASSAN DRY FRUIT journal.', post?.cover_image || undefined, post ? `/journal/${post.slug}` : undefined);

  if (loading) return <p className="py-24 text-center text-olive">Loading story…</p>;
  if (error || !post) {
    return (
      <div className="py-24 text-center">
        <p className="text-forest">This story could not be found.</p>
        <Link to="/journal" className="btn-outline mt-4">Back to Journal</Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-14">
      <p className="eyebrow">Journal</p>
      <h1 className="section-title mt-2">{post.title}</h1>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-olive">
        <Calendar className="h-4 w-4" />
        {new Date(post.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      {post.cover_image && (
        <img src={post.cover_image} alt={post.title} className="mt-8 aspect-[16/9] w-full object-cover" />
      )}
      <div className="mt-8 space-y-5 leading-relaxed text-forest/85 whitespace-pre-line">{post.body}</div>
      <div className="mt-12 border-t border-forest/10 pt-6">
        <Link to="/journal" className="inline-flex items-center gap-1 text-sm font-medium text-saffron hover:gap-2 transition-all">
          <ArrowRight className="h-4 w-4 rotate-180" /> Back to Journal
        </Link>
      </div>
    </article>
  );
}
