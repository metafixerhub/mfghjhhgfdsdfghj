import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API, showToast } from '../lib/api';
import ProgressButton from '../components/ProgressButton.jsx';

export default function WebsiteManagement() {
  const token = localStorage.getItem('mt_admin_token');
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [logo, setLogo] = useState('');

  useEffect(() => {
    if (!token) { navigate('/admin-login'); return; }
    API.adminSettings(token)
      .then(d => { setSettings(d.settings || {}); setLogo(d.settings?.logo || '/logo.jpg'); })
      .catch(err => showToast(err.message, 'danger'));
  }, [token, navigate]);

  const set = (k, v) => setSettings(prev => ({ ...prev, [k]: v }));

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result.split(',')[1]);
    reader.readAsDataURL(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.updateSettings(token, { ...settings, logo });
      showToast('Settings saved ✓');
    } catch (err) { showToast(err.message, 'danger'); }
    finally { setSaving(false); }
  };

  if (!settings) return <section className="section"><div className="container"><p>Loading...</p></div></section>;

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <h2>Website Management</h2>
          <Link to="/admin" className="btn btn--outline btn--sm">← Back</Link>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Logo & Branding</h3>
            <div className="form-group">
              <label>Logo Image</label>
              <input type="file" className="form-control" accept="image/*" onChange={handleFile} />
            </div>
            {logo && <img src={'data:image/jpeg;base64,' + logo} alt="Logo" style={{ width: 120, borderRadius: 10, marginTop: 8, background: 'var(--bg-elev)' }} />}
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Homepage Settings</h3>
            <div className="form-group"><label>Headline</label><input className="form-control" value={settings.headline || ''} onChange={e => set('headline', e.target.value)} /></div>
            <div className="form-group"><label>Subheadline</label><textarea className="form-control" rows={3} value={settings.subheadline || ''} onChange={e => set('subheadline', e.target.value)} /></div>
            <div className="form-group"><label>Announcement Bar</label><input className="form-control" value={settings.announcement || ''} onChange={e => set('announcement', e.target.value)} /></div>
            <div className="form-group"><label>Footer Tagline</label><input className="form-control" value={settings.tagline || ''} onChange={e => set('tagline', e.target.value)} /></div>
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Featured Products</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Use the All Products page to set badges and publish products. Featured items are determined by the order in the database.</p>
          </div>

          <ProgressButton type="submit" className="btn btn--gold btn--lg btn--full" loading={saving} loadingText="Saving...">Save Settings</ProgressButton>
        </form>
      </div>
    </section>
  );
}
