import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from '../components/Icons';
import { useCart } from '../context/CartContext';

export function CartPage({ onNavigate }) {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discount,
    shippingFee,
    totalPrice,
    totalItems,
  } = useCart();

  return (
    <div className="cart-page-wrapper">
      <div className="page-header-banner cart-page-header">
        <span className="page-eyebrow">YOUR SELECTION</span>
        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">Review your items before heading to checkout.</p>
      </div>

      {cartItems.length === 0 ? (
        <section className="cart-page-empty empty-catalog-state">
          <div className="cart-empty-icon-wrap"><ShoppingBag size={42} /></div>
          <h3>Your cart is empty</h3>
          <p>Add something considered to your collection and it will appear here.</p>
          <button onClick={() => onNavigate('/shop')} className="btn btn-primary mt-4">
            Browse Shop <ArrowRight size={17} />
          </button>
        </section>
      ) : (
        <div className="cart-page-layout">
          <section className="cart-page-items">
            <div className="cart-page-items-header">
              <h2>{totalItems} {totalItems === 1 ? 'item' : 'items'}</h2>
              <button type="button" onClick={clearCart} className="clear-cart-link">Clear cart</button>
            </div>
            {cartItems.map(({ product, quantity }) => {
              const productId = product._id || product.id;
              const image = Array.isArray(product.images) && product.images.length > 0
                ? product.images[0]
                : product.image;
              return (
                <article className="cart-page-item" key={productId}>
                  <img src={image} alt={product.name} className="cart-page-item-image" />
                  <div className="cart-page-item-info">
                    <span className="cart-item-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>${Number(product.price).toFixed(2)} each</p>
                  </div>
                  <div className="cart-page-item-controls">
                    <div className="quantity-controls">
                      <button type="button" className="qty-btn" onClick={() => updateQuantity(productId, quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                      <span className="qty-number">{quantity}</span>
                      <button type="button" className="qty-btn" onClick={() => updateQuantity(productId, quantity + 1)} disabled={quantity >= product.stock} aria-label="Increase quantity"><Plus size={14} /></button>
                    </div>
                    <strong>${(Number(product.price) * quantity).toFixed(2)}</strong>
                    <button type="button" className="remove-cart-item-btn" onClick={() => removeFromCart(productId)} title="Remove item" aria-label={`Remove ${product.name}`}><Trash2 size={16} /></button>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className="cart-page-summary">
            <h2>Order Summary</h2>
            <div className="summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="summary-row cart-discount-row"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
            <div className="summary-row"><span>Delivery</span><span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span></div>
            <div className="summary-row total-row"><strong>Total</strong><strong className="grand-total">${totalPrice.toFixed(2)}</strong></div>
            <button type="button" className="btn btn-primary cart-page-checkout" onClick={() => onNavigate('/checkout')}>
              Checkout <ArrowRight size={18} />
            </button>
            <button type="button" className="btn btn-secondary cart-page-continue" onClick={() => onNavigate('/shop')}>Continue shopping</button>
          </aside>
        </div>
      )}
    </div>
  );
}
