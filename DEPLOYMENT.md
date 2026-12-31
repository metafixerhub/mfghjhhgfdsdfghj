# MY-Thought™ — Deployment & Integration Guide

This guide explains **which file gets what**, where to put your **API keys**, how to connect **MongoDB Atlas** + **FamGateway**, and how to deploy **backend → Render** and **frontend → Vercel** using only free tiers.

---

## 1. File map — what goes where

| File | Where it lives | What it holds | Secret? |
|------|----------------|---------------|---------|
| `js/api.js` | Frontend | Calls backend API endpoints | No — public base URL only |
| `server.js` | Backend (Render) | Express server, MongoDB + FamGateway logic | **Yes** — holds secret keys |
| `.env` | Backend (Render) | Real MongoDB URIs, FamGateway API key | **YES — NEVER commit** |
| `.env.example` | Backend | Template only — copy to `.env` and fill in | No |
| `package.json` | Backend (Render) | Node dependencies | No |
| `render.yaml` | Backend (Render) | Render service config (optional) | No |
| `seed.js` | Backend (run locally) | Seeds MongoDB with starter products | No |
| `index.html`, `checkout.html`, `login.html`, … | Frontend (Vercel) | HTML pages + Firebase SDK (public config) | Firebase config is public by design |

### What stays on frontend (Vercel / GitHub Pages)
- Firebase client SDK config (`apiKey`, `authDomain`, `projectId`, etc.) — these are meant to be public in the browser.
- `window.MT_API_BASE` — your Render backend URL.

### What stays on backend (Render)
- `MONGODB_URI_1 … MONGODB_URI_20` — your MongoDB Atlas connection strings.
- `FAMGATEWAY_API_KEY`, `FAMGATEWAY_SECRET` — your FamGateway credentials.
- Never put these in HTML/JS files served to the browser.

---

## 2. Backend deployment (Render)

### Step A — Copy env template
```powershell
# In the MY-Thought folder, PowerShell
Copy-Item .env.example .env
```

### Step B — Edit `.env`
Open `.env` in Notepad/VS Code and fill in:

```
PORT=3000
NODE_ENV=production

# MongoDB Atlas — cluster 1 (the one you already gave me)
MONGODB_URI_1=mongodb+srv://pihotaw655_db_user:Xx1Fo9zqrQMIfK50@cluster11.irbiadh.mongodb.net/?retryWrites=true&w=majority

# Primary cluster
MONGODB_URI=${MONGODB_URI_1}

# FamGateway — get from your FamGateway dashboard
FAMGATEWAY_API_KEY=your_actual_api_key_here
FAMGATEWAY_SECRET=your_actual_secret_here
FAMGATEWAY_BASE_URL=https://api.famgateway.in

# Frontend URL (your Vercel domain)
FRONTEND_URL=https://my-thought.vercel.app
API_BASE_URL=https://my-thought-backend.onrender.com
```

### Step C — Push backend to GitHub
```powershell
git add .
git commit -m "Add backend: Express server, MongoDB, FamGateway integration"
git push origin master
```

### Step D — Deploy on Render
1. Go to https://render.com and create a **Web Service**.
2. Connect your GitHub repo `metafixerhub/mfghjhhgfdsdfghj`.
3. Set:
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `node server.js`
4. Add **Environment Variables** from your `.env` (everything except `PORT` which Render sets automatically).
5. Deploy. You'll get a URL like `https://my-thought-backend.onrender.com`.

### Step E — Seed products
Run locally once (with `.env` filled in):
```powershell
node seed.js
```
This populates MongoDB with the starter catalog so your shop page has products.

---

## 3. Frontend deployment (Vercel)

### Step A — Set the API base URL
On every page that calls the API, set `window.MT_API_BASE` before loading `js/api.js`. Simplest: add this to `<head>` in each HTML page:

```html
<script>
  window.MT_API_BASE = "https://my-thought-backend.onrender.com";
</script>
```

### Step B — Push frontend to GitHub
```powershell
git add .
git commit -m "Update frontend to use backend API"
git push origin master
```

