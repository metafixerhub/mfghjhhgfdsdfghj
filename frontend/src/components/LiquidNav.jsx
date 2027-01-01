import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'explore', label: 'Explore', path: '/explore' },
  { id: 'categories', label: 'Categories', path: '/explore' },
  { id: 'cart', label: 'Cart', path: '/cart' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard' },
];

export default function LiquidNav() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const found = NAV_ITEMS.find((n) => n.path === location.pathname);
    setActiveItem(found ? found.id : null);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setMenuOpen(false);
  };

  const handleItemClick = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="site-header liquid-nav-container">
        <div className="container">
          <Link to="/" className="logo">
            <img src="/logo.jpg" alt="MYThought" style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }} />
            <span>MY</span><span className="accent">Thought</span>
          </Link>

          {/* Mobile-only: search, cart, hamburger */}
          <div className="mobile-nav">
            <Link to="/cart" className="icon-btn" aria-label="Cart">Cart <span className="badge cart-count">{count}</span></Link>
            <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>

          {/* Desktop nav with liquid yellow fill */}
          <nav className="nav-links liquid-nav" ref={navRef}>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    className={`liquid-nav-item ${activeItem === item.id ? 'active' : ''}`}
                    onClick={() => handleItemClick(item.path)}
                  >
                    <span className="liquid-nav-label">{item.label}</span>
                    <span className="liquid-nav-fill" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Auth buttons */}
          <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4' }}>
                <span style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.85rem' }}>{user.email || user.name}</span>
                <button onClick={handleSignOut} className="icon-btn" aria-label="Sign out">Sign Out</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '4' }}>
                <Link to="/login" className="btn btn--gold btn--sm">Sign In</Link>
                <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">Wishlist <span className="badge">0</span></Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} id="mobileDrawer">
        <div className="mobile-drawer-panel" style={{ padding: '80px 20px 24px' }}>
          <Link to="/" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/explore" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Explore Products</Link>
          {user ? (
            <Link to="/dashboard" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Dashboard</Link>
          ) : (
            <Link to="/login" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Login</Link>
          )}
          <Link to="/cart" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Shopping Cart</Link>
          {user ? null : <Link to="/signup" style={{ color: 'var(--text)', marginBottom: '12px' }} onClick={() => setMenuOpen(false)}>Sign Up</Link>}
          {user ? (
            <button onClick={handleSignOut} style={{ color: 'var(--text)', marginBottom: '16px' }}>Sign Out</button>
          ) : null}
          <hr style={{ border: '1px solid var(--border)', margin: '16px 0' }} />
          <Link to="/explore?cat=ai" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>AI Tools</Link>
          <Link to="/explore?cat=design" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>Design</Link>
          <Link to="/explore?cat=templates" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>Templates</Link>
          <Link to="/explore?cat=ebooks" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>eBooks</Link>
          <Link to="/explore?cat=business" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>Business</Link>
          <Link to="/explore?cat=free" style={{ color: 'var(--accent)' }} onClick={() => setMenuOpen(false)}>Free Resources</Link>
          <Link to="/admin-login" style={{ color: 'var(--text-dim)', marginTop: '16px' }} onClick={() => setMenuOpen(false)}>Admin Portal</Link>
        </div>
      </div>
    </>
  );
}
