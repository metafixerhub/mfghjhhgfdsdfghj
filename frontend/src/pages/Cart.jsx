import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { API } from '../lib/api';
import { showToast } from '../lib/api';

export default function Cart() {
  const { items, removeItem, updateQty, clearCart, total, count } = useCart();
  const cartTotal = typeof total === 'function' ? total() : (total || 0);

  return (
    <section className="section">
      <div className="container">
        <h2>Shopping Cart</h2>
        {items.length === 0 ? (
          <div className="empty-cart">
            <h3>Your cart is empty</h3>
            <p>Add some products to get started.</p>
            <Link to="/explore" className="btn btn--gold btn--lg">Continue Shopping</Link>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {items.map(i => (
                <div className="cart-item" key={i.id}>
                  <div style={{ width: 80, height: 80, background: 'var(--bg-elev)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                    <img src="/logo.jpg" alt={i.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                  </div>
                  <div>
                    <h4>{i.name}</h4>
                    <div className="meta">Category: {i.category || 'Product'}</div>
                  </div>
                  <div className="qty-control">
                    <button onClick={() => updateQty(i.id, i.qty - 1)} disabled={i.qty <= 1}>−</button>
                    <input type="number" value={i.qty} onChange={(e) => updateQty(i.id, Math.max(1, parseInt(e.target.value) || 1))} min="1" />
                    <button onClick={() => updateQty(i.id, i.qty + 1)}>+</button>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{(i.price * i.qty).toFixed(2)}</div>
                    <button className="btn btn--danger" onClick={() => removeItem(i.id)} style={{ marginTop: 8 }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-40">
              <div className="order-summary">
                <h3>Summary</h3>
                <div className="row"><span>Subtotal</span><span>₹{cartTotal.toFixed(2)}</span></div>
                <div className="row"><span>Tax</span><span>0%</span></div>
                <div className="row total"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div>
                <Link to="/checkout" className="btn btn--gold btn--full btn--lg mt-40">Proceed to Checkout</Link>
                <button className="btn btn--outline btn--full mt-20" onClick={clearCart} style={{ marginTop: 12 }}>Clear Cart</button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
