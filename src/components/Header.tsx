import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, ShoppingCart, Menu, X, ChevronRight } from 'lucide-react';
import { Logo } from './Logo';
import { useCart } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/store';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/quality', label: 'Quality' },
  { to: '/gift-hampers', label: 'Gift Hampers' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm uppercase tracking-wider transition-colors hover:text-saffron ${
      isActive ? 'text-saffron' : 'text-forest'
    }`;

  return (
    <div className="sticky top-0 z-50">
      <div className="bg-forest-dark text-ivory/90 text-center text-xs py-2 px-4 tracking-wide">
        {settings.announcement}
      </div>
      <header
        className={`bg-ivory border-b border-forest/10 transition-shadow ${
          scrolled ? 'shadow-md shadow-forest/5' : ''
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <Logo />

            <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setSearchOpen((o) => !o)}
                className="p-2 text-forest hover:text-saffron transition-colors"
                aria-label="Search products"
              >
                <Search className="h-5 w-5" />
              </button>
              <Link
                to={user ? (isAdmin ? '/admin' : '/account') : '/login'}
                className="p-2 text-forest hover:text-saffron transition-colors"
                aria-label={user ? 'My account' : 'Login or register'}
              >
                <User className="h-5 w-5" />
              </Link>
              <Link to="/cart" className="relative p-2 text-forest hover:text-saffron transition-colors" aria-label="Shopping cart">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 min-w-[18px] h-[18px] items-center justify-center rounded-full bg-saffron text-[10px] font-bold text-forest">
                    {itemCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="lg:hidden p-2 text-forest hover:text-saffron transition-colors"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <form onSubmit={submitSearch} className="pb-4 flex gap-2">
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saffron, berries, shilajit…"
                className="input-field"
                aria-label="Search"
              />
              <button type="submit" className="btn-primary px-4 py-2">
                Go
              </button>
            </form>
          )}
        </div>

        {menuOpen && (
          <nav className="lg:hidden border-t border-forest/10 bg-ivory px-4 pb-4" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between py-3 border-b border-forest/5 text-sm uppercase tracking-wider ${
                    isActive ? 'text-saffron' : 'text-forest'
                  }`
                }
              >
                {item.label}
                <ChevronRight className="h-4 w-4 opacity-40" />
              </NavLink>
            ))}
            <NavLink
              to={user ? (isAdmin ? '/admin' : '/account') : '/login'}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between py-3 border-b border-forest/5 text-sm uppercase tracking-wider text-forest"
            >
              {user ? 'My Account' : 'Login / Register'}
              <ChevronRight className="h-4 w-4 opacity-40" />
            </NavLink>
          </nav>
        )}
      </header>
    </div>
  );
}
