import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import './App.css';
import logo from './logo1.png';
import Splash from './Splash';

const AuthContext = createContext();
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const formatPrice = (price) => `₹${parseFloat(price).toFixed(2)}`;

const DEMO_PRODUCTS = [
  {
    id: 'demo-ribeye-steak',
    name: 'Ribeye Steak',
    category: 'Premium Cuts',
    description: 'Juicy marbled ribeye sourced from pasture-raised beef.',
    image_url: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80',
    rating: 4.9,
    variations: [
      { id: 'demo-ribeye-200', weight: '200g', price: '399.00', stock_quantity: 14 },
      { id: 'demo-ribeye-400', weight: '400g', price: '759.00', stock_quantity: 9 }
    ]
  },
  {
    id: 'demo-ground-beef',
    name: 'Ground Beef',
    category: 'Minced',
    description: 'Freshly ground beef for burgers, kebabs, and home-cooked meals.',
    image_url: 'https://images.unsplash.com/photo-1546987956-a9e4d6b2d9f9?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80',
    rating: 4.7,
    variations: [
      { id: 'demo-ground-500', weight: '500g', price: '289.00', stock_quantity: 27 },
      { id: 'demo-ground-1kg', weight: '1kg', price: '549.00', stock_quantity: 18 }
    ]
  },
  {
    id: 'demo-short-ribs',
    name: 'Bone-In Short Ribs',
    category: 'Bone-in',
    description: 'Tender short ribs for slow cooking, rich sauce, and roast dinners.',
    image_url: 'https://images.unsplash.com/photo-1605447877139-2e0d17eb1fa2?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80',
    rating: 4.8,
    variations: [
      { id: 'demo-ribs-600', weight: '600g', price: '479.00', stock_quantity: 10 }
    ]
  },
  {
    id: 'demo-beef-cube',
    name: 'Beef Cubes',
    category: 'Regular Cuts',
    description: 'Perfect beef cubes for stews, curries, and home cooking.',
    image_url: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80',
    rating: 4.6,
    variations: [
      { id: 'demo-cubes-500', weight: '500g', price: '319.00', stock_quantity: 22 }
    ]
  }
];

