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
// Start server
// ---------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 MY-Thought backend running on port ${PORT}`);
});

module.exports = app;
