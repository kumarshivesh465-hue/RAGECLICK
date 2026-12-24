const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { item = 'Pro Annual Plan', amount = 999 } = req.body || {};
  await sleep(650);
  const order = {
    id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    item,
    amount,
    createdAt: new Date().toISOString()
  };
  // Intentionally NO idempotency check (for /bad NovaCart demo)
  return res.status(200).json({ ok: true, order });
}
