import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Heart,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Check,
  Tag,
  ArrowRight,
} from './Icons';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export function ProductDetailModal({ product, isOpen, onClose, onNavigate }) {
  const { addToCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'specs' | 'reviews'

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewsList, setReviewsList] = useState([]);

  useEffect(() => {
    if (product) {
      setSelectedImageIndex(0);
      setQuantity(1);
      setActiveTab('overview');
      setReviewsList(product.reviews || []);
    }
  }, [product]);

  // Lock background scroll when modal is active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const prodId = product._id || product.id;
  const isWishlisted = isInWishlist(prodId);
  const isOutOfStock = product.stock <= 0;

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'];

  const specifications = product.specifications instanceof Map
    ? Object.fromEntries(product.specifications)
    : product.specifications || {};

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setIsCartOpen(true);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onClose();
    if (onNavigate) {
      onNavigate('/checkout');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to submit a review', 'error');
      return;
    }
    if (!reviewComment.trim()) {
      showToast('Please write a review comment', 'error');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await api.addReview(prodId, {
        rating: reviewRating,
        comment: reviewComment,
      });
      if (res.success && res.data) {
        setReviewsList(res.data.reviews || []);
        setReviewComment('');
        showToast('Review submitted successfully!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to post review', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="product-modal-backdrop" onClick={onClose}>
      <div
        className="product-modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="modal-floating-close-btn"
          aria-label="Close product modal"
        >
          <X size={20} />
        </button>

        <div className="product-modal-grid">
          {/* Left Column: Image Gallery */}
          <div className="modal-gallery-column">
            <div className="modal-main-image-wrap">
              <img
                src={images[selectedImageIndex] || images[0]}
                alt={product.name}
                className="modal-main-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80';
                }}
              />
              {product.discount > 0 && (
                <span className="modal-discount-tag">
                  -{product.discount}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
              <div className="modal-thumbnails-row">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`modal-thumb-btn ${selectedImageIndex === idx ? 'active' : ''}`}
                    aria-label={`Select product image ${idx + 1}`}
                  >
                    <img src={imgUrl} alt="" className="modal-thumb-img" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Highlights */}
            <div className="modal-trust-badges">
              <div className="trust-item">
                <ShieldCheck size={18} className="trust-icon" />
                <span>2 Year Warranty</span>
              </div>
              <div className="trust-item">
                <Truck size={18} className="trust-icon" />
                <span>Express Delivery</span>
              </div>
              <div className="trust-item">
                <RotateCcw size={18} className="trust-icon" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="modal-info-column">
            {/* Category & Brand Header */}
            <div className="modal-header-meta">
              <span className="modal-cat-tag">
                <Tag size={12} />
                {product.category}
              </span>
              {product.brand && <span className="modal-brand-tag">{product.brand}</span>}
            </div>

            {/* Title */}
            <h2 className="modal-product-title">{product.name}</h2>

            {/* Rating & Stock row */}
            <div className="modal-rating-stock-row">
              <div className="modal-stars-wrap">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={16}
                    fill={s <= Math.round(product.rating || 4.5) ? '#fbbf24' : 'none'}
                    className={s <= Math.round(product.rating || 4.5) ? 'text-amber-400' : 'text-slate-600'}
                  />
                ))}
                <span className="modal-rating-num">{(product.rating || 4.5).toFixed(1)}</span>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="modal-reviews-link"
                >
                  ({reviewsList.length} reviews)
                </button>
              </div>

              <div
                className={`stock-badge ${isOutOfStock ? 'stock-out' : product.stock <= 5 ? 'stock-low' : 'stock-in'
                  }`}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : product.stock <= 5
                    ? `Only ${product.stock} left in stock!`
                    : `In Stock (${product.stock} units)`}
              </div>
            </div>

            {/* Price Box */}
            <div className="modal-price-box">
              <span className="modal-price-current">${Number(product.price).toFixed(2)}</span>
              {product.oldPrice > product.price && (
                <span className="modal-price-old">${Number(product.oldPrice).toFixed(2)}</span>
              )}
              {product.discount > 0 && (
                <span className="modal-save-pill">
                  Save ${(product.oldPrice - product.price).toFixed(2)}
                </span>
              )}
            </div>

            {/* Modal Tabs Navigation */}
            <div className="modal-tabs-nav">
              <button
                onClick={() => setActiveTab('overview')}
                className={`modal-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`modal-tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
              >
                Specifications
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`modal-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              >
                Reviews ({reviewsList.length})
              </button>
            </div>

            {/* Tab Contents */}
            <div className="modal-tab-body">
              {activeTab === 'overview' && (
                <div className="tab-overview-content">
                  <p className="modal-description">{product.description}</p>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="tab-specs-content">
                  {Object.keys(specifications).length > 0 ? (
                    <table className="specs-table">
                      <tbody>
                        {Object.entries(specifications).map(([key, val]) => (
                          <tr key={key}>
                            <td className="spec-key">{key}</td>
                            <td className="spec-val">{String(val)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="empty-text">No technical specifications provided for this item.</p>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="tab-reviews-content">
                  {/* Reviews list */}
                  <div className="reviews-scroll-list">
                    {reviewsList.length > 0 ? (
                      reviewsList.map((rev, index) => (
                        <div key={index} className="review-card-item">
                          <div className="review-head">
                            <span className="reviewer-name">{rev.name}</span>
                            <div className="review-stars">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={13}
                                  fill={star <= rev.rating ? '#fbbf24' : 'none'}
                                  className={star <= rev.rating ? 'text-amber-400' : 'text-slate-600'}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="review-comment">{rev.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="empty-text">No reviews yet. Be the first to review this product!</p>
                    )}
                  </div>

                  {/* Add Review Form */}
                  <form onSubmit={handleReviewSubmit} className="add-review-form">
                    <p className="review-form-title">Write a Review</p>
                    <div className="rating-select-row">
                      <span>Your Rating:</span>
                      <div className="star-rating-select">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            type="button"
                            key={num}
                            onClick={() => setReviewRating(num)}
                            className="star-btn"
                          >
                            <Star
                              size={18}
                              fill={num <= reviewRating ? '#fbbf24' : 'none'}
                              className={num <= reviewRating ? 'text-amber-400' : 'text-slate-600'}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      placeholder={
                        isAuthenticated
                          ? 'Share your experience with this product...'
                          : 'Please login to submit a verified product review.'
                      }
                      disabled={!isAuthenticated}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={2}
                      className="form-input form-textarea review-textarea"
                    />

                    <button
                      type="submit"
                      disabled={isSubmittingReview || !isAuthenticated}
                      className="btn btn-primary btn-sm mt-2"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Quantity and Action Buttons */}
            <div className="modal-actions-box">
              {/* Quantity selector */}
              <div className="modal-quantity-row">
                <span className="qty-label">Quantity:</span>
                <div className="modal-qty-control">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="qty-btn"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="qty-val">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock || isOutOfStock}
                    className="qty-btn"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`modal-wishlist-btn ${isWishlisted ? 'active' : ''}`}
                  title={isWishlisted ? 'In Wishlist' : 'Add to Wishlist'}
                >
                  <Heart size={18} fill={isWishlisted ? '#f43f5e' : 'none'} />
                  <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>

              {/* Add to Cart & Buy Now */}
              <div className="modal-cta-buttons">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn btn-secondary modal-cart-cta"
                >
                  <ShoppingCart size={18} />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="btn btn-primary modal-buy-cta"
                >
                  <span>Buy Now</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
