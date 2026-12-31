import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

export default function AdminOrders() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({ customer: '', productId: '', productName: '', price: 0, qty: 1, orderStatus: 'pending' });

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    Promise.all([API.adminOrders(token), API.adminProducts(token)])
      .then(([o, p]) => { setOrders(o.orders || []); setProducts(p.products || []); })
      .catch(err => showToast(err.message, 'danger'));
  }, [token, navigate]);

  const filtered = orders.filter(o => {
    const matchStatus = !filter || o.status === filter;
    const matchSearch = !search || (o.orderId || '').toLowerCase().includes(search.toLowerCase()) || (o.userEmail || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleStatus = async (orderId, status) => {
    try {
      await API.updateOrderStatus(token, orderId, status);
      setOrders(orders.map(o => o.orderId === orderId ? { ...o, status } : o));
      showToast('Order updated');
    } catch (err) { showToast(err.message, 'danger'); }
  };

  const handleManual = async (e) => {
    e.preventDefault();
    if (!manual.customer || !manual.productId || !manual.price) { showToast('Fill required fields', 'danger'); return; }
    try {
      const res = await API.createAdminOrder(token, {
        customer: manual.customer,
        productId: manual.productId,
        productName: manual.productName || (products.find(p => p._id === manual.productId) || {}).name || 'Manual',
        price: parseFloat(manual.price),
        qty: parseInt(manual.qty) || 1,
        orderStatus: manual.orderStatus,
      });
      showToast('Manual order created: ' + res.orderId);
      setShowManual(false);
      const [o] = await Promise.all([API.adminOrders(token), API.adminProducts(token)]);
      setOrders(o.orders || []);
    } catch (err) { showToast(err.message, 'danger'); }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Orders</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn--gold btn--sm" onClick={() => setShowManual(!showManual)}>+ Manual Order</button>
            <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
          </div>
        </div>

        {showManual && (
          <form onSubmit={handleManual} className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 12 }}>Create Manual Order</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group"><label>Customer Name / Email</label><input className="form-control" value={manual.customer} onChange={e => setManual({ ...manual, customer: e.target.value })} required /></div>
              <div className="form-group"><label>Product</label><select className="form-control" value={manual.productId} onChange={e => setManual({ ...manual, productId: e.target.value, productName: (products.find(p => p._id === e.target.value) || {}).name || '' })} required><option value="">Select product</option>{products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select></div>
              <div className="form-group"><label>Price (₹)</label><input type="number" className="form-control" value={manual.price} onChange={e => setManual({ ...manual, price: e.target.value })} required /></div>
              <div className="form-group"><label>Quantity</label><input type="number" className="form-control" value={manual.qty} onChange={e => setManual({ ...manual, qty: e.target.value })} min="1" /></div>
              <div className="form-group"><label>Order Status</label><select className="form-control" value={manual.orderStatus} onChange={e => setManual({ ...manual, orderStatus: e.target.value })}><option>pending</option><option>completed</option><option>refunded</option></select></div>
            </div>
            <button type="submit" className="btn btn--gold btn--sm">Create Order</button>
          </form>
        )}

        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <input className="form-control" placeholder="Search order ID or email" value={search} onChange={e => setSearch(e.target.value)} style={{ width: 280 }} />
          <select className="form-control" value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 180 }}>
            <option value="">All statuses</option>
            <option value="pending">pending</option>
            <option value="processing">processing</option>
            <option value="completed">completed</option>
            <option value="failed">failed</option>
            <option value="refunded">refunded</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No orders found</td></tr>}
              {filtered.map(o => (
                <tr key={o._id}>
                  <td>#{o.orderId}</td>
                  <td>{o.userEmail || o.userName}</td>
                  <td>₹{o.totalAmount?.toFixed(2)}</td>
                  <td><span className={'badge'} style={{ background: o.status === 'completed' ? 'var(--success)' : o.status === 'failed' ? 'var(--danger)' : 'var(--accent)', color: '#050507' }}>{o.status}</span></td>
                  <td>
                    <select value={o.status} onChange={e => handleStatus(o.orderId, e.target.value)} style={{ background: 'var(--bg-elev)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: 6 }}>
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
      </div>
    </section>
  );
}
