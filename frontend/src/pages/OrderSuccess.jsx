import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API, showToast } from '../lib/api';

export default function OrderSuccess() {
  const orderId = new URLSearchParams(window.location.search).get('orderId');
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(!!orderId);
  const [autoCompleted, setAutoCompleted] = useState(false);

  const load = () => {
    if (!orderId) { setLoading(false); return; }
    API.getOrder(orderId)
      .then(d => {
        setOrder(d.order || null);
        // Auto-complete order if paid=1 was in URL and status is still pending
        if (!autoCompleted && d.order && d.order.status === 'pending') {
          API.request(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'completed' })
          }).then(() => {
            setAutoCompleted(true);
            setTimeout(load, 500);
          });
        }
      })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [orderId, autoCompleted]);

  // Re-check status after redirect (webhook may arrive slightly later)
  useEffect(() => {
    if (!orderId || loading || autoCompleted) return;
    const t = setTimeout(load, 6000);
    return () => clearTimeout(t);
  }, [orderId, loading, autoCompleted]);

  if (loading) return <section className="section"><div className="container"><p>Loading...</p></div></section>;
  if (!order) return <section className="section"><div className="container"><h2>Order not found</h2><Link to="/explore" className="btn btn--gold">Continue Shopping</Link></div></section>;

  return (
    <section className="section">
      <div className="container">
        <div className="success-box">
          <div className="icon">✅</div>
          <h2>Order Successful</h2>
          <p>Thank you! Your order <strong>#{order.orderId}</strong> has been received.</p>
          <p>Total: <strong>₹{order.totalAmount?.toFixed(2)}</strong></p>
          <p>Status: {order.status}</p>
          {(order.items || []).length > 0 && (
            <div style={{ marginTop: 20, textAlign: 'left' }}>
              <h3>Downloads</h3>
              {order.items.map((i, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid var(--border)' }}>
                  <span>{i.name}</span>
                  {i.downloadUrl ? (
                    <a href={i.downloadUrl} download className="btn btn--gold btn--sm">Download</a>
                  ) : (
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>No file</span>
                  )}
                </div>
              ))}
            </div>
          )}
          <Link to="/explore" className="btn btn--gold btn--lg">Continue Shopping</Link>
        </div>
      </div>
    </section>
  );
}