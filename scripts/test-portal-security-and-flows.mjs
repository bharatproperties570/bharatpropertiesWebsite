import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import handler, { config as portalProxyConfig } from '../src/pages/api/portal/[...slug].js';
import publicHandler from '../src/pages/api/public/[...slug].js';
import { portalApi, getPortalSession, clearPortalSession } from '../src/services/portalService.js';
import { mapDealToProperty } from '../src/services/crmService.js';
import { validateLeadPayload, validatePropertyPayload } from '../src/lib/formValidation.js';

import nextConfig from '../next.config.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

test('Portal BFF enforces route allowlist, origin/CSRF protection, cookie forwarding, and 401/502 states', async () => {
  const prevPortalBase = process.env.CRM_PORTAL_API_BASE_URL;
  const upstreamCalls = [];
  const server = http.createServer((req, res) => {
    upstreamCalls.push({ method: req.method, url: req.url, headers: req.headers });
    if (req.url === '/api/portal/auth/verify-otp') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Set-Cookie': ['bp_portal_session=jwt123; Path=/; HttpOnly; SameSite=Lax', 'bp_portal_csrf=csrf123; Path=/; SameSite=Lax']
      });
      res.end(JSON.stringify({ success: true, data: { token: 'jwt123', portalRole: 'owner', rolesAvailable: ['owner', 'tenant'], contactId: 'c1' } }));
      return;
    }
    if (req.url === '/api/portal/owner/overview' && req.headers.authorization === 'Bearer expired') {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Portal session expired' }));
      return;
    }
    if (req.url.includes('/documents/') && req.url.endsWith('/download')) {
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="kyc-pan.pdf"'
      });
      res.end(Buffer.from('%PDF-1.4\n%test\n'));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: { ok: true, path: req.url } }));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  process.env.CRM_PORTAL_API_BASE_URL = `http://127.0.0.1:${port}/api/portal`;

  try {
    // 1. Disallowed route rejected cleanly (404)
    const blockedRes = createMockRes();
    await handler({
      method: 'GET',
      query: { slug: ['admin', 'secrets'] },
      headers: { host: 'www.bharatproperties.co' }
    }, blockedRes);
    assert.equal(blockedRes.statusCode, 404);

    // 2. Cross-origin POST blocked (403)
    const corsRes = createMockRes();
    await handler({
      method: 'POST',
      query: { slug: ['auth', 'request-otp'] },
      headers: { host: 'www.bharatproperties.co', origin: 'https://evil.example', 'content-type': 'application/json' },
      body: { identifier: '9811112222' }
    }, corsRes);
    assert.equal(corsRes.statusCode, 403);

    // 3. CSRF mismatch blocked on cookie-authenticated POST without Bearer header (403)
    const csrfBlocked = createMockRes();
    await handler({
      method: 'POST',
      query: { slug: ['auth', 'logout'] },
      headers: {
        host: 'www.bharatproperties.co',
        origin: 'https://www.bharatproperties.co',
        'content-type': 'application/json',
        cookie: 'bp_portal_session=jwt123; bp_portal_csrf=csrf123',
        'x-csrf-token': 'wrong-token'
      },
      body: {}
    }, csrfBlocked);
    assert.equal(csrfBlocked.statusCode, 403);

    // 4. Valid same-origin OTP verify forwards Set-Cookie (HttpOnly + CSRF)
    const verifyRes = createMockRes();
    await handler({
      method: 'POST',
      query: { slug: ['auth', 'verify-otp'] },
      headers: {
        host: 'www.bharatproperties.co',
        origin: 'https://www.bharatproperties.co',
        'content-type': 'application/json'
      },
      body: { identifier: '9811112222', otp: '654321' }
    }, verifyRes);
    assert.equal(verifyRes.statusCode, 200);
    assert.ok(Array.isArray(verifyRes.headers['set-cookie']));
    assert.ok(verifyRes.headers['set-cookie'].some((c) => c.includes('HttpOnly') && c.includes('SameSite=Lax')));

    // 5. Matching CSRF header + cookie passes logout proxy
    const logoutRes = createMockRes();
    await handler({
      method: 'POST',
      query: { slug: ['auth', 'logout'] },
      headers: {
        host: 'www.bharatproperties.co',
        origin: 'https://www.bharatproperties.co',
        'content-type': 'application/json',
        cookie: 'bp_portal_session=jwt123; bp_portal_csrf=csrf123',
        'x-csrf-token': 'csrf123'
      },
      body: {}
    }, logoutRes);
    assert.equal(logoutRes.statusCode, 200);

    // 6. KYC binary document download streams raw buffer & headers through BFF allowlist
    const dlRes = createMockRes();
    await handler({
      method: 'GET',
      query: { slug: ['tenant', 'kyc', '6b0aee57f4b2953f8abad5e9', 'documents', '6b0aee57f4b2953f8abad5ea', 'download'] },
      headers: { host: 'www.bharatproperties.co', authorization: 'Bearer jwt123' }
    }, dlRes);
    assert.equal(dlRes.statusCode, 200);
    assert.equal(dlRes.headers['content-type'], 'application/pdf');
    assert.equal(dlRes.headers['content-disposition'], 'attachment; filename="kyc-pan.pdf"');
    assert.ok(Buffer.isBuffer(dlRes.body));
    assert.equal(dlRes.body.toString('utf8'), '%PDF-1.4\n%test\n');

    // 7. Expired session returns clean 401
    const expRes = createMockRes();
    await handler({
      method: 'GET',
      query: { slug: ['owner', 'overview'] },
      headers: { host: 'www.bharatproperties.co', authorization: 'Bearer expired' }
    }, expRes);
    assert.equal(expRes.statusCode, 401);

    // 7b. Tenant payment verify route is allowed through Portal BFF and body sizeLimit supports 10MB base64 KYC uploads
    assert.equal(portalProxyConfig?.api?.bodyParser?.sizeLimit, '15mb');
    const payVerifyRes = createMockRes();
    await handler({
      method: 'POST',
      query: { slug: ['tenant', 'payments', '6b0aee57f4b2953f8abad5ec', 'verify'] },
      headers: {
        host: 'www.bharatproperties.co',
        origin: 'https://www.bharatproperties.co',
        'content-type': 'application/json',
        authorization: 'Bearer jwt123'
      },
      body: { sandboxSimulate: true }
    }, payVerifyRes);
    assert.equal(payVerifyRes.statusCode, 200);
    assert.equal(payVerifyRes.body?.data?.path, '/api/portal/tenant/payments/6b0aee57f4b2953f8abad5ec/verify');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (prevPortalBase === undefined) delete process.env.CRM_PORTAL_API_BASE_URL;
    else process.env.CRM_PORTAL_API_BASE_URL = prevPortalBase;
  }

  // 8. Upstream down returns 502 cleanly
  process.env.CRM_PORTAL_API_BASE_URL = 'http://127.0.0.1:59999/api/portal';
  const downRes = createMockRes();
  await handler({
    method: 'GET',
    query: { slug: ['owner', 'overview'] },
    headers: { host: 'www.bharatproperties.co', authorization: 'Bearer any' }
  }, downRes);
  assert.equal(downRes.statusCode, 502);
  assert.match(downRes.body.error, /unavailable/i);
  if (prevPortalBase === undefined) delete process.env.CRM_PORTAL_API_BASE_URL;
  else process.env.CRM_PORTAL_API_BASE_URL = prevPortalBase;
});

