import React from 'react';
import { Link } from 'react-router-dom';

export default function LegalPage({ title, children }) {
  return (
    <div className="section" style={{ minHeight: '70vh', padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ marginBottom: 24 }}>{title}</h1>
        <div style={{ lineHeight: 1.7, color: 'var(--text-dim)' }}>{children}</div>
        <div style={{ marginTop: 32 }}>
          <Link to="/" style={{ color: 'var(--gold)' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
