import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'explore', label: 'Explore', path: '/explore' },
  { id: 'ai', label: 'AI Tools', path: '/explore?cat=ai' },
  { id: 'templates', label: 'Templates', path: '/explore?cat=templates' },
  { id: 'free', label: 'Free', path: '/explore?cat=free' },
  { id: 'cart', label: 'Cart', path: '/cart' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard' },
];

export default function LiquidNav() {
  const { user, signOut } = useAuth();
  const { count, items } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [hoveredId, setHoveredId] = useState(null);
  const [lens, setLens] = useState({ left: 0, width: 0, opacity: 0 });
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });

  const navRef = useRef(null);
  const btnRefs = useRef({});

  const cartCount =
    typeof count === 'number'
      ? count
      : items
      ? items.reduce((s, i) => s + (i.qty || 1), 0)
      : 0;

  useEffect(() => {
    const search = location.search || '';
    const pathname = location.pathname;
    if (pathname === '/') {
      setActiveId('home');
    } else if (pathname === '/explore' && search.includes('cat=ai')) {
      setActiveId('ai');
    } else if (pathname === '/explore' && search.includes('cat=templates')) {
      setActiveId('templates');
    } else if (pathname === '/explore' && search.includes('cat=free')) {
      setActiveId('free');
    } else if (pathname === '/explore') {
      setActiveId('explore');
    } else if (pathname === '/cart') {
      setActiveId('cart');
    } else if (pathname === '/dashboard') {
      setActiveId('dashboard');
    } else {
      setActiveId(null);
    }
  }, [location.pathname, location.search]);

  const moveLensTo = useCallback((id) => {
    const navEl = navRef.current;
    const btnEl = id ? btnRefs.current[id] : null;
    if (!navEl || !btnEl) {
      setLens((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    setLens({
      left: btnRect.left - navRect.left,
      width: btnRect.width,
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    const target = hoveredId || activeId;
    moveLensTo(target);
  }, [hoveredId, activeId, cartCount, moveLensTo]);

  useEffect(() => {
    const onResize = () => moveLensTo(hoveredId || activeId);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [hoveredId, activeId, moveLensTo]);

  const handleMouseMove = (e) => {
    const rect = navRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    setPointer((prev) => ({ ...prev, active: false }));
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setMenuOpen(false);
  };

  const handleItemClick = (item) => {
    setActiveId(item.id);
    navigate(item.path);
    setMenuOpen(false);
  };

  return (
    <>
      {/* Subtle optical liquid-glass SVG filter definition */}
      <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <defs>
          <filter id="mt-liquid-glass" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="2" seed="7" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2.2" result="softNoise" />
            <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="10" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className="lg-header">
        <div className="lg-header-inner">
          {/* Logo Pill */}
          <Link to="/" className="lg-logo-pill">
            <img src="/logo.jpg" alt="MYThought" className="lg-logo-img" />
            <span className="lg-logo-text">
              MY<span className="lg-logo-accent">Thought</span>
            </span>
          </Link>

          {/* Nested Liquid Glass Navigation Capsule */}
          <nav
            ref={navRef}
            className="lg-nav-capsule"
            aria-label="Main navigation"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Refraction + specular sheen layer */}
            <div className="lg-nav-refraction" aria-hidden="true" />

            {/* Pointer-tracking light caustic inside the glass */}
            <div
              className="lg-nav-caustic"
              aria-hidden="true"
              style={{
                left: `${pointer.x}%`,
                top: `${pointer.y}%`,
                opacity: pointer.active ? 1 : 0,
              }}
            />

            {/* Sliding nested liquid-glass lens (tracks hover or active item) */}
            <div
              className={`lg-nav-lens ${hoveredId ? 'is-hovering' : ''}`}
              aria-hidden="true"
              style={{
                transform: `translateX(${lens.left}px)`,
                width: `${lens.width}px`,
                opacity: lens.opacity,
              }}
            />

            <ul className="lg-nav-list">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                const isHighlighted = (hoveredId || activeId) === item.id;
                return (
                  <li key={item.id}>
                    <button
                      ref={(el) => {
                        btnRefs.current[item.id] = el;
                      }}
                      type="button"
                      className={`lg-nav-btn ${isActive ? 'is-active' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => handleItemClick(item)}
                    >
                      <span>{item.id === 'cart' ? `Cart (${cartCount})` : item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Auth Actions */}
          <div className="lg-actions">
            {user ? (
              <>
                <span className="lg-user-chip">
                  {user.email ? user.email.split('@')[0] : user.name}
                </span>
                <button type="button" onClick={handleSignOut} className="lg-glass-btn">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="lg-glass-btn lg-glass-btn--gold">
                  Sign In
                </Link>
                <Link to="/signup" className="lg-glass-btn">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Pill */}
          <div className="mobile-nav">
            <Link to="/cart" className="lg-icon-pill" aria-label="Cart">
              🛒<span className="lg-cart-dot">{cartCount}</span>
            </Link>
            <button
              type="button"
              className="lg-icon-pill"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {menuOpen && (
        <div
          className="lg-drawer-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Mobile Liquid Glass Drawer */}
      <aside className={`mobile-drawer lg-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="lg-drawer-header">
          <span className="lg-logo-text">
            MY<span className="lg-logo-accent">Thought</span>
          </span>
          <button
            type="button"
            className="lg-icon-pill"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>
        <div className="lg-drawer-links">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`lg-drawer-link ${activeId === item.id ? 'is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.id === 'cart' ? `Shopping Cart (${cartCount})` : item.label}
            </Link>
          ))}
        </div>
        <div className="lg-drawer-auth">
          {user ? (
            <button type="button" onClick={handleSignOut} className="lg-glass-btn lg-glass-btn--gold btn--full">
              Sign Out
            </button>
          ) : (
            <>
              <Link to="/login" className="lg-glass-btn lg-glass-btn--gold btn--full" onClick={() => setMenuOpen(false)}>
                Sign In
              </Link>
              <Link to="/signup" className="lg-glass-btn btn--full" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
