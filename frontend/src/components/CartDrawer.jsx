import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight } from './Icons';
import { useCart } from '../context/CartContext';

export function CartDrawer({ onNavigate }) {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discount,
    shippingFee,
    totalPrice,
    totalItems,
  } = useCart();

  if (!isCartOpen) return null;

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    if (onNavigate) {
      onNavigate('/checkout');
    }
  };

  return (
    <div className="cart-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        {/* Cart Header */}
        <div className="cart-header">
          <div className="cart-title-wrap">
            <ShoppingBag size={22} className="cart-header-icon" />
            <h2 className="cart-title">Your Cart</h2>
            <span className="cart-count-badge">{totalItems} items</span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="modal-close-btn"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart Body */}
        <div className="cart-body">
          {cartItems.length === 0 ? (
            <div className="cart-empty-state">
              <div className="cart-empty-icon-wrap">
                <ShoppingBag size={44} className="empty-cart-icon" />
              </div>
              <h3>Your cart is empty</h3>
              <p>Your cart is waiting for something great.</p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  if (onNavigate) onNavigate('/shop');
                }}
                className="btn btn-primary mt-4"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map(({ product, quantity }) => {
                const prodId = product._id || product.id;
                const img =
                  Array.isArray(product.images) && product.images.length > 0
                    ? product.images[0]
                    : product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

                return (
                  <div key={prodId} className="cart-item">
                    <img src={img} alt={product.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <h4 className="cart-item-title">{product.name}</h4>
                      <span className="cart-item-category">{product.category}</span>
                      <span className="cart-item-price">
                        ${(product.price * quantity).toFixed(2)}
                        <span className="cart-single-price"> (${Number(product.price).toFixed(2)} each)</span>
                      </span>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-controls">
                        <button
                          onClick={() => updateQuantity(prodId, quantity - 1)}
                          className="qty-btn"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="qty-number">{quantity}</span>
                        <button
                          onClick={() => updateQuantity(prodId, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="qty-btn"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(prodId)}
                        className="remove-cart-item-btn"
                        title="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart Footer */}
        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row text-emerald-400">
                  <span>Special Discount (10%)</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="summary-row total-row">
                <span>Total</span>
                <span className="grand-total">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button onClick={handleCheckoutClick} className="btn btn-primary checkout-btn">
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>

            <button onClick={clearCart} className="clear-cart-link">
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
