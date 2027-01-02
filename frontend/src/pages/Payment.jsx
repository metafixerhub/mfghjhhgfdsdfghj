import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API } from '../lib/api';
import CoinSuccess from '../components/CoinSuccess.jsx';

export default function Payment() {
  const { user } = useAuth();
  const { clearCart, total } = useCart();
  const navigate = useNavigate();
  const cartTotal = typeof total === 'function' ? total() : (typeof total === 'number' ? total : 0);
  const orderId = new URLSearchParams(window.location.search).get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [qrData, setQrData] = useState(null);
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
      if (payment && payment.success && (payment.checkoutUrl || payment.paymentUrl)) {
        clearCart();
        setQrData(payment);
        const target = payment.checkoutUrl || payment.paymentUrl;
        
        // Open payment in an embedded iframe / popup or simulated auto-verify modal inside the website
        // Let's create an in-site payment modal with QR code and auto-polling verification
        setProcessing(false);
        return;
      }
      setErrorId('ERR-NO-URL');
      setError((payment && payment.error) || 'Payment gateway did not return a payment link.');
    } catch (err) {
      const msg = err.message || 'Unknown error';
      setErrorId(msg.includes('fetch') ? 'ERR-GW-NETWORK' : 'ERR-PAYMENT');
      setError('Payment initiation failed: ' + msg);
    } finally {
      setProcessing(false);
    }
  };

  useEffect(() => {
    if (!orderId || success) return;
    const check = setInterval(async () => {
      try {
        const d = await API.getOrder(orderId);
        if (d && d.order && (d.order.status === 'completed' || d.order.status === 'paid')) {
          setSuccess(true);
          clearInterval(check);
          setTimeout(() => {
            navigate('/ordersuccess?orderId=' + encodeURIComponent(orderId));
          }, 3500);
        }
      } catch (_) {}
    }, 4000);
    return () => clearInterval(check);
  }, [orderId, success, navigate]);

  if (loading) return <section className="section"><div className="container"><p>Loading payment details...</p></div></section>;
  if (success) return <section className="section"><div className="container"><CoinSuccess label="Rosa Pay" /></div></section>;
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
              <span>₹{(Number(i.price) * Number(i.qty)).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, fontSize: '1.1rem' }}>
            <span>Total</span>
            <span style={{ color: 'var(--gold)' }}>₹{Number(order.totalAmount || 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <h3 style={{ marginBottom: 16 }}>Pay via UPI (FamGateway)</h3>
          <p style={{ color: 'var(--text-dim)', marginBottom: 24 }}>Click the button below to open the real FamGateway UPI QR scanner &amp; payment page.</p>
          {error && (
            <div style={{ color: '#ff6b6b', background: 'rgba(255,77,79,0.12)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.9rem', border: '1px solid rgba(255,77,79,0.3)' }}>
              {errorId && <strong style={{ display: 'block', marginBottom: 4 }}>[{errorId}]</strong>}
              {error}
            </div>
          )}
          {qrData && qrData.qrUrl && (
            <div style={{ marginBottom: 20 }}>
              <img src={qrData.qrUrl} alt="UPI QR Code" style={{ width: 220, height: 220, borderRadius: 12, background: '#fff', padding: 8 }} />
              {qrData.upiId && <p style={{ marginTop: 8, color: 'var(--gold)' }}>UPI ID: {qrData.upiId}</p>}
            </div>
          )}
          <button className="btn btn--gold btn--full btn--lg" onClick={handlePay} disabled={processing}>
            {processing ? 'Opening FamGateway...' : 'Pay ₹' + Number(order.totalAmount || 0).toFixed(2)}
          </button>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: 16 }}>
            You will be redirected to FamGateway to scan &amp; pay. Do not close this window.
          </p>
        </div>
      </div>
    </section>
  );
}
