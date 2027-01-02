import React from 'react';

export default function CoinSuccess({ label = 'Rosa Pay' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 16px' }}>
      <div className="coin-wrap">
        <div className="coin">
          <div className="coin-face">
            <span className="coin-tick">✓</span>
          </div>
        </div>
        <div className="coin-shadow" />
      </div>
      <div style={{ marginTop: 20, fontSize: '1.1rem', fontWeight: 700, color: 'var(--gold)' }}>
        {label}
      </div>
      <div style={{ marginTop: 6, fontSize: '0.9rem', color: 'var(--text-dim)' }}>
        Payment verified successfully
      </div>
    </div>
  );
}
