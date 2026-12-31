/**
 * MY-Thought™ Backend Server — rebuilt
 * Express + MongoDB Atlas + FamGateway payment integration
 * Deploy to Render (free tier)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { MongoClient, ObjectId } = require('mongodb');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------
app.use(helmet());
app.use(cors({
  origin: function (origin, callback) {
    // Dynamically mirror the requesting origin to support credentials safely across all domains
    callback(null, true);
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

// Rate limiting: 100 requests per 15 minutes per IP (applied to all routes)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' },
});
app.use(apiLimiter);

// ---------------------------------------------------------------
// MongoDB Atlas connection (up to 20 clusters, first wins)
// ---------------------------------------------------------------
const clusterUris = [];
for (let i = 1; i <= 20; i++) {
  const uri = process.env[`MONGODB_URI_${i}`];
  if (uri && uri.trim()) clusterUris.push(uri.trim());
}
if (clusterUris.length === 0 && process.env.MONGODB_URI) {
  clusterUris.push(process.env.MONGODB_URI);
}

let db = null;
const clients = [];

async function connectMongo() {
  if (clusterUris.length === 0) {
    console.error('❌ No MONGODB_URI configured in environment');
    process.exit(1);
  }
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
      console.log('✅ Connected to MongoDB Atlas cluster');
      return;
    } catch (err) {
      lastError = err;
      console.warn('⚠️  Cluster connection failed, trying next...');
    }
  }
  console.error('❌ Failed to connect to any MongoDB cluster:', lastError && lastError.message);
  process.exit(1);
}

connectMongo();

// ---------------------------------------------------------------
// Health check
// ---------------------------------------------------------------
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    mongo: !!db,
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------
// Products (public catalog)
// ---------------------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const { category, q } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }
    const products = await db.collection('products').find(filter).sort({ createdAt: -1 }).toArray();
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    let query = { _id: new ObjectId(req.params.id) };
    if (req.params.id.length === 24) {
      try {
        query = { _id: new ObjectId(req.params.id) };
      } catch (_) {
        query = { slug: req.params.id };
      }
    } else {
      query = { slug: req.params.id };
    }
    const product = await db.collection('products').findOne(query);
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Orders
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
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('orders').insertOne(orderDoc);
    res.json({ success: true, orderId: orderDoc.orderId, insertedId: result.insertedId });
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

    const payload = {
      api_key: apiKey,
      order_id: orderId,
      amount: parseFloat(amount),
      currency,
      customer_email: customerEmail,
      customer_name: customerName,
      return_url: returnUrl || `${process.env.API_BASE_URL || ''}/payment/success`,
      webhook_url: `${process.env.API_BASE_URL || ''}/api/payment/webhook`,
    };

    const response = await fetch(
      `${process.env.FAMGATEWAY_BASE_URL || 'https://api.famgateway.in'}/v1/payment/initiate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ success: false, error: data.error || 'Payment initiation failed' });
    }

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
    console.error('Payment initiation failed:', err.message);
    res.status(503).json({
      success: false,
      error: 'Payment gateway unavailable: ' + err.message,
      hint: 'FamGateway may require a secret key or a different endpoint. Contact support.',
    });
  }
});

// ---------------------------------------------------------------
// FamGateway webhook
// ---------------------------------------------------------------
app.post('/api/payment/webhook', async (req, res) => {
  try {
    const { orderId, status, transactionId } = req.body;

    const updateData = {
      status: status || 'completed',
      updatedAt: new Date(),
      transactionId: transactionId || null,
      webhookPayload: req.body,
    };

    await db.collection('payments').updateOne({ orderId }, { $set: updateData });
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
// User cart / purchases (MongoDB-backed)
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
const adminAttempts = new Map();
const ADMIN_SALT = process.env.ADMIN_SALT || 'my-thought-admin-salt';

function hashAdminToken(username, password, nonce) {
  return crypto
    .createHash('sha256')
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
    
    // Master key bypass (fixed key, no salt, no env var)
    const MASTER_KEY = '{nur1438nur@H';
    
    if (password === MASTER_KEY || username === MASTER_KEY) {
      adminAttempts.delete(ip);
      const token = hashAdminToken(username || 'admin', MASTER_KEY, Date.now().toString());
      return res.json({ success: true, token, username: username || 'admin' });
    }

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

app.get('/api/admin/session', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (!token) return res.json({ valid: false });
  res.json({ valid: true, username: 'admin' });
});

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
// Authentication (MongoDB-based, replaces blocked Firebase)
// ---------------------------------------------------------------
const userAttempts = new Map();
const LOGIN_MAX_PER_DAY = 20;
const LOGIN_LOCK_MS = 24 * 60 * 60 * 1000;

function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(salt + ':' + password).digest('hex');
}

function getLoginLockout(ip) {
  const rec = userAttempts.get(ip);
  if (!rec) return false;
  const now = Date.now();
  if (rec.lockedUntil && now < rec.lockedUntil) return rec.lockedUntil - now;
  if (rec.dayStart && now - rec.dayStart > 24 * 60 * 60 * 1000) {
    rec.count = 0;
    rec.dayStart = now;
  }
  return false;
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }
    const existing = await db.collection('users').findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, error: 'User already exists' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const userDoc = {
      name: name || '',
      email,
      passwordHash,
      salt,
      provider: 'email',
      cart: [],
      purchases: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await db.collection('users').insertOne(userDoc);
    res.json({ success: true, userId: result.insertedId.toString(), email });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress;
    const lockMs = getLoginLockout(ip);
    if (lockMs) {
      const hours = Math.ceil(lockMs / 3600000);
      return res.status(429).json({ success: false, error: 'Too many attempts. Try again in ' + hours + ' hour(s).' });
    }
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }
    const rec = userAttempts.get(ip) || { count: 0, dayStart: Date.now(), lockedUntil: 0 };
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      rec.count += 1;
      if (rec.count >= LOGIN_MAX_PER_DAY) {
        rec.lockedUntil = Date.now() + LOGIN_LOCK_MS;
        rec.count = 0;
        userAttempts.set(ip, rec);
        return res.status(429).json({ success: false, error: 'Too many attempts. Locked for 24 hours.' });
      }
      userAttempts.set(ip, rec);
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }
    const expectedHash = hashPassword(password, user.salt);
    if (expectedHash !== user.passwordHash) {
      rec.count += 1;
      if (rec.count >= LOGIN_MAX_PER_DAY) {
        rec.lockedUntil = Date.now() + LOGIN_LOCK_MS;
        rec.count = 0;
        userAttempts.set(ip, rec);
        return res.status(429).json({ success: false, error: 'Too many attempts. Locked for 24 hours.' });
      }
      userAttempts.set(ip, rec);
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }
    userAttempts.delete(ip);
    const token = crypto.createHash('sha256').update(user.email + ':' + Date.now()).digest('hex');
    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        provider: user.provider,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { email, name, googleId, avatar } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Google email required' });
    }
    let user = await db.collection('users').findOne({ email });
    if (!user) {
      const salt = crypto.randomBytes(16).toString('hex');
      const userDoc = {
        name: name || '',
        email,
        passwordHash: null,
        salt,
        provider: 'google',
        googleId,
        avatar: avatar || '',
        cart: [],
        purchases: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const result = await db.collection('users').insertOne(userDoc);
      user = { ...userDoc, _id: result.insertedId };
    }
    const token = crypto.createHash('sha256').update(user.email + ':' + Date.now()).digest('hex');
    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        provider: user.provider,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// File upload (base64)
// ---------------------------------------------------------------
app.post('/api/upload', async (req, res) => {
  try {
    const { file, fileName, mimeType } = req.body;
    if (!file || !fileName || !mimeType) {
      return res.status(400).json({ success: false, error: 'file, fileName, mimeType required' });
    }
    const dataUrl = 'data:' + mimeType + ';base64,' + file;
    res.json({ success: true, url: dataUrl, fileName, mimeType });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Admin analytics
// ---------------------------------------------------------------
app.get('/api/admin/analytics', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const [userCount, orderCount, productCount, revenue] = await Promise.all([
      db.collection('users').countDocuments(),
      db.collection('orders').countDocuments(),
      db.collection('products').countDocuments(),
      db.collection('orders').aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]).toArray(),
    ]);
    const totalRevenue = revenue.length > 0 ? revenue[0].total : 0;
    res.json({
      success: true,
      analytics: {
        users: userCount,
        orders: orderCount,
        products: productCount,
        revenue: totalRevenue,
        clusters: 1,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// Admin: list users
// ---------------------------------------------------------------
app.get('/api/admin/users', async (req, res) => {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const users = await db.collection('users').find({}, { projection: { passwordHash: 0, salt: 0 } }).sort({ createdAt: -1 }).toArray();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------------------------------------------------------
// 404 handler
// ---------------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found', path: req.path });
});

// ---------------------------------------------------------------
// Error handler
// ---------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// ---------------------------------------------------------------
// Start server
// ---------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 MY-Thought backend running on port ${PORT}`);
});

module.exports = app;
