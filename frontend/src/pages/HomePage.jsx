import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Truck, RotateCcw, Award, Tag, ShoppingBag } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { api } from '../services/api';

export function HomePage({ onNavigate, onSelectProduct }) {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          api.getFeaturedProducts().catch(() => ({ data: [] })),
          api.getCategories().catch(() => ({ data: [] })),
        ]);

        if (prodRes.success && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
          setFeaturedProducts(prodRes.data);
        } else {
          // Fallback to general products
          const generalRes = await api.getProducts({ limit: 8 }).catch(() => ({ data: [] }));
          if (generalRes.success && Array.isArray(generalRes.data)) {
            setFeaturedProducts(generalRes.data.slice(0, 8));
          }
        }

        if (catRes.success && Array.isArray(catRes.data)) {
          setCategories(catRes.data);
        }
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="home-page-wrapper">
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="hero-ambient-glow"></div>
        <div className="hero-container">
          <div className="hero-text-content">
            <div className="hero-badge">
              <Sparkles size={14} className="text-indigo-400" />
              <span>Next-Generation E-Commerce Experience</span>
            </div>

            <h1 className="hero-main-title">
              Elevate Your Lifestyle with <span className="text-gradient">NovaCart</span>
            </h1>

            <p className="hero-subtitle">
              Discover a handpicked collection of flagship audiophile sound, mechanical workstations, artisan timepieces, and luxury daily essentials.
            </p>

            <div className="hero-cta-group">
              <button
                onClick={() => onNavigate('/shop')}
                className="btn btn-primary hero-btn"
              >
                <span>Shop Catalog</span>
                <ArrowRight size={18} />
              </button>

              <button
                onClick={() => onNavigate('/categories')}
                className="btn btn-secondary hero-btn"
              >
                <span>Explore Categories</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="hero-metrics-row">
              <div className="metric-box">
                <span className="metric-value">100%</span>
                <span className="metric-desc">Authentic Products</span>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-box">
                <span className="metric-value">4.9 ★</span>
                <span className="metric-desc">Customer Rating</span>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-box">
                <span className="metric-value">2-Year</span>
                <span className="metric-desc">Full Warranty</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="hero-visual-wrapper">
            <div className="hero-glass-card">
              <div className="hero-product-preview">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
                  alt="Featured Headphones"
                  className="hero-card-img"
                />
                <div className="hero-floating-tag">
                  <span className="hero-floating-title">AcoustiQ Apex ANC</span>
                  <span className="hero-floating-price">$279.99</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED CATEGORIES */}
      <section className="home-section categories-section">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Explore Collections</span>
            <h2 className="section-title">Featured Categories</h2>
          </div>
          <button
            onClick={() => onNavigate('/categories')}
            className="section-view-all-btn"
          >
            <span>View All</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="categories-grid">
          {categories.slice(0, 6).map((cat) => (
            <div
              key={cat._id || cat.name}
              onClick={() => onNavigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
              className="category-card"
              role="button"
              tabIndex={0}
            >
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80'}
                alt={cat.name}
                className="category-card-img"
              />
              <div className="category-card-overlay">
                <h3 className="category-card-name">{cat.name}</h3>
                <p className="category-card-desc">{cat.description || 'Explore products'}</p>
                <span className="category-card-action">
                  <span>Browse</span>
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER */}
      <section className="promo-banner-section">
        <div className="promo-banner-box">
          <div className="promo-banner-content">
            <span className="promo-tag">LIMITED TIME OFFER</span>
            <h2 className="promo-heading">Upgrade Your Everyday</h2>
            <p className="promo-desc">
              Get an instant 10% discount on all orders over $300 + Free Worldwide Express Shipping on orders above $150.
            </p>
            <button
              onClick={() => onNavigate('/shop')}
              className="btn btn-primary"
            >
              <span>Claim Offer Now</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS (FROM MONGODB) */}
      <section className="home-section products-section">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Curated Flagships</span>
            <h2 className="section-title">Trending & Featured Products</h2>
          </div>
          <button
            onClick={() => onNavigate('/shop')}
            className="section-view-all-btn"
          >
            <span>Explore Entire Shop</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : featuredProducts.length > 0 ? (
          <div className="products-grid">
            {featuredProducts.map((prod) => (
              <ProductCard
                key={prod._id || prod.id}
                product={prod}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="empty-catalog-state">
            <ShoppingBag size={44} className="empty-state-icon" />
            <h3>No products found</h3>
            <p>Database is empty. You can seed sample data from the admin panel.</p>
          </div>
        )}
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="why-choose-section">
        <div className="section-header text-center center-header">
          <span className="section-eyebrow">The NovaCart Standard</span>
          <h2 className="section-title">Why Enthusiasts Choose Us</h2>
        </div>

        <div className="why-choose-grid">
          <div className="why-card">
            <div className="why-icon-box">
              <Truck size={28} />
            </div>
            <h3 className="why-title">Swift Global Logistics</h3>
            <p className="why-text">
              Real-time trackable international courier deliveries with robust protective packaging.
            </p>
          </div>

          <div className="why-card">
            <div className="why-icon-box">
              <ShieldCheck size={28} />
            </div>
            <h3 className="why-title">Direct Manufacturer Guarantee</h3>
            <p className="why-text">
              100% genuine components sourced directly with full 24-month comprehensive coverage.
            </p>
          </div>

          <div className="why-card">
            <div className="why-icon-box">
              <Award size={28} />
            </div>
            <h3 className="why-title">Curated Tech Standard</h3>
            <p className="why-text">
              Every gadget undergoes internal latency, build quality, and acoustic frequency testing.
            </p>
          </div>

          <div className="why-card">
            <div className="why-icon-box">
              <RotateCcw size={28} />
            </div>
            <h3 className="why-title">Frictionless 30-Day Returns</h3>
            <p className="why-text">
              Not completely satisfied? Initiate a return in 2 clicks with prepaid courier pickups.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
