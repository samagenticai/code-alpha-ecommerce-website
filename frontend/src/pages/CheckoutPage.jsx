import React, { useState } from 'react';
import { ShoppingBag, ShieldCheck, CreditCard, Truck, Check, ArrowRight } from '../components/Icons';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export function CheckoutPage({ onNavigate }) {
  const { cartItems, subtotal, discount, shippingFee, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user ? user.name : '',
    email: user ? user.email : '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Pakistan',
  });

  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [demoCardNumber, setDemoCardNumber] = useState('4242 •••• •••• 4242');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="empty-catalog-state my-12">
        <ShoppingBag size={48} className="empty-state-icon" />
        <h3>Your Cart is Empty</h3>
        <p>Please add products to your cart before proceeding to checkout.</p>
        <button onClick={() => onNavigate('/shop')} className="btn btn-primary mt-4">
          Browse Catalog
        </button>
      </div>
    );
  }

  const handleChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
    setError('');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      showToast('Please log in to finalize your order', 'error');
      onNavigate('/login');
      return;
    }

    const { fullName, phone, address, city, postalCode } = shippingAddress;
    if (!fullName || !phone || !address || !city || !postalCode) {
      setError('Please fill in all required shipping address fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        orderItems: cartItems.map((item) => ({
          product: item.product._id || item.product.id,
          name: item.product.name,
          image:
            Array.isArray(item.product.images) && item.product.images.length > 0
              ? item.product.images[0]
              : item.product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
          price: item.product.price,
          quantity: item.quantity,
        })),
        shippingAddress,
        paymentMethod,
        subtotal,
        discount,
        shippingFee,
        totalPrice,
      };

      const res = await api.createOrder(orderPayload);
      if (res.success) {
        clearCart();
        showToast('🎉 Order placed successfully! Thank you for shopping with NovaCart.');
        onNavigate('/orders');
      }
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
      showToast(err.message || 'Order failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="checkout-page-wrapper">
      <div className="page-header-banner">
        <span className="page-eyebrow">ORDER FINALIZATION</span>
        <h1 className="page-title">Secure Checkout</h1>
        <p className="page-subtitle">Complete your delivery and payment details to place your order.</p>
      </div>

      <div className="checkout-layout-grid">
        {/* Left Column: Delivery & Payment Details */}
        <div className="checkout-form-column">
          {error && <div className="error-banner mb-4">{error}</div>}

          <form onSubmit={handlePlaceOrder} id="checkout-form">
            {/* 1. Shipping Details */}
            <div className="checkout-card mb-6">
              <h3 className="checkout-section-title">
                <Truck size={20} className="text-indigo-400" />
                <span>1. Delivery Destination</span>
              </h3>

              <div className="form-group mt-4">
                <label className="form-label" htmlFor="fullName">Full Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={shippingAddress.fullName}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="sarah@example.com"
                    value={shippingAddress.email}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">Phone Number *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+92 300 1234567"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="address">Street Address / House / Flat *</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Apartment 4B, Gulberg Expressway"
                  value={shippingAddress.address}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="city">City *</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Islamabad / Lahore"
                    value={shippingAddress.city}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="postalCode">Postal Code *</label>
                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    placeholder="44000"
                    value={shippingAddress.postalCode}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>
            </div>

            {/* 2. Payment Method */}
            <div className="checkout-card mb-6">
              <h3 className="checkout-section-title">
                <ShieldCheck size={20} className="text-emerald-400" />
                <span>2. Payment Option</span>
              </h3>

              <div className="payment-options-grid mt-4">
                <label
                  className={`payment-choice-card ${
                    paymentMethod === 'Cash on Delivery' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash on Delivery"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="payment-choice-body">
                    <Truck size={22} className="payment-icon" />
                    <div>
                      <span className="payment-choice-title">Cash on Delivery (COD)</span>
                      <span className="payment-choice-desc">Pay upon receiving package at doorstep</span>
                    </div>
                  </div>
                </label>

                <label
                  className={`payment-choice-card ${
                    paymentMethod === 'Demo Online Payment' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Demo Online Payment"
                    checked={paymentMethod === 'Demo Online Payment'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="payment-choice-body">
                    <CreditCard size={22} className="payment-icon" />
                    <div>
                      <span className="payment-choice-title">Demo Online Card Payment</span>
                      <span className="payment-choice-desc">Simulate card authorization (Academic test)</span>
                    </div>
                  </div>
                </label>
              </div>

              {paymentMethod === 'Demo Online Payment' && (
                <div className="demo-card-form mt-4">
                  <div className="form-group">
                    <label className="form-label">Simulated Card Number</label>
                    <input
                      type="text"
                      value={demoCardNumber}
                      onChange={(e) => setDemoCardNumber(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    * Academic simulation mode: Card will be authorized immediately without real banking charges.
                  </p>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary */}
        <div className="checkout-summary-column">
          <div className="summary-sticky-card">
            <h3 className="summary-title">Order Summary</h3>

            {/* Items list preview */}
            <div className="summary-items-list">
              {cartItems.map(({ product, quantity }) => {
                const img =
                  Array.isArray(product.images) && product.images.length > 0
                    ? product.images[0]
                    : product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

                return (
                  <div key={product._id || product.id} className="summary-item-row">
                    <img src={img} alt={product.name} className="summary-item-thumb" />
                    <div className="summary-item-info">
                      <span className="summary-item-name">{product.name}</span>
                      <span className="summary-item-qty">Qty: {quantity}</span>
                    </div>
                    <span className="summary-item-price">
                      ${(product.price * quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="summary-totals-block">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row text-emerald-400">
                  <span>Volume Discount (10%)</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="summary-row total-row">
                <span>Total Due</span>
                <span className="grand-total">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Order Button */}
            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="btn btn-primary w-full checkout-submit-btn mt-4"
            >
              <Check size={18} />
              <span>
                {isSubmitting
                  ? 'Processing Order...'
                  : `Confirm & Place Order ($${totalPrice.toFixed(2)})`}
              </span>
            </button>

            <p className="summary-guarantee-note">
              🔒 256-Bit SSL Encrypted & Protected by NovaCart Guarantee
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