test('portalService handles OTP, magic links, role switcher, 401 expiry auto-clear, and logout', async () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevFetch = globalThis.fetch;
  const storage = new Map();

  globalThis.window = {
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k)
    }
  };
  globalThis.document = { cookie: 'bp_portal_csrf=csrf-tok-9' };

  try {
    globalThis.fetch = async (url, init) => {
      assert.equal(init.headers['x-csrf-token'], 'csrf-tok-9');
      if (url === '/api/portal/auth/verify-otp') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { token: 'tok-owner', portalRole: 'owner', rolesAvailable: ['owner', 'tenant'], contactId: 'c1' } })
        };
      }
      if (url === '/api/portal/auth/switch-role') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { token: 'tok-tenant', portalRole: 'tenant', rolesAvailable: ['owner', 'tenant'], contactId: 'c1' } })
        };
      }
      if (url === '/api/portal/auth/verify-magic-link') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { token: 'tok-magic', portalRole: 'owner', rolesAvailable: ['owner'], contactId: 'c1', actionContext: { actionType: 'heartbeat', dealId: 'd1' } } })
        };
      }
      if (url === '/api/portal/tenant/overview') {
        return { ok: false, status: 401, json: async () => ({ success: false, message: 'Session expired' }) };
      }
      return { ok: true, status: 200, json: async () => ({ success: true, data: { ok: true } }) };
    };

    const verified = await portalApi.verifyOtp('9811112222', '654321');
    assert.equal(verified.portalRole, 'owner');
    assert.equal(getPortalSession().token, 'tok-owner');

    const exitResp = await portalApi.respondExitSettlement('ex-1', { action: 'Acknowledged', remarks: 'Confirmed' });
    assert.equal(exitResp.ok, true);

    const payVerifyClientResp = await portalApi.verifyRentPayment('6b0aee57f4b2953f8abad5ec', { sandboxSimulate: true });
    assert.equal(payVerifyClientResp.ok, true);

    const switched = await portalApi.switchRole('tenant');
    assert.equal(switched.portalRole, 'tenant');
    assert.equal(getPortalSession().token, 'tok-tenant');

    await assert.rejects(() => portalApi.getTenantOverview(), (err) => err.status === 401);
    assert.equal(getPortalSession(), null); // auto-cleared on 401!

    const magicSession = await portalApi.verifyMagicLink('magic-abc');
    assert.equal(magicSession.actionContext.actionType, 'heartbeat');
    assert.equal(getPortalSession().token, 'tok-magic');

    await portalApi.logout();
    assert.equal(getPortalSession(), null);
  } finally {
    clearPortalSession();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.fetch = prevFetch;
  }
});

