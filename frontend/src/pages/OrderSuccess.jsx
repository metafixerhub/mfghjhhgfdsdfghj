import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../lib/api';

export default function OrderSuccess() {
  const orderId = new URLSearchParams(window.location.search).get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(!!orderId);

  const load = useCallback(() => {
    if (!orderId) { setLoading(false); return; }
    API.getOrder(orderId)
      .then(d => setOrder(d.order || null))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  // Re-check status every 5s while pending (waiting for FamGateway webhook)
  useEffect(() => {
    if (!orderId || loading || !order || order.status === 'completed' || order.status === 'paid') return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [orderId, loading, order, load]);

  if (loading) return <section className="section"><div className="container"><p>Loading order status...</p></div></section>;
  if (!order) return <section className="section"><div className="container"><h2>Order not found</h2><Link to="/explore" className="btn btn--gold">Continue Shopping</Link></div></section>;

  const isPaid = order.status === 'completed' || order.status === 'paid';

  return (
    <section className="section">
      <div className="container">
        <div className="success-box">
          <div className="icon">{isPaid ? '✅' : '⏳'}</div>
          <h2>{isPaid ? 'Payment Successful' : 'Awaiting Payment Confirmation'}</h2>
          <p>Order <strong>#{order.orderId}</strong></p>
          <p>Total: <strong>₹{Number(order.totalAmount || 0).toFixed(2)}</strong></p>
          <p>Status: <strong style={{ color: isPaid ? '#22c55e' : 'var(--gold)' }}>{order.status}</strong></p>

          {!isPaid && (
            <div style={{ margin: '16px 0' }}>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: 12 }}>
                If you haven&apos;t completed payment yet, click below to open FamGateway. This page updates automatically once FamGateway confirms payment.
              </p>
              <Link to={`/payment?orderId=${encodeURIComponent(order.orderId)}`} className="btn btn--gold btn--sm">Open Payment Page</Link>
            </div>
          )}

          {isPaid && (order.items || []).length > 0 && (
            <div style={{ marginTop: 20, textAlign: 'left' }}>
              <h3>Files</h3>
              {order.items.map((i, idx) => (
                <div key={idx} style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>{i.name}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {i.sampleUrl ? (
                      <a href={i.sampleUrl} download className="btn btn--outline btn--sm">📄 Download Sample</a>
                    ) : null}
                    {i.downloadUrl ? (
                      <a href={i.downloadUrl} download className="btn btn--gold btn--sm">⬇ Download Full File</a>
                    ) : (
                      <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>No file available</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 20 }}>
            <Link to="/explore" className="btn btn--gold btn--lg">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
