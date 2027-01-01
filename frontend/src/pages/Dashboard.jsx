import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../lib/api';
import { showToast } from '../lib/api';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    API.getUser(user.id)
      .then(d => {
        if (d.user && d.user.purchases) setOrders(d.user.purchases || []);
      })
      .catch(() => {});
  }, [user]);

  const handleLogout = () => { signOut(); navigate('/login'); };

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Your Dashboard</h2>
          <Link to="/" className="btn btn--outline btn--sm">← Back to Site</Link>
        </div>
        <p style={{ color: 'var(--text-dim)' }}>Welcome, {user?.email || 'User'}. Manage your purchases and downloads.</p>

        <div className="admin-stats mt-40">
          <div className="stat-card"><span className="big">{orders.length}</span><span className="label">Orders</span></div>
          <div className="stat-card"><span className="big">{orders.filter(o => o.status === 'completed').length}</span><span className="label">Completed</span></div>
          <div className="stat-card"><span className="big">₹{orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toFixed(0)}</span><span className="label">Total Spent</span></div>
        </div>

        <h3 style={{ marginTop: 40 }}>My Orders</h3>
        <div className="mt-40">
          {orders.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}><h3>No orders yet</h3><p>Start shopping to see your orders here.</p></div>
          ) : (
            <div className="cart-list">
              {orders.map(o => (
                <div className="card" key={o._id} style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div><div style={{ fontWeight: 700 }}>Order #{o.orderId}</div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</div></div>
                    <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 700, color: 'var(--gold)' }}>₹{o.totalAmount?.toFixed(2)}</div><span style={{ background: 'var(--bg-glass)', color: 'var(--text)', padding: '2px 8px', borderRadius: 8, fontSize: '0.75rem', border: '1px solid var(--border)' }}>{o.status}</span></div>
                  </div>
                  <div style={{ marginTop: 10, fontSize: '0.9rem', color: 'var(--text-dim)' }}>{o.items.map(i => i.name + ' ×' + i.qty).join(', ')}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ marginTop: 40 }}><button className="btn btn--outline" onClick={handleLogout}>Sign Out</button></div>
      </div>
    </section>
  );
}
