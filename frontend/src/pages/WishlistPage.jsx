import React from 'react';
import { Heart, ShoppingCart, Trash2, ArrowRight } from '../components/Icons';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export function WishlistPage({ onNavigate, onSelectProduct }) {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    removeFromWishlist(product._id || product.id);
  };

  return (
    <div className="wishlist-page-wrapper">
      <div className="page-header-banner">
        <span className="page-eyebrow">SAVED FOR LATER</span>
        <h1 className="page-title">My Wishlist</h1>
        <p className="page-subtitle">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved in your personal collection.
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="empty-catalog-state my-12">
          <div className="cart-empty-icon-wrap">
            <Heart size={44} className="text-slate-500" />
          </div>
          <h3>Your wishlist is empty.</h3>
          <p>Explore our catalog to find your favorite audio, tech, and lifestyle essentials.</p>
          <button onClick={() => onNavigate('/shop')} className="btn btn-primary mt-4">
            <span>Explore Catalog</span>
            <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div className="products-grid wishlist-grid">
          {wishlistItems.map((product) => {
            const prodId = product._id || product.id;
            const img =
              Array.isArray(product.images) && product.images.length > 0
                ? product.images[0]
                : product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

            return (
              <div key={prodId} className="wishlist-card">
                <div
                  className="wishlist-img-box"
                  onClick={() => onSelectProduct && onSelectProduct(product)}
                >
                  <img src={img} alt={product.name} className="wishlist-img" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromWishlist(prodId);
                    }}
                    className="wishlist-remove-btn"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="wishlist-body">
                  <span className="wishlist-category">{product.category}</span>
                  <h3
                    className="wishlist-name"
                    onClick={() => onSelectProduct && onSelectProduct(product)}
                  >
                    {product.name}
                  </h3>
                  <div className="wishlist-price-row">
                    <span className="wishlist-price">${Number(product.price).toFixed(2)}</span>
                    <span className={`stock-pill ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                      {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  <button
                    onClick={() => handleMoveToCart(product)}
                    disabled={product.stock <= 0}
                    className="btn btn-primary w-full mt-3"
                  >
                    <ShoppingCart size={16} />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
