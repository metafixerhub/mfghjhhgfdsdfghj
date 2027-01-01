import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { showToast } from '../lib/api.js';
import LoadingOverlay from '../components/LoadingOverlay.jsx';
import './Home.css';

const API_BASE = window.MT_API_BASE || 'https://mt-servid.onrender.com';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(API_BASE + '/api/products')
      .then((r) => r.json())
      .then((data) => {
        if (data && data.success && Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mt-home">
      <LoadingOverlay show={loading} onComplete={() => setLoading(false)} />

      {/* HERO SECTION */}
      <section className="mt-hero">
        <div className="mt-hero-glow glow-one" aria-hidden="true" />
        <div className="mt-hero-glow glow-two" aria-hidden="true" />

        <div className="mt-hero-inner">
          <div className="mt-hero-content">
            <div className="mt-eyebrow">
              <span className="live-dot" />
              YOUR DIGITAL CREATIVE DESTINATION
            </div>

            <h1>
              Think bigger.
              <br />
              <span className="gradient-text">Create better.</span>
              <br />
              Grow further.
            </h1>

            <p className="mt-hero-description">
              Digital products, creative resources, eBooks and AI-powered tools
              built for makers, students and ambitious creators.
            </p>

            <div className="mt-hero-actions">
              <Link to="/explore" className="mt-btn-primary">
                Explore Products <span>↗</span>
              </Link>
              <Link to="/explore?cat=free" className="mt-btn-secondary">
                Free Resources <span>→</span>
              </Link>
            </div>

            <div className="mt-trust-line">
              <span>✦ Learn smarter</span>
              <span>✦ Create freely</span>
              <span>✦ Grow confidently</span>
            </div>
          </div>

          {/* RIGHT SIDE VISUAL */}
          <div className="mt-hero-visual">
            <div className="mt-orbit orbit-one" aria-hidden="true" />
            <div className="mt-orbit orbit-two" aria-hidden="true" />

            <div className="mt-main-preview">
              <div className="preview-topbar">
                <div className="preview-brand">
                  <span className="brand-icon">✦</span>
                  MY Thought
                </div>
                <span className="preview-live">● LIVE</span>
              </div>

              <div className="preview-content">
                <span className="preview-label">THE CREATOR SPACE</span>
                <h2>
                  Turn your
                  <br />
                  <span>ideas into reality.</span>
                </h2>
                <p>
                  Everything you need to learn, design, create and grow.
                </p>

                <div className="preview-stats">
                  <div>
                    <strong>01</strong>
                    <small>Learn</small>
                  </div>
                  <div>
                    <strong>02</strong>
                    <small>Create</small>
                  </div>
                  <div>
                    <strong>03</strong>
                    <small>Grow</small>
                  </div>
                </div>

                <div className="preview-progress">
                  <span />
                </div>
              </div>
            </div>

            <div className="mt-floating-card floating-top">
              <span className="floating-icon purple-icon">✧</span>
              <div>
                <strong>AI Powered</strong>
                <small>Ideas without limits</small>
              </div>
            </div>

            <div className="mt-floating-card floating-bottom">
              <span className="floating-icon gold-icon">✦</span>
              <div>
                <strong>Creative Resources</strong>
                <small>Made for your next idea</small>
              </div>
            </div>

            <div className="mt-decoration decoration-one" aria-hidden="true">✧</div>
            <div className="mt-decoration decoration-two" aria-hidden="true">✦</div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mt-categories">
        <div className="mt-section-heading">
          <div>
            <span className="mt-section-label">DISCOVER MY THOUGHT</span>
            <h2>
              Everything you need. <span>One place.</span>
            </h2>
            <p>Explore resources designed to help you move forward.</p>
          </div>
          <Link to="/explore" className="mt-text-link">
            View everything →
          </Link>
        </div>

        <div className="mt-category-grid">
          <Link to="/explore" className="mt-category-card">
            <span className="category-icon">📚</span>
            <h3>Digital Products</h3>
            <p>Guides, eBooks and valuable learning resources.</p>
            <span className="category-arrow">↗</span>
          </Link>

          <Link to="/explore?cat=ai" className="mt-category-card purple-card">
            <span className="category-icon">✧</span>
            <h3>AI Tools</h3>
            <p>Smart tools to make your work easier.</p>
            <span className="category-arrow">↗</span>
          </Link>

          <Link to="/explore?cat=templates" className="mt-category-card cyan-card">
            <span className="category-icon">▧</span>
            <h3>Templates</h3>
            <p>Creative designs ready for your ideas.</p>
            <span className="category-arrow">↗</span>
          </Link>

          <Link to="/explore?cat=free" className="mt-category-card green-card">
            <span className="category-icon">♧</span>
            <h3>Free Resources</h3>
            <p>Discover useful resources without a price tag.</p>
            <span className="category-arrow">↗</span>
          </Link>
        </div>
      </section>

      {/* FEATURED PRODUCTS (loaded live from API, no hardcoded placeholders) */}
      {products.length > 0 && (
        <section className="mt-featured">
          <div className="mt-section-heading">
            <div>
              <span className="mt-section-label">LIVE CATALOG</span>
              <h2>
                Featured <span>products.</span>
              </h2>
              <p>Discover something useful for your next project.</p>
            </div>
            <Link to="/explore" className="mt-text-link">
              Explore all →
            </Link>
          </div>

          <div className="products-grid">
            {products.map((p) => (
              <div key={p._id} className="product-card">
                <Link to={`/product?id=${p._id}`} className="product-thumb">
                  {p.image ? (
                    <img src={p.image} alt={p.name} />
                  ) : (
                    <img src="/logo.jpg" alt={p.name} />
                  )}
                  {p.badge && (
                    <span className={`product-badge ${(p.badge || '').toLowerCase()}`}>
                      {p.badge}
                    </span>
                  )}
                </Link>
                <div className="product-body">
                  <div className="product-cat">{p.category || 'Digital'}</div>
                  <Link to={`/product?id=${p._id}`} className="product-title">
                    {p.name}
                  </Link>
                  <p className="product-desc">
                    {(p.description || '').slice(0, 100)}
                    {(p.description || '').length > 100 ? '...' : ''}
                  </p>
                  <div className="product-footer">
                    <div className="price">₹{p.totalPayable ?? p.price ?? 0}</div>
                    <div className="product-btns">
                      <button
                        className="btn btn--gold btn--sm"
                        onClick={() => {
                          addItem(p);
                          showToast(p.name + ' added ✓');
                        }}
                      >
                        Add
                      </button>
                      <button
                        className="btn btn--outline btn--sm"
                        onClick={() => {
                          addItem(p);
                          navigate('/checkout');
                        }}
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BOTTOM CTA */}
      <section className="mt-cta">
        <div className="cta-glow" aria-hidden="true" />
        <span className="mt-section-label">YOUR NEXT IDEA STARTS HERE</span>
        <h2>
          Make your next move
          <br />
          <span>count.</span>
        </h2>
        <p>
          Explore new possibilities with digital products, creative resources
          and smarter tools.
        </p>
        <Link to="/explore" className="mt-btn-primary">
          Start Exploring <span>↗</span>
        </Link>
      </section>
    </main>
  );
}
