import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API, showToast } from '../lib/api';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { items, total } = useCart();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    API.getUserOrders(user.id)
      .then(d => setOrders(d.orders || []))
      .catch(() => {
        // Fallback: load from user purchases
        API.getUser(user.id).then(d => {
          setOrders(d.user && d.user.purchases ? d.user.purchases : []);
        }).catch(() => setOrders([]));
      })
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleLogout = () => { signOut(); navigate('/login'); };

  return (
    <section className="section">
      <div className="container">
        <nav className="navbar">
          <div className="navbar-brand">
            <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gold)' }}>
              <span style={{ color: 'var(--gold)' }}>MY</span>Thought
            </Link>
          </div>
          <div className="navbar-nav">
            <Link to="/explore" className="nav-item">Explore</Link>
            <Link to="/cart" className="nav-item">
              Cart
              {items && items.length > 0 && (
                <span className="nav-badge">{items.length}</span>
              )}
            </Link>
            <Link to="/dashboard" className="nav-item">
              <span className="nav-user">
                {user?.email?.split('@')[0] || 'User'}
              </span>
            </Link>
          </div>
          <div className="navbar-actions">
            <button className="btn btn--outline btn--sm" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </nav>

        <div className="dashboard">
          {/* User Welcome Section */}
          <div className="user-welcome">
            <div className="welcome-text">
              <h2>Welcome back, {user?.email || 'User'}!</h2>
              <p>Manage your purchases and download your digital products.</p>
            </div>
            <div className="user-avatar">
              <div style={{ width: 48, height: 48, background: 'var(--bg)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)', fontWeight: 700 }}>
                {user?.email?.charAt(0) || 'U'}
              </div>
            </div>
          </div>

          {/* Orders Section */}
          <div className="orders-section">
            <div className="section-header">
              <h2>My Orders</h2>
              <Link to="/explore" className="btn btn--outline btn--sm">Back to Store</Link>
            </div>

            <div className="orders-summary">
              <div className="summary-item">
                <div className="summary-value">{orders.length}</div>
                <div className="summary-label">Orders</div>
              </div>
              <div className="summary-item">
                <div className="summary-value orders-filter-badge">
                  {orders.filter(o => o.status === 'completed' || o.status === 'paid').length}
                </div>
                <div className="summary-label">Completed</div>
              </div>
              <div className="summary-item">
                <div className="summary-value">₹{orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toFixed(0)}</div>
                <div className="summary-label">Total Spent</div>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <div style={{ width: 48, height: 48, background: 'var(--bg)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  ⏳
                </div>
                <p>Loading your orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <div style={{ width: 48, height: 48, background: 'var(--bg)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  📦
                </div>
                <h3>No orders yet</h3>
                <p>Start shopping to see your orders here.</p>
                <Link to="/explore" className="btn btn--gold">Start Shopping</Link>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map(o => (
                  <div className="order-card" key={o.orderId}>
                    <div className="order-header">
                      <div className="order-id">Order #{o.orderId}</div>
                      <div className="order-status {o.status === 'completed' || o.status === 'paid' ? 'status-completed' : 'status-pending'}">
                        {o.status}
                      </div>
                    </div>
                    <div className="order-details">
                      <div className="order-date">{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ''}</div>
                      <div className="order-products">
                        {(o.items || []).slice(0, 3).map((i, idx) => (
                          <div className="product-preview">
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{i.name || 'Product'}</span>
                            <span style={{ fontSize: '0.75rem', marginLeft: 4, color: 'var(--text-muted)' }}>×{i.qty || 1}</span>
                          </div>
                        ))}
                        {(o.items || []).length > 3 && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                            +{(o.items.length - 3)} more
                          </span>
                        )}
                        <div style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                          Total: ₹{(o.totalAmount || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="order-actions">
                      <Link to={`/order?orderId=${o.orderId}`} className="btn btn--outline btn--sm">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M10 9L9 12L15 3" />
                        </svg> View Details
                      </Link>
                      <Link to={`/ordersuccess?orderId=${o.orderId}`} className="btn btn--gold btn--sm">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 3H9.83L14.66 8H20V3H17Z" />
                        </svg> Downloads
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="quick-stats" style={{ marginTop: 40 }}>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-number">{orders.length}</div>
                <div className="stat-label">Orders</div>
              </div>
              <div className="stat-item">
                <div className="stat-number orders-filter-badge">
                  {orders.filter(o => o.status === 'completed' || o.status === 'paid').length}
                </div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">₹{orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toFixed(0)}</div>
                <div className="stat-label">Total Spent</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}