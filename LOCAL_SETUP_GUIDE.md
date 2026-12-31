# Local Development Setup — What You Need

This summarizes **all API keys, URLs, and configs** required to run MY-Thought locally and in production.

## 1. Backend (`backend/` — Express + Node)

### Required: Create `.env` file
Copy `.env.example` and fill in real values:

```powershell
# In the MY-Thought folder (PowerShell)
Copy-Item .env.example .env
```

### `.env` variables needed:

| Variable | Required? | What it is | Example/default |
|----------|-----------|------------|-----------------|
| `PORT` | No | Server port | `3000` |
| `NODE_ENV` | No | Environment | `development` or `production` |
| `API_BASE_URL` | **Yes** | Backend self-url (for webhooks) | `http://localhost:3000` |
| `MONGODB_URI_1` | **Yes** | MongoDB Atlas cluster 1 connection | `mongodb+srv://pihotaw655_db_user:Xx1Fo9zqrQMIfK50@cluster11.irbiadh.mongodb.net/?retryWrites=true&w=majority` |
| `MONGODB_URI` | Auto | Shortcut to MONGODB_URI_1 | `${MONGODB_URI_1}` |
| `FAMGATEWAY_API_KEY` | **Yes** | From FamGateway dashboard | `fam_8b1c492db7991254ee50232877e8429ea67cf763` |
| `FAMGATEWAY_SECRET` | **Yes** | From FamGateway dashboard (webhook secret) | `whsec_...` |
| `FAMGATEWAY_BASE_URL` | **Yes** | FamGateway API base | `https://api.famgateway.in` |
| `FRONTEND_URL` | **Yes** | Your frontend URL (for cookies/CSRF) | `http://localhost:5173` or `https://my-site.vercel.app` |
| `ADMIN_USERNAME` | **Yes** | Admin login username | `admin` |
| `ADMIN_PASSWORD` | **Yes** | Admin login password | *choose your own* |
| `ADMIN_SALT` | **Yes** | Admin token salt string | `my-thought-admin-salt-change-me` |

### Can you run WITHOUT some?
- ❌ **No** `MONGODB_URI_1` → MongoDB connection fails, no data storage
- ❌ **No** `FAMGATEWAY_API_KEY` → `POST /api/payment/initiate` returns error
- ❌ **No** `FAMGATEWAY_SECRET` → webhook verification fails (but app still starts)
- ❌ **No** `ADMIN_PASSWORD` → admin login always fails
- ✅ **Yes** `FRONTEND_URL` → works for local dev, just affects cookie domain

### To run locally:
```powershell
cd backend
npm install
# create .env with above values
npm run dev   # or: node server.js
```

---

## 2. Frontend (`frontend/` — Static HTML)

### Can run **without backend** (basic functionality)
- All 41 HTML pages work offline
- Firebase Auth works (embeds public Firebase config)
- Navigation, design, cart (localStorage), products browsing
- **But**: Checkout/Payment won't work (calls backend API)

### To run locally:
```powershell
# Option A: Just open HTML files
# Double-click any .html file, or use Live Server extension in VS Code

# Option B: Serve via Python
cd frontend
python -m http.server 8000
# Then visit: http://localhost:8000
```

### API calls are proxied if you have `frontend-react/`
If you use the React version (`frontend-react/`), the `vite.config.js` proxies:
- `/api/*` → `http://localhost:3000` (your backend)
- So `fetch('/api/orders')` automatically hits your local backend

### Frontend-only API config
If NOT using React proxy, set in each HTML file's `<script>`:
```javascript
window.MT_API_BASE = 'http://localhost:3000';  // or your deployed URL
```
This is already in `checkout.html`, `login.html`, `signup.html`, `index.html`.

---

## 3. Firebase (embedded in all HTML files)

