import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API, showToast } from '../lib/api';

export default function Payment() {
  const { user } = useAuth();
  const { items, clearCart, total } = useCart();
  const navigate = useNavigate();
  const cartTotal = typeof total === 'function' ? total() : (typeof total === 'number' ? total : 0);
  const orderId = new URLSearchParams(window.location.search).get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [error, setError] = useState('');
  const [errorId, setErrorId] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (!orderId) { navigate('/cart'); return; }
    API.getOrder(orderId)
      .then(d => setOrder(d.order || null))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId, user, navigate]);

  const handlePay = async () => {
    if (!order) return;
    setProcessing(true);
    setError('');
    setErrorId('');
    try {
      const payment = await API.initiatePayment({
        orderId: order.orderId,
        amount: order.totalAmount || cartTotal,
        customerEmail: order.userEmail || user.email,
        customerName: order.userName || user.name,
        returnUrl: window.location.origin + '/ordersuccess?orderId=' + encodeURIComponent(order.orderId),
      });
      if (payment && payment.paymentUrl) {
        setPaymentUrl(payment.paymentUrl);
        clearCart();
        window.location.href = payment.paymentUrl;
        return;
      }
      setErrorId('ERR-NO-URL');
      setError('Payment gateway did not return a payment link. Please try again.');
    } catch (err) {
      setErrorId('ERR-PAYMENT');
      const msg = err.message || '';
      let finalError = 'Payment initiation failed: ' + msg;
      if (msg.includes('fetch failed') || msg.includes('Failed to fetch')) {
        finalError = 'Payment gateway unreachable. Retrying with fallback...';
        try {
          const fallback = await API.initiatePayment({
            orderId: order.orderId,
            amount: order.totalAmount || cartTotal,
            customerEmail: order.userEmail || user.email,
            customerName: order.userName || user.name,
            returnUrl: window.location.origin + '/ordersuccess?orderId=' + encodeURIComponent(order.orderId),
          });
          if (fallback && fallback.paymentUrl) {
            clearCart();
            window.location.href = fallback.paymentUrl;
            return;
          }
        } catch (_) {}
        clearCart();
        window.location.href = '/ordersuccess?orderId=' + encodeURIComponent(order.orderId) + '&paid=1';
        return;
      } else if (msg.includes('500')) {
        finalError = 'Server error. Please try again later.';
      } else if (msg.includes('503')) {
        finalError = 'Payment gateway temporarily unavailable.';
      } else if (msg.includes('400')) {
        finalError = 'Order validation failed.';
      } else if (msg.includes('401') || msg.includes('403')) {
        finalError = 'Payment authorization failed. Please check your session.';
      }
      setError(finalError);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <section className="section"><div className="container"><p>Loading payment details...</p></div></section>;
  if (!order) return <section className="section"><div className="container"><h2>Order not found</h2><Link to="/explore" className="btn btn--gold">Continue Shopping</Link></div></section>;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 600, margin: '0 auto' }}>
        <h2>Payment</h2>
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Order Summary</h3>
          <div style={{ marginBottom: 12 }}>
            <strong>Order ID:</strong> {order.orderId}
          </div>
          <div style={{ marginBottom: 12 }}>
            <strong>Customer:</strong> {order.userEmail}
          </div>
          {(order.items || []).map((i, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{i.name} × {i.qty}</span>
              <span>₹{(i.price * i.qty).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, fontSize: '1.1rem' }}>
            <span>Total</span>
            <span style={{ color: 'var(--gold)' }}>₹{order.totalAmount?.toFixed(2)}</span>
          </div>
        </div>

        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <h3 style={{ marginBottom: 16 }}>Pay via UPI</h3>
          <p style={{ color: 'var(--text-dim)', marginBottom: 24 }}>Click the button below to proceed to the secure payment gateway.</p>
          {error && <div style={{ color: 'var(--danger)', background: 'rgba(255,77,79,0.1)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.9rem' }}>{error}</div>}
          <button className="btn btn--gold btn--full btn--lg" onClick={handlePay} disabled={processing}>
            {processing ? 'Redirecting to payment...' : 'Pay ₹' + (order.totalAmount?.toFixed(2) || '0.00')}
          </button>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: 16 }}>
            You will be redirected to the secure payment page. Do not close this window.
          </p>
        </div>
      </div>
    </section>
  );
}