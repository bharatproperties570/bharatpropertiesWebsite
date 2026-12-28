/* global process */
import { getSiteUrl, IS_PRODUCTION } from '../../../lib/env.js';
import { leadSubmissionLimiter, publicApiLimiter } from '../../../lib/rateLimit.js';
import { getValidatedClientIp } from '../../../lib/ipUtils.js';
import { sanitizeText } from '../../../lib/formValidation.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

function getPortalApiBaseUrl() {
  if (process.env.CRM_PORTAL_API_BASE_URL) {
    return process.env.CRM_PORTAL_API_BASE_URL.replace(/\/+$/, '');
  }
  const publicBase = (process.env.CRM_API_BASE_URL || 'https://api.bharatproperties.co/api/public').replace(/\/+$/, '');
  if (publicBase.endsWith('/api/public')) {
    return `${publicBase.slice(0, -'/api/public'.length)}/api/portal`;
  }
  return `${publicBase}/portal`;
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (!origin && !referer) {
    return !IS_PRODUCTION;
  }

  const allowedHosts = new Set(['bharatproperties.co', 'www.bharatproperties.co']);
  try {
    const parsedSite = new URL(getSiteUrl());
    allowedHosts.add(parsedSite.host);
  } catch {
    // keep default hosts
  }

  const checkUrl = (urlStr) => {
    try {
      const parsed = new URL(urlStr);
      if (!IS_PRODUCTION && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
        return true;
      }
      return allowedHosts.has(parsed.host);
    } catch {
      return false;
    }
  };

  if (origin && !checkUrl(origin)) return false;
  if (referer && !checkUrl(referer)) return false;
  return true;
}

const SAFE_OBJECT_ID = /^[a-fA-F0-9]{24}$/;

function isAllowedPortalRoute(method, slug) {
  if (!Array.isArray(slug) || slug.length === 0) return false;
  const [a, b, c, d, e] = slug;

  if (method === 'GET') {
    if (slug.length === 1 && a === 'me') return true;
    if (slug.length === 2 && a === 'owner' && ['overview', 'statements', 'bank-profile'].includes(b)) return true;
    if (slug.length === 3 && a === 'owner' && b === 'statements' && SAFE_OBJECT_ID.test(c)) return true;
    if (slug.length === 2 && a === 'tenant' && b === 'overview') return true;
    if (slug.length === 6 && a === 'tenant' && b === 'kyc' && SAFE_OBJECT_ID.test(c) && d === 'documents' && SAFE_OBJECT_ID.test(e) && slug[5] === 'download') return true;
    return false;
  }

  if (method === 'PUT') {
    return slug.length === 2 && a === 'owner' && b === 'bank-profile';
  }

  if (method === 'POST') {
    if (slug.length === 2 && a === 'auth' && ['request-otp', 'verify-otp', 'verify-magic-link', 'switch-role', 'logout'].includes(b)) {
      return true;
    }
    if (a === 'owner') {
      if (slug.length === 4 && b === 'mandates' && SAFE_OBJECT_ID.test(c) && ['consent', 'renew'].includes(d)) return true;
      if (slug.length === 3 && b === 'heartbeat' && SAFE_OBJECT_ID.test(c)) return true;
      if (slug.length === 4 && b === 'visit-approvals' && SAFE_OBJECT_ID.test(c) && d === 'decision') return true;
      if (slug.length === 4 && b === 'maintenance' && SAFE_OBJECT_ID.test(c) && d === 'authorize') return true;
      if (slug.length === 4 && b === 'exit-settlements' && SAFE_OBJECT_ID.test(c) && d === 'approve') return true;
    }
    if (a === 'tenant') {
      if (slug.length === 5 && b === 'visits' && SAFE_OBJECT_ID.test(c) && d === 'feedback' && SAFE_OBJECT_ID.test(e)) return true;
      if (slug.length === 4 && b === 'visits' && SAFE_OBJECT_ID.test(c) && d === 'apply') return true;
      if (slug.length === 4 && b === 'kyc' && SAFE_OBJECT_ID.test(c) && d === 'documents') return true;
      if (slug.length === 4 && b === 'agreements' && SAFE_OBJECT_ID.test(c) && d === 'sign') return true;
      if (slug.length === 4 && b === 'handovers' && SAFE_OBJECT_ID.test(c) && d === 'acknowledge-move-in') return true;
      if (slug.length === 4 && b === 'obligations' && SAFE_OBJECT_ID.test(c) && d === 'pay-order') return true;
      if (slug.length === 4 && b === 'payments' && SAFE_OBJECT_ID.test(c) && d === 'verify') return true;
      if (slug.length === 2 && b === 'maintenance') return true;
      if (slug.length === 4 && b === 'tenancies' && SAFE_OBJECT_ID.test(c) && d === 'exit-notice') return true;
      if (slug.length === 4 && b === 'exit-settlements' && SAFE_OBJECT_ID.test(c) && d === 'respond') return true;
    }
  }
  return false;
}

