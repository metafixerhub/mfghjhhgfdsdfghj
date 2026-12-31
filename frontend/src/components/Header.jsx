import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Header() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      <div className="announcement-bar">
        🎉 New drop: AI Prompt Library v2 — 50% off for early members
        <Link to="/explore">Shop Now</Link>
      </div>
      <header className="site-header">
        <div className="container">
          <Link to="/" className="logo"><span className="mark">M</span> MY<span className="accent">Thought</span></a>
          <nav className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/explore">Explore</Link>
            <Link to="/explore?cat=ai">AI Tools</Link>
            <Link to="/explore?cat=free">Free Resources</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/admin-login">Admin</Link>
          </nav>
          <div className="nav-actions">
            <div className="search-bar" style={{ width: 200 }}>
              <input type="text" placeholder="Search products..." aria-label="Search" />
            </div>
            <Link to="/cart" className="icon-btn" aria-label="Cart">🛒<span className="badge cart-count">{count}</span></Link>
            <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">♡<span className="badge">0</span></Link>
            {user ? (
              <div id="auth-buttons-logged-in" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="icon-btn" style={{ cursor: 'pointer', color: 'var(--white)' }}>
                  👤 <span style={{ color: 'var(--gold)', fontWeight: 600, marginLeft: 6 }}>{user.email || user.name}</span>
                </span>
                <button onClick={handleSignOut} className="icon-btn" aria-label="Sign out">🚪</button>
              </div>
            ) : (
              <div id="auth-buttons-guest">
                <Link to="/login" className="btn btn--gold btn--sm">Sign In</Link>
              </div>
            )}
            <button className="icon-btn mobile-menu-btn" aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          </div>
        </div>
      </header>
      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} id="mobileDrawer">
        <div className="mobile-drawer-panel">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Products</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign Up</Link>
          <Link to="/admin-login">Admin</Link>
        </div>
      </div>
    </>
  );
}