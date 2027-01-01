/* MY-Thought API client for React */
const API_BASE = (window.MT_API_BASE || (location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:3000' : 'https://mt-servid.onrender.com')).replace(/\/$/, '');

export const API = {
  base: API_BASE,

  async request(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...opts.headers };
    const res = await fetch(API_BASE + path, { ...opts, headers });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
    return data;
  },

  // Products
  getProducts(params) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request('/api/products' + qs);
  },
  getProduct(id) {
    return this.request('/api/products/' + encodeURIComponent(id));
  },

  // Orders
  createOrder(payload) {
    return this.request('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
  },
  getOrder(orderId) {
    return this.request('/api/orders/' + encodeURIComponent(orderId));
  },

  // Payment
  initiatePayment(payload) {
    return this.request('/api/payment/initiate', { method: 'POST', body: JSON.stringify(payload) });
  },

  // Auth
  authRegister(payload) {
    return this.request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  },
  authLogin(payload) {
    return this.request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  },
  authGoogle(payload) {
    return this.request('/api/auth/google', { method: 'POST', body: JSON.stringify(payload) });
  },

  // Upload
  upload(payload) {
    return this.request('/api/upload', { method: 'POST', body: JSON.stringify(payload) });
  },

  // User cart
  getCart(userId) {
    return this.request('/api/users/' + encodeURIComponent(userId) + '/cart');
  },
  saveCart(userId, cart) {
    return this.request('/api/users/' + encodeURIComponent(userId) + '/cart', { method: 'PUT', body: JSON.stringify({ cart }) });
  },

  // User profile
  getUser(userId) {
    return this.request('/api/users/' + encodeURIComponent(userId));
  },
  getUserOrders(userId) {
    return this.request('/api/users/' + encodeURIComponent(userId) + '/orders');
  },

  // Admin
  adminLogin(username, password) {
    return this.request('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  },
  adminOrders(token) {
    return this.request('/api/admin/orders', { headers: { 'x-admin-token': token } });
  },
  adminProducts(token) {
    return this.request('/api/admin/products', { headers: { 'x-admin-token': token } });
  },
  adminUsers(token) {
    return this.request('/api/admin/users', { headers: { 'x-admin-token': token } });
  },
  adminAnalytics(token) {
    return this.request('/api/admin/analytics', { headers: { 'x-admin-token': token } });
  },
  createProduct(token, body) {
    return this.request('/api/admin/products', { method: 'POST', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
  deleteProduct(token, id) {
    return this.request('/api/admin/products/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'x-admin-token': token } });
  },
  updateProduct(token, id, body) {
    return this.request('/api/admin/products/' + encodeURIComponent(id), { method: 'PUT', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
  updateOrderStatus(token, orderId, status) {
    return this.request('/api/admin/orders/' + encodeURIComponent(orderId) + '/status', { method: 'PUT', headers: { 'x-admin-token': token }, body: JSON.stringify({ status }) });
  },
  // Admin: manual order creation
  createAdminOrder(token, body) {
    return this.request('/api/admin/orders', { method: 'POST', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
  // Admin: QA / Testing
  adminQA(token) {
    return this.request('/api/admin/qa', { headers: { 'x-admin-token': token } });
  },
  createQA(token, body) {
    return this.request('/api/admin/qa', { method: 'POST', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
  updateQA(token, id, body) {
    return this.request('/api/admin/qa/' + encodeURIComponent(id), { method: 'PUT', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
  // Admin: DB Monitor
  adminDbMonitor(token) {
    return this.request('/api/admin/db-monitor', { headers: { 'x-admin-token': token } });
  },
  // Admin: Settings
  adminSettings(token) {
    return this.request('/api/admin/settings', { headers: { 'x-admin-token': token } });
  },
  updateSettings(token, body) {
    return this.request('/api/admin/settings', { method: 'PUT', headers: { 'x-admin-token': token }, body: JSON.stringify(body) });
  },
};

export function showToast(msg, kind = 'success') {
  let el = document.getElementById('mt-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'mt-toast';
    el.className = 'toast ' + (kind === 'danger' ? 'toast--danger' : 'toast--gold');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = 'toast ' + (kind === 'danger' ? 'toast--danger' : 'toast--gold') + ' show';
  clearTimeout(window.__mtToastTimer);
  window.__mtToastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
