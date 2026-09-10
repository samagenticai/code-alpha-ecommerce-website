import React from 'react';
import { AlertCircle, Trash2, X } from './Icons';

export function DeleteConfirmModal({
  isOpen,
  title = 'Delete Item?',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  itemDetails = null,
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  if (!isOpen) return null;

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
            <AlertCircle size={32} />
          </div>
        </div>

        <h3 className="delete-modal-title">{title}</h3>
        <p className="delete-modal-description">{message}</p>

        {itemDetails && (
          <div className="delete-product-preview">
            {itemDetails.image && (
              <img
                src={itemDetails.image}
                alt=""
                className="delete-item-thumb"
              />
            )}
            <div className="delete-item-info">
              <span className="delete-item-name">{itemDetails.name}</span>
              {itemDetails.price !== undefined && (
                <span className="delete-item-price">${Number(itemDetails.price).toFixed(2)}</span>
              )}
            </div>
          </div>
        )}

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
            <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
