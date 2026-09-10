import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Tag } from '../components/Icons';
import { api } from '../services/api';

export function CategoriesPage({ onNavigate }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      setLoading(true);
      try {
        const res = await api.getCategories();
        if (res.success && Array.isArray(res.data)) { 
          setCategories(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  return (
    <div className="categories-page-wrapper">
      <div className="page-header-banner">
        <span className="page-eyebrow">BROWSE COLLECTIONS</span>
        <h1 className="page-title">Curated Categories</h1>
        <p className="page-subtitle">
          Explore expertly categorized flagship audio, mechanical peripherals, artisan leather, and home tech.
        </p>
      </div>

      <div className="categories-full-grid">
        {categories.map((cat) => (
          <div
            key={cat._id || cat.name}
            onClick={() => onNavigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
            className="category-card-large"
            role="button"
            tabIndex={0}
          >
            <div className="cat-img-wrap">
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80'}
                alt={cat.name}
                className="cat-img"
              />
            </div>
            <div className="cat-card-body">
              <div className="cat-badge-small">
                <Tag size={12} />
                <span>Collection</span>
              </div>
              <h3 className="cat-name">{cat.name}</h3>
              <p className="cat-desc">{cat.description || 'Explore premium products in this curated collection.'}</p>
              <div className="cat-action-link">
                <span>View Products</span>
                <ArrowRight size={16} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
