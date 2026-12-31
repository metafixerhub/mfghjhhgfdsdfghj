import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { API } from '../lib/api';
import { showToast } from '../lib/api';

export default function Explore() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    API.getProducts()
      .then(d => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <h2>Explore Products</h2>
        {loading ? <p>Loading...</p> : (
          <div className="products-grid">
            {products.map(p => (
              <div key={p._id} className="product-card">
                <div className="product-thumb">{p.image ? <img src={p.image} alt={p.name} /> : '📦'}{p.badge ? <span className="product-badge">{p.badge}</span> : ''}</div>
                <div className="product-body">
                  <div className="product-cat">{p.category}</div>
                  <div className="product-title">{p.name}</div>
                  <p className="product-desc">{(p.description || '').slice(0, 120)}...</p>
                  <div className="product-footer">
                    <div className="price">₹{p.price}</div>
                    <button className="btn btn--gold btn--sm" onClick={() => { addItem(p); showToast(p.name + ' added ✓'); }}>Add to Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}