export default async function handler(req, res) {
  const requestId = `pr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  res.setHeader('X-Request-Id', requestId);
  res.setHeader('Cache-Control', 'no-store');

  const method = req.method;
  if (!['GET', 'POST', 'PUT'].includes(method)) {
    res.setHeader('Allow', 'GET, POST, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawSlug = req.query.slug;
  const slugArray = Array.isArray(rawSlug) ? rawSlug : [rawSlug].filter(Boolean);

  if (!isAllowedPortalRoute(method, slugArray)) {
    return res.status(404).json({ error: 'Portal endpoint not found' });
  }

  const isPublicAuth = slugArray.length === 2 && slugArray[0] === 'auth' && ['request-otp', 'verify-otp', 'verify-magic-link'].includes(slugArray[1]);
  const cookieHeader = req.headers.cookie || '';
  const hasCookieSession = cookieHeader.includes('bp_portal_session=');
  const authHeader = req.headers.authorization;

  if (method !== 'GET') {
    if (!isSameOrigin(req)) {
      return res.status(403).json({ error: 'Cross-origin request forbidden' });
    }
    if (!isPublicAuth && hasCookieSession && !authHeader) {
      const csrfHeader = req.headers['x-csrf-token'];
      const csrfCookieMatch = cookieHeader.match(/(?:^|;\s*)bp_portal_csrf=([^;]+)/);
      const csrfCookie = csrfCookieMatch ? decodeURIComponent(csrfCookieMatch[1]) : null;
      if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
        return res.status(403).json({ error: 'Invalid or missing portal CSRF token' });
      }
    }
    const contentType = req.headers['content-type'] || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return res.status(415).json({ error: 'Unsupported Media Type: application/json required' });
    }
    const rateCheck = await leadSubmissionLimiter.check(req, `portal_${slugArray[0]}`);
    if (!rateCheck.success) {
      res.setHeader('Retry-After', '60');
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
    }
  } else {
    const rateCheck = await publicApiLimiter.check(req, 'portal_get');
    if (!rateCheck.success) {
      res.setHeader('Retry-After', '60');
      return res.status(429).json({ error: 'Too many requests' });
    }
  }

  const slugPath = '/' + slugArray.map(encodeURIComponent).join('/');
  const upstreamUrl = `${getPortalApiBaseUrl()}${slugPath}`;
  const clientIp = getValidatedClientIp(req);
  const apiKey = process.env.CRM_API_KEY || '';

  // Sanitize lightweight string fields at edge while preserving structured portal payloads
  let outgoingBody = req.body;
  if (method !== 'GET' && outgoingBody && typeof outgoingBody === 'object' && typeof outgoingBody.identifier === 'string') {
    outgoingBody = { ...outgoingBody, identifier: sanitizeText(outgoingBody.identifier, 120) };
  }

  const forwardHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(authHeader ? { Authorization: authHeader } : {}),
    ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    ...(req.headers['x-csrf-token'] ? { 'x-csrf-token': String(req.headers['x-csrf-token']) } : {}),
    ...(apiKey ? { 'X-API-KEY': apiKey } : {}),
    ...(clientIp ? { 'X-Client-IP': clientIp } : {})
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(upstreamUrl, {
      method,
      headers: forwardHeaders,
      body: method !== 'GET' ? JSON.stringify(outgoingBody || {}) : undefined,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const setCookies = typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : (response.headers.get('set-cookie') ? [response.headers.get('set-cookie')] : []);
    if (setCookies.length > 0) {
      res.setHeader('Set-Cookie', setCookies);
    }

    const respContentType = (response.headers.get('content-type') || '').toLowerCase();
    if (!respContentType.includes('application/json')) {
      const buf = Buffer.from(await response.arrayBuffer());
      if (respContentType) res.setHeader('Content-Type', response.headers.get('content-type'));
      const disp = response.headers.get('content-disposition');
      if (disp) res.setHeader('Content-Disposition', disp);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(response.status).send(buf);
    }

    const data = await response.json().catch(() => ({ success: false, message: 'Invalid upstream response' }));
    return res.status(response.status).json(data);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      return res.status(504).json({ error: 'Portal request timeout' });
    }
    console.error(`[PortalProxy] [${requestId}] Error:`, error?.message || error);
    return res.status(502).json({ error: 'Portal service temporarily unavailable' });
  }
}
