import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Heart,
  User,
  LogIn,
  LogOut,
  LayoutDashboard,
  ListOrdered,
  Menu,
  X,
  Sparkles,
  ChevronDown,
} from './Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export function Navbar({ onOpenSearch, currentPath, onNavigate }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { totalWishlist } = useWishlist();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Categories', path: '/categories' },
    { name: 'About', path: '/about' },
  ];

  const handleNavClick = (path) => {
    if (onNavigate) onNavigate(path);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  return (
    <header className="navbar-wrapper">
      <div className="navbar-container">
        {/* Left: Brand Logo */}
        <div
          className="brand-section"
          onClick={() => handleNavClick('/')}
          role="button"
          tabIndex={0}
        >
          <div className="brand-logo">
            <ShoppingBag size={22} />
            <div className="brand-glow"></div>
          </div>
          <div className="brand-text-wrapper">
            <span className="brand-title">
              <span className="brand-highlight">NOVA</span>CART
            </span>
            <span className="brand-tagline">LUXURY & TECH</span>
          </div>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="desktop-nav-links desktop-only" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleNavClick(link.path)}
              className={`nav-link-btn ${currentPath === link.path ? 'active' : ''}`}
            >
              {link.name}
              {currentPath === link.path && <span className="nav-active-pill" />}
            </button>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="nav-actions">
          {/* Search Trigger */}
          <button
            onClick={() => onOpenSearch ? onOpenSearch() : handleNavClick('/shop')}
            className="nav-icon-btn"
            title="Search Products"
            aria-label="Search"
          >
            <Search size={19} />
          </button>

          {/* Wishlist */}
          <button
            onClick={() => handleNavClick('/wishlist')}
            className="nav-icon-btn wishlist-nav-btn"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <Heart size={19} />
            {totalWishlist > 0 && (
              <span className="badge-count wishlist-badge">{totalWishlist}</span>
            )}
          </button>

          {/* Cart Trigger */}
          <button
            onClick={() => handleNavClick('/cart')}
            className="nav-icon-btn cart-nav-btn"
            title="Shopping Cart"
            aria-label="Cart"
          >
            <ShoppingCart size={19} />
            {totalItems > 0 && (
              <span className="badge-count cart-badge">{totalItems}</span>
            )}
          </button>

          {/* User Profile / Auth */}
          {isAuthenticated ? (
            <div className="profile-dropdown-wrapper" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="user-profile-btn"
                aria-label="User menu"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={user.name}
                  className="user-avatar-small"
                />
                <span className="user-name-label desktop-only">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className="dropdown-arrow desktop-only" />
              </button>

              {profileDropdownOpen && (
                <div className="profile-dropdown-menu">
                  <div className="dropdown-header">
                    <p className="dropdown-user-name">{user.name}</p>
                    <p className="dropdown-user-email">{user.email}</p>
                  </div>

                  <div className="dropdown-divider"></div>

                  {isAdmin && (
                    <button
                      onClick={() => handleNavClick('/profile/store')}
                      className="dropdown-item admin-highlight-link"
                    >
                      <LayoutDashboard size={16} className="text-indigo-400" />
                      <span>Store Management</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleNavClick('/profile')}
                    className="dropdown-item"
                  >
                    <User size={16} />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('/orders')}
                    className="dropdown-item"
                  >
                    <ListOrdered size={16} />
                    <span>My Orders</span>
                  </button>

                  <button
                    onClick={() => handleNavClick('/wishlist')}
                    className="dropdown-item"
                  >
                    <Heart size={16} />
                    <span>My Wishlist</span>
                  </button>

                  <div className="dropdown-divider"></div>

                  <button
                    onClick={() => {
                      logout();
                      setProfileDropdownOpen(false);
                    }}
                    className="dropdown-item logout-link"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons-group desktop-only">
              <button
                onClick={() => handleNavClick('/login')}
                className="btn btn-secondary btn-sm"
              >
                <LogIn size={15} />
                <span>Login</span>
              </button>
              <button
                onClick={() => handleNavClick('/register')}
                className="btn btn-primary btn-sm"
              >
                <span>Register</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-toggle mobile-only"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer mobile-only">
          <div className="mobile-links-list">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => handleNavClick(link.path)}
                className={`mobile-nav-link ${currentPath === link.path ? 'active' : ''}`}
              >
                {link.name}
              </button>
            ))}

            {isAuthenticated && isAdmin && (
              <button
                onClick={() => handleNavClick('/profile/store')}
                className="mobile-nav-link admin-link"
              >
                <LayoutDashboard size={18} />
                <span>Admin Dashboard</span>
              </button>
            )}

            {isAuthenticated ? (
              <>
                <button
                  onClick={() => handleNavClick('/orders')}
                  className="mobile-nav-link"
                >
                  <ListOrdered size={18} />
                  <span>My Orders</span>
                </button>
                <button
                  onClick={() => handleNavClick('/profile')}
                  className="mobile-nav-link"
                >
                  <User size={18} />
                  <span>Profile & Settings</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="mobile-nav-link text-rose-400"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="mobile-auth-actions">
                <button
                  onClick={() => handleNavClick('/login')}
                  className="btn btn-secondary w-full"
                >
                  <LogIn size={16} />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => handleNavClick('/register')}
                  className="btn btn-primary w-full"
                >
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
