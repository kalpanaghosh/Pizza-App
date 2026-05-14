import React, { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { motion } from 'framer-motion';
import { fadeInUp } from './utils/animations';

function Admin() {
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, pending: 0, delivered: 0 });

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/admin/orders");
      setOrders(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const calculateStats = (data) => {
    const statsObj = data.reduce((acc, order) => {
      acc.totalRevenue += order.totalPrice || order.price || 0;
      if (order.status === 'delivered') acc.delivered++;
      else acc.pending++;
      return acc;
    }, { totalRevenue: 0, pending: 0, delivered: 0 });
    setStats(statsObj);
  };

  useEffect(() => {
    fetchOrders();
    // Mock inventory fetch
    setInventory([
      { name: 'Cheese', stock: 15, threshold: 20 },
      { name: 'Pizza Base', stock: 50, threshold: 10 },
      { name: 'Tomato Sauce', stock: 8, threshold: 15 }
    ]);
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:5001/api/admin/order/${orderId}`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert("Status update failed");
    }
  };

  const statusFlow = ["received", "preparing", "in kitchen", "out for delivery", "delivered"];

  return (
    <div className="admin-container" style={{ padding: '20px', background: 'var(--bg-color)' }}>
      <motion.h1 variants={fadeInUp} initial="hidden" animate="visible">Admin Command Center</motion.h1>
      
      {/* Stats Cards */}
      <div className="admin-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="stat-card" style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3>Total Revenue</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2ecc71' }}>₹{stats.totalRevenue}</p>
        </div>
        <div className="stat-card" style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3>Pending Orders</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#f1c40f' }}>{stats.pending}</p>
        </div>
        <div className="stat-card" style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3>Delivered</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#3498db' }}>{stats.delivered}</p>
        </div>
      </div>

      {/* Analytics Chart */}
      <div style={{ height: '300px', background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '30px' }}>
        <h3>Order Analytics</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={orders.slice(-10)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id" tick={false} label="Recent Orders" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="totalPrice" fill="#ff4d4d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Low Stock Alerts */}
      <div className="inventory-alerts" style={{ marginBottom: '30px' }}>
        <h3>Inventory Status</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {inventory.map(item => (
            <div key={item.name} className={`stock-tag ${item.stock < item.threshold ? 'low' : ''}`} 
              style={{ 
                padding: '10px', 
                borderRadius: '8px', 
                background: item.stock < item.threshold ? '#ffeaea' : '#eaffea',
                border: `1px solid ${item.stock < item.threshold ? '#ff4d4d' : '#2ecc71'}`
              }}>
              {item.name}: {item.stock} units {item.stock < item.threshold && '⚠️ LOW STOCK'}
            </div>
          ))}
        </div>
      </div>

      {/* Order Management Table */}
      <div className="admin-table-wrap" style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8f9fa' }}>
            <tr>
              <th style={{ padding: '15px', textAlign: 'left' }}>Order ID</th>
              <th style={{ padding: '15px', textAlign: 'left' }}>Items</th>
              <th style={{ padding: '15px', textAlign: 'left' }}>Status</th>
              <th style={{ padding: '15px', textAlign: 'left' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '15px' }}>#{order._id.slice(-6)}</td>
                <td style={{ padding: '15px' }}>
                  {order.pizzas?.map(p => p.name || 'Custom Pizza').join(', ')}
                </td>
                <td style={{ padding: '15px' }}>
                  <span className={`status-pill ${order.status.replace(/\s+/g, '-')}`} style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    textTransform: 'capitalize',
                    background: '#eee'
                  }}>
                    {order.status}
                  </span>
                </td>
                <td style={{ padding: '15px' }}>
                  <select 
                    value={order.status} 
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    style={{ padding: '5px', borderRadius: '4px' }}
                  >
                    {statusFlow.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .status-pill.delivered { background: #eaffea; color: #2ecc71; }
        .status-pill.preparing { background: #fff4e5; color: #ff9f43; }
        .status-pill.out-for-delivery { background: #e5f3ff; color: #3498db; }
        .low { animation: pulse 2s infinite; }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
      `}</style>
    </div>
  );
}

export default Admin;