import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-img pulse-anim"></div>
      <div className="skeleton-body">
        <div className="skeleton-row-sm pulse-anim"></div>
        <div className="skeleton-title pulse-anim"></div>
        <div className="skeleton-price-row pulse-anim"></div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="products-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="skeleton-table">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="skeleton-table-row pulse-anim">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton-table-cell pulse-anim"></div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card skeleton-stat pulse-anim">
      <div className="skeleton-stat-num"></div>
      <div className="skeleton-stat-label"></div>
    </div>
  );
}
