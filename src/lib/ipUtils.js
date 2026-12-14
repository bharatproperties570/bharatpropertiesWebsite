import net from 'node:net';

/**
 * Extracts and validates the client IP from reverse-proxy headers.
 * Never trusts client-supplied x-client-ip.
 */
export function getValidatedClientIp(req) {
  if (!req || !req.headers) return null;

  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const raw = Array.isArray(forwarded) ? forwarded.join(',') : String(forwarded);
    const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      if (net.isIP(part) !== 0) {
        return part;
      }
    }
  }

  const realIp = req.headers['x-real-ip'];
  if (realIp) {
    const raw = Array.isArray(realIp) ? realIp[0] : String(realIp);
    const trimmed = raw.trim();
    if (net.isIP(trimmed) !== 0) {
      return trimmed;
    }
  }

  return null;
}
