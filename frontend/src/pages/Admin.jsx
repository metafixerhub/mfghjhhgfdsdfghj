import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

const NAV = [
  { id: 'overview', label: 'Overview', path: '/admin' },
  { id: 'create', label: 'Create Product', path: '/admin/create-product' },
  { id: 'products', label: 'All Products', path: '/admin' },
  { id: 'categories', label: 'Categories', path: '/admin/categories' },
  { id: 'orders', label: 'Orders', path: '/admin/orders' },
  { id: 'customers', label: 'Customers', path: '/admin/customers' },
  { id: 'qa', label: 'Testing / QA', path: '/admin/qa' },
  { id: 'payments', label: 'Payments', path: '/admin' },
  { id: 'db', label: 'Database Monitor', path: '/admin/db-monitor' },
  { id: 'website', label: 'Website Management', path: '/admin/website' },
  { id: 'settings', label: 'Settings', path: '/admin/website' },
];

export default function Admin() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    Promise.all([API.adminOrders(token), API.adminProducts(token), API.adminUsers(token), API.adminAnalytics(token)])
      .then(([o, p, u, a]) => {
        setOrders(o.orders || []);
        setProducts(p.products || []);
        setUsers(u.users || []);
        setAnalytics(a.analytics || null);
      })
      .catch(err => { showToast(err.message, 'danger'); navigate('/admin-login'); });
  }, [token, navigate]);

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await API.deleteProduct(token, id);
      setProducts(products.filter(p => p._id !== id));
      showToast('Product deleted');
    } catch (err) { showToast(err.message, 'danger'); }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await API.updateOrderStatus(token, orderId, status);
      setOrders(orders.map(o => o.orderId === orderId ? { ...o, status } : o));
      showToast('Status updated');
    } catch (err) { showToast(err.message, 'danger'); }
  };

  const handleLogout = () => { localStorage.removeItem('mt_admin_token'); navigate('/admin-login'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 240, background: 'var(--bg-elev)', borderRight: '1px solid var(--border)', padding: '24px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ padding: '0 12px', marginBottom: 24 }}>
          <img src="/logo.jpg" alt="MY-Thought" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
          <div style={{ fontWeight: 800, marginTop: 8 }}>Admin Portal</div>
        </div>
        {NAV.map(n => (
          <Link key={n.id} to={n.path} style={{ padding: '10px 14px', borderRadius: 8, color: 'var(--text-dim)', display: 'block', background: tab === n.id ? 'var(--bg-card)' : 'transparent', fontWeight: tab === n.id ? 700 : 400 }}>
            {n.label}
          </Link>
        ))}
        <button className="btn btn--outline btn--sm" onClick={handleLogout} style={{ marginTop: 'auto' }}>Logout</button>
      </aside>
      <main style={{ flex: 1, padding: '32px' }}>
        <div className="admin-header">
          <h2>Admin Dashboard</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/" className="btn btn--outline btn--sm">← Back to Site</Link>
          </div>
        </div>

        {analytics && (
          <div className="admin-stats">
            <div className="stat-card"><span className="big">{analytics.users}</span><span className="label">Customers</span></div>
            <div className="stat-card"><span className="big">{analytics.orders}</span><span className="label">Orders</span></div>
            <div className="stat-card"><span className="big">{analytics.products}</span><span className="label">Products</span></div>
            <div className="stat-card"><span className="big">₹{analytics.revenue}</span><span className="label">Revenue</span></div>
            <div className="stat-card"><span className="big">{analytics.pendingOrders}</span><span className="label">Pending Orders</span></div>
            <div className="stat-card"><span className="big">{analytics.publishedProducts}</span><span className="label">Published</span></div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <button className={'btn btn--' + (tab === 'overview' ? 'gold' : 'outline') + ' btn--sm'} onClick={() => setTab('overview')}>Overview</button>
          <button className={'btn btn--' + (tab === 'orders' ? 'gold' : 'outline') + ' btn--sm'} onClick={() => setTab('orders')}>Orders</button>
          <button className={'btn btn--' + (tab === 'products' ? 'gold' : 'outline') + ' btn--sm'} onClick={() => setTab('products')}>Products</button>
          <button className={'btn btn--' + (tab === 'users' ? 'gold' : 'outline') + ' btn--sm'} onClick={() => setTab('users')}>Users</button>
        </div>

        {tab === 'overview' && (
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>Recent Orders</h3>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {(analytics?.recentOrders || []).map(o => (
                    <tr key={o._id}><td>#{o.orderId}</td><td>{o.userEmail}</td><td>₹{o.totalAmount?.toFixed(2)}</td><td>{o.status}</td></tr>
                  ))}
                  {!analytics?.recentOrders?.length && <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No recent orders</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No orders yet</td></tr>}
                {orders.map(o => (
                  <tr key={o._id}>
                    <td>#{o.orderId}</td>
                    <td>{o.userEmail}</td>
                    <td>₹{o.totalAmount?.toFixed(2)}</td>
                    <td>{o.status}</td>
                    <td>
                      <select value={o.status} onChange={(e) => handleUpdateStatus(o.orderId, e.target.value)} style={{ background: 'var(--bg-elev)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: 6 }}>
                        <option value="pending">pending</option>
                        <option value="processing">processing</option>
                        <option value="completed">completed</option>
                        <option value="failed">failed</option>
                        <option value="refunded">refunded</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'products' && (
          <div>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Total</th><th>Published</th><th>Actions</th></tr></thead>
                <tbody>
                  {products.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No products yet</td></tr>}
                  {products.map(p => (
                    <tr key={p._id}>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                      <td>₹{p.totalPayable?.toFixed(2)}</td>
                      <td>{p.published ? '✓' : '—'}</td>
                      <td><button className="btn btn--danger" onClick={() => handleDeleteProduct(p._id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Email</th><th>Provider</th><th>Joined</th></tr></thead>
                <tbody>
                  {users.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No users yet</td></tr>}
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.provider}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
