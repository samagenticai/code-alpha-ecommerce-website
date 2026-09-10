const API_BASE_URL = 'http://localhost:5000/api';

// Helper to get auth header
const getHeaders = (includeAuth = true, isJson = true) => {
  const headers = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (includeAuth) {
    const token = localStorage.getItem('novacart_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Generic fetch wrapper with error handling
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errorMsg = data.message || `Request failed with status ${res.status}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } catch (error) {
    // If backend is not reached, provide friendly offline context
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const offlineErr = new Error('Cannot connect to NovaCart backend server. Please verify the backend is running on port 5000.');
      offlineErr.isOffline = true;
      throw offlineErr;
    }
    throw error;
  }
};

export const api = {
  // Health
  checkHealth: () => request('/health'),
  seedDatabase: () => request('/seed', { method: 'POST' }),

  // Auth
  register: (data) =>
    request('/auth/register', {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify(data),
    }),

  login: (data) =>
    request('/auth/login', {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify(data),
    }),

  getMe: () =>
    request('/auth/me', {
      method: 'GET',
      headers: getHeaders(true),
    }),

  updateProfile: (data) =>
    request('/auth/profile', {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        query.append(key, params[key]);
      }
    });
    return request(`/products${query.toString() ? `?${query.toString()}` : ''}`);
  },

  getFeaturedProducts: () => request('/products/featured'),

  getProduct: (id) => request(`/products/${id}`),

  createProduct: (data) =>
    request('/products', {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  updateProduct: (id, data) =>
    request(`/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  deleteProduct: (id) =>
    request(`/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    }),

  addReview: (productId, reviewData) =>
    request(`/products/${productId}/reviews`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(reviewData),
    }),

  // Categories
  getCategories: () => request('/categories'),

  createCategory: (data) =>
    request('/categories', {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  updateCategory: (id, data) =>
    request(`/categories/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  deleteCategory: (id) =>
    request(`/categories/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    }),

  // Orders
  createOrder: (orderData) =>
    request('/orders', {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(orderData),
    }),

  getMyOrders: () =>
    request('/orders/my', {
      method: 'GET',
      headers: getHeaders(true),
    }),

  getOrderById: (id) =>
    request(`/orders/${id}`, {
      method: 'GET',
      headers: getHeaders(true),
    }),

  // Admin
  getAdminStats: () =>
    request('/admin/stats', {
      method: 'GET',
      headers: getHeaders(true),
    }),

  getAdminOrders: () =>
    request('/orders', {
      method: 'GET',
      headers: getHeaders(true),
    }),

  updateOrderStatus: (id, data) =>
    request(`/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  getAdminUsers: () =>
    request('/admin/users', {
      method: 'GET',
      headers: getHeaders(true),
    }),

  getAdminReviews: () =>
    request('/admin/reviews', { method: 'GET', headers: getHeaders(true) }),

  deleteAdminReview: (productId, reviewId) =>
    request(`/admin/reviews/${productId}/${reviewId}`, { method: 'DELETE', headers: getHeaders(true) }),

  getStoreSettings: () =>
    request('/admin/store-settings', { method: 'GET', headers: getHeaders(true) }),

  updateStoreSettings: (data) =>
    request('/admin/store-settings', {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  updateUserRole: (id, data) =>
    request(`/admin/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    }),

  deleteUser: (id) =>
    request(`/admin/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    }),
};
