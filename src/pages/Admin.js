import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Admin.css';
import { Link } from "react-router-dom";

const STATUS_FLOW = ["received", "preparing", "in kitchen", "out for delivery", "delivered"];

const STATUS_CONFIG = {
  received: { bg: "#fff3cd", color: "#856404", icon: "📩" },
  preparing: { bg: "#cfe2ff", color: "#084298", icon: "👨🍳" },
  "in kitchen": { bg: "#e2d9f3", color: "#5a32a3", icon: "🍕" },
  "out for delivery": { bg: "#d1ecf1", color: "#0c5460", icon: "🚚" },
  delivered: { bg: "#d1e7dd", color: "#0a3622", icon: "✅" }
};

const CHART_COLORS = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#264653'];

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    avgOrderValue: 0,
    todayOrders: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, pizzasRes] = await Promise.all([
        axios.get("http://localhost:5001/api/orders"),
        axios.get("http://localhost:5001/api/pizzas")
      ]);
      
      setOrders(ordersRes.data);
      setPizzas(pizzasRes.data);
      calculateStats(ordersRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersData) => {
    const totalOrders = ordersData.length;
    const totalRevenue = ordersData.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
    const pendingOrders = ordersData.filter(o => o.status === 'pending' || o.status === 'preparing').length;
    const deliveredOrders = ordersData.filter(o => o.status === 'delivered').length;
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    
    const today = new Date().toDateString();
    const todayOrders = ordersData.filter(o => 
      new Date(o.createdAt).toDateString() === today
    ).length;

    setStats({
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      avgOrderValue,
      todayOrders
    });
  };

  const markDelivered = async (id) => {
    try {
      await axios.put(`http://localhost:5001/api/admin/order/${id}`, { status: "delivered" });
      const updatedOrders = orders.map((o) => 
        o._id === id ? { ...o, status: "delivered" } : o
      );
      setOrders(updatedOrders);
      calculateStats(updatedOrders);
    } catch (err) {
      alert("Failed to update status ❌");
    }
  };

  // Chart Data
  const getRevenueChartData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dayRevenue = orders
        .filter(o => new Date(o.createdAt).toDateString() === date.toDateString())
        .reduce((sum, o) => sum + (o.totalPrice || 0), 0);
      
      last7Days.push({ date: dateStr, revenue: dayRevenue, orders: orders.filter(o => new Date(o.createdAt).toDateString() === date.toDateString()).length });
    }
    return last7Days;
  };

  const getStatusChartData = () => {
    const statusCount = {};
    orders.forEach(order => {
      statusCount[order.status] = (statusCount[order.status] || 0) + 1;
    });
    return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
  };

  const getTopPizzas = () => {
    const pizzaCount = {};
    orders.forEach(order => {
      order.items?.forEach(item => {
        const name = item.name || 'Unknown';
        pizzaCount[name] = (pizzaCount[name] || 0) + item.quantity;
      });
    });
    return Object.entries(pizzaCount)
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-loader">
          <div className="loader-pizza">🍕</div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* Header */}
        <motion.div 
          className="admin-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
          <Link to="/">← Back to Home</Link>
            <h1>🛠️ Admin Dashboard</h1>
            <p>Manage your pizza business</p>
          </div>
          <div className="header-actions">
            <button className="btn-refresh" onClick={fetchData}>
              🔄 Refresh
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <motion.div 
            className="stat-card stat-card-primary"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>Total Orders</h3>
              <div className="stat-value">{stats.totalOrders}</div>
              <div className="stat-change positive">+{stats.todayOrders} today</div>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card stat-card-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>Total Revenue</h3>
              <div className="stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
              <div className="stat-change positive">Avg: ₹{stats.avgOrderValue}</div>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card stat-card-warning"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>Pending Orders</h3>
              <div className="stat-value">{stats.pendingOrders}</div>
              <div className="stat-change">Needs attention</div>
            </div>
          </motion.div>

          <motion.div 
            className="stat-card stat-card-info"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Delivered</h3>
              <div className="stat-value">{stats.deliveredOrders}</div>
              <div className="stat-change positive">{Math.round((stats.deliveredOrders / stats.totalOrders) * 100) || 0}% completion</div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 Orders ({orders.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📈 Analytics
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <motion.div 
            className="tab-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="charts-grid">
              {/* Revenue Chart */}
              <div className="chart-card">
                <h3>📈 Revenue Trend (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getRevenueChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="date" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip 
                      contentStyle={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#e63946" strokeWidth={3} dot={{ fill: '#e63946', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Status Distribution */}
              <div className="chart-card">
                <h3>📊 Order Status Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={getStatusChartData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getStatusChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Pizzas */}
            <div className="chart-card">
              <h3>🍕 Top Selling Pizzas</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getTopPizzas()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="name" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px' }}
                  />
                  <Bar dataKey="sales" fill="#e63946" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {activeTab === 'orders' && (
          <motion.div 
            className="tab-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="orders-grid">
                {orders.map((order, index) => (
                  <motion.div 
                    key={order._id}
                    className="order-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <div className="order-header">
                      <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                      <span 
                        className="order-status"
                        style={{
                          background: STATUS_CONFIG[order.status]?.bg,
                          color: STATUS_CONFIG[order.status]?.color
                        }}
                      >
                        {STATUS_CONFIG[order.status]?.icon} {order.status}
                      </span>
                    </div>

                    <div className="order-price">₹{order.totalPrice}</div>
                    
                    <div className="order-details">
                      <div className="detail-row">
                        <span className="detail-icon">📍</span>
                        <span className="detail-text">{order.address}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-icon">📞</span>
                        <span className="detail-text">{order.phone}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-icon">🕐</span>
                        <span className="detail-text">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {order.status !== "delivered" && order.status !== "cancelled" && (
                      <button 
                        className="btn-deliver"
                        onClick={() => markDelivered(order._id)}
                      >
                        ✅ Mark as Delivered
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div 
            className="tab-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="analytics-grid">
              {/* Orders by Day */}
              <div className="chart-card">
                <h3>📅 Orders by Day (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getRevenueChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="date" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip 
                      contentStyle={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px' }}
                    />
                    <Bar dataKey="orders" fill="#f4a261" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Quick Stats */}
              <div className="quick-stats">
                <h3>⚡ Quick Stats</h3>
                <div className="quick-stat-item">
                  <span className="quick-stat-label">Average Order Value</span>
                  <span className="quick-stat-value">₹{stats.avgOrderValue}</span>
                </div>
                <div className="quick-stat-item">
                  <span className="quick-stat-label">Total Pizzas</span>
                  <span className="quick-stat-value">{pizzas.length}</span>
                </div>
                <div className="quick-stat-item">
                  <span className="quick-stat-label">Completion Rate</span>
                  <span className="quick-stat-value">
                    {Math.round((stats.deliveredOrders / stats.totalOrders) * 100) || 0}%
                  </span>
                </div>
                <div className="quick-stat-item">
                  <span className="quick-stat-label">Today's Orders</span>
                  <span className="quick-stat-value">{stats.todayOrders}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
