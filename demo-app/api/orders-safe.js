const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const seenKeys = globalThis.__rcIdemKeys || (globalThis.__rcIdemKeys = new Map());

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const idemKey = req.headers['idempotency-key'];
  if (idemKey && seenKeys.has(idemKey)) {
    return res.status(200).json({
      ok: true,
      deduplicated: true,
      order: seenKeys.get(idemKey)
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
  if (idemKey) seenKeys.set(idemKey, order);
  return res.status(200).json({ ok: true, order });
}
