import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import LoadingOverlay from '../components/LoadingOverlay';

const API_BASE = window.MT_API_BASE || 'https://mt-servid.onrender.com';

const FALLBACK_PRODUCTS = [
  { _id: 'p1', name: 'AI Prompt Library v2', category: 'AI Tools', price: 999, description: '500+ premium AI prompts across 12 use cases. Copy-paste and go.', badge: 'NEW' },
  { _id: 'p2', name: 'Notion Starter Kit', category: 'Templates', price: 499, description: 'A complete Notion workspace for students and freelancers.', badge: 'BEST SELLER' },
  { _id: 'p3', name: 'Design System — 200 Components', category: 'Design', price: 1499, description: '200+ UI components with Figma-ready design tokens.', badge: null },
  { _id: 'p4', name: 'Business Template Pack', category: 'Business', price: 799, description: 'Pitch decks, proposals and financial models for founders.', badge: 'HOT' },
  { _id: 'p5', name: 'eBook — Learn Web Development', category: 'eBooks', price: 299, description: 'A practical guide to building modern websites from scratch.', badge: null },
  { _id: 'p6', name: 'Free — AI Writing Prompts', category: 'Free Resources', price: 0, description: '50 free AI writing prompts for content creators.', badge: 'FREE' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const navigate = useNavigate();
  const { addItem } = useCart();

  useEffect(() => {
    fetch(API_BASE + '/api/products')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.products && data.products.length > 0) {
          setProducts(data.products);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
      })
      .catch(() => setProducts(FALLBACK_PRODUCTS))
      .finally(() => setLoading(false));
  }, []);

  const handleMouseMove = (e) => {
    const cards = document.querySelectorAll('.floating-card');
    const { clientX, clientY } = e;
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const x = (clientX - rect.left - rect.width / 2) / 20;
      const y = (clientY - rect.top - rect.height / 2) / 20;
      card.style.transform = `translate(${x}px, ${y}px) rotateY(${x / 2}deg) rotateX(${-y / 2}deg)`;
    });
  };

  // Simulate price counter values for demo
  const priceCounts = [
    { id: 'p1', current: 999, end: 999 },
    { id: 'p2', current: 499, end: 499 },
    { id: 'p3', current: 1499, end: 1499 },
    { id: 'p4', current: 799, end: 799 },
    { id: 'p5', current: 299, end: 299 },
    { id: 'p6', current: 0, end: 0 },
  ];

  return (
    <>
      {/* Loading Overlay shown during initial fetch */}
      <LoadingOverlay show={loading} loaderType="counter" onComplete={() => setLoading(false)} />

      <div onMouseMove={handleMouseMove}>
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-content">
                <span className="hero-badge">New Drop • AI Prompt Library v2</span>
                <h1>Think. Create.<br /><span className="accent">Grow.</span></h1>
                <p>Digital products, creative resources, templates, eBooks and AI tools built for makers, students and founders.</p>
                <div className="hero-actions">
                  <Link to="/explore" className="btn btn--gold btn--lg">Explore Products</Link>
                  <Link to="/explore?cat=free" className="btn btn--outline btn--lg">Free Resources</Link>
                </div>
              </div>
              <div className="hero-visual">
                <div className="floating-card floating-card--1">
                  <img src="/logo.jpg" alt="MYThought" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: 8 }}>Mobile Ready</div>
                </div>
                <div className="floating-card floating-card--2">
                  <img src="/logo.jpg" alt="MYThought" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: 8 }}>Secure Payments</div>
                </div>
                <div className="floating-card floating-card--3">
                  <img src="/logo.jpg" alt="MYThought" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: 8 }}>Instant Delivery</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section compact">
          <div className="container">
            <div className="section-header center">
              <h2 className="section-title">Shop by <span className="gold">Category</span></h2>
              <p className="section-subtitle">Find exactly what you need — from AI tools to design templates.</p>
            </div>
            <div className="categories-grid">
              <Link to="/explore?cat=ai" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="AI Tools" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>AI Tools</h3><span className="cat-count">12 products</span><span className="cat-arrow">→</span></Link>
              <Link to="/explore?cat=design" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="Design" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>Design</h3><span className="cat-count">8 products</span><span className="cat-arrow">→</span></Link>
              <Link to="/explore?cat=templates" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="Templates" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>Templates</h3><span className="cat-count">15 products</span><span className="cat-arrow">→</span></Link>
              <Link to="/explore?cat=ebooks" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="eBooks" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>eBooks</h3><span className="cat-count">6 products</span><span className="cat-arrow">→</span></Link>
              <Link to="/explore?cat=business" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="Business" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>Business</h3><span className="cat-count">4 products</span><span className="cat-arrow">→</span></Link>
              <Link to="/explore?cat=free" className="cat-card"><div className="cat-icon"><img src="/logo.jpg" alt="Free Resources" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /></div><h3>Free Resources</h3><span className="cat-count">10 products</span><span className="cat-arrow">→</span></Link>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-header center">
              <h2 className="section-title">Featured <span className="gold">Products</span></h2>
              <p className="section-subtitle">Handpicked digital products to help you learn, create and grow.</p>
            </div>
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-dim)' }}>Loading products...</p>
            ) : (
              <div className="products-grid">
                {products.map((p) => (
                  <Link key={p._id} to={`/product?id=${p._id}`} className="product-card" style={{ textDecoration: 'none' }}>
                    <div className="product-thumb">{p.image ? <img src={p.image} alt={p.name} /> : <img src="/logo.jpg" alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}{p.badge ? <span className="product-badge">{p.badge}</span> : ''}</div>
                    <div className="product-body">
                      <div className="product-cat">{p.category}</div>
                      <div className="product-title">{p.name}</div>
                      <p className="product-desc">{(p.description || '').slice(0, 120)}...</p>
                      <div className="product-footer">
                        <div className="price">₹{p.totalPayable || p.price}</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn--gold btn--sm" onClick={() => { addItem(p); showToast(p.name + ' added ✓'); }}>Add to Cart</button>
                          <button className="btn btn--outline btn--sm" onClick={() => { addItem(p); navigate('/checkout'); }}>Buy Now</button>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
