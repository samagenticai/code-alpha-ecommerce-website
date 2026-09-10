import React from 'react';
import { ShoppingBag, ArrowRight } from '../components/Icons';

export function NotFoundPage({ onNavigate }) {
  return (
    <div className="error-page-wrapper">
      <div className="error-page-card">
        <div className="error-icon-circle bg-indigo-500/10 text-indigo-400">
          <ShoppingBag size={44} />
        </div>
        <h1 className="error-code">404</h1>
        <h2 className="error-title">Page Not Found</h2>
        <p className="error-message">
          The page or product link you requested does not exist or has been relocated to another section of NovaCart.
        </p>

        <button onClick={() => onNavigate('/')} className="btn btn-primary">
          <span>Back to Store</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
