import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { API, showToast } from '../lib/api';

export default function ProductDetail() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const id = new URLSearchParams(window.location.search).get('id');

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    API.getProduct(id)
      .then(d => setProduct(d.product || null))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <section className="section"><div className="container"><p>Loading...</p></div></section>;

  if (!product) return (
    <section className="section">
      <div className="container">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>The product may have been removed or the link is incorrect.</p>
          <Link to="/explore" className="btn btn--gold btn--lg mt-40">Continue Shopping</Link>
        </div>
      </div>
    </section>
  );

  const addToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product);
    showToast(product.name + ' added to cart ✓');
  };

  const purchase = () => {
    if (!user) { navigate('/login?next=/checkout'); return; }
    navigate('/checkout');
  };

  return (
    <section className="section">
      <div className="container">
        <Link to="/explore" style={{ color: 'var(--text-dim)', display: 'inline-block', marginBottom: 24 }}>← Back to Explore</Link>
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, padding: 32 }}>
          <div>
            {product.image ? (
              <img src={product.image} alt={product.name} style={{ width: '100%', borderRadius: 12, objectFit: 'cover' }} />
            ) : (
              <div style={{ height: 300, background: 'var(--bg-elev)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>📦</div>
            )}
          </div>
          <div>
            <div className="product-cat" style={{ fontSize: '0.9rem' }}>{product.category}</div>
            <h1 style={{ fontSize: '2rem', margin: '12px 0 16px' }}>{product.name}</h1>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <span className="price" style={{ fontSize: '2rem' }}>₹{product.totalPayable || product.price}</span>
              {product.gstAmount > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>incl. ₹{(product.gstAmount || 0).toFixed(2)} GST</span>}
            </div>
            <p style={{ color: 'var(--text-dim)', marginBottom: 24 }}>{product.description}</p>

            {product.features && product.features.length > 0 && (
              <ul style={{ marginBottom: 24, color: 'var(--text-dim)', paddingLeft: 20 }}>
                {product.features.map((f, i) => <li key={i} style={{ marginBottom: 6 }}>{f}</li>)}
              </ul>
            )}

            {product.sampleUrl && (
              <div style={{ marginBottom: 24 }}>
                <a href={product.sampleUrl} download style={{ color: 'var(--gold)' }}>📄 Download Sample PDF</a>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <input type="number" min="1" value={qty} onChange={e => setQty(Math.max(1, parseInt(e.target.value) || 1))} style={{ width: 70, padding: 10, background: 'var(--bg-elev)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <button className="btn btn--gold btn--lg" onClick={addToCart}>Add to Cart</button>
              <button className="btn btn--outline btn--lg" onClick={purchase}>Buy Now</button>
            </div>

            {product.downloadUrl && (
              <div style={{ marginTop: 16, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {product.published !== false && user ? '✓ You can download the complete PDF after purchase.' : '🔒 Complete PDF is available after purchase.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
