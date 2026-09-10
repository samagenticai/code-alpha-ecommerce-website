import React, { useState, useEffect } from 'react';
import { Search, Filter, X, SlidersHorizontal, ShoppingBag, Star, RefreshCw } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { api } from '../services/api';

export function ShopPage({ initialCategory = 'All', onSelectProduct }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  // Mobile filters drawer
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.getCategories();
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch filtered products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        minPrice: minPrice !== '' ? minPrice : undefined,
        maxPrice: maxPrice !== '' ? maxPrice : undefined,
        rating: minRating !== '' ? minRating : undefined,
        inStock: inStockOnly ? 'true' : undefined,
        sortBy,
      };

      const res = await api.getProducts(params);
      if (res.success && Array.isArray(res.data)) {
        setProducts(res.data);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, inStockOnly, minRating]);

  // Debounced search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleApplyPriceFilter = () => {
    fetchProducts();
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setInStockOnly(false);
    setSortBy('newest');
  };

  const activeFiltersCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (search.trim() ? 1 : 0) +
    (minPrice !== '' || maxPrice !== '' ? 1 : 0) +
    (minRating !== '' ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  return (
    <div className="shop-page-wrapper">
      {/* Shop Header & Search */}
      <div className="shop-header-banner">
        <div className="shop-header-content">
          <h1 className="shop-page-title">Curated Catalog</h1>
          <p className="shop-page-subtitle">
            Explore premium hardware, audiophile acoustics, handcrafted leather, and precision lifestyle pieces.
          </p>

          <form onSubmit={handleSearchSubmit} className="shop-search-form">
            <Search size={18} className="shop-search-icon" />
            <input
              type="text"
              placeholder="Search products by title, description, or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="shop-search-input"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  fetchProducts();
                }}
                className="clear-search-btn"
              >
                <X size={14} />
              </button>
            )}
            <button type="submit" className="btn btn-primary shop-search-submit">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="shop-layout-container">
        {/* Left Sidebar Filters (Desktop) */}
        <aside className="shop-sidebar desktop-only">
          <div className="sidebar-sticky-box">
            <div className="sidebar-header">
              <div className="sidebar-title-wrap">
                <SlidersHorizontal size={18} />
                <h3 className="sidebar-title">Filters</h3>
              </div>
              {activeFiltersCount > 0 && (
                <button onClick={handleClearFilters} className="clear-filters-btn">
                  Reset
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="filter-group">
              <h4 className="filter-group-title">Categories</h4>
              <div className="filter-categories-list">
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`filter-cat-btn ${selectedCategory === 'All' ? 'active' : ''}`}
                >
                  <span>All Products</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id || cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`filter-cat-btn ${selectedCategory === cat.name ? 'active' : ''}`}
                  >
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="filter-group">
              <h4 className="filter-group-title">Price Range ($)</h4>
              <div className="price-inputs-row">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="form-input price-input"
                  min="0"
                />
                <span className="price-dash">—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="form-input price-input"
                  min="0"
                />
              </div>
              <button
                onClick={handleApplyPriceFilter}
                className="btn btn-secondary btn-sm w-full mt-2"
              >
                Apply Price
              </button>
            </div>

            {/* Minimum Rating */}
            <div className="filter-group">
              <h4 className="filter-group-title">Customer Rating</h4>
              <div className="rating-filter-options">
                {[
                  { label: '4.5 ★ & Above', val: '4.5' },
                  { label: '4.0 ★ & Above', val: '4.0' },
                  { label: 'All Ratings', val: '' },
                ].map((item) => (
                  <label key={item.val} className="rating-radio-label">
                    <input
                      type="radio"
                      name="rating-filter"
                      checked={minRating === item.val}
                      onChange={() => setMinRating(item.val)}
                      className="radio-input"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* In Stock Only Toggle */}
            <div className="filter-group">
              <label className="toggle-checkbox-label">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="checkbox-input"
                />
                <span>In-Stock Items Only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Right Product Grid Area */}
        <div className="shop-grid-area">
          {/* Controls Bar */}
          <div className="shop-controls-bar">
            <div className="shop-count-meta">
              <span className="products-count-number">
                Showing <strong>{products.length}</strong> items
              </span>
              {selectedCategory !== 'All' && (
                <span className="active-cat-badge">in {selectedCategory}</span>
              )}
            </div>

            <div className="shop-sort-controls">
              {/* Mobile Filter Toggle Button */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="btn btn-secondary mobile-only filter-toggle-btn"
              >
                <Filter size={16} />
                <span>Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}</span>
              </button>

              <label className="sort-label desktop-only" htmlFor="shop-sort">
                Sort by:
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Active Filter Badges */}
          {activeFiltersCount > 0 && (
            <div className="active-filter-pills">
              {selectedCategory !== 'All' && (
                <span className="filter-pill">
                  Category: {selectedCategory}
                  <button onClick={() => setSelectedCategory('All')} aria-label="Remove category filter"><X size={14} /></button>
                </span>
              )}
              {search && (
                <span className="filter-pill">
                  Search: "{search}"
                  <button
                    onClick={() => {
                      setSearch('');
                      fetchProducts();
                    }}
                  >
                    <X size={14} />
                  </button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="filter-pill">
                  Price: ${minPrice || 0} - ${maxPrice || '∞'}
                  <button
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                      fetchProducts();
                    }}
                  >
                    <X size={14} />
                  </button>
                </span>
              )}
              {minRating && (
                <span className="filter-pill">
                  Rating: {minRating}+
                  <button onClick={() => setMinRating('')} aria-label="Remove rating filter"><X size={14} /></button>
                </span>
              )}
              {inStockOnly && (
                <span className="filter-pill">
                  In Stock Only
                  <button onClick={() => setInStockOnly(false)} aria-label="Remove stock filter"><X size={14} /></button>
                </span>
              )}
              <button onClick={handleClearFilters} className="clear-all-text-btn">
                Clear all filters
              </button>
            </div>
          )}

          {/* Product Cards Grid */}
          {loading ? (
            <ProductGridSkeleton count={9} />
          ) : products.length > 0 ? (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          ) : (
            <div className="empty-catalog-state">
              <ShoppingBag size={48} className="empty-state-icon" />
              <h3>No products matched your criteria</h3>
              <p>Try adjusting your search terms, price filters, or category selection.</p>
              <button onClick={handleClearFilters} className="btn btn-primary mt-3">
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Slide-over */}
      {mobileFilterOpen && (
        <div className="modal-backdrop mobile-only" onClick={() => setMobileFilterOpen(false)}>
          <div className="mobile-filter-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="filter-drawer-header">
              <h3>Filter Products</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="modal-close-btn">
                <X size={20} />
              </button>
            </div>

            <div className="filter-drawer-body">
              {/* Category */}
              <div className="filter-group">
                <h4 className="filter-group-title">Category</h4>
                <div className="mobile-cat-pills">
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className={`category-pill ${selectedCategory === 'All' ? 'active' : ''}`}
                  >
                    All
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c._id || c.name}
                      onClick={() => setSelectedCategory(c.name)}
                      className={`category-pill ${selectedCategory === c.name ? 'active' : ''}`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="filter-group">
                <h4 className="filter-group-title">Price Range ($)</h4>
                <div className="price-inputs-row">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="form-input"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              {/* In Stock */}
              <div className="filter-group">
                <label className="toggle-checkbox-label">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  <span>In Stock Only</span>
                </label>
              </div>
            </div>

            <div className="filter-drawer-footer">
              <button onClick={handleClearFilters} className="btn btn-secondary">
                Reset
              </button>
              <button
                onClick={() => {
                  fetchProducts();
                  setMobileFilterOpen(false);
                }}
                className="btn btn-primary"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
