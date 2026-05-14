import React, { useEffect, useState } from "react";
import axios from "axios";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Admin from "./pages/Admin";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import OrderTracking from "./pages/OrderTracking";
import { PizzaGridSkeleton } from "./components/Loading";
import CustomPizzaBuilder from "./pages/CustomPizzaBuilder";
import Login from "./pages/login";
import Register from "./pages/register";
import OrderHistory from "./pages/OrderHistory";
import UserProfile from "./pages/UserProfile";
import { showCartToast, showErrorToast } from "./utils/toast";
import { fadeInUp, staggerContainer, cardHover } from './utils/animations';
import "./App.css";
import AdminNew from "./pages/AdminNew";

const STATUS_COLOR = {
  pending: "#fbbf24",
  preparing: "#60a5fa",
  delivered: "#34d399",
  cancelled: "#f87171",
  paid: "#a78bfa"
};

const PIZZA_EMOJIS = ["🍕", "🍕", "🍕", "🍕", "🍕", "🍕"];

// Cart Context
const CartContext = React.createContext();

export function useCart() {
  const context = React.useContext(CartContext);
  return context;
}

// Auth Context
const AuthContext = React.createContext();
export const useAuth = () => React.useContext(AuthContext);

function CartProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("token", userToken);
    localStorage.setItem("pizzaUser", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("token");
    localStorage.removeItem("pizzaUser");
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("pizzaUser");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('pizzaCart');
    return saved ? JSON.parse(saved) : [];
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (pizza) => {
    setCart(prev => {
      const existing = prev.find(item => item._id === pizza._id);
      if (existing) {
        showCartToast(pizza.name || `${pizza.base} Pizza`);
        return prev.map(item =>
          item._id === pizza._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      showCartToast(pizza.name || `${pizza.base} Pizza`);
      return [...prev, { ...pizza, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (pizzaId) => {
    setCart(prev => prev.filter(item => item._id !== pizzaId));
  };

  const updateQuantity = (pizzaId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(pizzaId);
      return;
    }
    setCart(prev =>
      prev.map(item => item._id === pizzaId ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin: user?.role === 'admin' }}>
      <CartContext.Provider value={{
        cart, cartOpen, setCartOpen, addToCart, removeFromCart,
        updateQuantity, clearCart, cartTotal, cartCount
      }}>
        {children}
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

// Protected Route Wrappers
const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  if (!user) {
    const loginPath = adminOnly ? "/admin-login" : "/login";
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  if (userOnly && isAdmin) return <Navigate to="/admin" replace />;
  return children;
};

// Cart Sidebar Component
function CartSidebar() {
  const navigate = useNavigate();
  const { cart, cartOpen, setCartOpen, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      <div className={`cart-overlay ${cartOpen ? 'active' : ''}`} onClick={() => setCartOpen(false)} />
      <div className={`cart-sidebar ${cartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>🛒 Your Cart</h2>
          <button className="cart-close" onClick={() => setCartOpen(false)}>✕</button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-icon">🍕</div>
            <p>Your cart is empty</p>
            <button className="btn-browse" onClick={() => {
              setCartOpen(false);
              document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-image">🍕</div>
                  <div className="cart-item-details">
                    <h4>{item.name || `${item.base} Pizza`}</h4>
                    <p className="cart-item-price">₹{item.price}</p>
                  </div>
                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                    </div>
                    <button className="btn-remove" onClick={() => removeFromCart(item._id)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span className="total-amount">₹{cartTotal}</span>
              </div>
              <button className="btn-checkout" onClick={handleCheckout}>
                Proceed to Checkout
              </button>
              <button className="btn-clear" onClick={clearCart}>Clear Cart</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function PizzaCard({ pizza }) {
  const { addToCart } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const meta = [pizza.base, pizza.sauce, pizza.cheese]
    .filter(Boolean)
    .join(" · ");
  const veggies = pizza.veggies?.length ? pizza.veggies.join(", ") : null;
  
  // Generate pizza image URL based on pizza type
  const getPizzaImage = () => {
    const pizzaImages = [
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=500&h=400&fit=crop',
      'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=500&h=400&fit=crop'
    ];
    const hash = pizza._id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return pizzaImages[hash % pizzaImages.length];
  };

  return (
    <motion.div 
      className="pizza-card"
      variants={fadeInUp}
      whileHover={cardHover}
      whileTap={{ scale: 0.98 }}
    >
      <div className="pizza-card-image-wrap">
        {!imageLoaded && (
          <div className="pizza-card-img-placeholder">
            <div className="placeholder-spinner"></div>
          </div>
        )}
        <img 
          src={getPizzaImage()} 
          alt={pizza.name || `${pizza.base} Pizza`}
          className={`pizza-card-img ${imageLoaded ? 'loaded' : ''}`}
          onLoad={() => setImageLoaded(true)}
        />
        <div className="pizza-card-overlay">
          <button className="quick-view-btn" onClick={() => addToCart(pizza)}>
            <span>🍕</span> Add to Cart
          </button>
        </div>
        <div className="pizza-card-badges">
          <span className="badge-hot">🔥 Hot</span>
          <span className="badge-rating">⭐ 4.8</span>
        </div>
      </div>
      
      <div className="pizza-card-body">
        <div className="pizza-card-header">
          <span className="pizza-card-tag">Chef's Special</span>
          <span className="pizza-card-time">⏱ 25 min</span>
        </div>
        
        <h3>{pizza.name || `${pizza.base} Pizza`}</h3>
        
        <p className="pizza-card-meta">
          {meta}
          {veggies && (
            <>
              <br />
              <span className="veggies-list">
                <span className="veggie-icon">🥬</span>
                {veggies}
              </span>
            </>
          )}
        </p>
        
        <div className="pizza-card-footer">
          <div className="pizza-price-wrap">
            <div className="pizza-price">
              ₹{pizza.price}
            </div>
            <span className="price-label">per pizza</span>
          </div>
          <button className="btn-order" onClick={() => addToCart(pizza)}>
            <span className="btn-icon">🛒</span>
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Home() {
  const navigate = useNavigate();
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/pizzas")
      .then((res) => setPizzas(res.data))
      .catch((err) => console.error("Error fetching pizzas:", err))
      .finally(() => setLoading(false));
  }, []);

  // Filter pizzas based on search and filters
  const filteredPizzas = pizzas.filter(pizza => {
    const pizzaName = (pizza.name || `${pizza.base} Pizza`).toLowerCase();
    const matchesSearch = pizzaName.includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || 
      (selectedCategory === 'veg' && pizza.veggies && pizza.veggies.length > 0) ||
      (selectedCategory === 'cheese' && pizza.cheese && pizza.cheese.toLowerCase().includes('cheese')) ||
      (selectedCategory === 'special' && pizza.base && pizza.base.toLowerCase().includes('special'));
    
    const matchesPrice = 
      priceRange === 'all' ||
      (priceRange === 'low' && pizza.price < 300) ||
      (priceRange === 'medium' && pizza.price >= 300 && pizza.price <= 500) ||
      (priceRange === 'high' && pizza.price > 500);
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPriceRange('all');
  };

  return (
    <>
      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-bg-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
        
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="badge-icon">🔥</span>
              <span>Hot &amp; Fresh Delivery</span>
            </div>
            <h1 className="hero-title">
              Craving a <span className="gradient-text">Perfect Pizza?</span>
            </h1>
            <p className="hero-description">
              Handcrafted with the finest ingredients, baked to perfection and
              delivered hot to your door in 30 minutes or less.
            </p>
            <div className="hero-features">
              <div className="feature-item">
                <span className="feature-icon">⚡</span>
                <span>30 Min Delivery</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🌟</span>
                <span>Fresh Ingredients</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">💯</span>
                <span>100% Satisfaction</span>
              </div>
            </div>
            
            {/* Custom Builder Call to Action */}
            <div className="custom-builder-banner" style={{ margin: '20px 0', padding: '15px', background: 'rgba(255, 159, 67, 0.1)', borderRadius: '12px', border: '1px dashed var(--orange)' }}>
               <p style={{ margin: 0, fontWeight: 'bold' }}>✨ Want to build your own masterpiece?</p>
               <button className="btn-text" onClick={() => navigate('/custom-pizza')} style={{ color: '#ff9f43', cursor: 'pointer', fontWeight: 'bold' }}>
                 Try Custom Pizza Builder →
               </button>
            </div>

            <div className="hero-buttons">
              <button
                className="btn-primary btn-pulse"
                onClick={() =>
                  document
                    .getElementById("menu")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                <span>🍕 Order Now</span>
              </button>
              <button 
                className="btn-outline"
                onClick={() =>
                  document
                    .getElementById("menu")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                View Menu
              </button>
            </div>
          </div>
          
          <div className="hero-image-section">
            <div className="hero-image-wrap">
              <div className="pizza-glow"></div>
              <div className="pizza-emoji">🍕</div>
            </div>
            <div className="floating-badge badge-1">
              <span className="badge-emoji">⭐</span>
              <div>
                <div className="badge-title">4.9 Rating</div>
                <div className="badge-subtitle">10k+ Reviews</div>
              </div>
            </div>
            <div className="floating-badge badge-2">
              <span className="badge-emoji">🚀</span>
              <div>
                <div className="badge-title">30 Min</div>
                <div className="badge-subtitle">Fast Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="stats-bar">
        {[
          { h: "50+",    p: "Pizza Varieties" },
          { h: "30 min", p: "Avg. Delivery Time" },
          { h: "10k+",   p: "Happy Customers" },
          { h: "4.9 ★",  p: "Average Rating" },
        ].map((s) => (
          <div className="stat-item" key={s.h}>
            <h3>{s.h}</h3>
            <p>{s.p}</p>
          </div>
        ))}
      </div>

      {/* Menu */}
      <section className="section" id="menu">
        <div className="section-header">
          <h2>Our <span>Menu</span></h2>
          <p>Fresh ingredients, bold flavours — pick your favourite</p>
        </div>

        {/* Search and Filters */}
        <div className="filters-container">
          {/* Search Bar */}
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search pizzas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => setSearchQuery('')}>
                ✕
              </button>
            )}
          </div>

          {/* Category Filters */}
          <div className="filter-group">
            <label className="filter-label">Category:</label>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                🍕 All
              </button>
              <button
                className={`filter-btn ${selectedCategory === 'veg' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('veg')}
              >
                🥬 Veggie
              </button>
              <button
                className={`filter-btn ${selectedCategory === 'cheese' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('cheese')}
              >
                🧀 Cheese
              </button>
              <button
                className={`filter-btn ${selectedCategory === 'special' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('special')}
              >
                ⭐ Special
              </button>
            </div>
          </div>

          {/* Price Filters */}
          <div className="filter-group">
            <label className="filter-label">Price:</label>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${priceRange === 'all' ? 'active' : ''}`}
                onClick={() => setPriceRange('all')}
              >
                All
              </button>
              <button
              className={`filter-btn ${priceRange === 'low' ? 'active' : ''}`}
              onClick={() => setPriceRange('low')}
              >
              {"< ₹300"}
              </button>
              <button
                className={`filter-btn ${priceRange === 'medium' ? 'active' : ''}`}
                onClick={() => setPriceRange('medium')}
              >
                ₹300-500
              </button>
              <button
                className={`filter-btn ${priceRange === 'high' ? 'active' : ''}`}
                onClick={() => setPriceRange('high')}
              >
                {"< ₹500"}
              </button>
            </div>
          </div>

          {/* Clear Filters */}
          {(searchQuery || selectedCategory !== 'all' || priceRange !== 'all') && (
            <button className="clear-filters-btn" onClick={clearFilters}>
              ✕ Clear All Filters
            </button>
          )}
        </div>

        {/* Results Count */}
        {!loading && (
          <div className="results-info">
            <p>
              {filteredPizzas.length === 0 ? (
                <span className="no-results">No pizzas found matching your criteria</span>
              ) : (
                <span>
                  Showing <strong>{filteredPizzas.length}</strong> of <strong>{pizzas.length}</strong> pizzas
                </span>
              )}
            </p>
          </div>
        )}

        {loading ? (
          <PizzaGridSkeleton count={6} />
        ) : filteredPizzas.length === 0 ? (
          <div className="loading-wrap">
            <div className="empty-icon">🍕</div>
            <p>No pizzas found. Try adjusting your filters!</p>
            <button className="btn-browse" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <motion.div 
            className="pizza-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {filteredPizzas.map((pizza) => (
              <PizzaCard key={pizza._id} pizza={pizza} />
            ))}
          </motion.div>
        )}
      </section>

      {/* How It Works */}
      <section className="section" id="how" style={{ background: "var(--white)" }}>
        <div className="section-header">
          <h2>How It <span>Works</span></h2>
          <p>Three simple steps to pizza heaven</p>
        </div>
        <div className="steps-grid">
          {[
            { icon: "🍕", title: "Choose Your Pizza",  desc: "Browse our menu and pick your favourite pizza." },
            { icon: "💳", title: "Secure Payment",     desc: "Pay safely with Razorpay — UPI, cards, wallets." },
            { icon: "🚀", title: "Fast Delivery",      desc: "Hot pizza delivered to your door in 30 minutes." },
          ].map((s) => (
            <motion.div 
              className="step-card" 
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              whileHover={{ y: -8, scale: 1.05 }}
            >
              <div className="step-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="section" id="contact">
        <div className="section-header">
          <h2>Get In <span>Touch</span></h2>
          <p>Have questions? We'd love to hear from you</p>
        </div>
        <div className="contact-grid">
          <motion.div 
            className="contact-card"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            whileHover={{ y: -8, scale: 1.05 }}
          >
            <div className="contact-icon">📞</div>
            <h3>Call Us</h3>
            <p>+91 98765 43210</p>
          </motion.div>
          <motion.div 
            className="contact-card"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            whileHover={{ y: -8, scale: 1.05 }}
          >
            <div className="contact-icon">📧</div>
            <h3>Email Us</h3>
            <p>hello@pizzahub.com</p>
          </motion.div>
          <motion.div 
            className="contact-card"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -8, scale: 1.05 }}
          >
            <div className="contact-icon">📍</div>
            <h3>Visit Us</h3>
            <p>123 Pizza Street, Delhi</p>
          </motion.div>
        </div>
      </section>
    </>
  );
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, setCartOpen } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      if (isHomePage) {
        const sections = ["home", "menu", "how", "contact"];
        const scrollPos = window.scrollY + 100;

        for (const section of sections) {
          const element = document.getElementById(section);
          if (element) {
            const { offsetTop, offsetHeight } = element;
            if (scrollPos >= offsetTop && scrollPos < offsetTop + offsetHeight) {
              setActiveSection(section);
              break;
            }
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const scrollToSection = (id) => {
    if (!isHomePage) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  const handleLogoClick = () => {
    navigate('/');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  return (
    <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <div className="navbar-logo" onClick={handleLogoClick}>
        🍕 <span>Pizza</span>Hub
      </div>

      <ul className={`navbar-links ${mobileMenuOpen ? "navbar-links-mobile" : ""}`}>
        <li>
          <Link
            to="/"
            className={isHomePage && activeSection === "home" ? "active" : ""}
            onClick={(e) => { 
              if (isHomePage) {
                e.preventDefault(); 
                scrollToSection("home"); 
              } else {
                setMobileMenuOpen(false);
              }
            }}
          >
            Home
          </Link>
        </li>
        <li>
          <Link
            to="/"
            className={isHomePage && activeSection === "menu" ? "active" : ""}
            onClick={(e) => { 
              e.preventDefault(); 
              scrollToSection("menu"); 
            }}
          >
            Menu
          </Link>
        </li>
        <li>
          <Link
            to="/"
            className={isHomePage && activeSection === "how" ? "active" : ""}
            onClick={(e) => { 
              e.preventDefault(); 
              scrollToSection("how"); 
            }}
          >
            How It Works
          </Link>
        </li>
        <li>
          <Link
            to="/"
            className={isHomePage && activeSection === "contact" ? "active" : ""}
            onClick={(e) => { 
              e.preventDefault(); 
              scrollToSection("contact"); 
            }}
          >
            Contact
          </Link>
        </li>
        {isAdmin && (
          <li className="navbar-admin-link">
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin Panel</Link>
          </li>
        )}
      </ul>

      <div className="navbar-auth-section" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {user ? (
          <div className="user-dropdown">
            <Link to="/dashboard" className="user-avatar-btn">👤 {user.name.split(' ')[0]}</Link>
            <button onClick={logout} className="logout-btn-nav">🚪</button>
          </div>
        ) : (
          <Link to="/login" className="login-link-nav">Login</Link>
        )}
      </div>

      <style>{`.logout-btn-nav { background: none; border: none; cursor: pointer; font-size: 1.2rem; filter: grayscale(1); transition: 0.3s; } .logout-btn-nav:hover { filter: none; } .user-avatar-btn { font-weight: bold; color: var(--red); text-decoration: none; }`}</style>

      <button
        className="navbar-cta"
        onClick={() => scrollToSection("menu")}
      >
        Order Now
      </button>

      <button className="cart-btn" onClick={() => setCartOpen(true)}>
        🛒
        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
      </button>

      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {isDarkMode ? '☀️' : '🌙'}
      </button>

      <button
        className="navbar-hamburger"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
      >
        <span className={mobileMenuOpen ? "open" : ""}></span>
        <span className={mobileMenuOpen ? "open" : ""}></span>
        <span className={mobileMenuOpen ? "open" : ""}></span>
      </button>
    </nav>
  );
}

function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const scrollToSection = (id) => {
    if (!isHomePage) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Brand Section */}
        <div className="footer-section footer-brand">
          <div className="footer-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            🍕 <span>Pizza</span>Hub
          </div>
          <p className="footer-tagline">
            Handcrafted pizzas delivered hot to your door. Fresh ingredients, bold flavors, unforgettable taste.
          </p>
          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
              </svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
              </svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3 className="footer-title">Quick Links</h3>
          <ul className="footer-links">
            <li>
              <Link to="/" onClick={(e) => { 
                if (isHomePage) {
                  e.preventDefault(); 
                  scrollToSection('home'); 
                }
              }}>Home</Link>
            </li>
            <li>
              <Link to="/" onClick={(e) => { 
                e.preventDefault(); 
                scrollToSection('menu'); 
              }}>Menu</Link>
            </li>
            <li>
              <Link to="/" onClick={(e) => { 
                e.preventDefault(); 
                scrollToSection('how'); 
              }}>How It Works</Link>
            </li>
            <li>
              <Link to="/" onClick={(e) => { 
                e.preventDefault(); 
                scrollToSection('contact'); 
              }}>Contact</Link>
            </li>
          </ul>
        </div>

        {/* Customer Service */}
        <div className="footer-section">
          <h3 className="footer-title">Customer Service</h3>
          <ul className="footer-links">
            <li><Link to="/">Track Order</Link></li>
            <li><Link to="/">Delivery Info</Link></li>
            <li><Link to="/">Returns & Refunds</Link></li>
            <li><Link to="/">FAQs</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="footer-section">
          <h3 className="footer-title">Contact Us</h3>
          <ul className="footer-contact">
            <li>
              <span className="contact-icon">📞</span>
              <span>+91 98765 43210</span>
            </li>
            <li>
              <span className="contact-icon">📧</span>
              <span>hello@pizzahub.com</span>
            </li>
            <li>
              <span className="contact-icon">📍</span>
              <span>123 Pizza Street, Delhi, India</span>
            </li>
            <li>
              <span className="contact-icon">⏰</span>
              <span>Mon-Sun: 10 AM - 11 PM</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} <strong>PizzaHub</strong>. All rights reserved.</p>
        <div className="footer-bottom-links">
          <Link to="/">Privacy Policy</Link>
          <span>•</span>
          <Link to="/">Terms of Service</Link>
          <span>•</span>
          <Link to="/">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <CartSidebar />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<Login adminMode={true} />} />

        {/* Protected User Routes */}
        <Route path="/dashboard" element={<ProtectedRoute userOnly={true}><OrderHistory /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute userOnly={true}><UserProfile /></ProtectedRoute>} />
        <Route path="/custom-pizza" element={<ProtectedRoute userOnly={true}><CustomPizzaBuilder /></ProtectedRoute>} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminNew /></ProtectedRoute>} />
        <Route path="/admin-new" element={<AdminNew />} />

        <Route path="/checkout" element={
          <ProtectedRoute userOnly={true}>
            <CartContext.Consumer>
            {({ cart, cartTotal, clearCart }) => (
              <Checkout cart={cart} cartTotal={cartTotal} clearCart={clearCart} />
            )}
            </CartContext.Consumer>
          </ProtectedRoute>
        } />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/track-order/:orderId" element={<OrderTracking />} />
      </Routes>
      {!isAdminRoute && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </ThemeProvider>
  );
}
