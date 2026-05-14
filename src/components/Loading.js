import React from 'react';
import './Loading.css';

// Full Page Loader
export function PageLoader() {
  return (
    <div className="page-loader">
      <div className="loader-content">
        <div className="pizza-loader">
          <div className="pizza-slice"></div>
          <div className="pizza-slice"></div>
          <div className="pizza-slice"></div>
          <div className="pizza-slice"></div>
        </div>
        <h3>Loading PizzaHub...</h3>
        <p>Preparing something delicious</p>
      </div>
    </div>
  );
}

// Button Spinner
export function ButtonSpinner() {
  return <span className="btn-spinner"></span>;
}

// Card Skeleton Loader
export function PizzaCardSkeleton() {
  return (
    <div className="pizza-card-skeleton">
      <div className="skeleton-image shimmer"></div>
      <div className="skeleton-body">
        <div className="skeleton-tag shimmer"></div>
        <div className="skeleton-title shimmer"></div>
        <div className="skeleton-text shimmer"></div>
        <div className="skeleton-text short shimmer"></div>
        <div className="skeleton-footer">
          <div className="skeleton-price shimmer"></div>
          <div className="skeleton-button shimmer"></div>
        </div>
      </div>
    </div>
  );
}

// Grid of Skeleton Cards
export function PizzaGridSkeleton({ count = 6 }) {
  return (
    <div className="pizza-grid">
      {Array.from({ length: count }).map((_, i) => (
        <PizzaCardSkeleton key={i} />
      ))}
    </div>
  );
}

// Inline Spinner
export function InlineSpinner({ size = 'medium' }) {
  return <div className={`inline-spinner spinner-${size}`}></div>;
}

// Dots Loader
export function DotsLoader() {
  return (
    <div className="dots-loader">
      <span className="dot"></span>
      <span className="dot"></span>
      <span className="dot"></span>
    </div>
  );
}

// Cart Item Skeleton
export function CartItemSkeleton() {
  return (
    <div className="cart-item-skeleton">
      <div className="skeleton-cart-image shimmer"></div>
      <div className="skeleton-cart-details">
        <div className="skeleton-cart-title shimmer"></div>
        <div className="skeleton-cart-price shimmer"></div>
      </div>
      <div className="skeleton-cart-actions">
        <div className="skeleton-cart-quantity shimmer"></div>
      </div>
    </div>
  );
}

// Order Summary Skeleton
export function OrderSummarySkeleton() {
  return (
    <div className="order-summary-skeleton">
      <div className="skeleton-summary-header shimmer"></div>
      <div className="skeleton-summary-items">
        {[1, 2, 3].map(i => (
          <div key={i} className="skeleton-summary-item">
            <div className="skeleton-summary-icon shimmer"></div>
            <div className="skeleton-summary-text shimmer"></div>
            <div className="skeleton-summary-price shimmer"></div>
          </div>
        ))}
      </div>
      <div className="skeleton-summary-total shimmer"></div>
    </div>
  );
}

// Pulse Loader (for images)
export function ImageLoader() {
  return (
    <div className="image-loader">
      <div className="pulse-circle"></div>
    </div>
  );
}

// Progress Bar Loader
export function ProgressLoader({ progress = 0 }) {
  return (
    <div className="progress-loader">
      <div className="progress-bar" style={{ width: `${progress}%` }}></div>
    </div>
  );
}

export default {
  PageLoader,
  ButtonSpinner,
  PizzaCardSkeleton,
  PizzaGridSkeleton,
  InlineSpinner,
  DotsLoader,
  CartItemSkeleton,
  OrderSummarySkeleton,
  ImageLoader,
  ProgressLoader,
};
