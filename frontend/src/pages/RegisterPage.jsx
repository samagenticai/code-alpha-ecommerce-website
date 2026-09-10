import React, { useState } from 'react';
import { ShoppingBag, Eye, EyeOff, Check, ShieldCheck, User } from '../components/Icons';
import { useAuth } from '../context/AuthContext';

export function RegisterPage({ onNavigate }) {
  const { register, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword } = formData;

    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    try {
      const res = await register(name, email, password, confirmPassword);
      if (res.success) {
        onNavigate('/');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-brand-head">
          <div className="brand-logo mx-auto">
            <ShoppingBag size={24} />
          </div>
          <h2 className="auth-title">Create your Account</h2>
          <p className="auth-subtitle">Join NovaCart for priority access and member perks.</p>
        </div>

        <div className="demo-credentials-box">
          <p className="demo-box-label">Already have a demo account?</p>
          <div className="demo-buttons-row">
            <button type="button" onClick={() => onNavigate('/login')} className="btn-demo-fill admin-demo-btn">
              <ShieldCheck size={15} /><span>Store Admin Demo</span>
            </button>
            <button type="button" onClick={() => onNavigate('/login')} className="btn-demo-fill user-demo-btn">
              <User size={15} /><span>Customer Demo</span>
            </button>
          </div>
          <p className="demo-box-hint">Use the Login page to fill demo credentials.</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Full Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="e.g. Alex Rivera"
              value={formData.name}
              onChange={handleChange}
              className="form-input"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="alex@example.com"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password *
              </label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle-btn"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">
                Confirm Password *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full mt-2"
          >
            <Check size={18} />
            <span>{isLoading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="auth-card-footer">
          <p>
            Already have an account?{' '}
            <button onClick={() => onNavigate('/login')} className="auth-switch-link">
              Sign in instead
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
