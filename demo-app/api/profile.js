const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  await sleep(200);
  const profile = {
    name: String(req.body?.name ?? 'Aarav Mehta').slice(0, 400),
    email: String(req.body?.email ?? 'aarav@acmelabs.in').slice(0, 200),
    bio: String(req.body?.bio ?? 'Building fast web apps and shipping late.').slice(0, 600)
  };
  return res.status(200).json({ ok: true, profile });
}
