import { Link } from 'react-router-dom';
import { usePageMeta } from '@/lib/seo';

export function NotFound() {
  usePageMeta('Page Not Found', 'The page you requested could not be found.');
  return (
    <div className="py-28 text-center px-4">
      <p className="font-display text-7xl font-semibold text-saffron">404</p>
      <h1 className="section-title mt-3">Page Not Found</h1>
      <p className="mt-3 text-forest/70">The page you are looking for doesn't exist or has moved.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="btn-primary">Go Home</Link>
        <Link to="/shop" className="btn-outline">Browse Shop</Link>
      </div>
    </div>
  );
}
