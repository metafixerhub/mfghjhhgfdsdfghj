import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'explore', label: 'Explore Products', path: '/explore' },
  { id: 'ai', label: 'AI Tools', path: '/explore?cat=ai' },
  { id: 'templates', label: 'Templates', path: '/explore?cat=templates' },
  { id: 'free', label: 'Free Resources', path: '/explore?cat=free' },
  { id: 'cart', label: 'Shopping Cart', path: '/cart' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard' },
];

export default function LiquidNav() {
  const { user, signOut } = useAuth();
  const { count, items } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const navRef = useRef(null);
  const [mouse, setMouse] = useState({ x: 50, y: 50 });

  const cartCount = typeof count === 'number' ? count : (items ? items.reduce((s, i) => s + (i.qty || 1), 0) : 0);

  useEffect(() => {
    const found = NAV_ITEMS.find((n) => n.path === location.pathname || (n.path.includes('?') && location.search.includes(n.path.split('?')[1])));
    setActiveItem(found ? found.id : null);
  }, [location.pathname, location.search]);

  const handleMouseMove = (e) => {
    const rect = navRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMouse({ x, y });
  };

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
      <header className="site-header liquid-nav-container" style={{
        background: 'rgba(11, 16, 32, 0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 5%' }}>
          <Link to="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#fff', fontWeight: 800, fontSize: '1.2rem' }}>
            <img src="/logo.jpg" alt="MYThought" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
            <span>MY</span><span className="accent" style={{ color: '#FACC15' }}>Thought</span>
          </Link>

          <nav
            className="nav-links liquid-nav"
            ref={navRef}
            onMouseMove={handleMouseMove}
            style={{
              position: 'relative',
              display: 'flex',
              gap: '4px',
              background: 'rgba(25, 23, 19, 0.55)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              padding: '6px 12px',
              borderRadius: '99px',
              border: '1px solid rgba(255,255,255,0.06)',
              overflow: 'hidden'
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: mouse.x + '%',
                top: mouse.y + '%',
                width: '140px',
                height: '140px',
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle, rgba(250,204,21,0.40) 0%, rgba(250,204,21,0) 70%)',
                pointerEvents: 'none',
                transition: 'left 0.08s linear, top 0.08s linear',
                zIndex: 0
              }}
            />
            <ul style={{ display: 'flex', listStyle: 'none', margin: 0, padding: 0, gap: '6px', alignItems: 'center', position: 'relative', zIndex: 1 }}>
              {NAV_ITEMS.map((item) => (
                <li key={item.id} style={{ margin: 0 }}>
                  <button
                    className={'liquid-nav-item ' + (activeItem === item.id ? 'active' : '')}
                    onClick={() => handleItemClick(item.path)}
                    style={{
                      background: activeItem === item.id ? '#FACC15' : 'transparent',
                      color: activeItem === item.id ? '#111827' : '#F8FAFC',
                      border: 'none',
                      padding: '8px 14px',
                      borderRadius: '99px',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      whiteSpace: 'nowrap',
                      position: 'relative'
                    }}
                  >
                    <span className="liquid-nav-label">
                      {item.id === 'cart' ? 'Cart (' + cartCount + ')' : item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.85rem' }}>{user.email ? user.email.split('@')[0] : user.name}</span>
                <button onClick={handleSignOut} className="btn btn--outline btn--sm" style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#F8FAFC' }}>Sign Out</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to="/login" className="btn btn--gold btn--sm" style={{ background: '#FACC15', color: '#111827', fontWeight: 600 }}>Sign In</Link>
                <Link to="/signup" className="btn btn--outline btn--sm" style={{ borderColor: '#FACC15', color: '#FACC15' }}>Sign Up</Link>
              </div>
            )}
          </div>

          <div className="mobile-nav" style={{ display: 'none' }}>
            <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>
              ☰
            </button>
          </div>
        </div>
      </header>

      <div className={'mobile-drawer ' + (menuOpen ? 'open' : '')} style={{
        position: 'fixed',
        top: 0,
        right: menuOpen ? 0 : '-100%',
        width: '300px',
        maxWidth: '85vw',
        height: '100vh',
        background: 'rgba(11, 16, 32, 0.95)',
        backdropFilter: 'blur(24px)',
        zIndex: 2000,
        padding: '80px 24px 24px',
        transform: menuOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s ease',
        borderLeft: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        overflowY: 'auto'
      }}>
        <button onClick={() => setMenuOpen(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
        {NAV_ITEMS.map((item) => (
          <Link key={item.id} to={item.path} style={{ color: '#F8FAFC', fontSize: '1.1rem', fontWeight: 500, textDecoration: 'none', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }} onClick={() => setMenuOpen(false)}>
            {item.id === 'cart' ? 'Shopping Cart (' + cartCount + ')' : item.label}
          </Link>
        ))}
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {user ? (
            <button onClick={handleSignOut} style={{ background: '#FACC15', color: '#111827', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Sign Out</button>
          ) : (
            <>
              <Link to="/login" style={{ background: '#FACC15', color: '#111827', padding: '10px', borderRadius: '8px', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/signup" style={{ background: 'transparent', border: '1px solid #FACC15', color: '#FACC15', padding: '10px', borderRadius: '8px', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
