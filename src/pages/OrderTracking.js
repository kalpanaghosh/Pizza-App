import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import './OrderTracking.css';

const ORDER_STATUSES = [
  {
    id: 'placed',
    title: 'Order Placed',
    icon: '✅',
    description: 'Your order has been received',
    color: '#10b981'
  },
  {
    id: 'preparing',
    title: 'Preparing',
    icon: '👨‍🍳',
    description: 'Our chefs are making your pizza',
    color: '#f59e0b'
  },
  {
    id: 'out_for_delivery',
    title: 'Out for Delivery',
    icon: '🚚',
    description: 'Your order is on the way',
    color: '#3b82f6'
  },
  {
    id: 'delivered',
    title: 'Delivered',
    icon: '🎉',
    description: 'Enjoy your meal!',
    color: '#e63946'
  }
];

function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('placed');
  const [loading, setLoading] = useState(true);
  const [estimatedTime, setEstimatedTime] = useState(30);

  useEffect(() => {
    let timerInterval;
    
    const fetchOrderData = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get(`http://localhost:5001/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Map backend status to tracking UI status
        const statusMap = {
          'received': 'placed',
          'preparing': 'preparing',
          'in_kitchen': 'preparing',
          'out_for_delivery': 'out_for_delivery',
          'delivered': 'delivered',
          'cancelled': 'placed'
        };

        const backendStatus = data.status || 'received';
        const uiStatus = statusMap[backendStatus] || 'placed';

        setOrderData({
          orderId: orderId,
          items: data.items,
          total: data.totalPrice,
          address: data.address,
          phone: data.phone,
          paymentMethod: data.paymentMethod,
          orderTime: new Date(data.createdAt).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })
        });
        setCurrentStatus(uiStatus);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching order tracking data:", err);
      }
    };

    fetchOrderData();
    const statusInterval = setInterval(fetchOrderData, 5000); // poll every 5s

    // Countdown timer
    timerInterval = setInterval(() => {
      setEstimatedTime(prev => {
        if (prev > 0 && currentStatus !== 'delivered') {
          return prev - 1;
        }
        return prev;
      });
    }, 60000); // Update every minute

    return () => {
      clearInterval(statusInterval);
      clearInterval(timerInterval);
    };
  }, [orderId, currentStatus]);

  const getCurrentStatusIndex = () => {
    return ORDER_STATUSES.findIndex(s => s.id === currentStatus);
  };

  const getProgressPercentage = () => {
    const index = getCurrentStatusIndex();
    return ((index + 1) / ORDER_STATUSES.length) * 100;
  };

  if (loading) {
    return (
      <div className="order-tracking-page">
        <div className="tracking-loader">
          <div className="loader-pizza">🍕</div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-tracking-page">
      <div className="tracking-container">
        {/* Header */}
        <motion.div 
          className="tracking-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="back-btn" onClick={() => navigate('/')}>
            ← Back to Home
          </button>
          <h1>Track Your Order</h1>
          <p className="order-id">Order ID: <strong>{orderData.orderId}</strong></p>
        </motion.div>

        {/* Estimated Time Card */}
        {currentStatus !== 'delivered' && (
          <motion.div 
            className="estimated-time-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="time-icon">⏱️</div>
            <div className="time-content">
              <h3>Estimated Delivery Time</h3>
              <div className="time-display">
                <span className="time-value">{estimatedTime}</span>
                <span className="time-unit">minutes</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Progress Bar */}
        <motion.div 
          className="progress-section"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="progress-bar-container">
            <motion.div 
              className="progress-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
          </div>
          <div className="progress-percentage">
            {Math.round(getProgressPercentage())}% Complete
          </div>
        </motion.div>

        {/* Status Timeline */}
        <div className="status-timeline">
          {ORDER_STATUSES.map((status, index) => {
            const currentIndex = getCurrentStatusIndex();
            const isCompleted = index <= currentIndex;
            const isActive = index === currentIndex;

            return (
              <motion.div
                key={status.id}
                className={`status-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              >
                <div className="status-icon-wrapper">
                  <motion.div 
                    className="status-icon"
                    animate={isActive ? { 
                      scale: [1, 1.2, 1],
                      rotate: [0, 10, -10, 0]
                    } : {}}
                    transition={{ 
                      duration: 2,
                      repeat: isActive ? Infinity : 0,
                      repeatDelay: 1
                    }}
                  >
                    {status.icon}
                  </motion.div>
                  {isCompleted && (
                    <motion.div 
                      className="status-checkmark"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      ✓
                    </motion.div>
                  )}
                </div>
                <div className="status-content">
                  <h3>{status.title}</h3>
                  <p>{status.description}</p>
                  {isActive && (
                    <motion.div 
                      className="status-pulse"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      In Progress...
                    </motion.div>
                  )}
                </div>
                {index < ORDER_STATUSES.length - 1 && (
                  <div className={`status-connector ${isCompleted ? 'completed' : ''}`} />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Order Details */}
        <motion.div 
          className="order-details-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <h2>Order Details</h2>
          
          <div className="detail-section">
            <h3>🍕 Items</h3>
            <div className="order-items-list">
              {orderData.items.map((item, index) => (
                <div key={index} className="order-item-row">
                  <span className="item-name">
                    {item.name} <span className="item-qty">x{item.quantity}</span>
                  </span>
                  <span className="item-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="order-total-row">
                <span>Total</span>
                <span className="total-amount">₹{orderData.total}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>📍 Delivery Address</h3>
            <p>{orderData.address}</p>
          </div>

          <div className="detail-section">
            <h3>📞 Contact</h3>
            <p>{orderData.phone}</p>
          </div>

          <div className="detail-section">
            <h3>💳 Payment Method</h3>
            <p>{orderData.paymentMethod}</p>
          </div>

          <div className="detail-section">
            <h3>🕐 Order Time</h3>
            <p>{orderData.orderTime}</p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          className="tracking-actions"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
        >
          {currentStatus === 'delivered' ? (
            <>
              <button className="btn-primary" onClick={() => navigate('/')}>
                Order Again
              </button>
              <Link to="/" className="btn-outline">
                Back to Home
              </Link>
            </>
          ) : (
            <>
              <button className="btn-help">
                Need Help?
              </button>
              <button className="btn-cancel">
                Cancel Order
              </button>
            </>
          )}
        </motion.div>

        {/* Delivery Animation */}
        {currentStatus === 'out_for_delivery' && (
          <motion.div 
            className="delivery-animation"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            🚚
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;
