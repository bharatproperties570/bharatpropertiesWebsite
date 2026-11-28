'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, HeartPulse, FileSignature, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { portalApi } from '../../services/portalService';

export default function MagicLinkLanding({ token, mode = 'action' }) {
    const router = useRouter();
    const [status, setStatus] = useState('verifying');
    const [error, setError] = useState('');
    const [sessionData, setSessionData] = useState(null);
    const [actionDone, setActionDone] = useState('');
    const [busyAction, setBusyAction] = useState(false);

    useEffect(() => {
        if (!token) {
            setStatus('error');
            setError('Missing verification token in link.');
            return;
        }
        let cancelled = false;
        (async () => {
            try {
                const res = await portalApi.verifyMagicLink(token);
                if (cancelled) return;
                setSessionData(res);
                setStatus('verified');
            } catch (err) {
                if (cancelled) return;
                setStatus('error');
                setError(err.message || 'This portal link is invalid or has expired.');
            }
        })();
        return () => { cancelled = true; };
    }, [token]);

    const handleQuickHeartbeat = async () => {
        const dealId = sessionData?.actionContext?.dealId;
        if (!dealId) return router.push('/portal/owner');
        setBusyAction(true);
        try {
            await portalApi.confirmHeartbeat(dealId, { availabilityStatus: 'Available', remarks: 'Confirmed available via Magic Link' });
            setActionDone('Availability Heartbeat confirmed for another 72 hours.');
        } catch (err) {
            setError(err.message || 'Could not confirm heartbeat.');
        } finally {
            setBusyAction(false);
        }
    };

    const handleQuickConsent = async () => {
        const mandateId = sessionData?.actionContext?.mandateId;
        if (!mandateId) return router.push('/portal/owner');
        setBusyAction(true);
        try {
            await portalApi.submitMandateConsent(mandateId, { signatureName: 'Owner Portal Consent', consentAccepted: true });
            setActionDone('Exclusive Rental Mandate digital consent recorded successfully.');
        } catch (err) {
            setError(err.message || 'Could not submit mandate consent.');
        } finally {
            setBusyAction(false);
        }
    };

    const targetDashboard = sessionData?.portalRole === 'tenant' ? '/portal/tenant' : '/portal/owner';

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '7rem 1rem 3rem' }}>
            <div style={{ maxWidth: 520, width: '100%', background: '#fff', borderRadius: 20, padding: '2rem', boxShadow: '0 20px 45px rgba(15, 23, 42, 0.1)', border: '1px solid #e2e8f0' }}>
                {status === 'verifying' && (
                    <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                        <Loader2 size={40} style={{ color: '#2563eb', margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }} />
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem' }}>Verifying Bharat Properties Portal Link...</h2>
                        <p style={{ color: '#64748b', marginTop: 8 }}>Validating secure cryptographic session token.</p>
                    </div>
                )}

                {status === 'error' && (
                    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                        <AlertCircle size={44} style={{ color: '#dc2626', margin: '0 auto 1rem' }} />
                        <h2 style={{ margin: 0, color: '#0f172a' }}>Link Expired or Invalid</h2>
                        <p style={{ color: '#64748b', margin: '0.75rem 0 1.5rem' }}>{error}</p>
                        <Link href="/portal/login" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', background: '#0f172a', color: '#fff', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>
                            Sign In via OTP Instead
                        </Link>
                    </div>
                )}

                {status === 'verified' && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                            <CheckCircle2 size={28} color="#16a34a" />
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#16a34a', textTransform: 'uppercase' }}>Verified Secure Access</div>
                                <h1 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>Welcome to {sessionData?.portalRole === 'tenant' ? 'Tenant Portal' : 'Owner Portal'}</h1>
                            </div>
                        </div>

                        {error && <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 12px', borderRadius: 8, marginBottom: 12, fontSize: '0.88rem' }}>{error}</div>}
                        {actionDone && <div style={{ background: '#f0fdf4', color: '#166534', padding: '12px', borderRadius: 10, marginBottom: 14, fontWeight: 700 }}>{actionDone}</div>}

                        {!actionDone && (mode === 'heartbeat' || sessionData?.actionContext?.actionType === 'heartbeat') && sessionData?.actionContext?.dealId && (
                            <button
                                type="button"
                                disabled={busyAction}
                                onClick={handleQuickHeartbeat}
                                style={{ width: '100%', padding: '0.9rem 1rem', borderRadius: 12, border: 'none', background: '#0284c7', color: '#fff', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}
                            >
                                <HeartPulse size={18} />
                                {busyAction ? 'Confirming...' : 'Confirm Property Is Vacant & Available Now'}
                            </button>
                        )}

                        {!actionDone && (mode === 'consent' || sessionData?.actionContext?.actionType === 'consent') && sessionData?.actionContext?.mandateId && (
                            <button
                                type="button"
                                disabled={busyAction}
                                onClick={handleQuickConsent}
                                style={{ width: '100%', padding: '0.9rem 1rem', borderRadius: 12, border: 'none', background: '#7c3aed', color: '#fff', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}
                            >
                                <FileSignature size={18} />
                                {busyAction ? 'Recording...' : 'Give Digital 15-Day Mandate E-Consent'}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => router.push(targetDashboard)}
                            style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: 12, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                        >
                            Open Full {sessionData?.portalRole === 'tenant' ? 'Tenant' : 'Owner'} Dashboard <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
