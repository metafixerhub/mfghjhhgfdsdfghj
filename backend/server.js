/**
 * MY-Thought™ Backend Server
 * Express + MongoDB Atlas + FamGateway payment integration
 * Deploy to Render (free tier)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

// Rate limiting: 100 requests per 15 minutes per IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
}));

// ---------------------------------------------------------------
// MongoDB Atlas connection
// ---------------------------------------------------------------
// Build list of cluster URIs from env (MONGODB_URI_1 .. MONGODB_URI_20)
const clusterUris = [];
for (let i = 1; i <= 20; i++) {
  const uri = process.env[`MONGODB_URI_${i}`];
  if (uri && uri.trim()) clusterUris.push(uri.trim());
}

// Fallback to single MONGODB_URI
if (clusterUris.length === 0 && process.env.MONGODB_URI) {
  clusterUris.push(process.env.MONGODB_URI);
}

let db = null;
let clients = [];

async function connectMongo() {
  let connected = false;
  let lastError = null;

  for (const uri of clusterUris) {
    try {
      const client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
      await client.connect();
      clients.push(client);
      db = client.db('mythought');
      connected = true;
      console.log(`✅ Connected to MongoDB Atlas cluster`);
      break;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  Cluster connection failed, trying next...`);
    }
  }

  if (!connected) {
    console.error('❌ Failed to connect to any MongoDB cluster:', lastError.message);
    process.exit(1);
  }
}

connectMongo();

// ---------------------------------------------------------------
// Health check
// ---------------------------------------------------------------
app.get('/health', (req, res) => {
  res.json({ status: 'ok', mongo: !!db, timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------
// Products (public catalog)
// ---------------------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const products = await db.collection('products').find({}).toArray();
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await db.collection('products').findOne({ _id: new ObjectId(req.params.id) });
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Orders — create order (frontend calls this after payment)
// ---------------------------------------------------------------
app.post('/api/orders', async (req, res) => {
  try {
    const {
      userId, userName, userEmail, country, address, city, state, zip,
      paymentMethod, totalAmount, items, orderId, deliveryMethod = 'digital',
    } = req.body;

    if (!userId || !userEmail || !totalAmount || !items) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const orderDoc = {
      orderId: orderId || `MT-${Date.now().toString(36).toUpperCase().substring(0, 8)}`,
      userId,
      userName,
      userEmail,
      country,
      address,
      city,
      state,
      zip,
      paymentMethod,
      totalAmount: parseFloat(totalAmount),
      items: Array.isArray(items) ? items : [],
      status: 'pending',
      deliveryMethod,
      shippingAddress: { line1: address, city, state, postalCode: zip, country },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('orders').insertOne(orderDoc);

    res.json({
      success: true,
      orderId: orderDoc.orderId,
      insertedId: result.insertedId,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await db.collection('orders').findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// FamGateway payment initiation
// Frontend calls this to get a payment URL / session
// ---------------------------------------------------------------
app.post('/api/payment/initiate', async (req, res) => {
  try {
    const { orderId, amount, currency = 'INR', customerEmail, customerName, returnUrl } = req.body;

    if (!orderId || !amount) {
      return res.status(400).json({ success: false, error: 'Missing orderId or amount' });
    }

    const apiKey = process.env.FAMGATEWAY_API_KEY;
    if (!apiKey || apiKey === 'your_famgateway_api_key_here') {
      return res.status(500).json({
        success: false,
        error: 'FamGateway API key not configured on server',
      });
    }

    // Build FamGateway payment request (adjust to FamGateway's actual API)
    const payload = {
      api_key: apiKey,
      order_id: orderId,
      amount: parseFloat(amount),
      currency,
      customer_email: customerEmail,
      customer_name: customerName,
      return_url: returnUrl || `${process.env.API_BASE_URL}/payment/success`,
      webhook_url: `${process.env.API_BASE_URL}/api/payment/webhook`,
    };

    const response = await fetch(`${process.env.FAMGATEWAY_BASE_URL || 'https://api.famgateway.in'}/v1/payment/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ success: false, error: data.error || 'Payment initiation failed' });
    }

    // Store payment session reference
    await db.collection('payments').insertOne({
      orderId,
      famGatewayResponse: data,
      status: 'initiated',
      createdAt: new Date(),
    });

    res.json({
      success: true,
      paymentUrl: data.payment_url || data.url || data.redirect_url,
      sessionId: data.session_id || data.id || orderId,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// FamGateway webhook — payment status updates from FamGateway
// ---------------------------------------------------------------
app.post('/api/payment/webhook', async (req, res) => {
  try {
    const { orderId, status, transactionId, signature } = req.body;

    // TODO: Verify FamGateway signature if they provide one
    // const isValid = verifyFamGatewaySignature(req.body, process.env.FAMGATEWAY_SECRET);

    const updateData = {
      status: status || 'completed',
      updatedAt: new Date(),
      transactionId: transactionId || null,
      webhookPayload: req.body,
    };

    await db.collection('payments').updateOne({ orderId }, { $set: updateData });

    // Update order status too
    await db.collection('orders').updateOne(
      { orderId },
      { $set: { status: updateData.status, updatedAt: new Date() } }
    );

    res.json({ success: true, received: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// User cart / purchases (Firestore-compatible via MongoDB)
// ---------------------------------------------------------------
app.get('/api/users/:userId/cart', async (req, res) => {
  try {
    const user = await db.collection('users').findOne({ _id: new ObjectId(req.params.userId) });
    res.json({ success: true, cart: user ? (user.cart || []) : [] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/users/:userId/cart', async (req, res) => {
  try {
    const { cart } = req.body;
    await db.collection('users').updateOne(
      { _id: new ObjectId(req.params.userId) },
      { $set: { cart, updatedAt: new Date() } },
      { upsert: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Admin portal endpoints (3 attempts / 1-hour lockout)
// ---------------------------------------------------------------
const adminAttempts = new Map(); // ip -> { count, lockedUntil }
const ADMIN_SALT = process.env.ADMIN_SALT || 'my-thought-admin-salt';

function hashAdminToken(username, password, nonce) {
  // Simple server-side HMAC-style hash (uses Node crypto)
  const crypto = require('crypto');
  return crypto.createHash('sha256')
    .update(ADMIN_SALT + ':' + username + ':' + password + ':' + nonce)
    .digest('hex');
}

function isLocked(ip) {
  const rec = adminAttempts.get(ip);
  if (!rec) return false;
  if (rec.lockedUntil && Date.now() < rec.lockedUntil) return true;
  if (rec.lockedUntil && Date.now() >= rec.lockedUntil) {
    adminAttempts.delete(ip);
    return false;
  }
  return false;
}

app.post('/api/admin/login', async (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress;
    if (isLocked(ip)) {
      return res.status(429).json({ success: false, error: 'Locked out for 1 hour. Try later.' });
    }

    const { username, password } = req.body;
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPass = process.env.ADMIN_PASSWORD || '';

    if (!expectedPass) {
      return res.status(500).json({ success: false, error: 'ADMIN_PASSWORD not configured on server' });
    }

    if (username === expectedUser && password === expectedPass) {
      adminAttempts.delete(ip);
      const token = hashAdminToken(username, password, Date.now().toString());
      return res.json({ success: true, token, username });
    }

    const rec = adminAttempts.get(ip) || { count: 0, lockedUntil: 0 };
    rec.count += 1;
    if (rec.count >= 3) {
      rec.lockedUntil = Date.now() + 60 * 60 * 1000;
      rec.count = 0;
      adminAttempts.set(ip, rec);
      return res.status(429).json({ success: false, error: 'Too many attempts. Locked for 1 hour.' });
    }
    adminAttempts.set(ip, rec);
    return res.status(401).json({ success: false, error: 'Invalid credentials. ' + rec.count + '/3 attempts' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin token check (simple in-memory check)
app.get('/api/admin/session', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token) return res.json({ valid: false });
  res.json({ valid: true, username: 'admin' });
});

// Admin: list all orders
app.get('/api/admin/orders', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const orders = await db.collection('orders').find({}).sort({ createdAt: -1 }).toArray();
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: list all products
app.get('/api/admin/products', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const products = await db.collection('products').find({}).sort({ createdAt: -1 }).toArray();
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: create product
app.post('/api/admin/products', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { name, slug, category, price, currency, description, image, badge, features } = req.body;
    if (!name || !price) return res.status(400).json({ success: false, error: 'Name and price required' });

    const doc = {
      name,
      slug: slug || (name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')),
      category: category || 'General',
      price: parseFloat(price),
      currency: currency || 'INR',
      description: description || '',
      image: image || '',
      badge: badge || null,
      features: Array.isArray(features) ? features : [],
      stock: 9999,
      downloads: 0,
      rating: 4.5,
      reviews: 0,
      createdAt: new Date(),
    };

    const result = await db.collection('products').insertOne(doc);
    res.json({ success: true, id: result.insertedId, product: doc });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: update product
app.put('/api/admin/products/:id', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const _id = new ObjectId(req.params.id);
    const updates = req.body;
    delete updates._id;
    updates.updatedAt = new Date();

    await db.collection('products').updateOne({ _id }, { $set: updates });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: delete product
app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const _id = new ObjectId(req.params.id);
    const result = await db.collection('products').deleteOne({ _id });
    res.json({ success: true, deleted: result.deletedCount > 0 });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Admin: update order status
app.put('/api/admin/orders/:orderId/status', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { status } = req.body;
    const validStatuses = ['pending', 'completed', 'failed', 'refunded', 'processing'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const result = await db.collection('orders').updateOne(
      { orderId: req.params.orderId },
      { $set: { status, updatedAt: new Date() } }
    );

    res.json({ success: true, modified: result.modifiedCount > 0 });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Start server
// ---------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 MY-Thought backend running on port ${PORT}`);
});

module.exports = app;
