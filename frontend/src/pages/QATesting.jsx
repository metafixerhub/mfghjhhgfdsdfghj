import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

export default function QATesting() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [qaList, setQaList] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    Promise.all([API.adminQA(token), API.adminProducts(token)])
      .then(([q, p]) => { setQaList(q.qa || []); setProducts(p.products || []); })
      .catch(err => showToast(err.message, 'danger'))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const handleUpdate = async (id, status, reason = '') => {
    try {
      await API.updateQA(token, id, { status, reason });
      showToast(status === 'passed' ? 'Approved & published ✓' : 'Failed: ' + (reason || 'See reason'));
      const [q, p] = await Promise.all([API.adminQA(token), API.adminProducts(token)]);
      setQaList(q.qa || []); setProducts(p.products || []);
    } catch (err) { showToast(err.message, 'danger'); }
  };

  const handleSubmit = async () => {
    const product = products[0];
    if (!product) { showToast('Create a product first', 'danger'); return; }
    try {
      await API.createQA(token, {
        productId: product._id,
        productName: product.name,
        steps: ['Add to cart', 'Checkout', 'Payment sandbox', 'Verify order', 'Verify download access'],
        status: 'submitted',
      });
      showToast('QA test created ✓');
    } catch (err) { showToast(err.message, 'danger'); }
  };

  if (loading) return <section className="section"><div className="container"><p>Loading...</p></div></section>;

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Testing / QA</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
            <button className="btn btn--gold btn--sm" onClick={handleSubmit}>+ Create QA Test</button>
          </div>
        </div>

        {products.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 12 }}>QA Test Workflow</h3>
            <ol style={{ color: 'var(--text-dim)', paddingLeft: 20, marginBottom: 12 }}>
              <li>Admin creates a product</li>
              <li>Submits for testing</li>
              <li>Product appears in Testing tab</li>
              <li>Open product page as test account</li>
              <li>Add to cart → checkout → sandbox payment</li>
              <li>Verify order recorded and download access</li>
              <li>Mark passed (publishes) or failed (with reason)</li>
            </ol>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Test product: <strong>{products[0].name}</strong> — {' '}
              <Link to={`/product?id=${products[0]._id}`} target="_blank" style={{ color: 'var(--gold)' }}>Open product page</Link>
            </p>
          </div>
        )}

        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Product</th><th>Status</th><th>Reason</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {qaList.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No QA tests yet</td></tr>}
              {qaList.map(q => (
                <tr key={q._id}>
                  <td>{q.productName || q.productId}</td>
                  <td><span className={'badge'} style={{ background: q.status === 'passed' ? 'var(--success)' : q.status === 'failed' ? 'var(--danger)' : 'var(--accent)', color: '#050507' }}>{q.status}</span></td>
                  <td style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{q.reason || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(q.createdAt).toLocaleString()}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn--gold btn--sm" onClick={() => handleUpdate(q._id, 'passed')}>Pass</button>
                    <button className="btn btn--danger btn--sm" onClick={() => { const r = prompt('Failure reason:'); if (r) handleUpdate(q._id, 'failed', r); }}>Fail</button>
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
