/* MY-Thought™ shared JS — interactions */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Mobile drawer toggle
    const btn = document.querySelector('.mobile-menu-btn');
    const drawer = document.querySelector('.mobile-drawer');
    if (btn && drawer) {
      btn.addEventListener('click', () => drawer.classList.add('open'));
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.classList.remove('open');
      });
      const closeBtn = drawer.querySelector('.mobile-drawer-close');
      if (closeBtn) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    }

    // Active nav highlight
    const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-links a, .mobile-drawer-panel a').forEach((a) => {
      const href = (a.getAttribute('href') || '').toLowerCase();
      if (href && href.endsWith(path)) a.classList.add('active');
    });

    // Cart counter
    let cartCount = parseInt(localStorage.getItem('mt_cart') || '0', 10) || 0;
    const cartBadge = document.querySelector('.cart-count');
    const updateBadge = () => { if (cartBadge) cartBadge.textContent = cartCount; };
    updateBadge();

    document.querySelectorAll('.add-to-cart').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        cartCount++;
        localStorage.setItem('mt_cart', cartCount);
        updateBadge();
        showToast('Added to cart ✓');
        const original = b.textContent;
        b.textContent = 'Added ✓';
        setTimeout(() => (b.textContent = original), 1500);
      });
    });

    // Wishlist toggle
    document.querySelectorAll('.wishlist-btn').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        b.classList.toggle('active');
        showToast(b.classList.contains('active') ? 'Added to wishlist ❤' : 'Removed from wishlist');
      });
    });

    // FAQ accordion
    document.querySelectorAll('.faq-item').forEach((item) => {
      const q = item.querySelector('.faq-q');
      if (q) q.addEventListener('click', () => item.classList.toggle('open'));
    });

    // Newsletter
    const nlForm = document.querySelector('.newsletter-form');
    if (nlForm) {
      nlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Subscribed! Check your inbox ✨');
        nlForm.reset();
      });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  });

  // Toast helper
  let toastTimer = null;
  window.showToast = function (msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast toast--gold';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };
})();
