'use client';

const TOKEN_STORAGE_KEY = 'bp_portal_session_v1';

export function getPortalSession() {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setPortalSession(session) {
    if (typeof window === 'undefined') return;
    if (!session) {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        return;
    }
    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(session));
}

export function clearPortalSession() {
    setPortalSession(null);
}

function readPortalCsrfCookie() {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(/(?:^|;\s*)bp_portal_csrf=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
}

async function portalRequest(method, path, body = null) {
    const session = getPortalSession();
    const csrf = readPortalCsrfCookie();
    const res = await fetch(`/api/portal${path}`, {
        method,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
            ...(csrf ? { 'x-csrf-token': csrf } : {})
        },
        ...(body !== null && method !== 'GET' ? { body: JSON.stringify(body) } : {})
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok || payload.success === false) {
        if (res.status === 401 && !path.startsWith('/auth/')) {
            clearPortalSession();
        }
        const err = new Error(payload.message || payload.error || `Request failed (${res.status})`);
        err.status = res.status;
        err.payload = payload;
        throw err;
    }
    return payload.data ?? payload;
}

export const portalApi = {
    requestOtp: (identifier, portalRole) =>
        portalRequest('POST', '/auth/request-otp', { identifier, ...(portalRole ? { portalRole } : {}) }),
    verifyOtp: async (identifier, otp, portalRole) => {
        const data = await portalRequest('POST', '/auth/verify-otp', { identifier, otp, ...(portalRole ? { portalRole } : {}) });
        setPortalSession({ token: data.token, portalRole: data.portalRole, rolesAvailable: data.rolesAvailable, contactId: data.contactId });
        return data;
    },
    verifyMagicLink: async (magicToken) => {
        const data = await portalRequest('POST', '/auth/verify-magic-link', { magicToken });
        setPortalSession({ token: data.token, portalRole: data.portalRole, rolesAvailable: data.rolesAvailable, contactId: data.contactId, actionContext: data.actionContext });
        return data;
    },
    switchRole: async (portalRole) => {
        const data = await portalRequest('POST', '/auth/switch-role', { portalRole });
        setPortalSession({ token: data.token, portalRole: data.portalRole, rolesAvailable: data.rolesAvailable, contactId: data.contactId });
        return data;
    },
    logout: async () => {
        try {
            await portalRequest('POST', '/auth/logout', {});
        } finally {
            clearPortalSession();
        }
    },
    getMe: () => portalRequest('GET', '/me'),

    // Owner APIs
    getOwnerOverview: () => portalRequest('GET', '/owner/overview'),
    submitMandateConsent: (mandateId, body) => portalRequest('POST', `/owner/mandates/${mandateId}/consent`, body),
    renewMandate: (mandateId, body = {}) => portalRequest('POST', `/owner/mandates/${mandateId}/renew`, body),
    confirmHeartbeat: (dealId, body = {}) => portalRequest('POST', `/owner/heartbeat/${dealId}`, body),
    decideVisitApproval: (batchId, body) => portalRequest('POST', `/owner/visit-approvals/${batchId}/decision`, body),
    getOwnerStatements: () => portalRequest('GET', '/owner/statements'),
    getOwnerBankProfile: () => portalRequest('GET', '/owner/bank-profile'),
    updateOwnerBankProfile: (body) => portalRequest('PUT', '/owner/bank-profile', body),
    authorizeMaintenance: (id, body) => portalRequest('POST', `/owner/maintenance/${id}/authorize`, body),
    approveExitSettlement: (id, body = {}) => portalRequest('POST', `/owner/exit-settlements/${id}/approve`, body),

    // Tenant APIs
    getTenantOverview: () => portalRequest('GET', '/tenant/overview'),
    submitVisitFeedback: (batchId, visitId, body) => portalRequest('POST', `/tenant/visits/${batchId}/feedback/${visitId}`, body),
    applyForProperty: (batchId, body) => portalRequest('POST', `/tenant/visits/${batchId}/apply`, body),
    uploadKycDocument: (caseId, body) => portalRequest('POST', `/tenant/kyc/${caseId}/documents`, body),
    signAgreement: (id, body = {}) => portalRequest('POST', `/tenant/agreements/${id}/sign`, body),
    acknowledgeMoveIn: (id, body = {}) => portalRequest('POST', `/tenant/handovers/${id}/acknowledge-move-in`, body),
    createRentPayOrder: (obligationId, body = {}) => portalRequest('POST', `/tenant/obligations/${obligationId}/pay-order`, body),
    verifyRentPayment: (paymentId, body = {}) => portalRequest('POST', `/tenant/payments/${paymentId}/verify`, body),
    submitMaintenance: (body) => portalRequest('POST', '/tenant/maintenance', body),
    serveExitNotice: (tenancyId, body = {}) => portalRequest('POST', `/tenant/tenancies/${tenancyId}/exit-notice`, body),
    respondExitSettlement: (id, body) => portalRequest('POST', `/tenant/exit-settlements/${id}/respond`, body)
};
