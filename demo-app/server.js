import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4174;

app.use(cors());
app.use(express.json());

let orders = [];
const processedIdempotencyKeys = new Map();

let billing = {
  company: 'Acme Labs Pvt Ltd',
  address: '42 Indiranagar 100ft Rd, Bengaluru',
  gstin: '29ABCDE1234F1Z5'
};
let profile = {
  name: 'Aarav Mehta',
  email: 'aarav@acmelabs.in',
  bio: 'Building fast web apps and shipping late.'
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.get('/api/state', (_req, res) => {
  res.json({ orders, billing, profile });
});

// Intentionally buggy endpoint (NO idempotency check) — used by /bad (NovaCart)
app.post('/api/orders', async (req, res) => {
  const { item = 'Pro Annual Plan', amount = 999 } = req.body || {};
  await sleep(650);
  const order = {
    id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    item,
    amount,
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  res.status(200).json({
    ok: true,
    order,
    totalOrders: orders.length,
    totalCharged: orders.reduce((s, o) => s + o.amount, 0)
  });
});

// Hardened idempotent endpoint — used by /good (VaultPay) and /medium (SwiftBill)
app.post('/api/orders-safe', async (req, res) => {
  const idemKey = req.headers['idempotency-key'];
  if (idemKey && processedIdempotencyKeys.has(idemKey)) {
    return res.status(200).json({
      ok: true,
      deduplicated: true,
      order: processedIdempotencyKeys.get(idemKey),
      totalOrders: orders.length,
      totalCharged: orders.reduce((s, o) => s + o.amount, 0)
    });
  }
  const { item = 'Pro Annual Plan', amount = 999 } = req.body || {};
  await sleep(650);
  const order = {
    id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    item,
    amount,
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  if (idemKey) processedIdempotencyKeys.set(idemKey, order);
  res.status(200).json({
    ok: true,
    order,
    totalOrders: orders.length,
    totalCharged: orders.reduce((s, o) => s + o.amount, 0)
  });
});

app.post('/api/billing', async (req, res) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer nc_demo_')) {
    return res.status(401).json({ error: 'SESSION_EXPIRED', message: 'Token invalid or missing' });
  }
  await sleep(300);
  billing = {
    company: req.body?.company ?? billing.company,
    address: req.body?.address ?? billing.address,
    gstin: req.body?.gstin ?? billing.gstin
  };
  res.json({ ok: true, billing });
});

app.post('/api/profile', async (req, res) => {
  await sleep(200);
  profile = {
    name: String(req.body?.name ?? profile.name).slice(0, 400),
    email: String(req.body?.email ?? profile.email).slice(0, 200),
    bio: String(req.body?.bio ?? profile.bio).slice(0, 600)
  };
  res.json({ ok: true, profile });
});

app.post('/api/reset', (_req, res) => {
  orders = [];
  processedIdempotencyKeys.clear();
  billing = {
    company: 'Acme Labs Pvt Ltd',
    address: '42 Indiranagar 100ft Rd, Bengaluru',
    gstin: '29ABCDE1234F1Z5'
  };
  profile = {
    name: 'Aarav Mehta',
    email: 'aarav@acmelabs.in',
    bio: 'Building fast web apps and shipping late.'
  };
  res.json({ ok: true });
});

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`RAGECLICK Demo Targets running at http://localhost:${PORT}`);
  console.log(`  GOOD:     http://localhost:${PORT}/good   (VaultPay)`);
  console.log(`  MEDIUM:   http://localhost:${PORT}/medium (SwiftBill)`);
  console.log(`  VERY BAD: http://localhost:${PORT}/bad    (NovaCart)`);
});
