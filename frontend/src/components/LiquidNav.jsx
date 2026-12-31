import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'explore', label: 'Explore', path: '/explore' },
  { id: 'categories', label: 'Categories', path: '/explore' },
  { id: 'cart', label: 'Cart', path: '/cart' },
];

export default function LiquidNav() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleItemClick = (e, path) => {
    e.stopPropagation();
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <header className="site-header liquid-nav-container">
      <div className="container">
        <Link to="/" className="logo">
          <span>MY</span><span className="accent">Thought</span>
        </Link>

        {/* Hamburger for mobile */}
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Desktop nav - hidden on mobile, shown in drawer */}
        <nav className="nav-links">
          <ul>
            {NAV_ITEMS.map(item => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  onClick={(e) => handleItemClick(e, item.path)}
                  style={{
                    position: 'relative',
                    padding: 'var(--space-8) var(--space-12)',
                    color: 'var(--mythought-text-dark)',
                    textDecoration: 'none',
                    fontWeight: 500,
                    transition: var(--transition-base),
                    margin: '0 var(--space-4)',
                  }}
                >
                  {item.label}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: '4px',
                      background: 'var(--mythought-accent)',
                      borderRadius: 'var(--radius-full)',
      transition: 'width 0.3s ease',
      width: 0,
                    }}
                  >
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Auth buttons - hidden on mobile, shown inside drawer */}
        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4' }}>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>{user.email || user.name}</span>
              <button onClick={handleSignOut} className="icon-btn" aria-label="Sign out">🚪</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '4' }}>
              <Link to="/login" className="btn btn--gold btn--sm">Sign In</Link>
              <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">♡<span className="badge">0</span></Link>
            </div>
          )}
        </div>
      </div>
    </header>
    <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} id="mobileDrawer">
      <div className="mobile-drawer-panel" style={{ padding: '80px 20px 24px' }}>
        <Link to="/" style={{ color: 'var(--text)', marginBottom: '12px' }}>Home</Link>
        <Link to="/explore" style={{ color: 'var(--text)', marginBottom: '12px' }}>Explore Products</Link>
        {user ? (
          <Link to="/dashboard" style={{ color: 'var(--text)', marginBottom: '12px' }}>Dashboard</Link>
        ) : (
          <Link to="/login" style={{ color: 'var(--text)', marginBottom: '12px' }}>Login</Link>
        )}
        <Link to="/cart" style={{ color: 'var(--text)', marginBottom: '12px' }}>Shopping Cart</Link>
        {user ? null : <Link to="/signup" style={{ color: 'var(--text)', marginBottom: '12px' }}>Sign Up</Link>}
        {user ? null : null}
        {user ? (
          <button onClick={handleSignOut} style={{ color: 'var(--text)', marginBottom: '16px' }}>Sign Out</button>
        ) : null}
        {user ? null : null}
        <hr style={{ border: '1px solid var(--border)', margin: '16px 0' }} />
        <Link to="/explore?cat=ai" style={{ color: 'var(--accent)' }}>AI Tools</Link>
        <Link to="/explore?cat=design" style={{ color: 'var(--accent)' }}>Design</Link>
        <Link to="/explore?cat=templates" style={{ color: 'var(--accent)' }}>Templates</Link>
        <Link to="/explore?cat=ebooks" style={{ color: 'var(--accent)' }}>eBooks</Link>
        <Link to="/explore?cat=business" style={{ color: 'var(--accent)' }}>Business</Link>
        <Link to="/explore?cat=free" style={{ color: 'var(--accent)' }}>Free Resources</Link>
      </div>
    </div>
  );
}