import React, { useState, useEffect } from 'react';
import { ListOrdered, Package, Clock, ShieldCheck, ArrowRight, X, Truck, Check } from '../components/Icons';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TableSkeleton } from '../components/SkeletonLoader';

export function OrdersPage({ onNavigate }) {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.getMyOrders();
        if (res.success && Array.isArray(res.data)) {
          setOrders(res.data);
        }
      } catch (err) {
        console.error('Error loading orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="empty-catalog-state my-12">
        <ListOrdered size={48} className="empty-state-icon" />
        <h3>Sign In to View Orders</h3>
        <p>Please log in to your account to review your purchase history.</p>
        <button onClick={() => onNavigate('/login')} className="btn btn-primary mt-4">
          Go to Login
        </button>
      </div>
    );
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'status-delivered';
      case 'Shipped':
        return 'status-shipped';
      case 'Processing':
        return 'status-processing';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return 'status-pending';
    }
  };

  return (
    <div className="orders-page-wrapper">
      <div className="page-header-banner">
        <span className="page-eyebrow">PURCHASE HISTORY</span>
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track, review, and view invoices for all your NovaCart purchases.</p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : orders.length === 0 ? (
        <div className="empty-catalog-state my-12">
          <div className="cart-empty-icon-wrap">
            <Package size={44} className="text-slate-500" />
          </div>
          <h3>You haven't placed any orders yet.</h3>
          <p>Discover our premier collection of luxury electronics, keyboards, and accessories.</p>
          <button onClick={() => onNavigate('/shop')} className="btn btn-primary mt-4">
            <span>Explore Catalog</span>
            <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div className="orders-list-container">
          {orders.map((order) => {
            const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={order._id}
                onClick={() => setSelectedOrder(order)}
                className="order-summary-card"
                role="button"
                tabIndex={0}
              >
                <div className="order-card-header">
                  <div className="order-id-group">
                    <span className="order-label">ORDER #</span>
                    <span className="order-number">{order._id.slice(-8).toUpperCase()}</span>
                    <span className="order-date-text">• {dateStr}</span>
                  </div>

                  <div className="order-header-badges">
                    <span className={`order-status-badge ${getStatusBadgeClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <span className={`payment-status-badge ${order.paymentStatus === 'Paid' ? 'paid' : 'pending'}`}>
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="order-card-body">
                  <div className="order-items-preview">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="order-thumb-wrap" title={item.name}>
                        <img src={item.image} alt={item.name} className="order-item-thumb" />
                        <span className="order-thumb-qty">x{item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-total-block">
                    <span className="order-total-label">Total Amount</span>
                    <span className="order-total-amount">${Number(order.totalPrice).toFixed(2)}</span>
                  </div>
                </div>

                <div className="order-card-footer">
                  <span className="order-payment-method">
                    Payment via {order.paymentMethod}
                  </span>
                  <span className="view-details-link">
                    <span>View Order Details</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div
            className="modal-content order-detail-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header">
              <div>
                <h2 className="modal-title">
                  Order #{selectedOrder._id.slice(-8).toUpperCase()}
                </h2>
                <p className="modal-subtitle">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleDateString()} at{' '}
                  {new Date(selectedOrder.createdAt).toLocaleTimeString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="order-detail-body">
              {/* Status Header */}
              <div className="order-modal-status-bar">
                <div>
                  <span className="detail-meta-label">Fulfillment Status</span>
                  <span className={`order-status-badge ${getStatusBadgeClass(selectedOrder.orderStatus)} mt-1`}>
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div>
                  <span className="detail-meta-label">Payment</span>
                  <span className={`payment-status-badge ${selectedOrder.paymentStatus === 'Paid' ? 'paid' : 'pending'} mt-1`}>
                    {selectedOrder.paymentStatus} ({selectedOrder.paymentMethod})
                  </span>
                </div>
              </div>

              {/* Items List */}
              <h4 className="detail-section-title">Purchased Items</h4>
              <div className="order-modal-items-list">
                {selectedOrder.orderItems.map((item, i) => (
                  <div key={i} className="order-modal-item">
                    <img src={item.image} alt={item.name} className="modal-item-img" />
                    <div className="modal-item-info">
                      <p className="modal-item-name">{item.name}</p>
                      <p className="modal-item-sub">
                        ${Number(item.price).toFixed(2)} × {item.quantity}
                      </p>
                    </div>
                    <span className="modal-item-total">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Shipping Address */}
              <h4 className="detail-section-title mt-4">Shipping Destination</h4>
              <div className="shipping-address-box">
                <p className="recipient-name"><strong>{selectedOrder.shippingAddress.fullName}</strong></p>
                <p>{selectedOrder.shippingAddress.address}</p>
                <p>
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}
                </p>
                <p>{selectedOrder.shippingAddress.country}</p>
                <p className="recipient-phone">Phone: {selectedOrder.shippingAddress.phone}</p>
              </div>

              {/* Pricing breakdown */}
              <div className="order-breakdown-box">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>${Number(selectedOrder.subtotal).toFixed(2)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="summary-row text-emerald-400">
                    <span>Discount</span>
                    <span>-${Number(selectedOrder.discount).toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Shipping Fee</span>
                  <span>
                    {selectedOrder.shippingFee === 0 ? 'FREE' : `$${Number(selectedOrder.shippingFee).toFixed(2)}`}
                  </span>
                </div>
                <div className="summary-row total-row">
                  <span>Grand Total</span>
                  <span className="grand-total">${Number(selectedOrder.totalPrice).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setSelectedOrder(null)}
                className="btn btn-secondary w-full"
              >
                Close Order Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
