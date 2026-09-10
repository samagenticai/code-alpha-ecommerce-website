import React, { useEffect } from 'react';
import { Check, AlertCircle, X } from './Icons';

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className={`toast-container ${isError ? 'toast-error' : 'toast-success'}`}>
      <div className="toast-icon">
        {isError ? <AlertCircle size={18} /> : <Check size={18} />}
      </div>
      <div className="toast-content">
        <p className="toast-message">{toast.message}</p>
      </div>
      <button onClick={onClose} className="toast-close-btn" aria-label="Dismiss toast">
        <X size={14} />
      </button>
    </div>
  );
}
