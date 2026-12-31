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
      <header className="site-header">
      <div className="container">
        <Link to="/" className="logo">
          <span>MY</span><span className="accent">Thought</span>
        </Link>

        {/* Mobile-only: search, cart, hamburger */}
        <div className="mobile-nav">
          <div className="search-bar" style={{ width: 140 }}>
            <input type="text" placeholder="Search..." aria-label="Search" style={{ flex: 1, padding: '6px 8px', background: 'var(--bg-elev)', color: 'var(--text)', borderRadius: '6px', border: '1px solid var(--border)' }} />
          </div>
          <Link to="/cart" className="icon-btn" aria-label="Cart">🛒<span className="badge cart-count">{count}</span></Link>
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Desktop nav links - hidden on mobile, shown inside drawer */}
        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/explore?cat=ai">AI Tools</Link>
          <Link to="/explore?cat=free">Free Resources</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/admin-login">Admin</Link>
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
    </>
  );
  );
}