test('Public listing trust badges & rental lead validation reject unverified/incomplete payloads', () => {
  const unverifiedRental = mapDealToProperty({
    _id: '6b0aee57f4b2953f8abad5e8',
    intent: 'Rent',
    price: 25000,
    projectName: 'Sector 7 House',
    rentalTrust: {
      hasActiveMandate: false,
      physicalInspectionPassed: false,
      liveHeartbeatHealthy: false,
      securityDeposit: 50000,
      monthlyRent: 25000
    }
  });
  assert.equal(unverifiedRental.isRental, true);
  assert.equal(unverifiedRental.rentalTrust.hasActiveMandate, false);
  assert.equal(unverifiedRental.rentalTrust.physicalInspectionPassed, false);
  assert.equal(unverifiedRental.rentalTrust.liveHeartbeatHealthy, false);

  const badLead = validateLeadPayload({ name: 'Test', mobile: '123', intent: 'Rent' });
  assert.equal(badLead.isValid, false);

  const badProp = validatePropertyPayload({ fullName: 'Owner', phone: '999', intent: 'Rent', monthlyRent: -5 });
  assert.equal(badProp.isValid, false);
});

test('Next config maps /owner-portal and /tenant-portal aliases cleanly without 404', async () => {
  const redirects = await nextConfig.redirects();
  assert.ok(Array.isArray(redirects));
  assert.ok(redirects.some((r) => r.source === '/owner-portal' && r.destination === '/portal/owner'));
  assert.ok(redirects.some((r) => r.source === '/tenant-portal' && r.destination === '/portal/tenant'));
});

test('mapDealToProperty unwraps populated Lookup objects on sizeLabel, propertyType, facing and location', () => {
  const mapped = mapDealToProperty({
    _id: '6ad1dd8ff4aa20f48dfb6d36',
    sizeLabel: { _id: '69a000000000000000000001', lookup_type: 'Size', lookup_value: '250 Sq.Yd.' },
    propertyType: { _id: '69a000000000000000000002', lookup_type: 'PropertyType', lookup_value: 'Plot' },
    unitType: { _id: '69a000000000000000000003', lookup_type: 'UnitType', lookup_value: 'Corner' },
    status: { _id: '69a000000000000000000004', lookup_type: 'Status', lookup_value: 'Available' },
    locationDetails: { city: { _id: '69a000000000000000000005', lookup_type: 'City', lookup_value: 'Kurukshetra' } },
    propertyDetails: { facing: { _id: '69a000000000000000000006', lookup_type: 'Facing', lookup_value: 'North-East' } }
  });
  assert.equal(typeof mapped.sizeLabel, 'string');
  assert.equal(mapped.sizeLabel, '250 Sq.Yd.');
  assert.equal(mapped.propertyType, 'Plot');
  assert.equal(mapped.unitType, 'Corner');
  assert.equal(mapped.status, 'Available');
  assert.equal(mapped.location.city, 'Kurukshetra');
  assert.equal(mapped.technical.facing, 'North-East');
});

test('Tenant Portal replaces fake static storageKey with real base64 KYC file upload and payment checkout verification', () => {
  const tenantPageSrc = fs.readFileSync(path.join(process.cwd(), 'src/app/portal/tenant/page.js'), 'utf8');
  assert.equal(tenantPageSrc.includes('/uploads/kyc/portal-id.pdf'), false);
  assert.match(tenantPageSrc, /FileReader/);
  assert.match(tenantPageSrc, /base64Content/);
  assert.match(tenantPageSrc, /verifyRentPayment/);
  assert.match(tenantPageSrc, /checkout\.razorpay\.com/);

  assert.equal(typeof publicHandler, 'function');
  const publicProxySrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/api/public/[...slug].js'), 'utf8');
  assert.match(publicProxySrc, /sanitizeProxyResponse/);
  assert.match(publicProxySrc, /request-visit/);
});
