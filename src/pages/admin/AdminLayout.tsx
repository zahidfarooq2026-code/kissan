import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ClipboardList, Users, Ticket, Settings, Store } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/lib/seo';

const tabs = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  usePageMeta('Admin', 'KASSAN DRY FRUIT store administration.');
  const { user, isAdmin, loading } = useAuth();

  if (loading) return <p className="py-24 text-center text-olive">Checking access…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="section-title">Access Restricted</h1>
        <p className="mt-3 text-forest/70">
          This dashboard is only available to store administrators. If you believe you should have access, ask the
          store owner to add your account as an administrator in the store's database settings.
        </p>
        <a href="/" className="btn-outline mt-6">Back to Store</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-forest-dark text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-saffron" />
            <span className="font-display text-lg font-semibold">KASSAN Admin</span>
          </div>
          <a href="/" className="text-xs uppercase tracking-wider text-ivory/70 hover:text-saffron">
            View Store ↗
          </a>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6" aria-label="Admin sections">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm transition-colors border-b-2 ${
                  isActive ? 'border-saffron text-saffron' : 'border-transparent text-ivory/60 hover:text-ivory'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
