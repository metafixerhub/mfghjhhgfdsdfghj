import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API, showToast } from '../lib/api';

export default function Checkout() {
  const { user } = useAuth();
  const { items, removeItem, clearCart, total } = useCart();
  const navigate = useNavigate();
  const cartTotal = typeof total === 'function' ? total() : (typeof total === 'number' ? total : 0);

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '', address: '', city: '', state: '', zip: '', country: 'India' });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
    }
  }, [user, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) { showToast('Cart is empty', 'danger'); return; }
    if (!user) { navigate('/login'); return; }
    setProcessing(true);
    try {
      const orderPayload = {
        userId: user.id || 'guest',
        userName: form.name || user.name || 'Guest',
        userEmail: form.email || user.email,
        totalAmount: cartTotal,
        paymentMethod: 'upi',
        items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
      };
      const order = await API.createOrder(orderPayload);
      showToast('Order created: ' + order.orderId);
      // Initiate UPI payment
      try {
        const payment = await API.initiatePayment({
          orderId: order.orderId,
          amount: cartTotal,
          customerEmail: form.email || user.email,
          customerName: form.name || user.name,
          returnUrl: window.location.origin + '/ordersuccess?orderId=' + encodeURIComponent(order.orderId),
        });
        if (payment && payment.paymentUrl) {
          clearCart();
          window.location.href = payment.paymentUrl;
          return;
        }
      } catch (payErr) {
        console.warn('Payment initiation failed:', payErr.message);
      }
      // If payment gateway unavailable, still go to order success (pending)
      clearCart();
      window.location.href = '/ordersuccess?orderId=' + encodeURIComponent(order.orderId);
    } catch (err) {
      showToast('Checkout failed: ' + err.message, 'danger');
    } finally {
      setProcessing(false);
    }
  };

  if (!user) return null;

  return (
    <section className="section">
      <div className="container">
        <h2>Checkout</h2>
        {items.length === 0 ? (
          <div className="empty-cart"><h3>Cart is empty</h3><Link to="/explore" className="btn btn--gold btn--lg">Continue Shopping</Link></div>
        ) : (
          <div className="checkout-grid">
            <div className="card">
              <h3 style={{ marginBottom: 20 }}>Shipping &amp; Contact</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group"><label>Full Name</label><input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} required /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required /></div>
                <div className="form-group"><label>Phone</label><input type="tel" className="form-control" name="phone" value={form.phone} onChange={handleChange} required /></div>
                <div className="form-group"><label>Address</label><input type="text" className="form-control" name="address" value={form.address} onChange={handleChange} /></div>
                <div className="form-group"><label>City</label><input type="text" className="form-control" name="city" value={form.city} onChange={handleChange} /></div>
                <div className="form-group"><label>State</label><input type="text" className="form-control" name="state" value={form.state} onChange={handleChange} /></div>
                <div className="form-group"><label>ZIP</label><input type="text" className="form-control" name="zip" value={form.zip} onChange={handleChange} /></div>
                <div className="form-group"><label>Country</label><input type="text" className="form-control" name="country" value={form.country} onChange={handleChange} /></div>
                <button type="submit" className="btn btn--gold btn--full btn--lg" disabled={processing}>{processing ? 'Processing...' : 'Proceed to Payment'}</button>
              </form>
            </div>
            <div className="order-summary">
              <h3>Order Summary</h3>
              {items.map(i => (
                <div className="row" key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>{i.name} × {i.qty}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>₹{(i.price * i.qty).toFixed(2)}</span>
                    <button className="btn btn--danger btn--sm" onClick={() => removeItem(i.id)} style={{ padding: '2px 8px', fontSize: '0.7rem' }}>Remove</button>
                  </div>
                </div>
              ))}
              <div className="row" style={{ marginTop: 12 }}><span>Subtotal</span><span>₹{cartTotal.toFixed(2)}</span></div>
              <div className="row total"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
