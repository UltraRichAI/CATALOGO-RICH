import React, { useState, useEffect, useCallback } from 'react';
import {
  supabase,
  supabaseService,
  isSupabaseConfigured,
  getLocalProducts,
  getLocalCategories,
} from './lib/supabase.ts';
import type { Product, Category } from './types/index.ts';
import { CartProvider } from './context/CartContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { CategoriesPage } from './pages/CategoriesPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    return getLocalProducts();
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    return getLocalCategories();
  });
  const [bestSellerIds, setBestSellerIds] = useState<string[]>(() => {
    return supabaseService.getLocalBestSellerIds();
  });
  const [isLoading, setIsLoading] = useState(() => {
    return getLocalProducts().length === 0;
  });
  const [adminUser, setAdminUser] = useState<any>(null);

  // Router state
  const getCurrentRoute = () => {
    const path = window.location.pathname || '/';
    if ((path === '/' || path === '') && window.location.hash.startsWith('#/')) {
      return window.location.hash.slice(1);
    }
    return path;
  };

  const [currentPath, setCurrentPath] = useState<string>(getCurrentRoute);

  // Keep state synchronized with browser URL
  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentPath(getCurrentRoute());
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    setCurrentPath(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load Data from Supabase / Local Storage
  const loadData = useCallback(async () => {
    try {
      const [prods, cats, bestIds] = await Promise.all([
        supabaseService.fetchProducts(),
        supabaseService.fetchCategories(),
        supabaseService.fetchBestSellerIds(),
      ]);
      setProducts(prods);
      setCategories(cats);
      if (bestIds && Array.isArray(bestIds) && bestIds.length > 0) {
        setBestSellerIds(bestIds);
      } else {
        // Fallback to local cache or sync
        setBestSellerIds(supabaseService.getLocalBestSellerIds());
      }
    } catch (err) {
      console.error('Error loading Supabase catalog data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Clean up any legacy unverified admin session key
    try {
      localStorage.removeItem('rich_pro_admin_session');
    } catch {
      // ignore storage errors
    }

    loadData();

    // Setup Supabase Realtime Subscription & Auth verification if Supabase is connected
    if (supabase && isSupabaseConfigured) {
      const channel = supabase
        .channel('rich_pro_realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          () => {
            supabaseService.fetchProducts().then(setProducts);
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'categories' },
          () => {
            supabaseService.fetchCategories().then(setCategories);
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'settings' },
          () => {
            supabaseService.fetchProducts().then(setProducts);
            supabaseService.fetchBestSellerIds().then((ids) => {
              if (ids.length > 0) setBestSellerIds(ids);
            });
          }
        )
        .subscribe();

      // Strictly verify Supabase Auth Session
      supabase.auth.getSession().then(({ data }) => {
        setAdminUser(data.session?.user ?? null);
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        setAdminUser(session?.user ?? null);
      });

      return () => {
        supabase.removeChannel(channel);
        authListener?.subscription.unsubscribe();
      };
    }
  }, [loadData]);

  // Route matching
  const renderCurrentView = () => {
    const cleanPath = (currentPath.split('?')[0] || '/').toLowerCase().replace(/\/+$/, '') || '/';

    // 1. Admin Route (/admin, /admin/, /Admin)
    if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
      return (
        <AdminPage
          products={products}
          categories={categories}
          bestSellerIds={bestSellerIds}
          isLoadingData={isLoading}
          onNavigate={navigate}
          onDataChanged={loadData}
          adminUser={adminUser}
          setAdminUser={setAdminUser}
        />
      );
    }

    // 2. Product Detail Route (/productos/:id)
    if (cleanPath.startsWith('/productos/')) {
      const productId = currentPath.replace(/^\/productos\//i, '').split('?')[0].replace(/\/+$/, '');
      return (
        <ProductDetailPage
          productId={productId}
          products={products}
          isLoading={isLoading}
          onNavigate={navigate}
        />
      );
    }

    // 3. Catalog Route (/productos)
    if (cleanPath === '/productos' || cleanPath.startsWith('/productos/')) {
      const urlParams = new URLSearchParams(window.location.search);
      const initialCat = urlParams.get('categoria') || '';
      return (
        <CatalogPage
          products={products}
          categories={categories}
          isLoading={isLoading}
          onNavigate={navigate}
          initialCategory={initialCat}
        />
      );
    }

    // 4. Categories Route (/categorias)
    if (cleanPath === '/categorias' || cleanPath.startsWith('/categorias/')) {
      return (
        <CategoriesPage
          categories={categories}
          products={products}
          isLoading={isLoading}
          onNavigate={navigate}
        />
      );
    }

    // 5. Default: Home Page (/)
    return (
      <HomePage
        products={products}
        categories={categories}
        bestSellerIds={bestSellerIds}
        isLoading={isLoading}
        onNavigate={navigate}
      />
    );
  };

  return (
    <ToastProvider>
      <CartProvider>
        <div className="min-h-screen flex flex-col bg-[#08080c] text-slate-100 font-sans selection:bg-violet-900/60 selection:text-violet-200">
          <Header
            currentRoute={currentPath}
            navigate={navigate}
            isAdminLoggedIn={Boolean(adminUser)}
          />

          <main className="flex-1">
            {renderCurrentView()}
          </main>

          <Footer
            navigate={navigate}
            isAdminLoggedIn={Boolean(adminUser)}
          />

          {/* Cart Drawer */}
          <CartDrawer
            products={products}
            onNavigateToCatalog={() => navigate('/productos')}
          />

          {/* Floating WhatsApp Action Trigger */}
          <WhatsAppFloatingButton />

          {/* PWA Floating Install Banner for Mobile */}
          <PWAInstallButton variant="banner" />

          {/* Offline Connectivity Notification */}
          <OfflineIndicator />
        </div>
      </CartProvider>
    </ToastProvider>
  );
}

