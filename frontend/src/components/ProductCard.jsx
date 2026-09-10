import React from 'react';
import { Star, Heart, ShoppingCart, Tag, Eye } from './Icons';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export function ProductCard({ product, onSelectProduct }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const prodId = product._id || product.id;
  const isWishlisted = isInWishlist(prodId);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const mainImage =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images[0]
      : product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

  const handleCardClick = (e) => {
    // Don't trigger modal if user clicks on cart or wishlist button
    if (e.target.closest('.card-btn-action') || e.target.closest('.wishlist-toggle-btn')) {
      return;
    }
    if (onSelectProduct) {
      onSelectProduct(product);
    }
  };

  return (
    <article
      className="nova-product-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      id={`product-${prodId}`}
    >
      {/* Card Image Wrapper */}
      <div className="card-image-box">
        <img
          src={mainImage}
          alt={product.name}
          className="card-img"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
          }}
        />

        {/* Badges Overlay */}
        <div className="card-badges-container">
          <span className="card-category-badge">
            <Tag size={11} />
            {product.category || 'General'}
          </span>

          {product.discount > 0 && (
            <span className="card-discount-badge">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`wishlist-toggle-btn ${isWishlisted ? 'active' : ''}`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-label="Toggle wishlist"
        >
          <Heart size={16} fill={isWishlisted ? '#f43f5e' : 'none'} />
        </button>

        {/* Quick View Floating Hint */}
        <div className="quick-view-overlay">
          <Eye size={15} />
          <span>Quick View</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="card-info-box">
        {/* Rating and Stock */}
        <div className="card-meta">
          <div className="card-rating">
            <Star size={13} fill="#fbbf24" className="text-amber-400" />
            <span className="rating-val">{(product.rating || 4.5).toFixed(1)}</span>
            <span className="reviews-count">({product.numReviews || (product.reviews ? product.reviews.length : 0)})</span>
          </div>

          <span
            className={`stock-badge ${isOutOfStock ? 'stock-out' : isLowStock ? 'stock-low' : 'stock-in'
              }`}
          >
            {isOutOfStock ? 'Sold Out' : isLowStock ? `${product.stock} left` : 'In Stock'}
          </span>
        </div>

        {/* Brand */}
        {product.brand && <p className="card-brand">{product.brand}</p>}

        {/* Title */}
        <h3 className="card-product-name" title={product.name}>
          {product.name}
        </h3>

        {/* Footer: Price & Add to Cart */}
        <div className="card-bottom-row">
          <div className="price-tag-wrap">
            <span className="price-main">${Number(product.price).toFixed(2)}</span>
            {product.oldPrice > product.price && (
              <span className="price-old">${Number(product.oldPrice).toFixed(2)}</span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            disabled={isOutOfStock}
            className={`card-btn-action ${isOutOfStock ? 'disabled' : ''}`}
            title="Add to cart"
            aria-label="Add to cart"
          >
            <ShoppingCart size={15} />
            <span className="btn-label">Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
