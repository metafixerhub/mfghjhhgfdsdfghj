import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUp(email, password, name);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Account creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
      <div className="container">
        <div className="glass-card" style={{ maxWidth: 420, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 8 }}>Create Account</h2>
          <p style={{ textAlign: 'center', color: 'var(--grey-soft)', marginBottom: 24 }}>Join MY-Thought and start exploring</p>
          {error && <div style={{ color: 'var(--danger)', background: 'rgba(255,77,79,0.1)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.9rem' }}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn--gold btn--full btn--lg" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <div style={{ margin: '20px 0', textAlign: 'center', color: 'var(--text-muted)' }}>— or —</div>
          <button className="btn btn--outline btn--full btn--lg" onClick={() => signInWithGoogle()} disabled={loading}>
            🔐 Sign up with Google
          </button>
          <p className="text-center mt-40" style={{ color: 'var(--grey-soft)', fontSize: '0.9rem', marginTop: 24 }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--gold)' }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
