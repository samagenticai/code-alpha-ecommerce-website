import React, { useState } from 'react';
import { ShoppingBag, LogIn, Eye, EyeOff, ShieldCheck, User } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export function LoginPage({ onNavigate }) {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    try {
      const res = await login(email, password);
      if (res.success) {
        onNavigate(String(res.user.role).toLowerCase() === 'admin' ? '/profile/dashboard' : '/profile');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    }
  };

  return (
    <div className="auth-page-container">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
      >
        {/* Brand Icon */}
        <div className="auth-brand-head">
          <div className="brand-logo mx-auto">
            <ShoppingBag size={24} />
          </div>
          <h2 className="auth-title">Sign in to NovaCart</h2>
          <p className="auth-subtitle">Welcome back! Please enter your credentials to continue.</p>
        </div>

        <div className="demo-credentials-box">
          <p className="demo-box-label">Demo accounts for evaluation</p>
          <div className="demo-buttons-row">
            <button type="button" onClick={() => fillDemo('admin@novacart.com')} className="btn-demo-fill admin-demo-btn">
              <ShieldCheck size={15} /><span>Store Admin Demo</span>
            </button>
            <button type="button" onClick={() => fillDemo('user@novacart.com')} className="btn-demo-fill user-demo-btn">
              <User size={15} /><span>Customer Demo</span>
            </button>
          </div>
          <p className="demo-box-hint">Password: password123</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <div className="flex-between mb-1">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <button type="button" className="auth-forgot-link">Forgot Password?</button>
            </div>
            <div className="password-input-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full mt-2"
          >
            <LogIn size={18} />
            <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        {/* Footer Link */}
        <div className="auth-card-footer">
          <p>
            Don't have an account yet?{' '}
            <button onClick={() => onNavigate('/register')} className="auth-switch-link">
              Create an account
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
