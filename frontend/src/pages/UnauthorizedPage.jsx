import React from 'react';
import { AlertCircle, ArrowRight, ShieldCheck } from '../components/Icons';

export function UnauthorizedPage({ onNavigate }) {
  return (
    <div className="error-page-wrapper">
      <div className="error-page-card">
        <div className="error-icon-circle bg-rose-500/10 text-rose-500">
          <AlertCircle size={44} />
        </div>
        <h1 className="error-code">403</h1>
        <h2 className="error-title">Access Denied: Administrator Role Required</h2>
        <p className="error-message">
          You do not have administrative privileges to view this section of NovaCart. If you believe this is an error, please log in with an authorized admin account.
        </p>

        <div className="error-actions-group">
          <button onClick={() => onNavigate('/')} className="btn btn-secondary">
            Return to Store
          </button>
          <button onClick={() => onNavigate('/login')} className="btn btn-primary">
            <span>Sign in as Admin</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
