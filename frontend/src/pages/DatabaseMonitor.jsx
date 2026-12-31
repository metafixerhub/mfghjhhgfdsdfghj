import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';

export default function DatabaseMonitor() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [monitor, setMonitor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    API.adminDbMonitor(token)
      .then(d => setMonitor(d.monitor))
      .catch(err => showToast(err.message, 'danger'))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  if (loading) return <section className="section"><div className="container"><p>Loading...</p></div></section>;

  const formatBytes = (b) => {
    if (!b) return '0 B';
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(2) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const totalDocs = monitor ? monitor.collections.reduce((s, c) => s + c.documents, 0) : 0;
  const totalSize = monitor ? monitor.dataSize + monitor.indexSize : 0;
  const maxDocs = monitor ? Math.max(...monitor.collections.map(c => c.documents), 1) : 1;

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Database Monitor</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
            <button className="btn btn--gold btn--sm" onClick={() => window.location.reload()}>Refresh</button>
          </div>
        </div>

        <div className="admin-stats">
          <div className="stat-card"><span className="big">{monitor?.collections?.length || 0}</span><span className="label">Collections</span></div>
          <div className="stat-card"><span className="big">{totalDocs.toLocaleString()}</span><span className="label">Total Documents</span></div>
          <div className="stat-card"><span className="big">{formatBytes(totalSize)}</span><span className="label">Storage Used</span></div>
          <div className="stat-card"><span className="big">{monitor?.clusterCount || 1}</span><span className="label">Clusters</span></div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Collections</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {monitor && monitor.collections.map(c => (
              <div key={c.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{c.name}</span>
                  <span style={{ color: 'var(--gold)' }}>{c.documents.toLocaleString()} docs</span>
                </div>
                <div style={{ background: 'var(--bg-elev)', borderRadius: 6, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: Math.min(100, (c.documents / maxDocs) * 100) + '%', height: '100%', background: 'linear-gradient(90deg, var(--accent), var(--gold))', transition: 'width 0.5s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Storage Details</h3>
          <div className="row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>Data Size</span><span>{formatBytes(monitor?.dataSize)}</span></div>
          <div className="row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>Index Size</span><span>{formatBytes(monitor?.indexSize)}</span></div>
          <div className="row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>Total Size</span><span>{formatBytes(monitor?.dataSize + monitor?.indexSize)}</span></div>
          <div className="row" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Database</span><span>{monitor?.dbName || 'mythought'}</span></div>
        </div>
      </div>
    </section>
  );
}
