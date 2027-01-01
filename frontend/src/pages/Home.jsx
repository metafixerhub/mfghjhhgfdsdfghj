import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import LoadingOverlay from '../components/LoadingOverlay';

const API_BASE = window.MT_API_BASE || 'https://mt-servid.onrender.com';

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
        }
      })
      .catch(() => setProducts([]))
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
          </div>
        </section>
      </div>
    </>
  );
}
