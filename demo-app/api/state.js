export default function handler(_req, res) {
  return res.status(200).json({
    orders: [],
    billing: {
      company: 'Acme Labs Pvt Ltd',
      address: '42 Indiranagar 100ft Rd, Bengaluru',
      gstin: '29ABCDE1234F1Z5'
    },
    profile: {
      name: 'Aarav Mehta',
      email: 'aarav@acmelabs.in',
      bio: 'Building fast web apps and shipping late.'
    }
  });
}
