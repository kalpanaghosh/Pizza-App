import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAuth } from "../App";
import { useNavigate } from "react-router-dom";
import "./Admin.css";

// Keep existing status machine values (backend expects these exact strings)
const STATUS_FLOW = ["received", "in kitchen", "sent to delivery", "delivered"];

const ORDER_BADGE_META = {
  received: { label: "Received", bg: "rgba(250,204,21,0.15)", color: "#f59e0b", border: "rgba(250,204,21,0.35)" },
  preparing: { label: "Preparing", bg: "rgba(96,165,250,0.15)", color: "#60a5fa", border: "rgba(96,165,250,0.35)" },
  "in kitchen": { label: "In Kitchen", bg: "rgba(16,185,129,0.15)", color: "#34d399", border: "rgba(16,185,129,0.35)" },
  "sent to delivery": { label: "Out for Delivery", bg: "rgba(56,189,248,0.15)", color: "#38bdf8", border: "rgba(56,189,248,0.35)" },
  delivered: { label: "Delivered", bg: "rgba(16,185,129,0.15)", color: "#10b981", border: "rgba(16,185,129,0.35)" },
};

const CHART_COLORS = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#264653", "#a8dadc"];

function formatCurrencyINR(amount) {
  const n = typeof amount === "number" ? amount : 0;
  return `₹${n.toLocaleString("en-IN")}`;
}

function safeLower(v) {
  return (v || "").toString().toLowerCase();
}

function StatusBadge({ status }) {
  const meta = ORDER_BADGE_META[status] || {
    label: (status || "").toString().replace(/\s+/g, " ").replace(/^./, (c) => c.toUpperCase()),
    bg: "rgba(148,163,184,0.15)",
    color: "#94a3b8",
    border: "rgba(148,163,184,0.35)",
  };

  return (
    <span className="order-status-badge" style={{ background: meta.bg, color: meta.color, borderColor: meta.border }}>
      {meta.label}
    </span>
  );
}

function LowStockBadge({ low }) {
  if (!low) return null;
  return (
    <span className="low-stock-badge" title="Low stock">
      ⚠ Low stock
    </span>
  );
}

function OrderRow({ order, updateStatus }) {
  const statusValue = order?.status || "received";

  return (
    <motion.div
      className="table-row"
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.15 }}
    >
      <div className="cell cell-id">
        <div className="order-id">#{(order._id || "").slice(-6).toUpperCase()}</div>
        <div className="cell-sub">{order?.createdAt ? new Date(order.createdAt).toLocaleTimeString() : "—"}</div>
      </div>

      <div className="cell cell-customer">
        <div className="cell-title">{order?.address?.split(",")?.[0] || "—"}</div>
        <div className="cell-sub">{order?.phone || "—"}</div>
      </div>

      <div className="cell cell-items">
        <div className="cell-title">{order?.items?.length || 0} Items</div>
        <div className="cell-sub">{formatCurrencyINR(order?.totalPrice || 0)}</div>
      </div>

      <div className="cell cell-status">
        <div className="status-stack">
          <StatusBadge status={statusValue} />
          {/* Keep functionality: update status still works, but UI is badge-first */}
          <select
            className="status-select"
            value={statusValue}
            onChange={(e) => updateStatus(order._id, e.target.value)}
            aria-label="Update order status"
          >
            {STATUS_FLOW.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}

