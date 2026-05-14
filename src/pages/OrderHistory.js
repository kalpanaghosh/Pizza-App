import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion } from 'framer-motion';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/orders/user");
        setOrders(res.data);
      } catch (err) {
        console.error("Orders fetch failed");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <div className="loading">Fetching your delicious history...</div>;

  return (
    <div className="dashboard-page" style={{ padding: '80px 5%', background: 'var(--bg-color)', minHeight: '80vh' }}>
      <div className="dash-container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div className="dash-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
          <h1>Your Orders 📦</h1>
          <Link to="/profile" className="btn-text">Manage Profile →</Link>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">No orders yet. <Link to="/">Order a pizza now!</Link></div>
        ) : (
          <div className="order-list">
            {orders.map(order => (
              <motion.div key={order._id} className="order-row-user" whileHover={{ x: 5 }} 
                style={{ background: 'white', padding: '20px', borderRadius: '15px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <div className="order-info">
                  <div className="order-id" style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#666' }}>#{order._id.slice(-6).toUpperCase()}</div>
                  <div className="order-items" style={{ fontWeight: '600', margin: '5px 0' }}>{order.items?.length} Items • ₹{order.totalPrice}</div>
                  <div className="order-date" style={{ fontSize: '0.8rem', color: '#888' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="order-status-actions" style={{ textAlign: 'right' }}>
                  <div className={`status-pill ${order.status.replace(' ', '-')}`} style={{ padding: '6px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '10px', display: 'inline-block' }}>
                    {order.status.toUpperCase()}
                  </div>
                  <Link to={`/track-order/${order._id}`} className="track-link" style={{ display: 'block', color: 'var(--red)', fontWeight: 'bold', fontSize: '0.85rem' }}>Live Tracking</Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <style>{`
        .status-pill.delivered { background: #d1e7dd; color: #0a3622; }
        .status-pill.received { background: #fff3cd; color: #856404; }
        .status-pill.in-kitchen { background: #cfe2ff; color: #084298; }
      `}</style>
    </div>
  );
}