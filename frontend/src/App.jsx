import React, { useState, useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CartPage } from './pages/CartPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLayout } from './pages/admin/AdminLayout';

import './App.css';

function MainApp() {
  const { user, isAdmin, isLoading } = useAuth();

  // Navigation route state
  const [currentPath, setCurrentPath] = useState(() => {
    return window.location.pathname || '/';
  });

  // Query parameter state (e.g. ?category=Electronics)
  const [queryParams, setQueryParams] = useState(() => {
    return new URLSearchParams(window.location.search);
  });

  // Same-Page Product Detail Modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Sync route on popstate (browser back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setQueryParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Custom navigate function
  const navigate = (pathWithQuery) => {
    const [path, search] = pathWithQuery.split('?');
    window.history.pushState({}, '', pathWithQuery);
    setCurrentPath(path || '/');
    setQueryParams(new URLSearchParams(search ? `?${search}` : ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Same-Page Product Detail Modal
  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedProduct(null);
  };

  // Page Routing Logic
  const renderCurrentPage = () => {
    const path = currentPath.toLowerCase();

    // Legacy admin links now resolve inside the authenticated account area.
    if (path.startsWith('/admin')) {
      if (isLoading) return null;
      return user && isAdmin
        ? <AdminLayout onNavigate={navigate} initialTab="dashboard" />
        : <UnauthorizedPage onNavigate={navigate} />;
    }

    if (path.startsWith('/profile/')) {
      if (isLoading) {
        return (
          <div className="empty-catalog-state my-20">
            <h3>Loading your account...</h3>
          </div>
        );
      }
      const section = path.split('/')[2];
      const customerSections = {
        orders: <OrdersPage onNavigate={navigate} />,
        wishlist: <WishlistPage onNavigate={navigate} onSelectProduct={handleSelectProduct} />,
        settings: <ProfilePage onNavigate={navigate} />,
      };
      if (!isAdmin) return customerSections[section] || <UnauthorizedPage onNavigate={navigate} />;
      const tabMap = {
        dashboard: 'dashboard',
        store: 'dashboard',
        products: 'products',
        'manage-orders': 'orders',
        users: 'users',
        categories: 'categories',
        reviews: 'reviews',
        'store-settings': 'store-settings',
      };
      return <AdminLayout onNavigate={navigate} initialTab={tabMap[section] || 'dashboard'} openProduct={queryParams.get('add') === '1'} />;
    }

    // 2. Customer & Storefront Routes
    switch (path) {
      case '/':
        return (
          <HomePage
            onNavigate={navigate}
            onSelectProduct={handleSelectProduct}
          />
        );

      case '/shop':
        return (
          <ShopPage
            initialCategory={queryParams.get('category') || 'All'}
            onSelectProduct={handleSelectProduct}
          />
        );

      case '/categories':
        return <CategoriesPage onNavigate={navigate} />;

      case '/about':
        return <AboutPage onNavigate={navigate} />;

      case '/login':
        return <LoginPage onNavigate={navigate} />;

      case '/register':
        return <RegisterPage onNavigate={navigate} />;

      case '/profile':
        if (isLoading) return <div className="empty-catalog-state my-20"><h3>Loading your account...</h3></div>;
        return isAdmin ? <AdminLayout onNavigate={navigate} initialTab="dashboard" /> : <ProfilePage onNavigate={navigate} />;

      case '/orders':
        return <OrdersPage onNavigate={navigate} />;

      case '/wishlist':
        return (
          <WishlistPage
            onNavigate={navigate}
            onSelectProduct={handleSelectProduct}
          />
        );

      case '/checkout':
        return <CheckoutPage onNavigate={navigate} />;

      case '/cart':
        return <CartPage onNavigate={navigate} />;

      case '/unauthorized':
        return <UnauthorizedPage onNavigate={navigate} />;

      default:
        return <NotFoundPage onNavigate={navigate} />;
    }
  };

  return (
    <div className="novacart-app-root">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      {/* Main Routed Page Content */}
      <div key={currentPath} className="customer-page-container">
        {renderCurrentPage()}
      </div>

      <Footer onNavigate={navigate} />

      {/* Global Slide-over Cart Drawer */}
      <CartDrawer onNavigate={navigate} />

      {/* Global Same-Page Product Detail Modal / Overlay */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        onNavigate={navigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <MainApp />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