function InventoryRow({ item, updateStock }) {
  const stock = item?.stock || 0;
  const isLow = stock < 10;

  return (
    <div className="table-row" style={{ alignItems: "center" }}>
      <div className="cell cell-id">
        <div className="cell-title">{item?.name || "—"}</div>
        <div className="cell-sub">{item?._id ? `ID: ${(item._id || "").slice(-6)}` : "—"}</div>
      </div>

      <div className="cell cell-items">
        <div className="stock-num">{stock}</div>
        <LowStockBadge low={isLow} />
      </div>

      <div className="cell cell-status">
        <div className="inv-actions">
          <button className="inv-btn" onClick={() => updateStock(item.category, item._id, stock + 10)}>
            +10
          </button>
          <button className="inv-btn" onClick={() => updateStock(item.category, item._id, stock + 50)}>
            +50
          </button>
          <button
            className="inv-btn inv-btn-outline"
            onClick={() => {
              const val = prompt("Enter exact stock count:", stock);
              if (val !== null) updateStock(item.category, item._id, parseInt(val, 10));
            }}
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminNew() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState({ bases: [], sauces: [], cheeses: [], veggies: [] });

  // Dummy inventory (only used if backend returns empty arrays)
  const dummyInventory = useMemo(
    () => ({
      bases: [
        { _id: "dummy-base-1", name: "Pizza Base", category: "bases", stock: 12 },
        { _id: "dummy-base-2", name: "Whole Wheat Base", category: "bases", stock: 6 },
      ],
      sauces: [
        { _id: "dummy-sauce-1", name: "Tomato Sauce", category: "sauces", stock: 9, threshold: 10 },
        { _id: "dummy-sauce-2", name: "Spicy Arrabbiata", category: "sauces", stock: 20 },
      ],
      cheeses: [
        { _id: "dummy-cheese-1", name: "Mozzarella", category: "cheeses", stock: 8, threshold: 10 },
        { _id: "dummy-cheese-2", name: "Cheddar", category: "cheeses", stock: 18 },
      ],
      veggies: [
        { _id: "dummy-veg-1", name: "Capsicum", category: "veggies", stock: 15 },
        { _id: "dummy-veg-2", name: "Olives", category: "veggies", stock: 4, threshold: 10 },
      ],
    }),
    []
  );

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    avgOrderValue: 0,
    todayOrders: 0,
    lowStockCount: 0,
  });
  const [now, setNow] = useState(() => new Date());

  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setNow(new Date()), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Ensure admin page is isolated from user navbar/Footer spacing
  // (UI-only: uses body class to reduce any inherited layout whitespace)
  useEffect(() => {
    // Purely UI tweak to reduce any global layout spacing interference
    document.body.classList.add("admin-only-page");
    // Hide any potential user navbar/footer overlays by ensuring admin layout uses full height.
    return () => document.body.classList.remove("admin-only-page");
  }, []);



  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, invRes] = await Promise.all([
        axios.get("http://localhost:5001/api/orders"),
        axios.get("http://localhost:5001/api/inventory"),
      ]);

      setOrders(ordersRes.data);

      // If backend returns empty inventory, fallback to dummy data (UI-only)
      const incomingInv = invRes.data || {};
      const hasAny = Object.values(incomingInv).some((cat) => Array.isArray(cat) && cat.length > 0);
      const safeInv = hasAny ? incomingInv : dummyInventory;

      setInventory(safeInv);
      calculateStats(ordersRes.data, safeInv);

    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersData, invData) => {
    const totalOrders = ordersData?.length || 0;
    const totalRevenue = (ordersData || []).reduce((sum, order) => sum + (order.totalPrice || 0), 0);
    const pendingOrders = (ordersData || []).filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
    const deliveredOrders = (ordersData || []).filter((o) => o.status === "delivered").length;
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    const today = new Date().toDateString();
    const todayOrders = (ordersData || []).filter((o) => new Date(o.createdAt).toDateString() === today).length;

    let lowStockCount = 0;
    Object.values(invData || {}).forEach((cat) => {
      (cat || []).forEach((item) => {
        if ((item.stock || 0) < 10) lowStockCount += 1;
      });
    });

    setStats({
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      avgOrderValue,
      todayOrders,
      lowStockCount,
    });
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:5001/api/admin/order/${orderId}`, { status: newStatus });
      const updatedOrders = orders.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o));
      setOrders(updatedOrders);
      calculateStats(updatedOrders, inventory);
    } catch (err) {
      alert("Failed to update status ❌");
    }
  };

  const updateInvStock = async (category, itemId, newStock) => {
    try {
      await axios.put(`http://localhost:5001/api/admin/inventory/${category}/${itemId}`, { stock: newStock });
      const updatedInv = { ...inventory };
      updatedInv[category] = (updatedInv[category] || []).map((i) => (i._id === itemId ? { ...i, stock: newStock } : i));
      setInventory(updatedInv);
      calculateStats(orders, updatedInv);
    } catch (err) {
      alert("Failed to update stock ❌");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = safeLower(searchQuery);
    if (!q) return (orders || []).slice().reverse();
    return (orders || [])
      .filter((o) => o?._id?.toLowerCase()?.includes(q) || o?.phone?.includes(searchQuery))
      .slice()
      .reverse();
  }, [orders, searchQuery]);

  const inventoryFlat = useMemo(() => {
    const result = [];
    const inv = inventory || {};
    Object.entries(inv).forEach(([category, items]) => {
      (items || []).forEach((it) => {
        result.push({ ...it, category });
      });
    });
    return result;
  }, [inventory]);

  const lowStockItems = useMemo(() => inventoryFlat.filter((i) => (i.stock || 0) < 10), [inventoryFlat]);

  const getRevenueData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayOrders = (orders || []).filter((o) => new Date(o.createdAt).toDateString() === date.toDateString());
      const revenue = dayOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
      const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      last7Days.push({ date: dateStr, revenue, count: dayOrders.length });
    }
    return last7Days;
  };

  const statusDistribution = useMemo(() => {
    const counts = {};
    (orders || []).forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const topPizzas = useMemo(() => {
    const sales = {};
    (orders || []).forEach((o) =>
      o.items?.forEach((i) => {
        const n = i.name || "Custom";
        sales[n] = (sales[n] || 0) + (i.quantity || 1);
      })
    );
    return Object.entries(sales)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [orders]);

  const handleLogout = () => {
    logout();
    navigate("/admin-login");
  };

  if (loading) {
    return (
      <div className="admin-new-page">
        <div className="admin-loader">
          <div className="loader-pizza">🍕</div>
          <p>Analyzing Kitchen Data…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-new-page">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">🍕</div>
          <div className="brand-text">
            <div className="brand-title">PizzaHub</div>
            <div className="brand-sub">Admin Panel</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {[
            { key: "overview", label: "Dashboard", icon: "📊" },
            { key: "orders", label: "Orders", icon: "🧾" },
            { key: "inventory", label: "Inventory", icon: "📦" },
            { key: "analytics", label: "Analytics", icon: "📈" },
          ].map((item) => (
            <button
              key={item.key}
              className={`sidebar-link ${activeTab === item.key ? "active" : ""}`}
              onClick={() => setActiveTab(item.key)}
            >
              <span className="sidebar-ico">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <span className="sidebar-ico">🚪</span>
            <span className="sidebar-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="top-left">
            <div className="top-title">Management Suite</div>
            <div className="top-sub">Operations, orders & inventory monitoring</div>
          </div>

          <div className="top-right">
            <div className="top-chip">
              <span className="top-chip-ico">🔔</span>
              <span className="top-chip-text">Notifications</span>
              {stats.lowStockCount > 0 && <span className="notif-dot" title="Low stock alerts" />}
            </div>

            <div className="top-time" title="Current date & time">
              {now.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}{" "}
              {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
            </div>

            <div className="admin-avatar" title="Admin profile">
              <span className="avatar-circle">{(user?.name || "Admin").slice(0, 1).toUpperCase()}</span>
              <div className="avatar-meta">
                <div className="avatar-name">{user?.name || "Admin"}</div>
                <div className="avatar-role">Partner Admin</div>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-grid">
          <div className="stat-card2 stat-revenue" role="group" aria-label="Revenue">
            <div className="stat-icon2">💰</div>
            <div className="stat-body2">
              <div className="stat-label2">Revenue</div>
              <div className="stat-value2">{formatCurrencyINR(stats.totalRevenue)}</div>
              <div className="stat-change2">Avg / order: {formatCurrencyINR(stats.avgOrderValue)}</div>
            </div>
          </div>

          <div className="stat-card2 stat-orders" role="group" aria-label="Orders">
            <div className="stat-icon2">🧾</div>
            <div className="stat-body2">
              <div className="stat-label2">Orders</div>
              <div className="stat-value2">{stats.totalOrders}</div>
              <div className="stat-change2">Today: +{stats.todayOrders}</div>
            </div>
          </div>

          <div className="stat-card2 stat-active" role="group" aria-label="Active">
            <div className="stat-icon2">⏳</div>
            <div className="stat-body2">
              <div className="stat-label2">Active</div>
              <div className="stat-value2">{stats.pendingOrders}</div>
              <div className="stat-change2">In progress</div>
            </div>
          </div>

          <div className={`stat-card2 ${stats.lowStockCount ? "stat-low" : "stat-kitchen"}`} role="group" aria-label="Kitchen load">
            <div className="stat-icon2">🔥</div>
            <div className="stat-body2">
              <div className="stat-label2">Kitchen Load</div>
              <div className="stat-value2">{Math.round((stats.pendingOrders / 10) * 100)}%</div>
              <div className="stat-change2">
                {stats.lowStockCount ? `${stats.lowStockCount} low stock alerts` : "All systems nominal"}
              </div>
            </div>
          </div>
        </section>

        {/* Tab content */}
        <nav className="admin-tabbar" aria-label="Admin sections">
          {[
            { key: "overview", label: "Dashboard" },
            { key: "orders", label: "Orders" },
            { key: "inventory", label: "Inventory" },
            { key: "analytics", label: "Analytics" },
          ].map((t) => (
            <button key={t.key} className={`tab-pill ${activeTab === t.key ? "active" : ""}`} onClick={() => setActiveTab(t.key)}>
              {t.label}
            </button>
          ))}

          <button className="sync-btn" onClick={fetchData}>
            🔄 Sync
          </button>
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="tab-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === "overview" && (
              <div className="two-col">
                <div className="panel card-gradient">
                  <div className="panel-head">
                    <div className="panel-title">Revenue Trend</div>
                    <div className="panel-sub">Last 7 days</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={getRevenueData()}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#e63946" stopOpacity={0.85} />
                            <stop offset="100%" stopColor="#e63946" stopOpacity={0.05} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <YAxis tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <Tooltip contentStyle={{ background: "rgba(15,23,42,0.95)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)" }} />
                        <Area type="monotone" dataKey="revenue" stroke="#e63946" fill="url(#revGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel card-gradient2">
                  <div className="panel-head">
                    <div className="panel-title">Status Mix</div>
                    <div className="panel-sub">Current distribution</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={statusDistribution} dataKey="value" innerRadius={62} outerRadius={100} paddingAngle={5}>
                          {statusDistribution.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel card-gradient3" style={{ gridColumn: "1 / -1" }}>
                  <div className="panel-head">
                    <div className="panel-title">Top Varieties</div>
                    <div className="panel-sub">By quantity sold</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={topPizzas} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.08)" />
                        <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <YAxis dataKey="name" type="category" tick={{ fill: "rgba(255,255,255,0.8)" }} width={110} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#f4a261" radius={[0, 8, 8, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <div className="panel-title">Orders</div>
                    <div className="panel-sub">Update order status and search by Order ID / Phone</div>
                  </div>

                  <div className="panel-actions">
                    <div className="search-box">
                      <span className="search-ico">🔎</span>
                      <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Order ID or Phone…"
                        className="search-input"
                      />
                    </div>
                  </div>
                </div>

                <div className="table">
                  <div className="table-head">
                    <div className="cell cell-id">Order</div>
                    <div className="cell cell-customer">Customer</div>
                    <div className="cell cell-items">Items</div>
                    <div className="cell cell-status">Status</div>
                  </div>
                  <div className="table-body">
                    <AnimatePresence initial={false}>
                      {filteredOrders.length ? (
                        filteredOrders.map((order) => (
                          <OrderRow key={order._id} order={order} updateStatus={updateOrderStatus} />
                        ))
                      ) : (
                        <div className="empty-inline">No orders match your search.</div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "inventory" && (
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <div className="panel-title">Inventory</div>
                    <div className="panel-sub">Low stock warnings + quick stock adjustments</div>
                  </div>

                  <div className="panel-actions">
                    {stats.lowStockCount > 0 && (
                      <div className="warn-pill">
                        ⚠ {stats.lowStockCount} low stock items
                      </div>
                    )}
                  </div>
                </div>

                <div className="table">
                  <div className="table-head">
                    <div className="cell cell-id">Item</div>
                    <div className="cell cell-items">Stock</div>
                    <div className="cell cell-status">Actions</div>
                  </div>
                  <div className="table-body">
                    {inventoryFlat.length ? (
                      inventoryFlat.map((item) => (
                        <InventoryRow key={`${item.category}-${item._id}`} item={item} updateStock={updateInvStock} />
                      ))
                    ) : (
                      <div className="empty-inline">No inventory found.</div>
                    )}
                  </div>
                </div>

                {lowStockItems.length > 0 && (
                  <div className="lowstock-footer">
                    Low stock detected: {lowStockItems
                      .slice(0, 6)
                      .map((i) => i.name)
                      .join(", ")}
                    {lowStockItems.length > 6 ? "…" : ""}
                  </div>
                )}
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="two-col">
                <div className="panel">
                  <div className="panel-head">
                    <div className="panel-title">Order Volume</div>
                    <div className="panel-sub">Count per day</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={getRevenueData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <YAxis tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#2a9d8f" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-head">
                    <div className="panel-title">Status Distribution</div>
                    <div className="panel-sub">Pie breakdown</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={statusDistribution} dataKey="value" innerRadius={62} outerRadius={100} paddingAngle={5}>
                          {statusDistribution.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel" style={{ gridColumn: "1 / -1" }}>
                  <div className="panel-head">
                    <div className="panel-title">Top Selling Varieties</div>
                    <div className="panel-sub">Vertical bar chart</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={topPizzas} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.08)" />
                        <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.8)" }} />
                        <YAxis dataKey="name" type="category" tick={{ fill: "rgba(255,255,255,0.8)" }} width={130} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#f4a261" radius={[0, 10, 10, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

