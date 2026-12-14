/* global process */

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    service: 'bharatproperties-website',
    environment: process.env.NODE_ENV || 'development',
    hasCrmKey: Boolean(process.env.CRM_API_KEY),
  });
}
