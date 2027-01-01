import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3><span>MY</span><span className="accent">Thought</span>™</h3>
            <p>Digital products, creative resources, templates and AI-powered tools. Built to help you learn, create and grow.</p>
            <div className="tagline">Digital Products • Smarter Choice</div>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/explore">All Products</Link>
            <Link to="/explore?cat=ai">AI Tools</Link>
            <Link to="/explore?cat=templates">Templates</Link>
            <Link to="/free">Free Resources</Link>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <Link to="/help">Help &amp; Support</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/refund">Refund Policy</Link>
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/about">About Us</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 MY-Thought™. All rights reserved.</span>
          <span>Think. Create. Grow.</span>
        </div>
      </div>
    </footer>
  );
}
