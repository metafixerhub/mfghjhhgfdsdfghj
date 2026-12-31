/**
 * MY-Thought™ — MongoDB product seed data
 * Run once after deploying backend: node seed.js
 * Populates the 'products' collection with starter catalog.
 */

const { MongoClient, ObjectId } = require('mongodb');

const PRODUCTS = [
  {
    name: 'AI Prompt Library v2',
    slug: 'ai-prompt-library-v2',
    category: 'AI Tools',
    price: 999,
    currency: 'INR',
    description: '500+ premium AI prompts across 12 use cases. Copy-paste and go.',
    image: '',
    badge: 'NEW',
    stock: 9999,
    downloads: 0,
    rating: 4.8,
    reviews: 120,
    features: ['500+ prompts', 'PDF + Notion formats', 'Lifetime updates'],
    createdAt: new Date(),
  },
  {
    name: 'Notion Starter Kit',
    slug: 'notion-starter-kit',
    category: 'Templates',
    price: 499,
    currency: 'INR',
    description: 'A complete Notion workspace for students and freelancers.',
    image: '',
    badge: 'BEST SELLER',
    stock: 9999,
    downloads: 0,
    rating: 4.9,
    reviews: 340,
    features: ['Student dashboard', 'Freelancer tracker', 'Habit tracker'],
    createdAt: new Date(),
  },
  {
    name: 'Design System — 200 Components',
    slug: 'design-system-200',
    category: 'Design',
    price: 1499,
    currency: 'INR',
    description: '200+ UI components with Figma-ready design tokens.',
    image: '',
    badge: null,
    stock: 9999,
    downloads: 0,
    rating: 4.7,
    reviews: 90,
    features: ['Figma library', 'CSS variables', 'Dark + Light themes'],
    createdAt: new Date(),
  },
  {
    name: 'eBook — Learn Web Development',
    slug: 'ebook-web-development',
    category: 'eBooks',
    price: 299,
    currency: 'INR',
    description: 'A practical guide to building modern websites from scratch.',
    image: '',
    badge: null,
    stock: 9999,
    downloads: 0,
    rating: 4.6,
    reviews: 210,
    features: ['420 pages', 'Code examples', 'Downloadable PDFs'],
    createdAt: new Date(),
  },
  {
    name: 'Business Template Pack',
    slug: 'business-template-pack',
    category: 'Business',
    price: 799,
    currency: 'INR',
    description: 'Pitch decks, proposals and financial models for founders.',
    image: '',
    badge: 'HOT',
    stock: 9999,
    downloads: 0,
    rating: 4.8,
    reviews: 150,
    features: ['10 templates', 'Google Slides', 'Notion version'],
    createdAt: new Date(),
  },
  {
    name: 'Free — AI Writing Prompts',
    slug: 'free-ai-writing-prompts',
    category: 'Free Resources',
    price: 0,
    currency: 'INR',
    description: '50 free AI writing prompts for content creators.',
    image: '',
    badge: 'FREE',
    stock: 9999,
    downloads: 0,
    rating: 4.5,
    reviews: 500,
    features: ['50 prompts', 'Instant download'],
    createdAt: new Date(),
  },
];

async function seed(uri) {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('mythought');
    const col = db.collection('products');
    await col.deleteMany({});
    const result = await col.insertMany(PRODUCTS);
    console.log(`✅ Inserted ${result.insertedCount} products into mythought.products`);
  } finally {
    await client.close();
  }
}

if (require.main === module) {
  const uri = process.env.MONGODB_URI || process.env.MONGODB_URI_1;
  if (!uri) {
    console.error('❌ Set MONGODB_URI or MONGODB_URI_1 in your .env first.');
    process.exit(1);
  }
  seed(uri).catch((err) => { console.error('❌ Seed failed:', err.message); process.exit(1); });
}

module.exports = { seed, PRODUCTS };
