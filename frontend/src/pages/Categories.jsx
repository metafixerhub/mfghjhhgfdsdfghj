import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

const DEFAULT_CATEGORIES = [
  { name: 'E-books', icon: '📖', productCount: 12 },
  { name: 'AI Tools', icon: '🤖', productCount: 24 },
  { name: 'Design', icon: '🎨', productCount: 8 },
  { name: 'Templates', icon: '📄', productCount: 16 },
  { name: 'Business', icon: '💼', productCount: 6 },
  { name: 'Free Resources', icon: '🆓', productCount: 30 },
];

export default function Categories() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    API.adminProducts(token)
      .then(d => setProducts(d.products || []))
      .catch(err => showToast(err.message, 'danger'));
  }, [token, navigate]);

  // Update product counts from database
  const counts = (name) => {
    const productCount = products.filter(p => (p.category || '').toLowerCase() === name.toLowerCase()).length;
    return productCount;
  };

  const handleRemove = (name) => {
    if (!confirm('Remove category "' + name + '"? Products will keep their category.')) return;
    setCategories(prev => prev.filter(c => c.name !== name));
  };

  const handleAdd = () => {
    const name = prompt('New category name:');
    if (!name) return;
    setCategories(prev => [...prev, { name, icon: '📦', productCount: 0 }]);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Categories</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn--gold btn--sm" onClick={handleAdd}>+ Add Category</button>
            <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
          </div>
        </div>

        <div className="categories-grid">
          {categories.map(c => (
            <div key={c.name} className="cat-card" style={{ position: 'relative', minHeight: 120, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px', textAlign: 'center', color: 'var(--text)', transition: 'var(--transition-base)' }}>
              <div className="cat-icon" style={{ fontSize: '2rem', margin: '0 0 8px 0' }}>{c.icon}</div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: 'var(--text-light)' }}>{c.name}</h3>
              <p style={{ margin: '0', fontSize: '0.75rem', color: 'var(--text-dim)' }}>{counts(c.name)} products</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem' }}>→</span>
                <span style={{ color: 'var(--accent)', fontSize: '0.7rem', fontWeight: 700 }}>View</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40 }}>
          <h3 style={{ marginBottom: 12 }}>Category Counts from Database</h3>
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>Category</th><th>Product Count</th></tr></thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.name}>
                    <td>{c.name}</td>
                    <td>{counts(c.name)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}