**No local config needed** — Firebase JS SDK keys are already in every HTML file:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyAVopDHwr10OUIA4MMURQi1V6CGLqLeduQ",
  authDomain: "metafixerhub-56de2.firebaseapp.com",
  projectId: "metafixerhub-56de2",
  storageBucket: "metafixerhub-56de2.firebasestorage.app",
  messagingSenderId: "218288959328",
  appId: "1:218288959328:web:cdc960cceab90d5b02f805",
  measurementId: "G-3TJCN3EH2Y"
};
```

These are **public keys** — they're meant to be visible in the browser. They work with the `metafixerhub-56de2` Firebase project.

---

## 4. FamGateway Payment (requires dashboard login)

To enable payments, you need:
1. **Login to FamGateway dashboard** (your merchant portal)
2. **Generate API Key** → copy to `FAMGATEWAY_API_KEY` in `.env`
3. **Generate Webhook Secret** → copy to `FAMGATEWAY_SECRET` in `.env`
4. **Set return_url** in dashboard to your frontend URL (e.g., `http://localhost:3000` or `https://my-site.vercel.app`)
5. **Test mode** — FamGateway offers sandbox/test mode for local dev

**Without FamGateway keys:**
- Checkout page shows payment form but "Payment initiation fails"
- Order is still created in MongoDB (status: pending)
- No actual payment processing occurs

---

## 5. MongoDB Atlas (free tier M0)

**The connection string I gave you works locally:**
```
mongodb+srv://pihotaw655_db_user:Xx1Fo9zqrQMIfK50@cluster11.irbiadh.mongodb.net/?retryWrites=true&w=majority
```

**Free tier limits:**
- 512 MB storage per cluster
- Your data is split across multiple clusters to stay under the limit
- If you exceed 512 MB, new clusters are needed (you said you'd provide up to 20)

**To test locally:**
- `MONGODB_URI_1` = the string above
- The backend tries clusters `_1` → `_2` → `_3` → ... until one connects
- If cluster 1 is down, it falls through to others

---

## Summary: What's required for each mode

| Mode | Backend (.env) | Frontend | Payment | Firebase |
|------|---------------|----------|---------|----------|
| **Local dev (basic)** | ✅ `.env` with MongoDB + FamGateway keys | ✅ Open any `.html` | ❌ Won't work (no API) | ✅ Embedded in HTML |
| **Local dev (full)** | ✅ All env vars above | ✅ Set `window.MT_API_BASE` | ✅ Test mode possible | ✅ Embedded in HTML |
| **Deployed (Vercel + Render)** | ✅ Render env vars | ✅ Vercel deploy (proxies `/api`) | ✅ Live with test mode | ✅ Embedded in HTML |
| **Production (Render + Vercel)** | ✅ All Render env vars | ✅ Vercel domain | ✅ Live payments (real mode) | ✅ Embedded in HTML |

### Most common local dev issues

| Issue | Fix |
|-------|-----|
| `ECONNREFUSED` or `Network error` | Add `API_BASE_URL` to `.env` or set `window.MT_API_BASE` in HTML |
| `Failed to fetch` on checkout | Deploy backend on Render OR set `window.MT_API_BASE` correctly |
| MongoDB connection error | Verify `MONGODB_URI_1` in `.env` is correct |
| Payment always fails | Add `FAMGATEWAY_API_KEY` + `FAMGATEWAY_SECRET` to `.env` |
| Admin login fails | Add `ADMIN_USERNAME` + `ADMIN_PASSWORD` to `.env` |
| "Too many attempts" lockout | Wait 1 hour, or clear `mt_admin_attempts` from localStorage |

### Quick local test checklist

```powershell
# 1. Create .env in backend/
Copy-Item .env.example .env

# 2. Fill in at minimum:
# MONGODB_URI_1=mongodb+srv://pihotaw655_db_user:Xx1Fo9zqrQMIfK50@cluster11.irbiadh.mongodb.net/?retryWrites=true&w=majority
# FAMGATEWAY_API_KEY=fam_8b1c492db7991254ee50232877e8429ea67cf763
# FAMGATEWAY_SECRET=your_fam_secret
# ADMIN_PASSWORD=your_password

# 3. Start backend
cd backend
npm install
node server.js   # should say "🚀 MY-Thought backend running on port 3000"

# 4. Test health
curl http://localhost:3000/health
# Should: {"status":"ok","mongo":true,...}

# 5. Start frontend
cd frontend
python -m http.server 8000
# Visit: http://localhost:8000
# Click "Login" → should use Firebase (no backend needed for basic auth)
# Click "Checkout" → will call /api/orders → should work if backend running
```
