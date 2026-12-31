/**
 * MY-Thought™ Admin Portal — frontend
 * Requires: admin/admin.html + backend /api/admin endpoints
 * 3 failed attempts = 1 hour lockout
 */

(function () {
  'use strict';

  const API_BASE = window.MT_API_BASE || 'https://mymm-apis.onrender.com';

  // ---------------------------------------------------------------
  // Brute-force lockout (local, per browser)
  // ---------------------------------------------------------------
  const STORAGE_KEY = 'mt_admin_attempts';
  const MAX_ATTEMPTS = 3;
  const LOCKOUT_MS = 60 * 60 * 1000; // 1 hour

  function getAttempts() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) { return null; }
  }

  function saveAttempts(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function isLocked() {
    const attempts = getAttempts();
    if (!attempts || !attempts.lockedUntil) return false;
    if (Date.now() < attempts.lockedUntil) return true;
    // Lockout expired — reset
    localStorage.removeItem(STORAGE_KEY);
    return false;
  }

  function registerFailure() {
    const attempts = getAttempts();
    const count = attempts ? attempts.count : 0;
    const newCount = count + 1;

    if (newCount >= MAX_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_MS;
      saveAttempts({ count: 0, lockedUntil });
      return { locked: true, lockedUntil };
    }

    saveAttempts({ count: newCount, lockedUntil: 0 });
    return { locked: false, count: newCount };
  }

  function registerSuccess() {
    localStorage.removeItem(STORAGE_KEY);
  }

  // ---------------------------------------------------------------
  // Session
  // ---------------------------------------------------------------
  const SESSION_KEY = 'mt_admin_session';
  const SESSION_TTL = 60 * 60 * 1000; // 1 hour

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (_) { return null; }
  }

  function isLoggedIn() {
    const s = getSession();
    return s && s.token && Date.now() < s.expiresAt;
  }

  function setSession(token) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      token,
      expiresAt: Date.now() + SESSION_TTL,
    }));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ---------------------------------------------------------------
  // Login handler
  // ---------------------------------------------------------------
  async function login(username, password) {
    if (isLocked()) {
      const attempts = getAttempts();
      const mins = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
      showToast('Admin locked out for ' + mins + ' minutes. Try again later.');
      return false;
    }

    try {
      const res = await fetch(API_BASE + '/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!data.success) {
        const r = registerFailure();
        if (r.locked) {
          showToast('Too many attempts. Admin locked for 1 hour.');
        } else {
          showToast('Login failed. ' + r.count + '/3 attempts');
        }
        return false;
      }

      registerSuccess();
      setSession(data.token || 'admin-ok');
      window.location.href = 'admin.html?dashboard=1';
      return true;
    } catch (err) {
      console.error(err);
      showToast('Network error: ' + err.message);
      return false;
    }
  }

  // Expose for form wiring
  window.AdminAuth = {
    login,
    isLoggedIn,
    isLocked,
    clearSession,
  };

  // ---------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------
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