### Step C — Deploy on Vercel
1. Go to https://vercel.com, import `metafixerhub/mfghjhhgfdsdfghj`.
2. Framework preset: **Other** (static HTML).
3. Deploy. You'll get `https://my-thought.vercel.app`.

---

## 4. FamGateway payment integration — how it connects

Flow:
```
Customer clicks "Place Order" (checkout.html)
        ↓
Frontend POSTs /api/orders → Backend creates order in MongoDB (status: pending)
        ↓
Frontend POSTs /api/payment/initiate → Backend calls FamGateway → returns payment URL
        ↓
Customer redirected to FamGateway to pay
        ↓
FamGateway POSTs /api/payment/webhook → Backend updates order status
        ↓
Customer redirected to /ordersuccess.html?orderId=MT-xxx
```

### Backend files involved
- `server.js` — `/api/payment/initiate` and `/api/payment/webhook` endpoints.
- `.env` — `FAMGATEWAY_API_KEY`, `FAMGATEWAY_SECRET`, `FAMGATEWAY_BASE_URL`.

### What you need from FamGateway
Log in to your FamGateway dashboard and copy:
- **API Key** → `FAMGATEWAY_API_KEY`
- **Secret** → `FAMGATEWAY_SECRET`
- **Base URL** → usually `https://api.famgateway.in` (confirm from their docs)

### "TNB keys" / copyable keys
If you mean **API keys / secrets to copy-paste**:

**Backend (Render env vars) — copy these from FamGateway dashboard:**
| Env var | Value | Source |
|---------|-------|--------|
| `FAMGATEWAY_API_KEY` | `sk_live_...` (or similar) | FamGateway dashboard → API Keys |
| `FAMGATEWAY_SECRET` | `whsec_...` (or similar) | FamGateway dashboard → Webhooks |
| `FAMGATEWAY_BASE_URL` | `https://api.famgateway.in` | FamGateway docs |

**Frontend (Vercel) — public only:**
| Value | Where | Source |
|-------|-------|--------|
| Firebase `apiKey`, `authDomain`, etc. | `index.html` `<script>` block | Firebase Console → Project settings |
| `window.MT_API_BASE` | Each HTML `<head>` | Your Render backend URL |

> ⚠️ **Never** put `FAMGATEWAY_API_KEY`, `FAMGATEWAY_SECRET`, or MongoDB passwords in frontend HTML/JS. They belong only in Render environment variables.

---

## 5. MongoDB Atlas cluster plan (free tier M0)

You said you'll provide up to 20 clusters over time. Start with cluster 1:

| Env var | Cluster | Usage |
|---------|---------|-------|
| `MONGODB_URI_1` | cluster 1 (active) | Primary — products, orders, users |
| `MONGODB_URI_2` | cluster 2 | Backup / overflow |
| `MONGODB_URI_3 … 20` | clusters 3–20 | Add as you receive them |

**Free tier limit:** 512 MB per cluster. The backend tries clusters in order (`_1` → `_20`) until one connects.

When you get cluster 2, add to `.env`:
```
MONGODB_URI_2=mongodb+srv://vetopil472_db_user:UgvQ2gFKOmQWqLCe@cluster1.y1v5vmo.mongodb.net/?retryWrites=true&w=majority
```
Then redeploy on Render.

---

## 6. Admin portal (`/admin`) — planned

Per your earlier notes:
- Route: `/admin`
- 3 failed login attempts → 1-hour lockout
- Protected dashboard for managing products/orders

Create `admin.html` in the frontend and a `/api/admin/*` route group in `server.js` with the lockout logic. Let me know when you're ready to build it.

---

## 7. Quick checklist before going live

- [ ] `.env` filled in locally (not committed)
- [ ] Backend pushed to GitHub and deployed on Render
- [ ] `node seed.js` run once to populate products
- [ ] `window.MT_API_BASE` set on frontend pages
- [ ] Frontend pushed to GitHub and deployed on Vercel
- [ ] `FAMGATEWAY_API_KEY` + `FAMGATEWAY_SECRET` added to Render env vars
- [ ] Test end-to-end: add to cart → checkout → FamGateway payment → order success

---

**Backend repo:** `https://github.com/metafixerhub/mfghjhhgfdsdfghj.git` (already pushed ✅)
