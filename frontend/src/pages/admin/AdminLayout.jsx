import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Plus,
  ListOrdered,
  Users,
  Tag,
  DollarSign,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Edit3,
  Trash2,
  Check,
  X,
  Search,
  ArrowRight,
  LogOut,
  ShieldCheck,
  Eye,
  User,
  Heart,
  Settings,
  Star,
  Upload,
} from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import { TableSkeleton, StatCardSkeleton } from '../../components/SkeletonLoader';
import { api } from '../../services/api';

export function AdminLayout({ onNavigate, initialTab = 'dashboard', openProduct = false }) {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState(initialTab);

  // Admin Data states
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'NovaCart',
    description: 'Modern shopping, simplified.',
    currency: 'USD',
    contactEmail: '',
    contactPhone: '',
    shippingInformation: '',
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [selectedAdminOrder, setSelectedAdminOrder] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Search & filter within admin
  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  // Load Dashboard Data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, ordRes, usrRes, catRes, reviewsRes, settingsRes] = await Promise.all([
        api.getAdminStats().catch(() => ({ success: false })),
        api.getProducts({ limit: 100 }).catch(() => ({ data: [] })),
        api.getAdminOrders().catch(() => ({ data: [] })),
        api.getAdminUsers().catch(() => ({ data: [] })),
        api.getCategories().catch(() => ({ data: [] })),
        api.getAdminReviews().catch(() => ({ data: [] })),
        api.getStoreSettings().catch(() => ({ data: null })),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (prodRes.success && Array.isArray(prodRes.data)) setProducts(prodRes.data);
      if (ordRes.success && Array.isArray(ordRes.data)) setOrders(ordRes.data);
      if (usrRes.success && Array.isArray(usrRes.data)) setUsers(usrRes.data);
      if (catRes.success && Array.isArray(catRes.data)) setCategories(catRes.data);
      if (reviewsRes.success && Array.isArray(reviewsRes.data)) setReviews(reviewsRes.data);
      if (settingsRes.success && settingsRes.data) setStoreSettings((prev) => ({ ...prev, ...settingsRes.data }));
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  useEffect(() => {
    if (openProduct && isAdmin && !loading) {
      setActiveTab('products');
      setEditingProduct(null);
      setIsProductModalOpen(true);
    }
  }, [openProduct, isAdmin, loading]);

  if (!isAdmin) {
    return (
      <div className="empty-catalog-state my-16">
        <AlertCircle size={48} className="text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold mt-3">Access Denied</h2>
        <p className="text-slate-400">You must be logged in as an Administrator to access the dashboard.</p>
        <button onClick={() => onNavigate('/login')} className="btn btn-primary mt-4">
          Sign In as Admin
        </button>
      </div>
    );
  }

  // 1. PRODUCT CRUD HANDLERS
  const handleSaveProduct = async (productData) => {
    setIsSavingProduct(true);
    try {
      if (editingProduct) {
        const res = await api.updateProduct(editingProduct._id, productData);
        if (res.success) {
          showToast(`Product "${productData.name}" updated successfully!`);
          setProducts((prev) => prev.map((p) => (p._id === editingProduct._id ? res.data : p)));
        }
      } else {
        const res = await api.createProduct(productData);
        if (res.success) {
          showToast(`Product "${productData.name}" added to store!`);
          setProducts((prev) => [res.data, ...prev]);
        }
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      // Refresh stats
      api.getAdminStats().then((res) => res.success && setStats(res.data));
    } catch (err) {
      showToast(err.message || 'Failed to save product', 'error');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    try {
      await api.deleteProduct(deletingProduct._id);
      setProducts((prev) => prev.filter((p) => p._id !== deletingProduct._id));
      showToast(`Product "${deletingProduct.name}" deleted.`);
      setDeletingProduct(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    }
  };

  // 2. ORDER STATUS HANDLER
  const handleUpdateOrderStatus = async (orderId, orderStatus, paymentStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, { orderStatus, paymentStatus });
      if (res.success) {
        setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data : o)));
        if (selectedAdminOrder && selectedAdminOrder._id === orderId) {
          setSelectedAdminOrder(res.data);
        }
        showToast(`Order status updated to ${orderStatus}`);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update order status', 'error');
    }
  };

  // 3. USER MANAGEMENT HANDLERS
  const handleToggleUserRole = async (userId, currentRole) => {
    const newRole = String(currentRole).toLowerCase() === 'admin' ? 'user' : 'admin';
    try {
      const res = await api.updateUserRole(userId, { role: newRole });
      if (res.success) {
        setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
        showToast('Account permissions updated');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update role', 'error');
    }
  };

  const handleToggleUserActive = async (userId, currentActive) => {
    try {
      const res = await api.updateUserRole(userId, { isActive: !currentActive });
      if (res.success) {
        setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: !currentActive } : u)));
        showToast(`User status updated`);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    try {
      await api.deleteUser(deletingUser._id);
      setUsers((prev) => prev.filter((u) => u._id !== deletingUser._id));
      showToast(`User "${deletingUser.name}" removed.`);
      setDeletingUser(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete user', 'error');
    }
  };

  // 4. CATEGORY HANDLERS
  const handleSaveCategory = async (catData) => {
    try {
      if (editingCategory) {
        const res = await api.updateCategory(editingCategory._id, catData);
        if (res.success) {
          setCategories((prev) => prev.map((c) => (c._id === editingCategory._id ? res.data : c)));
          showToast('Category updated');
        }
      } else {
        const res = await api.createCategory(catData);
        if (res.success) {
          setCategories((prev) => [...prev, res.data]);
          showToast('Category created');
        }
      }
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      showToast(err.message || 'Failed to save category', 'error');
    }
  };

  const handleDeleteCategory = async () => {
    if (!deletingCategory) return;
    try {
      await api.deleteCategory(deletingCategory._id);
      setCategories((prev) => prev.filter((c) => c._id !== deletingCategory._id));
      showToast('Category deleted');
      setDeletingCategory(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete category', 'error');
    }
  };

  const handleDeleteReview = async (review) => {
    try {
      await api.deleteAdminReview(review.productId, review._id);
      setReviews((prev) => prev.filter((item) => item._id !== review._id));
      showToast('Review removed successfully.');
    } catch (err) {
      showToast(err.message || 'Failed to remove review', 'error');
    }
  };

  const handleSaveStoreSettings = async (event) => {
    event.preventDefault();
    try {
      const res = await api.updateStoreSettings(storeSettings);
      if (res.success) {
        setStoreSettings((prev) => ({ ...prev, ...res.data }));
        showToast('Store settings saved.');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save store settings', 'error');
    }
  };

  // Reseed DB trigger
  const handleReseed = async () => {
    setLoading(true);
    try {
      const res = await api.seedDatabase();
      if (res.success) {
        showToast('Database successfully reseeded with realistic demo data!');
        await loadAdminData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to reseed database', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Filtered lists
  const filteredProducts = products.filter((p) =>
    productSearch ? p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.category.toLowerCase().includes(productSearch.toLowerCase()) : true
  );

  const filteredOrders = orders.filter((o) =>
    orderFilter === 'All' ? true : o.orderStatus === orderFilter
  );

  return (
    <div className="admin-page-wrapper">
      {/* Admin Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand" onClick={() => onNavigate('/')}>
          <div className="brand-logo">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="admin-brand-title">STORE MANAGEMENT</span>
            <span className="admin-badge-pill">NOVACART ACCOUNT</span>
          </div>
        </div>

        <nav className="admin-nav-menu">
          <button onClick={() => onNavigate('/profile')} className="admin-nav-item">
            <User size={18} />
            <span>Profile</span>
          </button>
          <button onClick={() => onNavigate('/profile/orders')} className="admin-nav-item">
            <ListOrdered size={18} />
            <span>My Orders</span>
          </button>
          <button onClick={() => onNavigate('/profile/wishlist')} className="admin-nav-item">
            <Heart size={18} />
            <span>Wishlist</span>
          </button>
          <button onClick={() => onNavigate('/profile/settings')} className="admin-nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="sidebar-divider"></div>

          <button
            onClick={() => onNavigate('/profile/dashboard')}
            className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onNavigate('/profile/products')}
            className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
          >
            <Package size={18} />
            <span>Products ({products.length})</span>
          </button>

          <button
            onClick={() => {
              setEditingProduct(null);
              setIsProductModalOpen(true);
            }}
            className="admin-nav-item add-highlight-nav"
          >
            <Plus size={18} />
            <span>Add Product</span>
          </button>

          <button
            onClick={() => onNavigate('/profile/manage-orders')}
            className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
          >
            <ListOrdered size={18} />
            <span>Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => onNavigate('/profile/users')}
            className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
          >
            <Users size={18} />
            <span>Users ({users.length})</span>
          </button>

          <button
            onClick={() => onNavigate('/profile/categories')}
            className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          >
            <Tag size={18} />
            <span>Categories ({categories.length})</span>
          </button>

          <div className="sidebar-divider"></div>

          <button onClick={() => onNavigate('/profile/reviews')} className={`admin-nav-item ${activeTab === 'reviews' ? 'active' : ''}`}>
            <Eye size={18} />
            <span>Reviews</span>
          </button>
          <button onClick={() => onNavigate('/profile/store-settings')} className={`admin-nav-item ${activeTab === 'store-settings' ? 'active' : ''}`}>
            <Settings size={18} />
            <span>Store Settings</span>
          </button>

          <button onClick={handleReseed} className="admin-nav-item text-amber-400">
            <RefreshCw size={18} />
            <span>Reseed Sample Data</span>
          </button>

          <button onClick={() => onNavigate('/')} className="admin-nav-item text-indigo-400">
            <ArrowRight size={18} />
            <span>Customer Storefront</span>
          </button>

          <button onClick={logout} className="admin-nav-item text-rose-400">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </nav>
      </aside>

      {/* Admin Content Area */}
      <main className="admin-main-viewport">
        {/* Top Header */}
        <header className="admin-topbar">
          <div className="admin-topbar-title-wrap">
            <h1 className="admin-topbar-title">
              {activeTab === 'dashboard' && 'Store Overview'}
              {activeTab === 'products' && 'Product Inventory Management'}
              {activeTab === 'orders' && 'Order Processing & Fulfillment'}
              {activeTab === 'users' && 'User Accounts & Access Control'}
              {activeTab === 'categories' && 'Store Categories Catalog'}
              {activeTab === 'reviews' && 'Customer Reviews'}
              {activeTab === 'store-settings' && 'Store Settings'}
            </h1>
          </div>

          <div className="admin-topbar-user">
            <img src={user.avatar} alt="" className="admin-user-avatar" />
            <div className="admin-user-meta desktop-only">
              <span className="admin-name">{user.name}</span>
              <span className="admin-role-tag">Super Admin</span>
            </div>
          </div>
        </header>

        {/* Tab 1: DASHBOARD OVERVIEW */}
        {activeTab === 'dashboard' && (
          <div className="admin-tab-content">
            {/* 4 Stat Cards */}
            <div className="admin-stats-grid">
              <div className="admin-stat-card stat-gradient-1">
                <div className="stat-card-inner">
                  <div>
                    <p className="stat-label">Total Gross Revenue</p>
                    <h3 className="stat-val">${stats ? stats.totalRevenue.toLocaleString() : '561.48'}</h3>
                  </div>
                  <div className="stat-icon-wrapper">
                    <DollarSign size={24} />
                  </div>
                </div>
              </div>

              <div className="admin-stat-card stat-gradient-2">
                <div className="stat-card-inner">
                  <div>
                    <p className="stat-label">Total Orders Placed</p>
                    <h3 className="stat-val">{stats ? stats.totalOrders : orders.length}</h3>
                  </div>
                  <div className="stat-icon-wrapper">
                    <ListOrdered size={24} />
                  </div>
                </div>
              </div>

              <div className="admin-stat-card stat-gradient-3">
                <div className="stat-card-inner">
                  <div>
                    <p className="stat-label">Active Products</p>
                    <h3 className="stat-val">{stats ? stats.totalProducts : products.length}</h3>
                  </div>
                  <div className="stat-icon-wrapper">
                    <Package size={24} />
                  </div>
                </div>
              </div>

              <div className="admin-stat-card stat-gradient-4">
                <div className="stat-card-inner">
                  <div>
                    <p className="stat-label">Registered Users</p>
                    <h3 className="stat-val">{stats ? stats.totalUsers : users.length}</h3>
                  </div>
                  <div className="stat-icon-wrapper">
                    <Users size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Row: Low Stock Alerts & Recent Orders */}
            <div className="admin-dashboard-two-col mt-6">
              {/* Recent Orders */}
              <div className="admin-panel-card">
                <div className="panel-head">
                  <h3 className="panel-title">Recent Customer Orders</h3>
                  <button onClick={() => setActiveTab('orders')} className="panel-view-all">
                    View All Orders
                  </button>
                </div>

                <div className="panel-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord._id}>
                          <td>#{ord._id.slice(-6).toUpperCase()}</td>
                          <td>{ord.shippingAddress ? ord.shippingAddress.fullName : 'Customer'}</td>
                          <td>${Number(ord.totalPrice).toFixed(2)}</td>
                          <td>
                            <span className="order-status-badge status-delivered">{ord.orderStatus}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Low Stock Alert */}
              <div className="admin-panel-card">
                <div className="panel-head">
                  <h3 className="panel-title flex items-center gap-2">
                    <AlertCircle size={18} className="text-amber-400" />
                    <span>Low Stock Alerts (&le; 5 units)</span>
                  </h3>
                </div>

                <div className="low-stock-list">
                  {products.filter((p) => p.stock <= 5).length === 0 ? (
                    <p className="p-4 text-sm text-slate-400">All inventory items are well-stocked!</p>
                  ) : (
                    products.filter((p) => p.stock <= 5).map((prod) => (
                      <div key={prod._id} className="low-stock-item">
                        <img
                          src={Array.isArray(prod.images) ? prod.images[0] : prod.image}
                          alt=""
                          className="low-stock-img"
                        />
                        <div className="low-stock-info">
                          <p className="low-stock-name">{prod.name}</p>
                          <span className="low-stock-count text-rose-400">
                            Only {prod.stock} left in stock
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setEditingProduct(prod);
                            setIsProductModalOpen(true);
                          }}
                          className="btn btn-secondary btn-sm"
                        >
                          Restock
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: PRODUCTS MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="admin-tab-content">
            <div className="admin-toolbar">
              <div className="admin-search-wrap">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search products by title or category..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductModalOpen(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={18} />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="admin-panel-card mt-4">
              <div className="panel-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Rating</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const img = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : p.image;
                      return (
                        <tr key={p._id}>
                          <td>
                            <div className="admin-prod-cell">
                              <img src={img} alt="" className="admin-prod-thumb" />
                              <span className="admin-prod-title" title={p.name}>{p.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className="cat-pill-tag">{p.category}</span>
                          </td>
                          <td>
                            <strong>${Number(p.price).toFixed(2)}</strong>
                            {p.oldPrice > p.price && (
                              <span className="text-xs text-slate-500 line-through ml-1">${p.oldPrice}</span>
                            )}
                          </td>
                          <td>
                            <span className={`stock-pill ${p.stock > 5 ? 'in-stock' : p.stock > 0 ? 'low-stock' : 'out-of-stock'}`}>
                              {p.stock} units
                            </span>
                          </td>
                          <td className="rating-cell"><Star size={14} fill="currentColor" /> {p.rating || 4.5}</td>
                          <td>
                            <span className={`status-pill ${p.isActive ? 'active' : 'inactive'}`}>
                              {p.isActive ? 'Active' : 'Draft'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              <button
                                onClick={() => {
                                  setEditingProduct(p);
                                  setIsProductModalOpen(true);
                                }}
                                className="action-btn edit-btn"
                                title="Edit Product"
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                onClick={() => setDeletingProduct(p)}
                                className="action-btn delete-btn"
                                title="Delete Product"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="admin-tab-content">
            <div className="admin-toolbar">
              <div className="flex gap-2">
                {['All', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`category-pill ${orderFilter === st ? 'active' : ''}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-panel-card mt-4">
              <div className="panel-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Fulfillment Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => (
                      <tr key={ord._id}>
                        <td>
                          <strong>#{ord._id.slice(-8).toUpperCase()}</strong>
                          <span className="block text-xs text-slate-500">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td>
                          <span>{ord.shippingAddress ? ord.shippingAddress.fullName : 'Guest'}</span>
                          <span className="block text-xs text-slate-400">
                            {ord.shippingAddress ? ord.shippingAddress.phone : ''}
                          </span>
                        </td>
                        <td>{ord.orderItems.length} items</td>
                        <td>
                          <strong className="text-indigo-400">${Number(ord.totalPrice).toFixed(2)}</strong>
                        </td>
                        <td>
                          <span className={`payment-status-badge ${ord.paymentStatus === 'Paid' ? 'paid' : 'pending'}`}>
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value, ord.paymentStatus)}
                            className="admin-status-dropdown"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td>
                          <button
                            onClick={() => setSelectedAdminOrder(ord)}
                            className="btn btn-secondary btn-sm"
                          >
                            <Eye size={14} />
                            <span>Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: USERS MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="admin-tab-content">
            <div className="admin-panel-card">
              <div className="panel-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div className="admin-prod-cell">
                            <img src={u.avatar} alt="" className="user-avatar-small" />
                            <span>{u.name}</span>
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <button
                            onClick={() => handleToggleUserRole(u._id, u.role)}
                            className={`role-badge ${String(u.role).toLowerCase() === 'admin' ? 'admin' : 'user'} cursor-pointer`}
                            title="Click to toggle Role"
                          >
                            {u.role} (Switch)
                          </button>
                        </td>
                        <td>
                          <button
                            onClick={() => handleToggleUserActive(u._id, u.isActive)}
                            className={`status-pill ${u.isActive ? 'active' : 'inactive'} cursor-pointer`}
                            title="Click to toggle Active status"
                          >
                            {u.isActive ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            onClick={() => setDeletingUser(u)}
                            className="action-btn delete-btn"
                            title="Delete User"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="admin-tab-content">
            <div className="admin-toolbar">
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setIsCategoryModalOpen(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={18} />
                <span>Add Category</span>
              </button>
            </div>

            <div className="categories-full-grid mt-4">
              {categories.map((cat) => (
                <div key={cat._id} className="category-card-large">
                  <div className="cat-img-wrap">
                    <img src={cat.image} alt="" className="cat-img" />
                  </div>
                  <div className="cat-card-body">
                    <h3 className="cat-name">{cat.name}</h3>
                    <p className="cat-desc">{cat.description || 'No description provided'}</p>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => {
                          setEditingCategory(cat);
                          setIsCategoryModalOpen(true);
                        }}
                        className="btn btn-secondary btn-sm flex-1"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setDeletingCategory(cat)}
                        className="btn btn-danger btn-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="admin-tab-content">
            <div className="admin-panel-card">
              <div className="panel-head"><h3 className="panel-title">Customer Reviews</h3></div>
              <div className="panel-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Customer</th><th>Product</th><th>Rating</th><th>Review</th><th>Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {reviews.length === 0 ? <tr><td colSpan="6">No reviews to moderate.</td></tr> : reviews.map((review) => (
                      <tr key={review._id}>
                        <td>{review.name}</td><td>{review.productName}</td>
                        <td className="rating-cell"><Star size={14} fill="currentColor" /> {review.rating}</td>
                        <td>{review.comment}</td><td>{new Date(review.createdAt).toLocaleDateString()}</td>
                        <td><button className="action-btn delete-btn" title="Remove review" onClick={() => handleDeleteReview(review)}><Trash2 size={15} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'store-settings' && (
          <div className="admin-tab-content">
            <form className="admin-panel-card store-settings-form" onSubmit={handleSaveStoreSettings}>
              <div className="panel-head"><h3 className="panel-title">Store Settings</h3></div>
              <div className="admin-form-body">
                <div className="form-row-2">
                  <div className="form-group"><label className="form-label">Store Name</label><input className="form-input" value={storeSettings.storeName} onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Currency</label><input className="form-input" value={storeSettings.currency} onChange={(e) => setStoreSettings({ ...storeSettings, currency: e.target.value })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Store Description</label><textarea className="form-input form-textarea" value={storeSettings.description} onChange={(e) => setStoreSettings({ ...storeSettings, description: e.target.value })} /></div>
                <div className="form-row-2">
                  <div className="form-group"><label className="form-label">Contact Email</label><input type="email" className="form-input" value={storeSettings.contactEmail} onChange={(e) => setStoreSettings({ ...storeSettings, contactEmail: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Contact Phone</label><input className="form-input" value={storeSettings.contactPhone} onChange={(e) => setStoreSettings({ ...storeSettings, contactPhone: e.target.value })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Shipping Information</label><textarea className="form-input form-textarea" value={storeSettings.shippingInformation} onChange={(e) => setStoreSettings({ ...storeSettings, shippingInformation: e.target.value })} /></div>
                <button className="btn btn-primary" type="submit"><Check size={18} /> Save Settings</button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Admin Product Add / Edit Modal */}
      {isProductModalOpen && (
        <AdminProductModal
          isOpen={isProductModalOpen}
          initialData={editingProduct}
          categories={categories}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          isSaving={isSavingProduct}
        />
      )}

      {/* Admin Category Modal */}
      {isCategoryModalOpen && (
        <AdminCategoryModal
          isOpen={isCategoryModalOpen}
          initialData={editingCategory}
          onClose={() => {
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
          }}
          onSave={handleSaveCategory}
        />
      )}

      {/* Delete Confirmation Modals */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingProduct)}
        title="Delete Product?"
        message={`Are you sure you want to delete "${deletingProduct?.name}"?`}
        itemDetails={deletingProduct ? { name: deletingProduct.name, price: deletingProduct.price, image: Array.isArray(deletingProduct.images) ? deletingProduct.images[0] : deletingProduct.image } : null}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteProduct}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingCategory)}
        title="Delete Category?"
        message={`Are you sure you want to delete "${deletingCategory?.name}"?`}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategory}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingUser)}
        title="Delete User Account?"
        message={`Are you sure you want to remove user "${deletingUser?.name}" (${deletingUser?.email})?`}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleDeleteUser}
      />

      {/* Order Details Modal in Admin */}
      {selectedAdminOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedAdminOrder(null)}>
          <div className="modal-content order-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Admin Order Inspection: #{selectedAdminOrder._id.slice(-8).toUpperCase()}</h2>
              <button onClick={() => setSelectedAdminOrder(null)} className="modal-close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="order-detail-body">
              <div className="shipping-address-box">
                <p><strong>Customer:</strong> {selectedAdminOrder.shippingAddress.fullName}</p>
                <p><strong>Email:</strong> {selectedAdminOrder.shippingAddress.email}</p>
                <p><strong>Phone:</strong> {selectedAdminOrder.shippingAddress.phone}</p>
                <p><strong>Address:</strong> {selectedAdminOrder.shippingAddress.address}, {selectedAdminOrder.shippingAddress.city}</p>
              </div>

              <div className="order-modal-items-list mt-4">
                {selectedAdminOrder.orderItems.map((item, idx) => (
                  <div key={idx} className="order-modal-item">
                    <img src={item.image} alt="" className="modal-item-img" />
                    <div className="modal-item-info">
                      <p className="modal-item-name">{item.name}</p>
                      <p className="modal-item-sub">${item.price} × {item.quantity}</p>
                    </div>
                    <span className="modal-item-total">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setSelectedAdminOrder(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-component: Admin Product Modal
function AdminProductModal({ isOpen, initialData, categories, onClose, onSave, isSaving }) {
  const isEditing = Boolean(initialData);

  const initialSpecifications = initialData?.specifications
    ? Object.entries(initialData.specifications instanceof Map ? Object.fromEntries(initialData.specifications) : initialData.specifications).map(([name, value]) => ({ name, value: String(value) }))
    : [{ name: 'Battery', value: '40 Hours' }, { name: 'Bluetooth', value: '5.3' }, { name: 'Warranty', value: '2 Years' }];

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price !== undefined ? initialData.price : '',
    oldPrice: initialData?.oldPrice || '',
    discount: initialData?.discount || '',
    category: initialData?.category || (categories[0]?.name || 'Electronics'),
    brand: initialData?.brand || 'NovaCart',
    sku: initialData?.sku || '',
    images: initialData?.images ? initialData.images.join('\n') : initialData?.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    stock: initialData?.stock !== undefined ? initialData.stock : 15,
    featured: initialData?.featured || false,
    isActive: initialData?.isActive !== undefined ? initialData.isActive : true,
    specifications: initialSpecifications,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    Promise.all(files.map((file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }))).then((uploadedImages) => {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images.split('\n'), ...uploadedImages].filter(Boolean).join('\n'),
      }));
    });
    e.target.value = '';
  };

  const updateSpecification = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      specifications: prev.specifications.map((spec, specIndex) => specIndex === index ? { ...spec, [field]: value } : spec),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Parse image URLs
    const imagesArr = formData.images
      .split('\n')
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    const specsObj = formData.specifications.reduce((specs, spec) => {
      if (spec.name.trim() && spec.value.trim()) specs[spec.name.trim()] = spec.value.trim();
      return specs;
    }, {});

    onSave({
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      oldPrice: formData.oldPrice ? Number(formData.oldPrice) : 0,
      discount: formData.discount ? Number(formData.discount) : 0,
      category: formData.category,
      brand: formData.brand,
      sku: formData.sku,
      images: imagesArr,
      specifications: specsObj,
      stock: Number(formData.stock),
      featured: formData.featured,
      isActive: formData.isActive,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content admin-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              className="form-input"
              required
              placeholder="e.g. AcoustiQ Apex Wireless ANC Headphones"
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-input form-select"
              >
                {categories.map((c) => (
                  <option key={c._id || c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Brand</label>
              <input
                name="brand"
                type="text"
                value={formData.brand}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g. AcoustiQ Labs"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">SKU</label>
            <input name="sku" type="text" value={formData.sku} onChange={handleChange} className="form-input" placeholder="e.g. NOVA-HEAD-001" />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Old Price ($) (Optional for Discount)</label>
              <input
                name="oldPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.oldPrice}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Stock Quantity *</label>
              <input
                name="stock"
                type="number"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Discount %</label>
              <input
                name="discount"
                type="number"
                min="0"
                max="100"
                value={formData.discount}
                onChange={handleChange}
                className="form-input"
                placeholder="Auto-calculated if Old Price is set"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="flex-between mb-2">
              <label className="form-label">Product Images *</label>
              <label className="btn btn-outline btn-sm image-upload-trigger">
                <Upload size={15} />
                <span>Choose Photos</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="image-upload-input" />
              </label>
            </div>
            <textarea
              name="images"
              rows={3}
              value={formData.images}
              onChange={handleChange}
              className="form-input form-textarea"
              placeholder="Paste image URLs, one per line, or choose photos above"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="form-input form-textarea"
              required
            />
          </div>

          <div className="form-group specification-editor">
            <div className="flex-between mb-2">
              <label className="form-label">Specifications</label>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setFormData((prev) => ({ ...prev, specifications: [...prev.specifications, { name: '', value: '' }] }))}>
                <Plus size={14} /> Add Specification
              </button>
            </div>
            {formData.specifications.map((spec, index) => (
              <div className="form-row-2 specification-row" key={`${index}-${spec.name}`}>
                <input className="form-input" value={spec.name} placeholder="Name" onChange={(e) => updateSpecification(index, 'name', e.target.value)} />
                <div className="specification-value-wrap">
                  <input className="form-input" value={spec.value} placeholder="Value" onChange={(e) => updateSpecification(index, 'value', e.target.value)} />
                  <button type="button" className="remove-spec-btn" aria-label="Remove specification" onClick={() => setFormData((prev) => ({ ...prev, specifications: prev.specifications.filter((_, specIndex) => specIndex !== index) }))}><X size={15} /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-6 my-2">
            <label className="toggle-checkbox-label">
              <input
                name="featured"
                type="checkbox"
                checked={formData.featured}
                onChange={handleChange}
              />
              <span>Featured on Homepage</span>
            </label>

            <label className="toggle-checkbox-label">
              <input
                name="isActive"
                type="checkbox"
                checked={formData.isActive}
                onChange={handleChange}
              />
              <span>Publish in Storefront</span>
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={18} />
              <span>{isSaving ? (isEditing ? 'Saving Changes...' : 'Adding Product...') : (isEditing ? 'Save Changes' : 'Add Product')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Sub-component: Admin Category Modal
function AdminCategoryModal({ isOpen, initialData, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    image: initialData?.image || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80',
    description: initialData?.description || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{initialData ? 'Edit Category' : 'Add Category'}</h2>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="form-input form-textarea"
            />
          </div>
          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={18} />
              <span>Save Category</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
