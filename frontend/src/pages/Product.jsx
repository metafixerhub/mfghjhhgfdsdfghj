import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { API, showToast } from '../lib/api';

export default function Product() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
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
  if (!product) return <section className="section"><div className="container"><h2>Product not found</h2><Link to="/explore" className="btn btn--gold">Back to Explore</Link></div></section>;

  return (
    <section className="section">
      <div className="container">
        <Link to="/explore" style={{ color: 'var(--text-dim)', display: 'inline-block', marginBottom: 24 }}>← Back to Explore</Link>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          <div className="product-image" style={{ height: 400, background: 'var(--bg-elev)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>
            {product.image ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📦'}
          </div>
          <div>
            <div className="product-cat" style={{ fontSize: '0.9rem' }}>{product.category}</div>
            <h1>{product.name}</h1>
            <div className="price" style={{ fontSize: '2rem', margin: '16px 0' }}>₹{product.price}</div>
            <p style={{ color: 'var(--text-dim)', marginBottom: 24 }}>{product.description}</p>
            {product.features && product.features.length > 0 && (
              <ul style={{ marginBottom: 24, color: 'var(--text-dim)', paddingLeft: 20 }}>
                {product.features.map((f, i) => <li key={i} style={{ marginBottom: 6 }}>{f}</li>)}
              </ul>
            )}
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn--gold btn--lg" onClick={() => { addItem(product); showToast(product.name + ' added ✓'); }}>Add to Cart</button>
              <button className="btn btn--outline btn--lg" onClick={() => { addItem(product); navigate('/checkout'); }}>Buy Now</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
