import React from 'react';
import { AlertCircle, Trash2, X } from './Icons';

export function DeleteModal({
  isOpen,
  product,
  onClose,
  onConfirm,
  isDeleting,
}) {
  if (!isOpen || !product) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content delete-modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="delete-modal-icon-wrapper">
          <div className="delete-modal-icon-bg">
            <AlertCircle size={32} className="delete-warning-icon" />
          </div>
        </div>

        <h3 className="delete-modal-title">Delete Product?</h3>
        <p className="delete-modal-description">
          Are you sure you want to delete <strong>"{product.name}"</strong>? This will permanently remove it from your MongoDB catalog.
        </p>

        <div className="delete-product-preview">
          <img
            src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'}
            alt={product.name}
            className="delete-item-thumb"
          />
          <div className="delete-item-info">
            <span className="delete-item-name">{product.name}</span>
            <span className="delete-item-price">${Number(product.price).toFixed(2)}</span>
          </div>
        </div>

        <div className="modal-footer delete-actions">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="btn btn-danger"
          >
            <Trash2 size={16} />
            <span>{isDeleting ? 'Deleting...' : 'Delete Product'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
