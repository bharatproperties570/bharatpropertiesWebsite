/* global process */

const MAX_STRING_LEN = 200;

function sanitizeReportField(val) {
  if (typeof val !== 'string') return undefined;
  return val.slice(0, MAX_STRING_LEN);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const report = body['csp-report'] || body.body || body;

    if (report && typeof report === 'object') {
      const sanitized = {
        blockedUri: sanitizeReportField(report['blocked-uri'] || report.blockedURL),
        violatedDirective: sanitizeReportField(report['violated-directive'] || report.effectiveDirective),
        documentUri: sanitizeReportField(report['document-uri'] || report.documentURL),
      };
      if (process.env.NODE_ENV !== 'test') {
        console.warn('[CSP Report]', JSON.stringify(sanitized));
      }
    }
  } catch {
    // Ignore malformed report payloads safely
  }

  return res.status(204).end();
}
