import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './OrderSuccess.css';

function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showContent, setShowContent] = useState(false);
  const orderDetails = location.state || {};

  useEffect(() => {
    // Trigger content animation after check animation
    const timer = setTimeout(() => setShowContent(true), 800);
    return () => clearTimeout(timer);
  }, []);

  // Confetti effect
  useEffect(() => {
    const createConfetti = () => {
      const confettiContainer = document.querySelector('.confetti-container');
      if (!confettiContainer) return;

      for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.backgroundColor = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a'][Math.floor(Math.random() * 4)];
        confettiContainer.appendChild(confetti);
      }
    };

    createConfetti();
  }, []);

  return (
    <div className="order-success-page">
      <div className="confetti-container"></div>
      
      <div className="success-container">
        {/* Animated Success Check */}
        <div className="success-animation">
          <div className="success-circle">
            <div className="success-checkmark">
              <div className="check-icon">
                <span className="icon-line line-tip"></span>
                <span className="icon-line line-long"></span>
                <div className="icon-circle"></div>
                <div className="icon-fix"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Content */}
        <div className={`success-content ${showContent ? 'show' : ''}`}>
          <h1 className="success-title">Order Placed Successfully! 🎉</h1>
          <p className="success-message">
            Thank you for your order! Your delicious pizza is being prepared with love.
          </p>

          {/* Order Info */}
          <div className="order-info-card">
            <div className="order-info-header">
              <span className="order-icon">📦</span>
              <div>
                <h3>Order Details</h3>
                <p className="order-id">Order #{orderDetails.orderId || 'PIZZA' + Date.now().toString().slice(-6)}</p>
              </div>
            </div>

            <div className="order-stats">
              <div className="stat-item">
                <div className="stat-icon">🍕</div>
                <div className="stat-details">
                  <span className="stat-value">{orderDetails.itemCount || 2}</span>
                  <span className="stat-label">Items</span>
                </div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-icon">💰</div>
                <div className="stat-details">
                  <span className="stat-value">₹{orderDetails.total || 599}</span>
                  <span className="stat-label">Total</span>
                </div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-icon">⏱</div>
                <div className="stat-details">
                  <span className="stat-value">30 min</span>
                  <span className="stat-label">Delivery</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="order-timeline">
            <div className="timeline-item active">
              <div className="timeline-icon">✅</div>
              <div className="timeline-content">
                <h4>Order Confirmed</h4>
                <p>Your order has been received</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-icon">👨‍🍳</div>
              <div className="timeline-content">
                <h4>Preparing</h4>
                <p>Chef is making your pizza</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-icon">🚚</div>
              <div className="timeline-content">
                <h4>On the Way</h4>
                <p>Delivery partner will pick up</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-icon">🏠</div>
              <div className="timeline-content">
                <h4>Delivered</h4>
                <p>Enjoy your meal!</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="success-actions">
            <button className="btn-track" onClick={() => navigate(`/track-order/${orderDetails.orderId || 'PIZZA' + Date.now().toString().slice(-6)}`)}>
              <span className="btn-icon">📍</span>
              Track Order
            </button>
            <button className="btn-continue" onClick={() => navigate('/')}>
              <span className="btn-icon">🍕</span>
              Continue Shopping
            </button>
          </div>

          {/* Additional Info */}
          <div className="success-footer">
            <div className="footer-item">
              <span className="footer-icon">📧</span>
              <span>Order confirmation sent to your email</span>
            </div>
            <div className="footer-item">
              <span className="footer-icon">💬</span>
              <span>Need help? Contact support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
