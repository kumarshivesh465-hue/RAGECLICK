const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer nc_demo_')) {
    return res.status(401).json({ error: 'SESSION_EXPIRED', message: 'Token invalid or missing' });
  }
  await sleep(250);
  const billing = {
    company: req.body?.company ?? 'Acme Labs Pvt Ltd',
    address: req.body?.address ?? '42 Indiranagar 100ft Rd, Bengaluru',
    gstin: req.body?.gstin ?? '29ABCDE1234F1Z5'
  };
  return res.status(200).json({ ok: true, billing });
}
