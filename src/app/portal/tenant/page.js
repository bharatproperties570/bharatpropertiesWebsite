'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Home, FileSignature, ShieldCheck, IndianRupee, Wrench, CalendarX2,
    LogOut, RefreshCw, ArrowLeftRight, Star
} from 'lucide-react';
import { portalApi, clearPortalSession, getPortalSession } from '../../../services/portalService';

export default function TenantPortalPage() {
    const router = useRouter();
    const [session] = useState(() => getPortalSession());
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busyKey, setBusyKey] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Form states
    const [kycForm, setKycForm] = useState({ docCategory: 'Identity', title: 'Aadhaar ID Copy', maskedRefNumber: '', fileName: '', mimeType: '', base64Content: '' });
    const [kycFileKey, setKycFileKey] = useState(0);
    const [checkoutOrder, setCheckoutOrder] = useState(null);
    const [maintForm, setMaintForm] = useState({ tenancyId: '', category: 'Plumbing', priority: 'Medium', title: '', description: '' });

    const loadOverview = useCallback(async () => {
        if (!getPortalSession()?.token) {
            router.replace('/portal/login');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const data = await portalApi.getTenantOverview();
            setOverview(data);
            if (data?.tenancies?.[0]?._id) {
                setMaintForm((prev) => ({ ...prev, tenancyId: prev.tenancyId || data.tenancies[0]._id }));
            }
        } catch (err) {
            if (err.status === 401 || err.status === 403) {
                clearPortalSession();
                router.replace('/portal/login');
                return;
            }
            setError(err.message || 'Unable to load Tenant Portal');
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const runAction = async (key, fn, okText) => {
        setBusyKey(key);
        setError('');
        setMessage('');
        try {
            const res = await fn();
            setMessage(okText || 'Completed');
            await loadOverview();
            return res;
        } catch (err) {
            setError(err.message || 'Operation failed');
            return null;
        } finally {
            setBusyKey('');
        }
    };

    const handleKycFileSelect = (file) => {
        if (!file) {
            setKycForm((prev) => ({ ...prev, fileName: '', mimeType: '', base64Content: '' }));
            return;
        }
        const allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        if (file.type && !allowed.includes(file.type.toLowerCase())) {
            setError('Only PDF, JPG, or PNG files are permitted for KYC upload.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError('KYC document must be 10 MB or smaller.');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const raw = String(reader.result || '');
            const base64Content = raw.includes(',') ? raw.split(',')[1] : raw;
            setKycForm((prev) => ({
                ...prev,
                fileName: file.name,
                mimeType: file.type || (file.name.toLowerCase().endsWith('.png') ? 'image/png' : file.name.toLowerCase().match(/\.jpe?g$/) ? 'image/jpeg' : 'application/pdf'),
                base64Content
            }));
            setError('');
        };
        reader.onerror = () => setError('Could not read selected KYC file.');
        reader.readAsDataURL(file);
    };

    const loadRazorpaySdk = () => new Promise((resolve) => {
        if (typeof window === 'undefined') return resolve(false);
        if (window.Razorpay) return resolve(true);
        const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
        if (existing) {
            existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
            existing.addEventListener('error', () => resolve(false));
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve(Boolean(window.Razorpay));
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

    const handlePayRentObligation = async (ob) => {
        const order = await runAction(
            `pay_${ob._id}`,
            () => portalApi.createRentPayOrder(ob._id, {}),
            `Payment Order initiated (${ob.periodKey}) for ₹${Number(ob.balanceAmount).toLocaleString('en-IN')}`
        );
        if (!order) return;

        if (order.liveMode && order.razorpayKeyId && order.providerOrderId) {
            const loaded = await loadRazorpaySdk();
            if (!loaded || !window.Razorpay) {
                setCheckoutOrder({ ...order, periodKey: ob.periodKey, sdkFailed: true });
                return;
            }
            const rzp = new window.Razorpay({
                key: order.razorpayKeyId,
                amount: Math.round(Number(order.amount || ob.balanceAmount) * 100),
                currency: order.currency || 'INR',
                name: 'Bharat Properties',
                description: `Rent Payment (${ob.periodKey})`,
                order_id: order.providerOrderId,
                handler: async (rzpRes) => {
                    await runAction(
                        `verify_${order.paymentId}`,
                        () => portalApi.verifyRentPayment(order.paymentId, {
                            razorpay_order_id: rzpRes.razorpay_order_id,
                            razorpay_payment_id: rzpRes.razorpay_payment_id,
                            razorpay_signature: rzpRes.razorpay_signature
                        }),
                        `Rent payment ₹${Number(order.amount || 0).toLocaleString('en-IN')} verified & ledger updated`
                    );
                    setCheckoutOrder(null);
                }
            });
            rzp.open();
            return;
        }

        setCheckoutOrder({ ...order, periodKey: ob.periodKey });
    };

    if (loading) {
        return <div style={{ minHeight: '100vh', padding: '8rem 1rem', textAlign: 'center', color: '#475569' }}>Loading Tenant Portal...</div>;
    }

    const { tenancies = [], visitBatches = [], kycCases = [], agreements = [], handovers = [], obligations = [], maintenanceRequests = [] } = overview || {};

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '7rem 1rem 4rem' }}>
            <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Header */}
                <div style={{ background: '#0f172a', color: '#fff', borderRadius: 20, padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Bharat Properties · Tenant Console</div>
                        <h1 style={{ margin: '4px 0 0', fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>Welcome, {overview?.tenantName || 'Valued Tenant'}</h1>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {Array.isArray(session?.rolesAvailable) && session.rolesAvailable.includes('owner') && (
                            <button
                                type="button"
                                onClick={() => runAction('sw', async () => { await portalApi.switchRole('owner'); router.push('/portal/owner'); }, 'Switching to Owner Portal')}
                                style={topBtn('#1d4ed8')}
                            >
                                <ArrowLeftRight size={15} /> Owner View
                            </button>
                        )}
                        <button type="button" onClick={loadOverview} style={topBtn('#334155')}><RefreshCw size={15} /> Refresh</button>
                        <button type="button" onClick={async () => { await portalApi.logout().catch(() => {}); router.push('/portal/login'); }} style={topBtn('#dc2626')}><LogOut size={15} /> Sign Out</button>
                    </div>
                </div>

                {error && <div style={alertStyle('#fef2f2', '#b91c1c', '#fecaca')}>{error}</div>}
                {message && <div style={alertStyle('#f0fdf4', '#166534', '#bbf7d0')}>{message}</div>}

                {/* Active Leases + Exit Notice */}
                <section style={card}>
                    <h2 style={secTitle}><Home size={18} color="#0f766e" /> Your Rental Tenancies</h2>
                    {tenancies.length === 0 ? <p style={muted}>No active leases yet. Rate your visited properties below to apply.</p> : (
                        <div style={{ display: 'grid', gap: 12 }}>
                            {tenancies.map((t) => (
                                <div key={t._id} style={subCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                                        <div>
                                            <strong>{t.tenancyNumber} · {t.propertyId?.projectName || 'Property'} {t.propertyId?.unitNo || ''}{t.floor ? ` · ${t.floor}` : ''}</strong>
                                            <div style={muted}>Monthly Rent: ₹{Number(t.monthlyRent || 0).toLocaleString('en-IN')} · Deposit: ₹{Number(t.securityDepositAmount || 0).toLocaleString('en-IN')} · Status: <strong>{t.status}</strong></div>
                                        </div>
                                        {t.status === 'Active' && (
                                            <button
                                                type="button"
                                                disabled={busyKey === `exit_${t._id}`}
                                                onClick={() => runAction(`exit_${t._id}`, () => portalApi.serveExitNotice(t._id, { noticeReason: 'Requested move-out via Tenant Portal' }), 'Move-out notice recorded & RM notified')}
                                                style={actionBtn('#b45309')}
                                            >
                                                <CalendarX2 size={14} /> Serve Vacate Notice
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Visit Tour Feedback & Apply */}
                {visitBatches.length > 0 && (
                    <section style={card}>
                        <h2 style={secTitle}><Star size={18} color="#d97706" /> Scheduled Site Visits & Lease Application</h2>
                        <div style={{ display: 'grid', gap: 12 }}>
                            {visitBatches.map((batch) => (
                                <div key={batch._id} style={subCard}>
                                    <div style={{ fontWeight: 700, marginBottom: 8 }}>Batch {batch.batchNumber || batch._id.slice(-6)} · {batch.status}</div>
                                    {(batch.visits || []).map((v) => {
                                        const propId = v.propertyId?._id || v.propertyId;
                                        return (
                                            <div key={v._id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '8px 0', borderTop: '1px solid #e2e8f0' }}>
                                                <span>{v.propertyId?.projectName || 'Property'} {v.propertyId?.unitNo || ''}{v.floor ? ` · ${v.floor}` : ''} · {v.status}</span>
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    <button type="button" onClick={() => runAction(`fb_${v._id}`, () => portalApi.submitVisitFeedback(batch._id, v._id, { rating: 5, interestLevel: 'Hot', remarks: 'Loved the layout' }), '5-Star feedback sent')} style={actionBtn('#2563eb')}>
                                                        Rate 5★ Interested
                                                    </button>
                                                    {propId && batch.application?.applicationStatus !== 'Pending Owner Approval' && (
                                                        <button type="button" onClick={() => runAction(`app_${v._id}`, () => portalApi.applyForProperty(batch._id, { propertyId: propId, proposedRent: v.propertyId?.rentPrice?.value || 30000, remarks: 'Applied directly from Tenant Portal' }), 'Rental application sent for Owner Approval')} style={actionBtn('#16a34a')}>
                                                            Apply For This Home
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Rent Obligations + Online Pay */}
                <section style={card}>
                    <h2 style={secTitle}><IndianRupee size={18} color="#2563eb" /> Monthly Rent Invoices & Online UPI Pay Order</h2>
                    {obligations.length === 0 ? <p style={muted}>No rent invoices generated yet.</p> : (
                        <div style={{ display: 'grid', gap: 10 }}>
                            {obligations.map((ob) => (
                                <div key={ob._id} style={{ ...subCard, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                                    <div>
                                        <strong>Period: {ob.periodKey}</strong> · Due {new Date(ob.dueDate).toLocaleDateString('en-IN')}
                                        <div style={muted}>Due Balance: ₹{Number(ob.balanceAmount || 0).toLocaleString('en-IN')} · Status: <strong>{ob.status}</strong></div>
                                    </div>
                                    {Number(ob.balanceAmount || 0) > 0 && (
                                        <button
                                            type="button"
                                            disabled={busyKey === `pay_${ob._id}`}
                                            onClick={() => handlePayRentObligation(ob)}
                                            style={actionBtn('#0f766e')}
                                        >
                                            Pay ₹{Number(ob.balanceAmount).toLocaleString('en-IN')} (Online Checkout)
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* KYC Upload + Agreement E-Sign + Move-In Handover Ack */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                    <section style={card}>
                        <h2 style={secTitle}><ShieldCheck size={18} color="#0f766e" /> KYC Document Vault ({kycCases.length})</h2>
                        {kycCases.map((k) => (
                            <div key={k._id} style={{ ...subCard, marginBottom: 10 }}>
                                <div><strong>{k.kycNumber || 'KYC Case'}</strong> · Overall: <strong>{k.overallStatus}</strong> ({k.documents?.length || 0} docs)</div>
                                {(k.documents || []).length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                        {k.documents.map((doc) => (
                                            <a
                                                key={doc._id}
                                                href={`/api/portal/tenant/kyc/${k._id}/documents/${doc._id}/download`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{ ...actionBtn('#334155'), textDecoration: 'none', fontSize: '0.74rem', padding: '4px 9px' }}
                                            >
                                                Download {doc.title || doc.docCategory} ({doc.verificationStatus || 'Pending'})
                                            </a>
                                        ))}
                                    </div>
                                )}
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (!kycForm.base64Content || !kycForm.fileName) {
                                            setError('Please attach a valid PDF, JPG, or PNG file before uploading.');
                                            return;
                                        }
                                        const res = await runAction(
                                            `kyc_${k._id}`,
                                            () => portalApi.uploadKycDocument(k._id, kycForm),
                                            'Encrypted KYC document uploaded for compliance review'
                                        );
                                        if (res) {
                                            setKycForm((prev) => ({ ...prev, maskedRefNumber: '', fileName: '', mimeType: '', base64Content: '' }));
                                            setKycFileKey((n) => n + 1);
                                        }
                                    }}
                                    style={{ display: 'grid', gap: 8, marginTop: 10 }}
                                >
                                    <select style={inp} value={kycForm.docCategory} onChange={(e) => setKycForm({ ...kycForm, docCategory: e.target.value })}>
                                        <option value="Identity">Identity (Aadhaar/Passport)</option>
                                        <option value="Income">Employment / Income</option>
                                        <option value="PoliceVerification">Police Verification Form</option>
                                    </select>
                                    <input style={inp} required placeholder="Document Title" value={kycForm.title} onChange={(e) => setKycForm({ ...kycForm, title: e.target.value })} />
                                    <input style={inp} placeholder="Masked Ref Last4 (XXXX1234)" value={kycForm.maskedRefNumber} onChange={(e) => setKycForm({ ...kycForm, maskedRefNumber: e.target.value })} />
                                    <input
                                        key={kycFileKey}
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        required
                                        style={inp}
                                        onChange={(e) => handleKycFileSelect(e.target.files?.[0] || null)}
                                    />
                                    {kycForm.fileName && (
                                        <div style={{ fontSize: '0.78rem', color: '#0f766e', fontWeight: 600 }}>
                                            Selected: {kycForm.fileName}
                                        </div>
                                    )}
                                    <button type="submit" disabled={busyKey === `kyc_${k._id}`} style={actionBtn('#0f172a')}>Upload Encrypted KYC Document</button>
                                </form>
                            </div>
                        ))}

                        {handovers.map((h) => (
                            <div key={h._id} style={{ ...subCard, marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div><strong>Move-In Checklist</strong> · {h.moveIn?.status}</div>
                                {!h.moveIn?.tenantAcknowledgement?.acknowledged && (
                                    <button type="button" onClick={() => runAction(`mi_${h._id}`, () => portalApi.acknowledgeMoveIn(h._id, { remarks: 'Rooms & meters verified' }), 'Move-in inspection baseline acknowledged')} style={actionBtn('#0284c7')}>
                                        Acknowledge Move-In
                                    </button>
                                )}
                            </div>
                        ))}
                    </section>

                    <section style={card}>
                        <h2 style={secTitle}><FileSignature size={18} color="#4f46e5" /> Lease Agreements & Maintenance ({agreements.length})</h2>
                        {agreements.map((a) => (
                            <div key={a._id} style={{ ...subCard, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                <div>
                                    <strong>{a.agreementType} Agreement (v{a.currentVersion || 1})</strong>
                                    <div style={muted}>Stage: {a.lifecycleStage} · Signed: {a.partiesSigned?.tenantSigned ? 'Yes' : 'Pending'}</div>
                                </div>
                                {!a.partiesSigned?.tenantSigned && (
                                    <button type="button" onClick={() => runAction(`sig_${a._id}`, () => portalApi.signAgreement(a._id, { signerName: overview?.tenantName }), 'Agreement signed via Portal OTP')} style={actionBtn('#4f46e5')}>
                                        E-Sign Agreement
                                    </button>
                                )}
                            </div>
                        ))}

                        {tenancies.length > 0 && (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    runAction('maint', () => portalApi.submitMaintenance(maintForm), 'Maintenance ticket raised with Bharat Properties RM');
                                }}
                                style={{ display: 'grid', gap: 8, marginTop: 12 }}
                            >
                                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}><Wrench size={14} style={{ verticalAlign: 'middle' }} /> Raise Maintenance Request ({maintenanceRequests.length})</div>
                                <input style={inp} required placeholder="Issue Title (e.g. Kitchen Tap Leak)" value={maintForm.title} onChange={(e) => setMaintForm({ ...maintForm, title: e.target.value })} />
                                <input style={inp} placeholder="Short Description" value={maintForm.description} onChange={(e) => setMaintForm({ ...maintForm, description: e.target.value })} />
                                <button type="submit" style={actionBtn('#0f766e')}>Log Maintenance Ticket</button>
                            </form>
                        )}
                    </section>
                </div>

                {(overview?.exitSettlements || []).length > 0 && (
                    <section style={card}>
                        <h2 style={secTitle}><ShieldCheck size={18} color="#0f766e" /> Deposit Exit Settlements ({overview.exitSettlements.length})</h2>
                        <div style={{ display: 'grid', gap: 10 }}>
                            {overview.exitSettlements.map((ex) => (
                                <div key={ex._id} style={{ ...subCard, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                                    <div>
                                        <strong>{ex.settlementNumber || 'Exit Settlement'}</strong> · {ex.propertyId?.projectName || 'Property'} {ex.propertyId?.unitNo || ''} · Status: <strong>{ex.status}</strong>
                                        <div style={muted}>
                                            Deposit Held: ₹{Number(ex.securityDepositHeldInLedger || 0).toLocaleString('en-IN')} · Approved Deductions: ₹{Number(ex.totalApprovedDeductions ?? ex.totalProposedDeductions ?? 0).toLocaleString('en-IN')} · Net Refund: ₹{Number(ex.netRefundToTenant || 0).toLocaleString('en-IN')}
                                        </div>
                                    </div>
                                    {['Proposed', 'Owner Approved'].includes(ex.status) && (
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button type="button" onClick={() => runAction(`ex_ack_${ex._id}`, () => portalApi.respondExitSettlement(ex._id, { action: 'Acknowledged', remarks: 'Confirmed via Tenant Portal' }), 'Exit settlement acknowledged')} style={actionBtn('#16a34a')}>
                                                Acknowledge Refund
                                            </button>
                                            <button type="button" onClick={() => runAction(`ex_dsp_${ex._id}`, () => portalApi.respondExitSettlement(ex._id, { action: 'Disputed', disputedAmount: Number(ex.totalProposedDeductions || 0), disputeReason: 'Requested deduction review via Tenant Portal' }), 'Exit deduction dispute submitted')} style={actionBtn('#dc2626')}>
                                                Dispute Deduction
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {checkoutOrder && (
                <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div style={{ background: '#fff', borderRadius: 16, padding: 24, maxWidth: 440, width: '100%', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                            Rent Payment Order — ₹{Number(checkoutOrder.amount || 0).toLocaleString('en-IN')}
                        </h3>
                        <div style={muted}>
                            Period: <strong>{checkoutOrder.periodKey || 'Current'}</strong> · Order ID: <code>{checkoutOrder.providerOrderId}</code>
                        </div>
                        <div style={{ ...subCard, marginTop: 12, fontSize: '0.84rem', color: '#334155' }}>
                            <div><strong>Gateway:</strong> {checkoutOrder.gatewayProvider} ({checkoutOrder.liveMode ? 'Live Mode' : 'Non-Live / Sandbox'})</div>
                            <div><strong>Receipt Reference:</strong> {checkoutOrder.receiptReference}</div>
                            {!checkoutOrder.liveMode && !checkoutOrder.sandboxConfirmAllowed && (
                                <p style={{ margin: '8px 0 0', color: '#b45309', fontWeight: 600 }}>
                                    Online Razorpay checkout awaits live gateway credentials. Share Receipt Reference <code>{checkoutOrder.receiptReference}</code> with your Relationship Manager for manual confirmation.
                                </p>
                            )}
                            {checkoutOrder.sdkFailed && (
                                <p style={{ margin: '8px 0 0', color: '#b91c1c', fontWeight: 600 }}>
                                    Could not load Razorpay Checkout script. Please retry or check network blockers.
                                </p>
                            )}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                            <button type="button" onClick={() => setCheckoutOrder(null)} style={actionBtn('#475569')}>Close</button>
                            {checkoutOrder.sandboxConfirmAllowed && (
                                <button
                                    type="button"
                                    disabled={busyKey === `verify_${checkoutOrder.paymentId}`}
                                    onClick={async () => {
                                        const ok = await runAction(
                                            `verify_${checkoutOrder.paymentId}`,
                                            () => portalApi.verifyRentPayment(checkoutOrder.paymentId, { sandboxSimulate: true }),
                                            `Sandbox rent payment ₹${Number(checkoutOrder.amount || 0).toLocaleString('en-IN')} confirmed`
                                        );
                                        if (ok) setCheckoutOrder(null);
                                    }}
                                    style={actionBtn('#16a34a')}
                                >
                                    Simulate Sandbox Payment
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const card = { background: '#fff', borderRadius: 18, padding: '1.35rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)' };
const subCard = { background: '#f8fafc', borderRadius: 12, padding: '0.95rem 1rem', border: '1px solid #e2e8f0' };
const secTitle = { margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 };
const muted = { fontSize: '0.84rem', color: '#64748b', marginTop: 2 };
const inp = { width: '100%', padding: '0.65rem 0.85rem', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' };
const topBtn = (bg) => ({ padding: '8px 14px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
const actionBtn = (bg) => ({ padding: '7px 12px', borderRadius: 9, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 });
const alertStyle = (bg, color, border) => ({ background: bg, color, border: `1px solid ${border}`, borderRadius: 12, padding: '0.85rem 1rem', fontSize: '0.88rem', fontWeight: 600 });
