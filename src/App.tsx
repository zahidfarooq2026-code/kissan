import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { CartProvider, SettingsProvider } from '@/lib/store';
import { AuthProvider } from '@/lib/auth';

import { Home } from '@/pages/Home';
import { Shop } from '@/pages/Shop';
import { ProductPage } from '@/pages/ProductPage';
import { OurStory, Quality, GiftHampers } from '@/pages/StaticPages';
import { Journal, JournalPost } from '@/pages/Journal';
import { Contact } from '@/pages/Contact';
import { Faq } from '@/pages/Faq';
import { CartPage } from '@/pages/CartPage';
import { Checkout } from '@/pages/Checkout';
import { OrderSuccess } from '@/pages/OrderSuccess';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Account } from '@/pages/Account';
import { TrackOrder } from '@/pages/TrackOrder';
import { LegalPage } from '@/pages/LegalPage';
import { NotFound } from '@/pages/NotFound';
import { AdminLayout, AdminOverview, AdminProducts, AdminOrders, AdminCustomers, AdminCoupons, AdminSettings } from '@/pages/admin';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <SettingsProvider>
          <CartProvider>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:slug" element={<ProductPage />} />
                <Route path="/our-story" element={<OurStory />} />
                <Route path="/quality" element={<Quality />} />
                <Route path="/gift-hampers" element={<GiftHampers />} />
                <Route path="/journal" element={<Journal />} />
                <Route path="/journal/:slug" element={<JournalPost />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-confirmation" element={<OrderSuccess />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/account" element={<Account />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} />
                <Route path="/terms" element={<LegalPage slug="terms-and-conditions" />} />
                <Route path="/shipping-policy" element={<LegalPage slug="shipping-policy" />} />
                <Route path="/cancellation-refund" element={<LegalPage slug="cancellation-refund" />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/admin/*" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="coupons" element={<AdminCoupons />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Routes>
          </CartProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