const LoadingSpinner = () => (
  <div className="loading-spinner">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
);

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newMessagesCount, setNewMessagesCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (user && user.role === 'customer' && token) {
      fetchCartCount();
    }

    // Admin: fetch new messages count
    if (user && user.role === 'admin' && token) {
      fetchNewMessagesCount();
    }
  }, [user]);

  const fetchCartCount = async () => {
    try {
      const response = await fetch(`${API_BASE}/cart`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const items = Array.isArray(data) ? data : (data.cart || []);
        const count = items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(count);
      }
    } catch (error) {
      console.error('Failed to fetch cart count:', error);
    }
  };

  const fetchNewMessagesCount = async () => {
    try {
      const res = await fetch(`${API_BASE}/contacts/count`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNewMessagesCount(data.new_count || 0);
      }
    } catch (err) {
      console.error('Failed to fetch new messages count', err);
    }
  };

  useEffect(() => {
    const handleContactsUpdated = () => fetchNewMessagesCount();
    window.addEventListener('contactsUpdated', handleContactsUpdated);
    return () => window.removeEventListener('contactsUpdated', handleContactsUpdated);
  }, []);

  useEffect(() => {
    const handleCartUpdated = () => {
      const token = localStorage.getItem('token');
      if (token && user && user.role === 'customer') {
        fetchCartCount();
      }
    };
    window.addEventListener('cartUpdated', handleCartUpdated);
    return () => window.removeEventListener('cartUpdated', handleCartUpdated);
  }, [user]);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <img src={logo} alt="NBC logo" className="nav-logo-img" />
          <span className="logo-text">
            <span className="logo-main">Nadeem</span>
            <span className="logo-sub">Beef Centre</span>
          </span>
        </Link>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={menuOpen ? "hamburger open" : "hamburger"}></span>
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {user ? (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/products" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">🥩</span> Products
                  </Link>
                  <Link to="/cart" className="cart-link" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">🛒</span> Cart 
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">📦</span> Orders
                  </Link>
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">👤</span> Profile
                  </Link>
                </>
              )}
              
              {user.role === 'admin' && (
                <>
                  <Link to="/admin/dashboard" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">📊</span> Dashboard
                  </Link>
                  <Link to="/admin/products" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">🥩</span> Products
                  </Link>
                  <Link to="/admin/orders" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">📦</span> Orders
                  </Link>
                  <Link to="/admin/contacts" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">✉️</span> Contacts {newMessagesCount > 0 && <span className="cart-badge">{newMessagesCount}</span>}
                  </Link>
                  <Link to="/admin/users" onClick={() => setMenuOpen(false)}>
                    <span className="nav-icon">👥</span> Users
                  </Link>
                </>
              )}
              
              {user.role === 'delivery_boy' && (
                <Link to="/delivery/orders" onClick={() => setMenuOpen(false)}>
                  <span className="nav-icon">🚚</span> My Deliveries
                </Link>
              )}
              
              <button onClick={logout} className="logout-btn">
                <span className="nav-icon">🚪</span> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/products" onClick={() => setMenuOpen(false)}>
                <span className="nav-icon">🥩</span> Products
              </Link>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="login-link">
                <span className="nav-icon">🔐</span> Login
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="register-btn">
                <span className="nav-icon">📝</span> Register
              </Link>
            </>
          )}
        </div>

        {user && (
          <div className="user-greeting">
            <span className="welcome-text">Welcome, </span>
            <span className="user-name">{user.name?.split(' ')[0]}</span>
          </div>
        )}

        {/* Mobile bottom navigation: visible on small screens */}
        {
          // compute items based on role to support customer, admin, delivery_boy and guests
          (() => {
            const items = [
              { to: '/', label: 'Home', icon: '🏠', key: 'home' },
            ];

            if (!user) {
              items.push({ to: '/products', label: 'Shop', icon: '🥩', key: 'shop' });
              items.push({ to: '/login', label: 'Login', icon: '🔐', key: 'login' });
              return (
                <div className="mobile-bottom-nav" role="navigation" aria-label="Mobile Bottom Navigation">
                  {items.map((it) => (
                    <Link to={it.to} className="nav-item" onClick={() => setMenuOpen(false)} aria-label={it.label} key={it.key}>
                      <span className="icon">{it.icon}</span>
                      <span className="label">{it.label}</span>
                    </Link>
                  ))}
                </div>
              );
            }

            if (user.role === 'customer') {
              items.push({ to: '/products', label: 'Shop', icon: '🥩', key: 'shop' });
              items.push({ to: '/cart', label: 'Cart', icon: '🛒', key: 'cart', badge: cartCount });
              items.push({ to: '/orders', label: 'Orders', icon: '📦', key: 'orders' });
              items.push({ to: '/profile', label: 'Account', icon: '👤', key: 'profile' });
            } else if (user.role === 'admin') {
              items.push({ to: '/admin/dashboard', label: 'Dashboard', icon: '📊', key: 'dashboard' });
              items.push({ to: '/admin/products', label: 'Products', icon: '🥩', key: 'products' });
              items.push({ to: '/admin/orders', label: 'Orders', icon: '📦', key: 'orders' });
              items.push({ to: '/admin/contacts', label: 'Contacts', icon: '✉️', key: 'contacts', badge: newMessagesCount });
            } else if (user.role === 'delivery_boy') {
              items.push({ to: '/delivery/orders', label: 'Deliveries', icon: '🚚', key: 'deliveries' });
              items.push({ to: '/orders', label: 'Orders', icon: '📦', key: 'orders' });
              items.push({ to: '/profile', label: 'Account', icon: '👤', key: 'profile' });
            } else {
              // fallback
              items.push({ to: '/products', label: 'Shop', icon: '🥩', key: 'shop' });
              items.push({ to: '/profile', label: 'Account', icon: '👤', key: 'profile' });
            }

            // add explicit logout action for logged-in users on mobile nav
            items.push({ action: 'logout', label: 'Logout', icon: '🚪', key: 'logout' });

            return (
              <div className="mobile-bottom-nav" role="navigation" aria-label="Mobile Bottom Navigation">
                {items.map((it) => {
                  if (it.action === 'logout') {
                    return (
                      <button
                        key={it.key}
                        className="nav-item logout-bottom"
                        onClick={() => { logout(); setMenuOpen(false); }}
                        aria-label={it.label}
                        title="Logout"
                      >
                        <span className="icon">{it.icon}</span>
                        <span className="label">{it.label}</span>
                      </button>
                    );
                  }

                  return (
                    <Link
                      to={it.to}
                      className={`nav-item ${it.key === 'cart' ? 'cart-item' : ''}`}
                      onClick={() => setMenuOpen(false)}
                      aria-label={it.label}
                      key={it.key}
                    >
                      <span className="icon">{it.icon}</span>
                      <span className="label">{it.label}</span>
                      {it.badge > 0 && <span className="bottom-badge">{it.badge}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })()
        }
      </div>
    </nav>
  );
};

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (roles.length > 0 && !roles.includes(user.role)) {
      navigate('/');
    }
  }, [user, roles, navigate]);

  if (!user || (roles.length > 0 && !roles.includes(user.role))) {
    return <LoadingSpinner />;
  }
  
  return children;
};

const HomePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">Since 1985</div>
          <h1 className="hero-title">
            Premium <span className="highlight">Beef</span> Delivered Fresh
            <span className="highlight">.</span>
          </h1>
          <p className="hero-tagline">
            Experience Ambur's finest beef selection, delivered to your doorstep with
            <span className="quality-text"> quality you can taste.</span>
          </p>
          
          {!user && (
            <div className="hero-actions">
              <button onClick={() => navigate('/register')} className="btn-primary btn-hero">
                <span>🥩 Start Ordering</span>
              </button>
              <button onClick={() => navigate('/products')} className="btn-secondary btn-hero">
                <span>👀 Browse Selection</span>
              </button>
            </div>
          )}

          {user && user.role === 'customer' && (
            <div className="hero-actions">
              <button onClick={() => navigate('/products')} className="btn-primary btn-hero">
                <span>🛒 Shop Now</span>
              </button>
              <button onClick={() => navigate('/cart')} className="btn-secondary btn-hero">
                <span>📦 View Cart</span>
              </button>
            </div>
          )}

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">38+</span>
              <span className="stat-label">Years Experience</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-number">5000+</span>
              <span className="stat-label">Happy Customers</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-number">30min</span>
              <span className="stat-label">Avg Delivery</span>
            </div>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="hero-image-grid">
            <div className="image-card card-1">
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
                alt="Fresh Beef Cuts" 
                className="hero-img"
              />
              <div className="image-overlay"></div>
              <div className="card-label">Fresh Cuts</div>
            </div>
            <div className="image-card card-2">
              <img 
                src="https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
                alt="Premium Quality Beef" 
                className="hero-img"
              />
              <div className="image-overlay"></div>
              <div className="card-label">Premium Quality</div>
            </div>
            <div className="image-card card-3">
              <img 
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
                alt="Hygienic Packaging" 
                className="hero-img"
              />
              <div className="image-overlay"></div>
              <div className="card-label">Hygienic Packing</div>
            </div>
            <div className="image-card card-4">
              <img 
                src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
                alt="Fast Delivery" 
                className="hero-img"
              />
              <div className="image-overlay"></div>
              <div className="card-label">Fast Delivery</div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="featured-products-section">
        <div className="section-header">
          <span className="section-subtitle">Featured Cuts</span>
          <h2 className="section-title">Shop Our Showcase</h2>
          <p className="section-description">
            Discover a few of our most popular beef cuts, handpicked for freshness and taste.
          </p>
        </div>

        <div className="products-grid home-products-grid">
          {DEMO_PRODUCTS.slice(0, 4).map(product => (
            <div key={product.id} className="product-card home-product-card">
              <div className="product-image">
                <img src={product.image_url} alt={product.name} className="product-img" />
                <span className="product-category">{product.category}</span>
              </div>
              <div className="product-content">
                <div className="product-header">
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                </div>
                <div className="weight-options home-weight-options">
                  {product.variations.slice(0, 1).map(variation => (
                    <div key={variation.id} className="weight-option">
                      <div className="option-info">
                        <span className="weight">{variation.weight}</span>
                        <span className="price">{formatPrice(variation.price)}</span>
                      </div>
                      <button onClick={() => navigate('/products')} className="add-to-cart-btn">
                        View All
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      <section className="features-section">
        <div className="section-header">
          <span className="section-subtitle">Why Choose Us</span>
          <h2 className="section-title">The Nadeem Difference</h2>
          <p className="section-description">
            We're not just a butcher shop, we're your trusted beef partner
          </p>
        </div>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">🥩</span>
            </div>
            <h3>Premium Selection</h3>
            <p>Hand-picked, Grade A beef cuts inspected daily for quality and freshness.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">🚚</span>
            </div>
            <h3>Free Delivery</h3>
            <p>Free delivery on orders above ₹500. Same-day delivery within Ambur.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">🧊</span>
            </div>
            <h3>Cold Chain</h3>
            <p>Temperature-controlled delivery to ensure freshness from our shop to your kitchen.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">💎</span>
            </div>
            <h3>Trusted Legacy</h3>
            <p>Three generations of expertise in selecting and preparing the finest beef.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">💰</span>
            </div>
            <h3>Best Prices</h3>
            <p>Competitive pricing with regular offers and loyalty rewards for our customers.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <span className="feature-icon">📱</span>
            </div>
            <h3>Easy Ordering</h3>
            <p>Simple online ordering with real-time tracking and multiple payment options.</p>
          </div>
        </div>
      </section>
      
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Taste the Difference?</h2>
          <p>Join thousands of satisfied customers who trust Nadeem Beef Centre for their meat needs.</p>
          <button onClick={() => navigate(user ? '/products' : '/register')} className="btn-primary btn-cta">
            {user ? 'Order Now' : 'Get Started'} →
          </button>
        </div>
      </section>
      
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">🥩</div>
            <h3>Nadeem Beef Centre</h3>
            <p className="footer-tagline">Ambur's Finest Since 1985</p>
            <div className="social-links">
              <a href="/contact" className="social-link">📱</a>
              <a href="/contact" className="social-link">📷</a>
              <a href="/contact" className="social-link">📞</a>
            </div>
          </div>
          
          <div className="footer-links">
            <div className="footer-column">
              <h4>Quick Links</h4>
              <a href="/products">Our Products</a>
              <a href="/about">About Us</a>
              <a href="/contact">Contact</a>
              <a href="/faq">FAQ</a>
            </div>
            
            <div className="footer-column">
              <h4>Services</h4>
              <a href="/delivery">Delivery Info</a>
              <a href="/quality">Quality Promise</a>
              <a href="/catering">Catering</a>
              <a href="/bulk">Bulk Orders</a>
            </div>
            
            <div className="footer-column">
              <h4>Contact Us</h4>
              <p>📍 Opposite Parthiban hospital,Flower garden Ambur near kR briyani hotel</p>
              <p>📞 +91 79-04386600</p>
              <p>📧 nadeemqurishi345@gmail.com</p>
              <p>🕐 8AM - 10PM Daily</p>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Nadeem Beef Centre. All rights reserved.</p>
          <div className="footer-legal">
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      login(data.user);
      
      if (data.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (data.user.role === 'delivery_boy') {
        navigate('/delivery/orders');
      } else {
        navigate('/');
      }
      
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">🥩</div>
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Sign in to your Nadeem Beef Centre account</p>
        </div>
        
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span> {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="form-input"
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="form-input"
              placeholder="Enter your password"
              required
            />
          </div>
          
          <button type="submit" disabled={loading} className="btn-primary btn-auth">
            {loading ? (
              <>
                <span className="spinner-small"></span> Signing in...
              </>
            ) : 'Sign In'}
          </button>
        </form>
        
        <p className="auth-link">
          Don't have an account? <Link to="/register" className="link-highlight">Create one here</Link>
        </p>
      </div>
      
      <div className="auth-side">
        <div className="auth-side-content">
          <h3>Experience Premium Quality</h3>
          <p>Join thousands of satisfied customers who trust Nadeem Beef Centre for their daily meat needs.</p>
          <ul className="auth-benefits">
            <li>🛒 Easy online ordering</li>
            <li>🚚 Fast doorstep delivery</li>
            <li>💎 Premium quality guarantee</li>
            <li>💰 Best price promise</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      login(data.user);
      setSuccess('Registration successful! Redirecting...');
      
      setTimeout(() => {
        navigate('/');
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">🥩</div>
          <h2>Create Account</h2>
          <p className="auth-subtitle">Join Nadeem Beef Centre today</p>
        </div>
        
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span> {error}
          </div>
        )}
        
        {success && (
          <div className="success-message">
            <span className="success-icon">🎉</span> {success}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="form-input"
              placeholder="Enter your full name"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="form-input"
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="form-input"
              placeholder="Enter your phone number"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="form-input"
              placeholder="Create a password"
              required
              minLength="6"
            />
            <p className="form-hint">Minimum 6 characters</p>
          </div>
          
          <button type="submit" disabled={loading} className="btn-primary btn-auth">
            {loading ? (
              <>
                <span className="spinner-small"></span> Creating Account...
              </>
            ) : 'Create Account'}
          </button>
        </form>
        
        <p className="auth-link">
          Already have an account? <Link to="/login" className="link-highlight">Sign in here</Link>
        </p>
      </div>
      
      <div className="auth-side">
        <div className="auth-side-content">
          <h3>Member Benefits</h3>
          <ul className="auth-benefits">
            <li>
              <span className="benefit-icon">🎁</span>
              <div>
                <strong>Welcome Offer</strong>
                <p>Get 10% off on your first order</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">⭐</span>
              <div>
                <strong>Loyalty Rewards</strong>
                <p>Earn points on every purchase</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">🚚</span>
              <div>
                <strong>Free Delivery</strong>
                <p>On orders above ₹500</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">📱</span>
              <div>
                <strong>Easy Tracking</strong>
                <p>Real-time order tracking</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const ProductsPage = () => {
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState(['All Products', ...Array.from(new Set(DEMO_PRODUCTS.map(p => p.category).filter(Boolean)))]);
  const [sortBy, setSortBy] = useState('popular');
  const [productsError, setProductsError] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(true);
  const navigate = useNavigate();
  
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setProductsError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('query', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const paramString = params.toString();
      const url = `${API_BASE}/products/search${paramString ? '?' + paramString : ''}`;

      const response = await fetch(url);
      if (!response.ok) {
        const errorText = await response.text();
        setProductsError(`Failed to load products: ${response.status} ${errorText}`);
        throw new Error(`Products API responded with status ${response.status}`);
      }

      const data = await response.json();
      const productsList = Array.isArray(data)
        ? data
        : (data && Array.isArray(data.products))
          ? data.products
          : (data && Array.isArray(data.data))
            ? data.data
            : [];

      // sanitize image_url values (trim and extract first http(s) URL) to handle pasted or malformed values
      const sanitized = productsList.map(p => ({
        ...p,
        image_url: (p.image_url && (p.image_url.toString().trim().match(/https?:\/\/[^\s"']+/) || [])[0]) || ''
      }));

      if (productsList.length > 0) {
        setProducts(sanitized);
        setIsDemoMode(false);
        const uniqueCategories = [...new Set(productsList.map(p => p.category).filter(Boolean))];
        setCategories(['All Products', ...uniqueCategories]);
      } else if (!searchTerm && !selectedCategory) {
        setProducts(DEMO_PRODUCTS);
        setIsDemoMode(true);
        setCategories(['All Products', ...Array.from(new Set(DEMO_PRODUCTS.map(p => p.category).filter(Boolean)))]);
      } else {
        setProducts([]);
        setIsDemoMode(false);
      }

      setProductsError('');
    } catch (error) {
      console.error('Failed to fetch products:', error);
      if (!searchTerm && !selectedCategory) {
        setProducts(DEMO_PRODUCTS);
        setIsDemoMode(true);
        setCategories(['All Products', ...Array.from(new Set(DEMO_PRODUCTS.map(p => p.category).filter(Boolean)))]);
      }
      setProductsError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    fetchProducts();

    // Listen for updates from admin product changes and refresh list
    const onProductsUpdated = () => fetchProducts();
    window.addEventListener('productsUpdated', onProductsUpdated);
    return () => window.removeEventListener('productsUpdated', onProductsUpdated);
  }, [fetchProducts]);
  
  const handleAddToCart = async (variationId, productName) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ variation_id: variationId, quantity: 1 })
      });
      
      if (response.ok) {
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.innerHTML = `
          <span class="toast-icon">✅</span>
          <span>Added ${productName} to cart!</span>
        `;
        document.body.appendChild(toast);
        // Notify navbar to refresh cart count, then navigate to cart page
        window.dispatchEvent(new Event('cartUpdated'));
        navigate('/cart');
        setTimeout(() => toast.remove(), 3000);
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to add to cart');
      }
    } catch (error) {
      alert('Failed to add to cart');
    }
  };
  
  const getProductImage = (product) => {
    if (product.image_url) return product.image_url;
    
    // Default beef images based on category
    const imageMap = {
      'Premium Cuts': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
      'Minced': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
      'Bone-in': 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
      'Regular Cuts': 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
      'Processed': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
      'Offal': 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80'
    };
    
    return imageMap[product.category] || 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80';
  };
  
  return (
    <div className="products-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Our Premium Selection</h1>
          <p className="page-subtitle">Handpicked beef cuts, delivered fresh to your kitchen</p>
        </div>
        <div className="header-actions">
          <div className="sort-select">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </div>
      
      {productsError && (
        <div className="alert alert-error" style={{ margin: '0 20px 16px' }}>
          <strong>Unable to load products:</strong> {productsError}
          <button className="btn-link" onClick={() => fetchProducts()} style={{ marginLeft: '12px' }}>Retry</button>
        </div>
      )}
      
      <div className="filters-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search beef cuts (e.g., steak, mince, ribs)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                ✕
              </button>
            )}
          </div>
        </div>
        
        <div className="category-scroll">
          {categories.map(category => (
            <button
              key={category}
              className={`category-chip ${selectedCategory === (category === 'All Products' ? '' : category) ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category === 'All Products' ? '' : category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
      
      {(loading && products.length === 0) ? (
        <div className="loading-container">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {isDemoMode && !productsError && (
            <div className="alert alert-info" style={{ margin: '0 20px 16px' }}>
              Showing demo products for showcase.
            </div>
          )}
          <div className="products-grid">
          {products.map(product => {
            const imgSrc = getProductImage(product);
            console.log('product (grid):', product.id, imgSrc);
            return (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <img 
                    src={imgSrc} 
                    alt={product.name}
                    className="product-img"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  {product.category && (
                    <span className="product-category">{product.category}</span>
                  )}

                  {/* Stock badge placed at top of the card */}
                  <span className={`stock-badge ${product.variations?.[0]?.stock_quantity > 0 ? 'in-stock' : 'out-stock'}`}>
                    {product.variations?.[0]?.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
                
                <div className="product-content">
                  <div className="product-header">
                    <h3>{product.name}</h3>
                    <p className="product-description">{product.description}</p>

                    {/* rating + mrp to mimic marketplace cards */}
                    <div className="rating-row">
                      <span className="rating">★ {product.rating || 4.5}</span>
                      {product.variations && product.variations[0] && (
                        <span className="mrp">M.R.P <span className="mrp-value">₹{(parseFloat(product.variations[0].price || product.price || 0) * 1.15).toFixed(2)}</span></span>
                      )}
                    </div>
                  </div>
                  
                  <div className="weight-options">
                    {product.variations && product.variations.map(variation => (
                      <div key={variation.id} className="weight-option">
                        <div className="option-info">
                          <span className="weight">{variation.weight}</span>
                          <span className="price">{formatPrice(variation.price)}</span>
                        </div>
                        {variation.stock_quantity > 0 ? (
                          <button 
                            onClick={() => handleAddToCart(variation.id, product.name)}
                            className="add-to-cart-btn"
                          >
                            <span>+ Add</span>
                          </button>
                        ) : (
                          <span className="out-of-stock">Out of Stock</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </>
      )}
      
      {!loading && products.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🥩</div>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters</p>
          <button onClick={() => {setSearchTerm(''); setSelectedCategory('');}} className="btn-secondary">
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    full_address: '',
    landmark: '',
    pincode: '',
    is_default: false
  });
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showCoupon, setShowCoupon] = useState(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  
  useEffect(() => {
    fetchCart();
    fetchAddresses();
  }, []);
  
  const fetchCart = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCartItems(Array.isArray(data) ? data : (data.cart || []));
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/addresses`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
        const defaultAddress = data.addresses?.find(addr => addr.is_default);
        if (defaultAddress) {
          setSelectedAddress(defaultAddress.id.toString());
        }
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    }
  };
  
  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: newQuantity })
      });
      
      if (response.ok) {
        setCartItems(cartItems.map(item => 
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        ));
      }
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };
  
  const removeItem = async (itemId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/cart/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setCartItems(cartItems.filter(item => item.id !== itemId));
      }
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };
  
  const addNewAddress = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newAddress)
      });
      
      if (response.ok) {
        await response.json();
        await fetchAddresses();
        setShowAddressModal(false);
        setNewAddress({
          full_address: '',
          landmark: '',
          pincode: '',
          is_default: false
        });
      }
    } catch (error) {
      console.error('Failed to add address:', error);
    }
  };
  
  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      alert('Please enter coupon code');
      return;
    }
    
    setApplyingCoupon(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          code: couponCode, 
          order_amount: subtotal 
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setDiscount(data.discount);
        alert('Coupon applied successfully!');
      } else {
        alert(data.error || 'Invalid coupon code');
      }
    } catch (error) {
      console.error('Failed to apply coupon:', error);
      alert('Failed to apply coupon');
    } finally {
      setApplyingCoupon(false);
    }
  };
  
  const placeOrder = async () => {
    if (!selectedAddress) {
      alert('Please select a delivery address');
      return;
    }
    
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    
    setPlacingOrder(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          address_id: selectedAddress,
          payment_method: paymentMethod,
          coupon_code: couponCode || null
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert('Order placed successfully!');
        // Notify other parts of the app to refresh profile/cart
        try { window.dispatchEvent(new Event('orderPlaced')); } catch (e) {}
        try { window.dispatchEvent(new Event('cartUpdated')); } catch (e) {}
        window.location.href = '/orders';
      } else {
        alert(data.error || 'Failed to place order');
      }
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };
  
  const subtotal = Array.isArray(cartItems) ? cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0) : 0;
  const total = subtotal - discount; 
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="cart-page">
      <div className="page-header">
        <h1>Shopping Cart</h1>
        <p className="page-subtitle">{cartItems.length} items in your cart</p>
      </div>
      
      <div className="cart-layout">
        <div className="cart-main">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Add some delicious beef cuts to get started</p>
              <Link to="/products" className="btn-primary">
                Browse Products
              </Link>
            </div>
          ) : (
            <>
              <div className="cart-items-header">
                <h2>Items</h2>
                <button className="btn-text" onClick={() => {
                  if (window.confirm('Clear all items from cart?')) {
                    fetch(`${API_BASE}/cart`, {
                      method: 'DELETE',
                      headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                      }
                    }).then(() => setCartItems([]));
                  }
                }}>
                  Clear All
                </button>
              </div>
              
              <div className="cart-items">
                {cartItems.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="item-image">
                      <img 
                        src={item.image_url || 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80'} 
                        alt={item.name}
                        className="item-img"
                      />
                    </div>
                    
                    <div className="item-details">
                      <h3>{item.name}</h3>
                      <p className="item-weight">{item.weight}</p>
                      <p className="item-price">{formatPrice(item.price)}</p>
                    </div>
                    
                    <div className="item-quantity">
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="item-total">
                      <span className="total-label">Total</span>
                      <span className="total-value">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                    
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="remove-btn"
                      aria-label="Remove item"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        
        {cartItems.length > 0 && (
          <div className="cart-sidebar">
            <div className="checkout-card">
              <h3 className="checkout-title">Order Summary</h3>
              
              <div className="order-summary">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="summary-row discount">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                
                <div className="summary-row total">
                  <span>Total Amount</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
              
              <div className="coupon-section">
                <div className="coupon-header" onClick={() => setShowCoupon(!showCoupon)}>
                  <span>🎁 Have a coupon code?</span>
                  <span className="toggle-icon">{showCoupon ? '−' : '+'}</span>
                </div>
                
                {showCoupon && (
                  <div className="coupon-input">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button onClick={applyCoupon} className="btn-secondary" disabled={applyingCoupon}>
                      {applyingCoupon ? 'Applying...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>
              
              <div className="address-section">
                <h4>Delivery Address</h4>
                <div className="address-selector">
                  {addresses.map(address => (
                    <label key={address.id} className="address-option">
                      <input
                        type="radio"
                        name="address"
                        value={address.id}
                        checked={selectedAddress === address.id.toString()}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                      />
                      <div className="address-content">
                        <div className="address-header">
                          <span className="address-title">
                            {address.is_default ? 'Default Address' : 'Address'}
                          </span>
                          {address.is_default && (
                            <span className="default-badge">Default</span>
                          )}
                        </div>
                        <p className="address-text">{address.full_address}</p>
                        <p className="address-details">{address.landmark}, {address.city} - {address.pincode}</p>
                      </div>
                    </label>
                  ))}
                </div>
                
                {addresses.length === 0 && (
                  <p className="no-address">No addresses saved. Please add an address.</p>
                )}
                
                <button 
                  onClick={() => setShowAddressModal(true)}
                  className="btn-secondary btn-full"
                >
                  + Add New Address
                </button>
              </div>
              
              <div className="payment-section">
                <h4>Payment Method</h4>
                <div className="payment-options">
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">💰</span>
                    <div className="payment-info">
                      <span className="payment-title">Cash on Delivery</span>
                      <span className="payment-desc">Pay when you receive</span>
                    </div>
                  </label>
                  
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span className="payment-icon">📱</span>
                    <div className="payment-info">
                      <span className="payment-title">UPI Payment</span>
                      <span className="payment-desc">Pay using UPI apps</span>
                    </div>
                  </label>
                </div>
              </div>
              
              <button 
                onClick={placeOrder}
                className="btn-primary checkout-btn"
                disabled={!selectedAddress || placingOrder}
              >
                <span>{placingOrder ? 'Placing Order...' : `Place Order · ${formatPrice(total)}`}</span>
              </button>
              
              <p className="secure-checkout">
                <span className="lock-icon">🔒</span> Secure checkout
              </p>
            </div>
          </div>
        )}
      </div>
      
      {showAddressModal && (
        <div className="modal-overlay">
          <div className="modal address-modal">
            <div className="modal-header">
              <h3>Add New Address</h3>
              <button onClick={() => setShowAddressModal(false)} className="modal-close">×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Full Address*</label>
                <textarea
                  value={newAddress.full_address}
                  onChange={(e) => setNewAddress({...newAddress, full_address: e.target.value})}
                  placeholder="House no, Building, Street, Area"
                  className="form-input"
                  rows="3"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Landmark</label>
                  <input
                    type="text"
                    value={newAddress.landmark}
                    onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                    placeholder="Nearby landmark"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label>Pincode*</label>
                  <input
                    type="text"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                    placeholder="635xxx"
                    className="form-input"
                    required
                  />
                </div>
              </div>
              
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={newAddress.is_default}
                  onChange={(e) => setNewAddress({...newAddress, is_default: e.target.checked})}
                />
                <span className="checkmark"></span>
                Set as default address
              </label>
            </div>
            
            <div className="modal-footer">
              <div className="left-actions"><button onClick={() => setShowAddressModal(false)} className="btn-secondary">Cancel</button></div>
              <div className="right-actions"><button onClick={addNewAddress} className="btn-primary">Save Address</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setOrders(data);
        } else if (data && Array.isArray(data.orders)) {
          setOrders(data.orders);
        } else if (data && Array.isArray(data.data)) {
          setOrders(data.data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  
  const getStatusInfo = (status) => {
    const statusMap = {
      placed: { text: 'Order Placed', color: '#667eea', icon: '📝' },
      confirmed: { text: 'Confirmed', color: '#4299e1', icon: '✅' },
      preparing: { text: 'Preparing', color: '#ed8936', icon: '👨‍🍳' },
      packed: { text: 'Packed', color: '#48bb78', icon: '📦' },
      out_for_delivery: { text: 'Out for Delivery', color: '#9f7aea', icon: '🚚' },
      delivered: { text: 'Delivered', color: '#38a169', icon: '🏠' },
      cancelled: { text: 'Cancelled', color: '#f56565', icon: '❌' }
    };
    return statusMap[status] || { text: status, color: '#718096', icon: '📋' };
  };
  
  const ordersList = Array.isArray(orders) ? orders : [];

  const filteredOrders = filter === 'all'
    ? ordersList
    : ordersList.filter(order => order.order_status === filter);
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="orders-page">
      <div className="page-header">
        <h1>My Orders</h1>
        <p className="page-subtitle">Track your orders and deliveries</p>
      </div>
      
      <div className="orders-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Orders
        </button>
        <button 
          className={`filter-btn ${filter === 'preparing' ? 'active' : ''}`}
          onClick={() => setFilter('preparing')}
        >
          Preparing
        </button>
        <button 
          className={`filter-btn ${filter === 'out_for_delivery' ? 'active' : ''}`}
          onClick={() => setFilter('out_for_delivery')}
        >
          On the Way
        </button>
        <button 
          className={`filter-btn ${filter === 'delivered' ? 'active' : ''}`}
          onClick={() => setFilter('delivered')}
        >
          Delivered
        </button>
      </div>
      
      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No orders found</h3>
          <p>{filter === 'all' ? 'You haven\'t placed any orders yet' : `No ${filter} orders`}</p>
          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map(order => {
            const statusInfo = getStatusInfo(order.order_status);
            
            return (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.order_number}</h3>
                    <p className="order-date">
                      {new Date(order.placed_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  
                  <div className="order-status">
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: statusInfo.color }}
                    >
                      <span className="status-icon">{statusInfo.icon}</span>
                      {statusInfo.text}
                    </span>
                  </div>
                </div>
                
                <div className="order-body">
                  <div className="order-details">
                    <div className="detail-item">
                      <span className="detail-label">Amount</span>
                      <span className="detail-value">{formatPrice(order.final_amount)}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Delivery to</span>
                      <span className="detail-value">{order.full_address}</span>
                    </div>
                    
                    {order.delivery_boy_name && (
                      <div className="detail-item">
                        <span className="detail-label">Delivery Partner</span>
                        <span className="detail-value">{order.delivery_boy_name}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="order-timeline">
                    <div className={`timeline-step ${order.order_status === 'placed' ? 'active' : 'completed'}`}>
                      <div className="timeline-dot"></div>
                      <span>Ordered</span>
                    </div>
                    
                    <div className={`timeline-step ${order.order_status === 'confirmed' || order.order_status === 'preparing' || order.order_status === 'packed' || order.order_status === 'out_for_delivery' || order.order_status === 'delivered' ? 'completed' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span>Confirmed</span>
                    </div>
                    
                    <div className={`timeline-step ${order.order_status === 'preparing' || order.order_status === 'packed' || order.order_status === 'out_for_delivery' || order.order_status === 'delivered' ? 'completed' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span>Preparing</span>
                    </div>
                    
                    <div className={`timeline-step ${order.order_status === 'packed' || order.order_status === 'out_for_delivery' || order.order_status === 'delivered' ? 'completed' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span>Packed</span>
                    </div>
                    
                    <div className={`timeline-step ${order.order_status === 'out_for_delivery' || order.order_status === 'delivered' ? 'completed' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span>On the Way</span>
                    </div>
                    
                    <div className={`timeline-step ${order.order_status === 'delivered' ? 'completed' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span>Delivered</span>
                    </div>
                  </div>
                </div>
                
                <div className="order-footer">
                  <Link to={`/orders/${order.id}`} className="btn-secondary">
                    View Details
                  </Link>
                  {order.order_status === 'delivered' && (
                    <button className="btn-primary">
                      Reorder
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ProfilePage = () => {
  const { user, logout } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editData, setEditData] = useState({ name: '', phone: '' });
  const [activeTab, setActiveTab] = useState('overview');
  const [updating, setUpdating] = useState(false);
  // Address management for profile
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressProcessing, setAddressProcessing] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    full_address: '',
    landmark: '',
    pincode: '',
    is_default: false
  });

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/addresses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'addresses') {
      fetchAddresses();
    }
  }, [activeTab]);

  const openAddressModal = (address = null) => {
    if (address) {
      setEditingAddressId(address.id);
      setAddressForm({
        full_address: address.full_address || '',
        landmark: address.landmark || '',
        pincode: address.pincode || '',
        is_default: !!address.is_default
      });
    } else {
      setEditingAddressId(null);
      setAddressForm({ full_address: '', landmark: '', pincode: '', is_default: false });
    }
    setShowAddressModal(true);
  };

  const saveAddress = async () => {
    setAddressProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const method = editingAddressId ? 'PUT' : 'POST';
      const url = editingAddressId ? `${API_BASE}/addresses/${editingAddressId}` : `${API_BASE}/addresses`;
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(addressForm)
      });
      const data = await response.json();
      if (response.ok) {
        await fetchAddresses();
        setShowAddressModal(false);
      } else {
        alert(data.error || 'Failed to save address');
      }
    } catch (err) {
      console.error('Failed to save address:', err);
      alert('Failed to save address');
    } finally {
      setAddressProcessing(false);
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/addresses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        await fetchAddresses();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete address');
      }
    } catch (err) {
      console.error('Failed to delete address:', err);
      alert('Failed to delete address');
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/addresses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_default: true })
      });
      if (response.ok) {
        await fetchAddresses();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to set default');
      }
    } catch (err) {
      console.error('Failed to set default address:', err);
      alert('Failed to set default address');
    }
  };
  
  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);
  
  // Refresh profile when an order is placed elsewhere in the app
  useEffect(() => {
    const onOrder = () => {
      if (user) fetchProfile();
    };
    window.addEventListener('orderPlaced', onOrder);
    return () => window.removeEventListener('orderPlaced', onOrder);
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const combined = { ...data.user, stats: data.stats || { total_orders: 0, total_spent: 0, recent_orders: [], reward_points: 0, member_level: 'New' } };
        setProfile(combined);
        setEditData({ name: combined.name, phone: combined.phone || '' });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfile(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };
  
  if (loading) return <LoadingSpinner />;
  if (!profile) return <div>Profile not found</div>;
  
  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>My Profile</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>
      
      <div className="profile-layout">
        <div className="profile-sidebar">
          <div className="user-card">
            <div className="user-avatar">
              <span className="avatar-text">{profile.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="user-info">
              <h3>{profile.name}</h3>
              <p className="user-email">{profile.email}</p>
              <span className="user-role">{profile.role}</span>
            </div>
          </div>
          
          <nav className="profile-nav">
            <button 
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <span className="nav-icon">📊</span> Overview
            </button>
            <button 
              className={`nav-item ${activeTab === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveTab('edit')}
            >
              <span className="nav-icon">✏️</span> Edit Profile
            </button>
            <button 
              className={`nav-item ${activeTab === 'addresses' ? 'active' : ''}`}
              onClick={() => setActiveTab('addresses')}
            >
              <span className="nav-icon">📍</span> Addresses
            </button>
          </nav>
          
          <button onClick={logout} className="logout-btn-sidebar">
            <span className="logout-icon">🚪</span> Logout
          </button>
        </div>
        
        <div className="profile-content">
          {activeTab === 'overview' && (
            <div className="profile-overview">
              <div className="stats-cards">
                <div className="stat-card profile">
                  <div className="stat-icon">📦</div>
                  <div className="stat-content">
                    <div className="stat-value">{profile.stats?.total_orders || 0}</div>
                    <div className="stat-label">Total Orders</div>
                  </div>
                </div>
                
                <div className="stat-card profile">
                  <div className="stat-icon">💰</div>
                  <div className="stat-content">
                    <div className="stat-value">{formatPrice(profile.stats?.total_spent || 0)}</div>
                    <div className="stat-label">Total Spent</div>
                  </div>
                </div>
                
                <div className="stat-card profile">
                  <div className="stat-icon">⭐</div>
                  <div className="stat-content">
                    <div className="stat-value">{profile.stats?.member_level || 'New'}</div>
                    <div className="stat-label">Member Level</div>
                  </div>
                </div>
                
                <div className="stat-card profile">
                  <div className="stat-icon">🎁</div>
                  <div className="stat-content">
                    <div className="stat-value">{profile.stats?.reward_points || 0}</div>
                    <div className="stat-label">Reward Points</div>
                  </div>
                </div>
              </div>
              
              <div className="recent-orders">
                <h3>Recent Orders</h3>
                <div className="orders-list-mini">
                  {profile.stats?.recent_orders?.length ? (
                    profile.stats.recent_orders.map(order => (
                      <div key={order.id} className="order-mini">
                        <div className="order-number">{order.order_number}</div>
                        <div className="order-amount">{formatPrice(order.final_amount || 0)}</div>
                        <div className={`order-status ${order.order_status}`}>{(order.order_status || '').replace(/_/g, ' ')}</div>
                        <div className="order-date">{new Date(order.placed_at).toLocaleString()}</div>
                      </div>
                    ))
                  ) : (
                    <p className="no-orders">No recent orders</p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'edit' && (
            <div className="edit-profile">
              <h3>Edit Profile</h3>
              <div className="edit-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData({...editData, name: e.target.value})}
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    className="form-input"
                    disabled
                  />
                  <p className="form-hint">Email cannot be changed</p>
                </div>
                
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) => setEditData({...editData, phone: e.target.value})}
                    className="form-input"
                  />
                </div>
                
                <div className="form-actions">
                  <button onClick={handleUpdate} className="btn-primary" disabled={updating}>
                    {updating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'addresses' && (
            <div className="addresses-tab">
              <h3>Saved Addresses</h3>
              <div className="addresses-list">
                {loadingAddresses ? (
                  <LoadingSpinner />
                ) : (
                  (addresses.length === 0) ? (
                    <div className="no-addresses">
                      <p>No addresses saved yet</p>
                      <button className="btn-secondary" onClick={() => openAddressModal()}>+ Add New Address</button>
                    </div>
                  ) : (
                    addresses.map(addr => (
                      <div key={addr.id} className={`address-item ${addr.is_default ? 'default' : ''}`}>
                        <div className="address-main">
                          <div className="address-header">
                            <span className="address-title">{addr.is_default ? 'Default Address' : 'Address'}</span>
                            {addr.is_default && <span className="default-badge">Default</span>}
                          </div>
                          <p className="address-text">{addr.full_address}</p>
                          <p className="address-details">{addr.landmark ? addr.landmark + ', ' : ''}{addr.city || ''}{addr.pincode ? ' - ' + addr.pincode : ''}</p>
                        </div>
                        <div className="address-actions">
                          {!addr.is_default && <button className="btn-secondary small" onClick={() => setDefaultAddress(addr.id)}>Set as default</button>}
                          <button className="btn-secondary small" onClick={() => openAddressModal(addr)}>Edit</button>
                          <button className="btn-danger small" onClick={() => deleteAddress(addr.id)}>Delete</button>
                        </div>
                      </div>
                    ))
                  )
                )}
              </div>
              {addresses.length > 0 && <button className="btn-secondary" onClick={() => openAddressModal()}>+ Add New Address</button>}

              {showAddressModal && (
                <div className="modal-overlay">
                  <div className="modal address-modal">
                    <div className="modal-header">
                      <h3>{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
                      <button onClick={() => setShowAddressModal(false)} className="modal-close">×</button>
                    </div>

                    <div className="modal-body">
                      <div className="form-group">
                        <label>Full Address*</label>
                        <textarea className="form-input" value={addressForm.full_address} onChange={(e) => setAddressForm({...addressForm, full_address: e.target.value})}></textarea>
                      </div>

                      <div className="form-group">
                        <label>Landmark</label>
                        <input className="form-input" value={addressForm.landmark} onChange={(e) => setAddressForm({...addressForm, landmark: e.target.value})} />
                      </div>

                      <div className="form-group">
                        <label>Pincode*</label>
                        <input className="form-input" value={addressForm.pincode} onChange={(e) => setAddressForm({...addressForm, pincode: e.target.value})} />
                      </div>

                      <div className="form-group">
                        <label className="checkbox-container"><input type="checkbox" checked={addressForm.is_default} onChange={(e) => setAddressForm({...addressForm, is_default: e.target.checked})} /> <span className="checkmark"></span> Set as default address</label>
                      </div>
                    </div>

                    <div className="modal-footer">
                      <div className="left-actions"><button onClick={() => setShowAddressModal(false)} className="btn-secondary">Cancel</button></div>
                      <div className="right-actions"><button onClick={saveAddress} className="btn-primary" disabled={addressProcessing}>{addressProcessing ? 'Saving...' : 'Save Address'}</button></div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    totalProducts: 0,
    activeUsers: 0,
    conversionRate: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch orders
      const ordersResponse = await fetch(`${API_BASE}/admin/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json();
        setRecentOrders(ordersData.orders?.slice(0, 5) || []);
        
        // Calculate stats
        const today = new Date().toISOString().split('T')[0];
        const todayOrders = ordersData.orders?.filter(order => 
          new Date(order.placed_at).toISOString().split('T')[0] === today
        ) || [];
        
        setStats({
          todayOrders: todayOrders.length,
          todayRevenue: todayOrders.reduce((sum, order) => sum + (order.final_amount || 0), 0),
          pendingOrders: ordersData.orders?.filter(order => 
            !['delivered', 'cancelled'].includes(order.order_status)
          ).length || 0,
          totalProducts: 0, // Will need separate API
          activeUsers: 0, // Will need separate API
          conversionRate: 0
        });
      }
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="admin-dashboard">
      <div className="page-header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">Welcome back, Admin! Here's what's happening today.</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={fetchDashboardData}>
            <span>🔄 Refresh</span>
          </button>
        </div>
      </div>
      
      <div className="stats-grid admin">
        <div className="stat-card admin primary">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <div className="stat-value">{stats.todayOrders}</div>
            <div className="stat-label">Today's Orders</div>
            <div className="stat-spark" aria-hidden>
              <svg viewBox="0 0 100 28" preserveAspectRatio="none">
                <polyline points="0,18 16,12 32,20 48,8 64,14 80,6 100,10" strokeOpacity="0.9"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="stat-card admin success">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-value">{formatPrice(stats.todayRevenue)}</div>
            <div className="stat-label">Today's Revenue</div>
            <div className="stat-spark" aria-hidden>
              <svg viewBox="0 0 100 28" preserveAspectRatio="none">
                <polyline points="0,20 16,8 32,14 48,6 64,10 80,4 100,12" strokeOpacity="0.9"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="stat-card admin warning">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <div className="stat-value">{stats.pendingOrders}</div>
            <div className="stat-label">Pending Orders</div>
            <div className="stat-spark" aria-hidden>
              <svg viewBox="0 0 100 28" preserveAspectRatio="none">
                <polyline points="0,12 16,18 32,10 48,20 64,8 80,14 100,6" strokeOpacity="0.9"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="stat-card admin info">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.activeUsers}</div>
            <div className="stat-label">Active Users</div>
            <div className="stat-spark" aria-hidden>
              <svg viewBox="0 0 100 28" preserveAspectRatio="none">
                <polyline points="0,18 16,16 32,12 48,18 64,14 80,20 100,8" strokeOpacity="0.9"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h3>Recent Orders</h3>
            <Link to="/admin/orders" className="btn-text">View All →</Link>
          </div>
          
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Placed At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => {
                  const getStatusColor = (status) => {
                    const colors = {
                      placed: '#667eea',
                      confirmed: '#4299e1',
                      preparing: '#ed8936',
                      packed: '#48bb78',
                      out_for_delivery: '#9f7aea',
                      delivered: '#38a169',
                      cancelled: '#f56565'
                    };
                    return colors[status] || '#718096';
                  };
                  
                  return (
                    <tr key={order.id}>
                      <td><strong>{order.order_number}</strong></td>
                      <td>{order.customer_name}</td>
                      <td>{formatPrice(order.final_amount)}</td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(order.order_status) }}
                        >
                          {order.order_status?.replace('_', ' ') || 'Unknown'}
                        </span>
                      </td>
                      <td>{new Date(order.placed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>
                        <Link to={`/admin/orders/${order.id}`} className="btn-small">View</Link>
                      </td>
                    </tr>
                  );
                })}
                
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                      No recent orders
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="dashboard-sidebar">
          <div className="quick-actions-section">
            <h3>Quick Actions</h3>
            <div className="quick-actions">
              <Link to="/admin/products" className="action-btn">
                <span className="action-icon">➕</span>
                <span className="action-text">Add Product</span>
              </Link>
              
              <Link to="/admin/orders" className="action-btn">
                <span className="action-icon">📦</span>
                <span className="action-text">Manage Orders</span>
              </Link>
              
              <Link to="/admin/users" className="action-btn">
                <span className="action-icon">👥</span>
                <span className="action-text">Manage Users</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', image_url: '', is_available: true, variations: [] });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const productsList = Array.isArray(data)
          ? data
          : (data && Array.isArray(data.products))
            ? data.products
            : [];
        setProducts(productsList);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setErrorMessage('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setEditing(null);
    setForm({ 
      name: '',
      description: '',
      price: '',
      category: '',
      image_url: '',
      is_available: true,
      variations: [ { weight: '1kg', price: '', stock_quantity: 100, is_active: true } ]
    });
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditing(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || '',
      image_url: product.image_url || '',
      is_available: product.is_available !== undefined ? product.is_available : true,
      variations: product.variations ? product.variations.map(v => ({ id: v.id, weight: v.weight, price: v.price, stock_quantity: v.stock_quantity, is_active: v.is_active !== undefined ? v.is_active : true })) : [ { weight: '1kg', price: product.price || '', stock_quantity: 100, is_active: true } ]
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      alert('Name and price are required');
      return;
    }

    // Basic validation for variations
    if (form.variations && form.variations.length > 0) {
      for (const v of form.variations) {
        if (!v.weight || v.weight.toString().trim() === '') {
          alert('Each variation requires a weight (e.g., 1kg)');
          return;
        }
        if (typeof v.price === 'undefined' || v.price === '') {
          alert('Each variation requires a price');
          return;
        }
      }
    }

    try {
      setSaving(true);
      setMessage('');
      setErrorMessage('');
      
      const token = localStorage.getItem('token');
      const url = editing ? `${API_BASE}/products/${editing.id}` : `${API_BASE}/products`;
      const method = editing ? 'PUT' : 'POST';
      
      // normalize image URL: trim and extract first http(s) URL (handles pasted HTML/embed snippets)
      const imageUrlRaw = (form.image_url || '').trim();
      const cleanedImageUrl = (imageUrlRaw.match(/https?:\/\/[^\s"']+/) || [])[0] || '';

      // copy and normalize form
      const payload = {
        ...form,
        image_url: cleanedImageUrl,
        price: parseFloat(form.price) || 0,
        variations: (form.variations || []).map(v => ({
          id: v.id,
          weight: v.weight,
          price: parseFloat(v.price) || 0,
          stock_quantity: parseInt(v.stock_quantity || 0, 10) || 0,
          is_active: v.is_active === undefined ? true : !!v.is_active
        }))
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage(editing ? 'Product updated successfully' : 'Product created successfully');
        await fetchProducts();
        // Notify any open product listing pages to refresh
        try { window.dispatchEvent(new Event('productsUpdated')); } catch (e) { /* ignore */ }
        setShowForm(false);
        setEditing(null);
      } else {
        throw new Error(data.error || 'Failed to save product');
      }
      
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      setMessage('');
      setErrorMessage('');
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/products/${product.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setMessage('Product deleted successfully');
        await fetchProducts();
        try { window.dispatchEvent(new Event('productsUpdated')); } catch (e) { /* ignore */ }
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete product');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to delete product');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-products-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Product Management</h1>
          <p className="page-subtitle">Manage your product catalog and inventory</p>
        </div>
        <div className="header-actions">
          <button onClick={openAddForm} className="btn-add" aria-label="Add Product">
            <span style={{fontSize: '18px'}}>➕</span>
            <span style={{marginLeft: '6px'}}>Add Product</span>
          </button>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      {errorMessage && <div className="error-message">{errorMessage}</div>}

              <div className="product-list">
        {products.map(product => {
          const imgSrc = product.image_url || 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80';
          console.log('product (list):', product.id, imgSrc);
          return (
            <div className={`product-item ${product.is_available ? 'in-stock' : 'out-stock'}`} key={product.id}>
              <div className="left-id">#{product.id}</div>

              <div className="product-main">
                <div className="product-image">
                  <img src={imgSrc} alt={product.name} onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80'; }} />
                </div>

                <div className="product-info">
                  <div className="product-name">{product.name}</div>
                  <div className="product-desc">{product.description || <span className="muted">No description provided</span>}</div>

                  <div className="meta-row">
                    <span className="category-tag">{product.category || 'Uncategorized'}</span>
                    {product.variations && product.variations.length > 0 && (
                      <span className="variation-chip">{product.variations[0].weight} • {formatPrice(product.variations[0].price || product.price)}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="right-col">
                <div className="price">{formatPrice(product.price)}</div>
                <div className={`status-pill ${product.is_available ? 'active' : 'inactive'}`}>
                  {product.is_available ? 'In Stock' : 'Out of Stock'}
                </div>

                <div className="action-buttons">
                  <button onClick={() => openEditForm(product)} className="btn-small">Edit</button>
                  <button onClick={() => handleDelete(product)} className="btn-small danger">Delete</button>
                </div>
              </div>
            </div>
          );
        })}

        {products.length === 0 && (
          <div className="empty-list">No products found</div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowForm(false)} className="modal-close">×</button>
            </div>
            
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Product Name*</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({...form, name: e.target.value})}
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({...form, category: e.target.value})}
                      className="form-input"
                    >
                      <option value="">Select Category</option>
                      <option value="Premium Cuts">Premium Cuts</option>
                      <option value="Regular Cuts">Regular Cuts</option>
                      <option value="Minced">Minced</option>
                      <option value="Bone-in">Bone-in</option>
                      <option value="Offal">Offal</option>
                      <option value="Processed">Processed</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    className="form-input"
                    rows="3"
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Price (₹)*</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({...form, price: e.target.value})}
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Image URL</label>
                    <input
                      value={form.image_url}
                      onChange={(e) => setForm({...form, image_url: e.target.value})}
                      className="form-input"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={form.is_available ? 'in' : 'out'}
                      onChange={(e) => setForm({...form, is_available: e.target.value === 'in'})}
                      className="form-input"
                    >
                      <option value="in">In Stock</option>
                      <option value="out">Out of Stock</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Variations (kg, price, stock)</label>
                    <div className="variations-list">
                      {(form.variations || []).map((v, idx) => (
                        <div key={idx} className="variation-row">
                          <input
                            className="form-input" 
                            value={v.weight}
                            onChange={(e) => {
                              const copy = [...(form.variations || [])];
                              copy[idx] = { ...copy[idx], weight: e.target.value };
                              setForm({...form, variations: copy});
                            }}
                            placeholder="e.g., 1kg"
                          />
                          <input
                            type="number"
                            step="0.01"
                            className="form-input"
                            value={v.price}
                            onChange={(e) => {
                              const copy = [...(form.variations || [])];
                              copy[idx] = { ...copy[idx], price: e.target.value };
                              setForm({...form, variations: copy});
                            }}
                            placeholder="Price"
                          />
                          <input
                            type="number"
                            className="form-input"
                            value={v.stock_quantity}
                            onChange={(e) => {
                              const copy = [...(form.variations || [])];
                              copy[idx] = { ...copy[idx], stock_quantity: e.target.value };
                              setForm({...form, variations: copy});
                            }}
                            placeholder="Stock qty"
                          />
                          <label className="variation-check">
                            <input
                              type="checkbox"
                              checked={v.is_active !== false}
                              onChange={(e) => {
                                const copy = [...(form.variations || [])];
                                copy[idx] = { ...copy[idx], is_active: !!e.target.checked };
                                setForm({...form, variations: copy});
                              }}
                            />
                          </label>
                          <button type="button" className="btn-small danger" onClick={() => {
                            const copy = [...(form.variations || [])];
                            copy.splice(idx, 1);
                            setForm({...form, variations: copy});
                          }}>Remove</button>
                        </div>
                      ))}

                      <div style={{marginTop: '8px'}}>
                        <button type="button" className="btn-secondary" onClick={() => {
                          const copy = [...(form.variations || [])];
                          copy.push({ weight: '1kg', price: '', stock_quantity: 100, is_active: true });
                          setForm({...form, variations: copy});
                        }}>+ Add Variation</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : (editing ? 'Update Product' : 'Create Product')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(false);
  
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = filter === 'all' 
        ? `${API_BASE}/admin/orders`
        : `${API_BASE}/admin/orders?status=${filter}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Failed to fetch admin orders:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  
  const updateOrderStatus = async (orderId, status) => {
    if (!window.confirm(`Change order status to ${status.replace('_', ' ')}?`)) return;
    
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        alert('Order status updated successfully');
        await fetchOrders();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="admin-orders-page">
      <div className="page-header">
        <h1>Order Management</h1>
        <p className="page-subtitle">Manage and track all customer orders</p>
      </div>
      
      <div className="orders-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Orders
        </button>
        <button 
          className={`filter-btn ${filter === 'placed' ? 'active' : ''}`}
          onClick={() => setFilter('placed')}
        >
          New
        </button>
        <button 
          className={`filter-btn ${filter === 'preparing' ? 'active' : ''}`}
          onClick={() => setFilter('preparing')}
        >
          Preparing
        </button>
        <button 
          className={`filter-btn ${filter === 'out_for_delivery' ? 'active' : ''}`}
          onClick={() => setFilter('out_for_delivery')}
        >
          On the Way
        </button>
        <button 
          className={`filter-btn ${filter === 'delivered' ? 'active' : ''}`}
          onClick={() => setFilter('delivered')}
        >
          Delivered
        </button>
      </div>
      
      <div className="table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td><strong>{order.order_number}</strong></td>
                <td>{order.customer_name}</td>
                <td>{formatPrice(order.final_amount)}</td>
                <td>
                  <span className="status-badge" style={{ 
                    backgroundColor: getStatusColor(order.order_status) 
                  }}>
                    {order.order_status?.replace('_', ' ') || 'Unknown'}
                  </span>
                </td>
                <td>{new Date(order.placed_at).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <select 
                      value={order.order_status} 
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="status-select"
                      disabled={updating}
                    >
                      <option value="placed">Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="packed">Packed</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
            
            {orders.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', phone: '', role: 'customer' });
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const changeRole = async (userId, role) => {
    try {
      setMessage('');
      setError('');
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role })
      });
      
      if (response.ok) {
        setMessage('User role updated successfully');
        await fetchUsers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update user role');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to update user role');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      setMessage('');
      setError('');
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setMessage('User deleted successfully');
        await fetchUsers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to delete user');
    }
  };

  const addUser = async () => {
    if (!newUser.name || !newUser.email) {
      alert('Name and email are required');
      return;
    }
    
    setAddingUser(true);
    try {
      setMessage('');
      setError('');
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newUser)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage('User added successfully');
        setShowUserModal(false);
        setNewUser({ name: '', email: '', phone: '', role: 'customer' });
        await fetchUsers();
      } else {
        throw new Error(data.error || 'Failed to add user');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to add user');
    } finally {
      setAddingUser(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-users-page">
      <div className="page-header">
        <div className="header-content">
          <h1>User Management</h1>
          <p className="page-subtitle">Manage user accounts and permissions</p>
        </div>
        <div className="header-actions">
          <button onClick={() => setShowUserModal(true)} className="btn-primary">
            <span>👤 Add User</span>
          </button>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <div className="table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Contact</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="user-cell">
                    <div className="user-avatar small">
                      <span className="avatar-text">{u.name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="user-name">{u.name}</div>
                      <div className="user-email">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>{u.phone}</td>
                <td>
                  <select 
                    value={u.role} 
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="role-select"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                    <option value="delivery_boy">Delivery Boy</option>
                  </select>
                </td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${u.is_active ? 'active' : 'inactive'}`}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      onClick={() => deleteUser(u.id)}
                      className="btn-small danger"
                      aria-label={`Delete ${u.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            
            {users.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New User</h3>
              <button onClick={() => setShowUserModal(false)} className="modal-close">×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Full Name*</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  className="form-input"
                  placeholder="Enter full name"
                />
              </div>
              
              <div className="form-group">
                <label>Email Address*</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="form-input"
                  placeholder="Enter email"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    className="form-input"
                    placeholder="Enter phone"
                  />
                </div>
                
                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    className="form-input"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                    <option value="delivery_boy">Delivery Boy</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button onClick={() => setShowUserModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={addUser} className="btn-primary" disabled={addingUser}>
                {addingUser ? 'Adding...' : 'Add User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DeliveryOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  useEffect(() => {
    fetchOrders();
  }, []);
  
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/delivery/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to fetch delivery orders:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const updateOrderStatus = async (orderId, status) => {
    if (!window.confirm(`Mark order as ${status.replace('_', ' ')}?`)) return;
    
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/delivery/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        alert('Order status updated successfully');
        await fetchOrders();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="delivery-page">
      <div className="page-header">
        <h1>Delivery Dashboard</h1>
        <p className="page-subtitle">Manage your deliveries efficiently</p>
      </div>
      
      <div className="delivery-stats">
        <div className="stat-card delivery">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <div className="stat-value">{orders.length}</div>
            <div className="stat-label">Active Deliveries</div>
          </div>
        </div>
      </div>
      
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🚚</div>
          <h3>No deliveries assigned</h3>
          <p>Check back later for new delivery assignments</p>
        </div>
      ) : (
        <div className="delivery-orders">
          {orders.map(order => {
            const getStatusInfo = (status) => {
              const statusMap = {
                packed: { text: 'Ready for Pickup', color: '#48bb78', action: 'Start Delivery', nextStatus: 'out_for_delivery' },
                out_for_delivery: { text: 'On the Way', color: '#9f7aea', action: 'Mark Delivered', nextStatus: 'delivered' },
                delivered: { text: 'Delivered', color: '#38a169', action: null, nextStatus: null }
              };
              return statusMap[status] || { text: status, color: '#718096', action: null, nextStatus: null };
            };
            
            const statusInfo = getStatusInfo(order.order_status);
            
            return (
              <div key={order.id} className="delivery-order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.order_number}</h3>
                    <p className="order-time">
                      {new Date(order.placed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: statusInfo.color }}
                  >
                    {statusInfo.text}
                  </span>
                </div>
                
                <div className="order-body">
                  <div className="customer-info">
                    <h4>Customer Details</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="info-label">Name</span>
                        <span className="info-value">{order.customer_name}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Phone</span>
                        <span className="info-value">{order.customer_phone}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Address</span>
                        <span className="info-value">{order.full_address}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Landmark</span>
                        <span className="info-value">{order.landmark}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Pincode</span>
                        <span className="info-value">{order.pincode}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Amount</span>
                        <span className="info-value">{formatPrice(order.final_amount)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="order-items">
                    <h4>Order Items</h4>
                    <div className="items-list">
                      {order.items && order.items.map((item, index) => (
                        <div key={index} className="item-row">
                          <span className="item-name">{item.product_name}</span>
                          <span className="item-quantity">x{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="order-footer">
                  <a href={`tel:${order.customer_phone}`} className="btn-secondary">
                    <span>📞 Call Customer</span>
                  </a>
                  
                  {(!order.delivery_boy_id && order.order_status === 'out_for_delivery') ? (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                      className="btn-primary"
                      disabled={updating}
                    >
                      <span>{updating ? 'Updating...' : 'Claim Order'}</span>
                    </button>
                  ) : (
                    statusInfo.action && (
                      <button 
                        onClick={() => updateOrderStatus(order.id, statusInfo.nextStatus)}
                        className="btn-primary"
                        disabled={updating}
                      >
                        <span>{updating ? 'Updating...' : statusInfo.action}</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Helper function for status colors
const getStatusColor = (status) => {
  const colors = {
    placed: '#667eea',
    confirmed: '#4299e1',
    preparing: '#ed8936',
    packed: '#48bb78',
    out_for_delivery: '#9f7aea',
    delivered: '#38a169',
    cancelled: '#f56565'
  };
  return colors[status] || '#718096';
};

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch (err) {
      console.error('Contact submit failed:', err);
      setStatus('error');
    }
  };

  return (
    <div className="contact-page">
      <h1>Contact Us</h1>
      <form className="contact-form" onSubmit={handleSubmit}>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" className="contact-input" required />
        <input name="email" value={form.email} onChange={handleChange} placeholder="Your email" className="contact-input" type="email" required />
        <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone (optional)" className="contact-input" />
        <input name="subject" value={form.subject} onChange={handleChange} placeholder="Subject (optional)" className="contact-input" />
        <textarea name="message" value={form.message} onChange={handleChange} placeholder="Your message" className="contact-textarea" required />
        <button type="submit" className="contact-submit">Send Message</button>
        {status === 'sending' && <p>Sending…</p>}
        {status === 'sent' && <p className="success">Message sent. We'll get back to you soon.</p>}
        {status === 'error' && <p className="error">Failed to send message. Please try again later.</p>}
      </form>
    </div>
  );
};

const AboutPage = () => {
  const navigate = useNavigate();
  return (
    <div className="about-page">
      <section className="page-header">
        <div className="header-content">
          <h1>About Us</h1>
          <p className="page-subtitle">Three generations of beef expertise serving Ambur since 1985.</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => navigate('/products')}>Shop Products</button>
          <button className="btn-primary" onClick={() => navigate('/contact')}>Contact Us</button>
        </div>
      </section>

      <section className="about-hero hero-section">
        <div className="hero-content">
          <h2 className="hero-title">Our Story</h2>
          <p>Founded in 1985, Nadeem Beef Centre has been dedicated to delivering premium beef with an emphasis on quality, hygiene, and customer trust. Our family-run legacy and cold chain delivery ensure you get the best cuts, every time.</p>
          <ul className="about-highlights">
            <li>Family-owned since 1985</li>
            <li>Strict quality inspections</li>
            <li>Temperature-controlled delivery</li>
          </ul>
        </div>
        <div className="hero-visual">
          <div className="image-card card-1">
            <img src="https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Shop front" className="hero-img" />
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-header">
          <span className="section-subtitle">Our Values</span>
          <h2 className="section-title">What Drives Us</h2>
          <p className="section-description">From field to fork, we uphold transparency, safety, and fairness.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper"><span className="feature-icon">🔬</span></div>
            <h3>Quality Assurance</h3>
            <p>Daily inspections and trusted suppliers ensure only the finest cuts reach you.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrapper"><span className="feature-icon">🧼</span></div>
            <h3>Hygiene</h3>
            <p>Strict hygiene practices in our shop and during packaging for safe consumption.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrapper"><span className="feature-icon">🤝</span></div>
            <h3>Community</h3>
            <p>Supporting local farmers and building relationships in Ambur since day one.</p>
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="section-header">
          <h2 className="section-title">Meet the Team</h2>
          <p className="section-description">A small, passionate team dedicated to great meat.</p>
        </div>
        <div className="team-grid">
          <div className="team-card">
            <div className="team-photo">👨‍🍳</div>
            <h4>Mr. Nadeem</h4>
            <p>Founder — 40+ years of experience</p>
          </div>
          <div className="team-card">
            <div className="team-photo">🧑‍🔬</div>
            <h4>Ms. Ayesha</h4>
            <p>Quality Manager — Cold chain specialist</p>
          </div>
          <div className="team-card">
            <div className="team-photo">🚚</div>
            <h4>Delivery Team</h4>
            <p>Fast and careful delivery to your door</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Taste the Difference?</h2>
          <p>Order now and enjoy premium beef delivered fresh.</p>
          <button onClick={() => navigate('/products')} className="btn-primary btn-cta">Shop Now →</button>
        </div>
      </section>
    </div>
  );
};

const AdminContactsPage = () => {
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState(false);
  const [savingMessage, setSavingMessage] = useState(false);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_BASE}/contacts`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      } else {
        console.error('Failed to fetch messages');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/contacts/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await fetchMessages();
        window.dispatchEvent(new Event('contactsUpdated'));
      }
    } catch (err) { console.error(err); }
  };

  const viewMessage = async (id) => {
    try {
      setLoadingMessage(true);
      const res = await fetch(`${API_BASE}/contacts/${id}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedMessage(data);
        setReplySubject(`Re: ${data.subject || ''}`);
        setReplyBody('');
      } else {
        console.error('Failed to fetch message');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessage(false);
    }
  };

  const closeModal = () => setSelectedMessage(null);

  const handleFieldChange = (field, value) => {
    setSelectedMessage(prev => ({ ...prev, [field]: value }));
  };

  const saveMessage = async () => {
    if (!selectedMessage) return;
    try {
      setSavingMessage(true);
      const payload = {
        name: selectedMessage.name,
        email: selectedMessage.email,
        phone: selectedMessage.phone,
        subject: selectedMessage.subject,
        message: selectedMessage.message,
        status: selectedMessage.status
      };
      const res = await fetch(`${API_BASE}/contacts/${selectedMessage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchMessages();
        window.dispatchEvent(new Event('contactsUpdated'));
        setSelectedMessage(null);
      } else {
        console.error('Failed to save message');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingMessage(false);
    }
  };

  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const sendReply = async () => {
    if (!selectedMessage) return;
    if (!replyBody) return alert('Please enter a reply message');
    try {
      setSendingReply(true);
      const res = await fetch(`${API_BASE}/contacts/${selectedMessage.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ subject: replySubject, body: replyBody })
      });
      if (res.ok) {
        alert('Reply sent');
        await fetchMessages();
        window.dispatchEvent(new Event('contactsUpdated'));
        setSelectedMessage(null);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to send reply');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const res = await fetch(`${API_BASE}/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        await fetchMessages();
        window.dispatchEvent(new Event('contactsUpdated'));
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete message');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete message');
    }
  };

  return (
    <div className="admin-contacts-page">
      <h1>Contact Messages</h1>
      {loadingMessages ? <LoadingSpinner /> : (
        <>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Status</th>
              <th>Received</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {messages.length === 0 && <tr><td colSpan="8">No messages found</td></tr>}
            {messages.map(m => (
              <tr key={m.id}>
                <td data-label="ID">{m.id}</td>
                <td data-label="Name">{m.name}</td>
                <td data-label="Email">{m.email}</td>
                <td data-label="Subject">{m.subject}</td>
                <td data-label="Message" style={{maxWidth: 300, wordBreak: 'break-word'}}>{m.message}</td>
                <td data-label="Status">{m.status}</td>
                <td data-label="Received">{new Date(m.created_at).toLocaleString()}</td>
                <td data-label="Actions">
                  <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                    <button className="btn-small" onClick={() => viewMessage(m.id)}>View / Edit</button>
                    {m.status !== 'read' && <button className="btn-small" onClick={() => updateStatus(m.id, 'read')}>Mark Read</button>}
                    {m.status !== 'archived' && <button className="btn-small" onClick={() => updateStatus(m.id, 'archived')}>Archive</button>}
                    <button className="btn-small btn-danger" onClick={() => deleteMessage(m.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {selectedMessage && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Message #{selectedMessage.id}</h3>
                <button onClick={closeModal} className="modal-close">×</button>
              </div>

              {loadingMessage ? <LoadingSpinner /> : (
                <div className="modal-body">
                  <div className="form-group">
                    <label>Name</label>
                    <input value={selectedMessage.name || ''} onChange={(e) => handleFieldChange('name', e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input value={selectedMessage.email || ''} onChange={(e) => handleFieldChange('email', e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input value={selectedMessage.phone || ''} onChange={(e) => handleFieldChange('phone', e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Subject</label>
                    <input value={selectedMessage.subject || ''} onChange={(e) => handleFieldChange('subject', e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Message</label>
                    <textarea value={selectedMessage.message || ''} onChange={(e) => handleFieldChange('message', e.target.value)} style={{minHeight:120}} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={selectedMessage.status} onChange={(e) => handleFieldChange('status', e.target.value)} className="form-input">
                      <option value="new">new</option>
                      <option value="read">read</option>
                      <option value="archived">archived</option>
                    </select>
                  </div>

                  <hr />

                  <div className="form-group">
                    <label>Reply (this will be sent to the customer's email)</label>
                    <input value={replySubject} onChange={(e) => setReplySubject(e.target.value)} className="form-input" placeholder="Subject" />
                    <textarea value={replyBody} onChange={(e) => setReplyBody(e.target.value)} className="form-input" style={{minHeight:120, marginTop:8}} placeholder="Type your reply here..." />
                    <div style={{marginTop:8}}>
                      <button className="btn-secondary" onClick={() => { setReplyBody(''); setReplySubject(`Re: ${selectedMessage.subject || ''}`); }}>Reset</button>
                      {' '}
                      <button className="btn-primary" onClick={sendReply} disabled={sendingReply}>{sendingReply ? 'Sending…' : 'Send Reply'}</button>
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-footer address-modal">
                <div className="left-actions"><button className="btn-secondary" onClick={closeModal}>Cancel</button></div>
                <div className="right-actions"><button className="btn-primary" onClick={saveMessage} disabled={savingMessage}>{savingMessage ? 'Saving…' : 'Save'}</button></div>
              </div>
            </div>
          </div>
        )}
        </>
      )}
    </div>
  );
};

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);
  
  const login = (userData) => {
    setUser(userData);
  };
  
  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };
  
  if (loading) {
    return <LoadingSpinner />;
  }

  if (showSplash) {
    return <Splash onFinish={() => setShowSplash(false)} />;
  }
  
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <div className="app">
          <Navbar />
          
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
              <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<AboutPage />} />
              
              <Route path="/cart" element={
                <ProtectedRoute roles={['customer']}>
                  <CartPage />
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute roles={['customer']}>
                  <OrdersPage />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute roles={['customer']}>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              
              <Route path="/admin/dashboard" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/products" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/orders" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminOrdersPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              } />

              <Route path="/admin/contacts" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminContactsPage />
                </ProtectedRoute>
              } />
              
              <Route path="/delivery/orders" element={
                <ProtectedRoute roles={['delivery_boy']}>
                  <DeliveryOrdersPage />
                </ProtectedRoute>
              } />
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthContext.Provider>
  );
};

export default App;