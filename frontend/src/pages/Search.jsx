import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { API, showToast } from '../lib/api';

export default function Search() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const q = params.get('q') || '';
    if (!q) { setResults([]); return; }
    setLoading(true);
    API.getProducts({ q })
      .then(d => setResults(d.products || []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [params]);

  const doSearch = (e) => {
    e.preventDefault();
    navigate('/search?q=' + encodeURIComponent(query));
  };

  return (
    <section className="section">
      <div className="container">
        <h1 style={{ marginBottom: 24 }}>Search Products</h1>
        <form onSubmit={doSearch} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <input className="form-control" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, keyword or product ID..." style={{ flex: 1 }} />
          <button type="submit" className="btn btn--gold">Search</button>
        </form>

        {loading && <p>Searching...</p>}

        {!loading && query && results.length === 0 && (
          <div className="empty-state"><h3>No results for "{query}"</h3><p>Try a different keyword.</p><Link to="/explore" className="btn btn--gold btn--lg mt-40">Browse All</Link></div>
        )}

        {!loading && query && results.length > 0 && (
          <>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</p>
            <div className="products-grid">
              {results.map(p => (
                <Link key={p._id} to={`/product?id=${p._id}`} className="product-card" style={{ textDecoration: 'none' }}>
                  <div className="product-thumb">{p.image ? <img src={p.image} alt={p.name} /> : '📦'}{p.badge ? <span className="product-badge">{p.badge}</span> : ''}</div>
                  <div className="product-body">
                    <div className="product-cat">{p.category}</div>
                    <div className="product-title">{p.name}</div>
                    <p className="product-desc">{(p.description || '').slice(0, 120)}...</p>
                    <div className="product-footer">
                      <div className="price">₹{p.totalPayable || p.price}</div>
                      <button className="btn btn--gold btn--sm" onClick={(e) => { e.preventDefault(); addItem(p); showToast(p.name + ' added ✓'); }}>Add to Cart</button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
