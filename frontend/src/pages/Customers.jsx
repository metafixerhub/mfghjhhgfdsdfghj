import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

export default function Customers() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    API.adminUsers(token)
      .then(d => setUsers(d.users || []))
      .catch(err => showToast(err.message, 'danger'))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const filtered = users.filter(u =>
    (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.name || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <section className="section"><div className="container"><p>Loading...</p></div></section>;

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Customers</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <input className="form-control" placeholder="Search by email or name" value={search} onChange={e => setSearch(e.target.value)} style={{ width: 260 }} />
            <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
          </div>
        </div>

        <div className="admin-stats">
          <div className="stat-card"><span className="big">{users.length}</span><span className="label">Total Customers</span></div>
          <div className="stat-card"><span className="big">{filtered.length}</span><span className="label">Showing</span></div>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Provider</th><th>Joined</th><th>Orders</th></tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No users found</td></tr>}
              {filtered.map(u => (
                <tr key={u._id}>
                  <td>{u.name || '—'}</td>
                  <td>{u.email}</td>
                  <td>{u.provider || 'email'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ color: 'var(--gold)' }}>{(u.purchases || []).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
