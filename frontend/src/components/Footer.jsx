import React, { useState } from 'react';
import { ShoppingBag, ShieldCheck, Truck, RotateCcw, Award, ArrowRight, Check } from './Icons';
import { useToast } from '../context/ToastContext';

export function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    setSubscribed(true);
    showToast('Subscribed to NovaCart newsletter!');
    setEmail('');
  };

  const handleLink = (path) => {
    if (onNavigate) onNavigate(path);
  };

  return (
    <footer className="novacart-footer">
      {/* Top Value Pillars */}
      <div className="footer-pillars-wrap">
        <div className="footer-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box">
              <Truck size={22} />
            </div>
            <div>
              <h4 className="pillar-title">Fast Global Delivery</h4>
              <p className="pillar-desc">Free shipping on orders above $150</p>
            </div>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h4 className="pillar-title">100% Secure Payments</h4>
              <p className="pillar-desc">Encrypted checkout & fraud protection</p>
            </div>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box">
              <RotateCcw size={22} />
            </div>
            <div>
              <h4 className="pillar-title">30-Day Easy Returns</h4>
              <p className="pillar-desc">Hassle-free replacement guarantee</p>
            </div>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box">
              <Award size={22} />
            </div>
            <div>
              <h4 className="pillar-title">Curated Quality</h4>
              <p className="pillar-desc">Tested by experts & verified reviews</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="footer-main-container">
        <div className="footer-grid">
          {/* Brand Col */}
          <div className="footer-col brand-col">
            <div className="brand-section mb-3">
              <div className="brand-logo">
                <ShoppingBag size={20} />
              </div>
              <span className="brand-title">
                <span className="brand-highlight">NOVA</span>CART
              </span>
            </div>
            <p className="footer-about-text">
              NovaCart is a premier curated technology and luxury lifestyle destination. Designed for discerning enthusiasts who demand cutting-edge design and uncompromised build quality.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links-list">
              <li>
                <button onClick={() => handleLink('/')} className="footer-link">Home</button>
              </li>
              <li>
                <button onClick={() => handleLink('/shop')} className="footer-link">All Products</button>
              </li>
              <li>
                <button onClick={() => handleLink('/categories')} className="footer-link">Categories</button>
              </li>
              <li>
                <button onClick={() => handleLink('/about')} className="footer-link">About NovaCart</button>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="footer-col">
            <h4 className="footer-heading">Account & Orders</h4>
            <ul className="footer-links-list">
              <li>
                <button onClick={() => handleLink('/orders')} className="footer-link">My Orders</button>
              </li>
              <li>
                <button onClick={() => handleLink('/wishlist')} className="footer-link">Wishlist</button>
              </li>
              <li>
                <button onClick={() => handleLink('/profile')} className="footer-link">Profile & Security</button>
              </li>
              <li>
                <button onClick={() => handleLink('/login')} className="footer-link">Admin Portal</button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-col newsletter-col">
            <h4 className="footer-heading">Stay Ahead of the Curve</h4>
            <p className="newsletter-desc">
              Subscribe to get exclusive member deals, limited edition releases, and tech drops.
            </p>

            <form onSubmit={handleSubscribe} className="footer-newsletter-form">
              <input
                type="email"
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-submit-btn" aria-label="Subscribe">
                {subscribed ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p>© 2026 NovaCart Technologies Inc. All rights reserved.</p>
          <div className="footer-legal-links">
            <span>Terms of Service</span>
            <span>•</span>
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
