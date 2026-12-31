/* MY-Thought™ API helper — calls the backend (Render) instead of Firestore directly.
   Set window.MT_API_BASE in your page before loading this, or use the default. */
(function () {
  'use strict';

  // If your frontend is hosted on a different domain than the backend,
  // update this to your Render URL. On the same domain, leave as '' for same-origin.
  window.MT_API_BASE = window.MT_API_BASE || '';

  const API = window.MT_API_BASE.replace(/\/$/, '');

  async function request(path, options = {}) {
    const url = API + path;
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (options.body && typeof options.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    const response = await fetch(url, Object.assign({}, options, { headers }));
    let data = null;
    try { data = await response.json(); } catch (_) { /* ignore non-JSON */ }
    if (!response.ok && (!data || data.success === false)) {
      throw new Error((data && data.error) || `Request failed (${response.status})`);
    }
    return data;
  }

  // Products
  window.MT_API = {
    getProducts: () => request('/api/products'),
    getProduct: (id) => request('/api/products/' + encodeURIComponent(id)),
    createOrder: (payload) => request('/api/orders', { method: 'POST', body: payload }),
    getOrder: (orderId) => request('/api/orders/' + encodeURIComponent(orderId)),
    initiatePayment: (payload) => request('/api/payment/initiate', { method: 'POST', body: payload }),
  };
})();
