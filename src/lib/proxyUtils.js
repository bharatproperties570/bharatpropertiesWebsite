export const MAX_PROXY_LIMIT = 500;
export const MAX_PROXY_RESPONSE_BYTES = 5 * 1024 * 1024; // 5 MiB bound

const ALLOWED_QUERY_KEYS = new Set([
  'type',
  'limit',
  'city',
  'status',
  'intent',
  'project',
  'block',
  'furnishing',
  'tenantPreference',
  'minRent',
  'maxRent',
]);

/**
 * Sanitizes outgoing query parameters for the public CRM proxy:
 * - Drops unknown keys and `all` bulk-export parameters.
 * - Preserves `limit` up to MAX_PROXY_LIMIT (500, aligned with sitemap retrieval).
 */
export function sanitizeProxyQuery(urlString) {
  if (!urlString || typeof urlString !== 'string') return '';

  const qIndex = urlString.indexOf('?');
  if (qIndex === -1) return '';

  const search = urlString.slice(qIndex);
  const incoming = new URLSearchParams(search);
  const clean = new URLSearchParams();

  for (const [key, value] of incoming.entries()) {
    if (!ALLOWED_QUERY_KEYS.has(key)) continue;
    if (key === 'limit') {
      const parsed = parseInt(value, 10);
      if (!Number.isNaN(parsed)) {
        clean.set('limit', String(Math.max(1, Math.min(parsed, MAX_PROXY_LIMIT))));
      }
      continue;
    }
    const trimmed = String(value).trim();
    if (trimmed && !trimmed.includes('$')) {
      clean.set(key, trimmed.slice(0, 120));
    }
  }

  const result = clean.toString();
  return result ? `?${result}` : '';
}
