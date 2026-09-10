import React, { useState, useEffect } from 'react';
import { User, ListOrdered, Heart, Check, Package, ShieldCheck, LayoutDashboard, Plus, Users, Tag } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ProfilePage({ onNavigate }) {
  const { user, updateProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatar: '',
    password: '',
    confirmPassword: '',
  });

  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || '',
        password: '',
        confirmPassword: '',
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="empty-catalog-state my-12">
        <User size={48} className="empty-state-icon" />
        <h3>Please Sign In</h3>
        <p>You need to be logged in to access your profile settings.</p>
        <button onClick={() => onNavigate('/login')} className="btn btn-primary mt-4">
          Go to Login
        </button>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password && formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsUpdating(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        avatar: formData.avatar,
      };
      if (formData.password) {
        payload.password = formData.password;
      }
      await updateProfile(payload);
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="profile-page-wrapper">
      <div className="page-header-banner">
        <span className="page-eyebrow">ACCOUNT SETTINGS</span>
        <h1 className="page-title">Personal Profile</h1>
        <p className="page-subtitle">Manage your account information, security credentials and orders.</p>
      </div>

      <div className="profile-layout-grid">
        {/* Left Column: User Summary Card */}
        <div className="profile-summary-card">
          <div className="profile-avatar-wrap">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
              alt={user.name}
              className="profile-avatar-img"
            />
          </div>
          <h2 className="profile-user-name">{user.name}</h2>
          <p className="profile-user-email">{user.email}</p>
          <div className="profile-quick-links mt-6">
            {isAdmin && (
              <div className="profile-management-panel">
                <div className="profile-management-heading">
                  <ShieldCheck size={16} />
                  <span>Store Management</span>
                </div>
                <button onClick={() => onNavigate('/profile/dashboard')} className="profile-nav-btn admin-btn">
                  <LayoutDashboard size={16} />
                  <span>Dashboard</span>
                </button>
                <button onClick={() => onNavigate('/profile/products')} className="profile-nav-btn admin-btn">
                  <Package size={16} />
                  <span>Manage Products</span>
                </button>
                <button onClick={() => onNavigate('/profile/products?add=1')} className="profile-nav-btn admin-btn">
                  <Plus size={16} />
                  <span>Add Product</span>
                </button>
                <button onClick={() => onNavigate('/profile/manage-orders')} className="profile-nav-btn admin-btn">
                  <ListOrdered size={16} />
                  <span>Manage Orders</span>
                </button>
                <button onClick={() => onNavigate('/profile/users')} className="profile-nav-btn admin-btn">
                  <Users size={16} />
                  <span>Manage Users</span>
                </button>
                <button onClick={() => onNavigate('/profile/categories')} className="profile-nav-btn admin-btn">
                  <Tag size={16} />
                  <span>Manage Categories</span>
                </button>
              </div>
            )}

            <button
              onClick={() => onNavigate('/profile/orders')}
              className="profile-nav-btn"
            >
              <ListOrdered size={16} />
              <span>View My Orders</span>
            </button>

            <button
              onClick={() => onNavigate('/profile/wishlist')}
              className="profile-nav-btn"
            >
              <Heart size={16} />
              <span>View Wishlist</span>
            </button>
            <button onClick={() => onNavigate('/cart')} className="profile-nav-btn">
              <Package size={16} />
              <span>My Cart</span>
            </button>
          </div>
        </div>

        {/* Right Column: Update Profile Form */}
        <div className="profile-form-card">
          <h3 className="card-section-title">Edit Account Information</h3>
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="avatar">
                Avatar Image URL
              </label>
              <input
                id="avatar"
                name="avatar"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={formData.avatar}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="divider my-4"></div>
            <h4 className="password-change-heading">Change Password (Leave blank to keep current)</h4>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  New Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="btn btn-primary mt-3"
            >
              <Check size={18} />
              <span>{isUpdating ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
