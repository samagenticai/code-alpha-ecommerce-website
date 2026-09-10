import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('novacart_token') || null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  // Load user on mount or token change
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setUser(res.user);
        }
      } catch (err) {
        console.warn('Auth token expired or invalid:', err.message);
        localStorage.removeItem('novacart_token');
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await api.login({ email, password });
      if (res.success && res.token) {
        localStorage.setItem('novacart_token', res.token);
        setToken(res.token);
        setUser(res.user);
        showToast(`Welcome back, ${res.user.name}!`);
        return { success: true, user: res.user };
      }
      throw new Error(res.message || 'Login failed');
    } catch (err) {
      showToast(err.message || 'Invalid email or password', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Register handler
  const register = async (name, email, password, confirmPassword) => {
    setIsLoading(true);
    try {
      const res = await api.register({ name, email, password, confirmPassword });
      if (res.success && res.token) {
        localStorage.setItem('novacart_token', res.token);
        setToken(res.token);
        setUser(res.user);
        showToast('Registration successful! Welcome to NovaCart.');
        return { success: true, user: res.user };
      }
      throw new Error(res.message || 'Registration failed');
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('novacart_token');
    setToken(null);
    setUser(null);
    showToast('Logged out successfully.');
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    try {
      const res = await api.updateProfile(profileData);
      if (res.success) {
        if (res.token) {
          localStorage.setItem('novacart_token', res.token);
          setToken(res.token);
        }
        setUser(res.user);
        showToast('Profile updated successfully!');
        return { success: true, user: res.user };
      }
      throw new Error(res.message || 'Profile update failed');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
      throw err;
    }
  };

  const isAuthenticated = Boolean(user && token);
  const isAdmin = Boolean(user && String(user.role).toLowerCase() === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
