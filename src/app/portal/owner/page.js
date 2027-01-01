'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Building2, CheckCircle2, HeartPulse, FileText, Landmark, Wrench, LogOut,
    RefreshCw, AlertTriangle, ArrowLeftRight, XCircle
} from 'lucide-react';
import { portalApi, clearPortalSession, getPortalSession } from '../../../services/portalService';

export default function OwnerPortalPage() {
    const router = useRouter();
    const [session] = useState(() => getPortalSession());
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [bankForm, setBankForm] = useState({
        beneficiaryName: '',
        bankName: '',
        ifscCode: '',
        accountNumberOrLast4: ''
    });

    const loadOverview = useCallback(async () => {
        if (!getPortalSession()?.token) {
            router.replace('/portal/login');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const data = await portalApi.getOwnerOverview();
            setOverview(data);
            if (data?.bankProfile) {
                setBankForm({
                    beneficiaryName: data.bankProfile.beneficiaryName || '',
                    bankName: data.bankProfile.bankName || '',
                    ifscCode: data.bankProfile.ifscCode || '',
                    accountNumberOrLast4: data.bankProfile.maskedAccountLast4 || ''
                });
            }
        } catch (err) {
            if (err.status === 401 || err.status === 403) {
                clearPortalSession();
                router.replace('/portal/login');
                return;
            }
            setError(err.message || 'Unable to load Owner Portal');
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const runAction = async (key, fn, okText) => {
        setBusyId(key);
        setError('');
        setMessage('');
        try {
            await fn();
            setMessage(okText);
            await loadOverview();
        } catch (err) {
            setError(err.message || 'Action failed');
        } finally {
            setBusyId('');
        }
    };

    const handleSwitchToTenant = async () => {
        await runAction('switch', async () => {
            await portalApi.switchRole('tenant');
            router.push('/portal/tenant');
        }, 'Switching to Tenant Portal');
    };

    if (loading) {
        return <div style={{ minHeight: '100vh', padding: '8rem 1rem', textAlign: 'center', color: '#475569' }}>Loading Owner Portal...</div>;
    }

    const { mandates = [], deals = [], tenancies = [], visitApprovals = [], statements = [], bankProfile, maintenanceApprovals = [], exitApprovals = [] } = overview || {};

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '7rem 1rem 4rem' }}>
            <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Top Header */}
                <div style={{ background: '#0f172a', color: '#fff', borderRadius: 20, padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Bharat Properties · Owner Console</div>
                        <h1 style={{ margin: '4px 0 0', fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>Namaste, {overview?.ownerName || 'Property Owner'}</h1>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {Array.isArray(session?.rolesAvailable) && session.rolesAvailable.includes('tenant') && (
                            <button type="button" onClick={handleSwitchToTenant} style={topBtn('#1d4ed8')}>
                                <ArrowLeftRight size={15} /> Tenant View
                            </button>
                        )}
                        <button type="button" onClick={loadOverview} style={topBtn('#334155')}>
                            <RefreshCw size={15} /> Refresh
                        </button>
                        <button type="button" onClick={async () => { await portalApi.logout().catch(() => {}); router.push('/portal/login'); }} style={topBtn('#dc2626')}>
                            <LogOut size={15} /> Sign Out
                        </button>
                    </div>
                </div>

                {error && <div style={alertStyle('#fef2f2', '#b91c1c', '#fecaca')}>{error}</div>}
                {message && <div style={alertStyle('#f0fdf4', '#166534', '#bbf7d0')}>{message}</div>}

                {/* KPI Strip */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
                    <Kpi label="Mandates" value={mandates.length} />
                    <Kpi label="Active Leases" value={tenancies.length} />
                    <Kpi label="Visit Applications" value={visitApprovals.length} />
                    <Kpi label="Monthly Statements" value={statements.length} />
                </div>

                {/* Mandates + Digital E-Consent + Heartbeat */}
                <section style={card}>
                    <h2 style={secTitle}><Building2 size={18} color="#1d4ed8" /> Rental Mandates & Availability Heartbeat</h2>
                    {mandates.length === 0 ? (
                        <p style={muted}>No rental mandates linked to your contact yet.</p>
                    ) : (
                        <div style={{ display: 'grid', gap: 12 }}>
                            {mandates.map((m) => {
                                const linkedDeal = deals.find((d) => String(d.rentalConfig?.mandateId || '') === String(m._id)) || deals[0];
                                return (
                                    <div key={m._id} style={subCard}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                                            <div>
                                                <strong style={{ fontSize: '1rem', color: '#0f172a' }}>
                                                    {m.propertyId?.projectName || 'Property'} {m.propertyId?.block ? `Blk ${m.propertyId.block}` : ''} {m.propertyId?.unitNo || ''}{m.floor ? ` · ${m.floor}` : ''}
                                                </strong>
                                                <div style={muted}>
                                                    {m.mandateType} · Expected Rent: ₹{Number(m.expectedRent || 0).toLocaleString('en-IN')}/mo · Status: <strong>{m.status}</strong>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                                                {m.status === 'Draft' && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === `c_${m._id}`}
                                                        onClick={() => runAction(`c_${m._id}`, () => portalApi.submitMandateConsent(m._id, { signatureName: overview?.ownerName || 'Owner', consentAccepted: true }), 'Digital Mandate E-Consent submitted!')}
                                                        style={actionBtn('#7c3aed')}
                                                    >
                                                        <CheckCircle2 size={14} /> Give Digital E-Consent
                                                    </button>
                                                )}
                                                {linkedDeal && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === `hb_${linkedDeal._id}`}
                                                        onClick={() => runAction(`hb_${linkedDeal._id}`, () => portalApi.confirmHeartbeat(linkedDeal._id, { availabilityStatus: 'Available', remarks: 'Owner confirmed via Portal' }), 'Property availability confirmed for next 72h')}
                                                        style={actionBtn('#0284c7')}
                                                    >
                                                        <HeartPulse size={14} /> Confirm Vacant & Available (72h)
                                                    </button>
                                                )}
                                                {['Active', 'Expired'].includes(m.status) && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === `rn_${m._id}`}
                                                        onClick={() => runAction(`rn_${m._id}`, () => portalApi.renewMandate(m._id, { durationDays: 15 }), 'Mandate renewed by 15 days')}
                                                        style={actionBtn('#0f766e')}
                                                    >
                                                        Renew 15d
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Pending Tenant Visit Approvals */}
                {visitApprovals.length > 0 && (
                    <section style={card}>
                        <h2 style={secTitle}><CheckCircle2 size={18} color="#16a34a" /> Tenant Applications Awaiting Your Decision</h2>
                        <div style={{ display: 'grid', gap: 12 }}>
                            {visitApprovals.map((v) => (
                                <div key={v._id} style={subCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                                        <div>
                                            <strong>{v.tenantSummary?.displayName}</strong> ({v.tenantSummary?.tenantType})
                                            <div style={muted}>
                                                Proposed Rent: ₹{Number(v.tenantSummary?.proposedRent || 0).toLocaleString('en-IN')}/mo · {v.appliedProperty?.projectName || 'Property'} {v.appliedProperty?.unitNo || ''}{v.appliedProperty?.floor ? ` · ${v.appliedProperty.floor}` : ''}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button type="button" disabled={busyId === `va_${v._id}`} onClick={() => runAction(`va_${v._id}`, () => portalApi.decideVisitApproval(v._id, { decision: 'Approved', remarks: 'Approved by Owner via Portal' }), 'Tenant application approved!')} style={actionBtn('#16a34a')}>
                                                <CheckCircle2 size={14} /> Approve Applicant
                                            </button>
                                            <button type="button" disabled={busyId === `vr_${v._id}`} onClick={() => runAction(`vr_${v._id}`, () => portalApi.decideVisitApproval(v._id, { decision: 'Rejected', remarks: 'Declined via Portal' }), 'Application declined')} style={actionBtn('#dc2626')}>
                                                <XCircle size={14} /> Decline
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Maintenance & Exit Approvals */}
                {(maintenanceApprovals.length > 0 || exitApprovals.length > 0) && (
                    <section style={card}>
                        <h2 style={secTitle}><Wrench size={18} color="#d97706" /> Maintenance & Exit Deduction Authorizations</h2>
                        <div style={{ display: 'grid', gap: 10 }}>
                            {maintenanceApprovals.map((m) => (
                                <div key={m._id} style={subCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                                        <div>
                                            <strong>{m.title}</strong> ({m.category}) · Est. ₹{Number(m.costAuthorization?.estimatedCost || 0).toLocaleString('en-IN')}
                                        </div>
                                        <button type="button" onClick={() => runAction(`mt_${m._id}`, () => portalApi.authorizeMaintenance(m._id, { approve: true, approvedCost: m.costAuthorization?.estimatedCost || 0 }), 'Maintenance quote authorized')} style={actionBtn('#d97706')}>
                                            Authorize Expense
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {exitApprovals.map((ex) => (
                                <div key={ex._id} style={subCard}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                                        <div>
                                            <strong>Exit Settlement</strong> · Refund ₹{Number(ex.netRefundToTenant || 0).toLocaleString('en-IN')} · Deductions ₹{Number(ex.totalDeductions || 0).toLocaleString('en-IN')}
                                        </div>
                                        <button type="button" onClick={() => runAction(`ex_${ex._id}`, () => portalApi.approveExitSettlement(ex._id, { approve: true }), 'Exit settlement deductions approved')} style={actionBtn('#0f766e')}>
                                            Approve Exit Settlement
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Monthly Statements & Bank Profile */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                    <section style={card}>
                        <h2 style={secTitle}><FileText size={18} color="#4f46e5" /> Monthly Owner Statements</h2>
                        {statements.length === 0 ? <p style={muted}>No monthly payout statements published yet.</p> : (
                            <div style={{ display: 'grid', gap: 8 }}>
                                {statements.map((s) => (
                                    <div key={s._id} style={{ ...subCard, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <strong>{s.statementNumber || s.periodKey}</strong>
                                            <div style={muted}>Rent Collected: ₹{Number(s.rentCollected || 0).toLocaleString('en-IN')} · Status: {s.status}</div>
                                        </div>
                                        <strong style={{ color: '#0f766e' }}>Payable ₹{Number(s.ownerPayable || 0).toLocaleString('en-IN')}</strong>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section style={card}>
                        <h2 style={secTitle}><Landmark size={18} color="#0f766e" /> Payout Bank Profile (Masked & Audited)</h2>
                        {!bankProfile?.coolingWaivedAt && bankProfile?.coolingEndsAt && new Date(bankProfile.coolingEndsAt) > new Date() && (
                            <div style={{ ...alertStyle('#fffbeb', '#92400e', '#fde68a'), marginBottom: 12 }}>
                                <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                24h security cooling guard active until {new Date(bankProfile.coolingEndsAt).toLocaleString('en-IN')}.
                            </div>
                        )}
                        {bankProfile?.coolingWaivedAt && bankProfile?.verificationStatus === 'Verified' && (
                            <div style={{ ...alertStyle('#f0fdf4', '#166534', '#bbf7d0'), marginBottom: 12 }}>
                                <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                Cooling window independently waived — verified payout destination ready for settlements.
                            </div>
                        )}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                runAction('bank', () => portalApi.updateOwnerBankProfile(bankForm), 'Masked payout profile updated & submitted for verification');
                            }}
                            style={{ display: 'grid', gap: 10 }}
                        >
                            <input style={inp} required placeholder="Beneficiary Account Holder Name" value={bankForm.beneficiaryName} onChange={(e) => setBankForm({ ...bankForm, beneficiaryName: e.target.value })} />
                            <input style={inp} required placeholder="Bank Name (e.g. HDFC)" value={bankForm.bankName} onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <input style={inp} required placeholder="IFSC Code" value={bankForm.ifscCode} onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })} />
                                <input style={inp} required placeholder="Account No / XXXX4321" value={bankForm.accountNumberOrLast4} onChange={(e) => setBankForm({ ...bankForm, accountNumberOrLast4: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={muted}>Status: <strong>{bankProfile?.verificationStatus || 'Not Configured'}</strong></span>
                                <button type="submit" disabled={busyId === 'bank'} style={actionBtn('#0f172a')}>
                                    Save Payout Bank
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            </div>
        </div>
    );
}

const Kpi = ({ label, value }) => (
    <div style={{ background: '#fff', borderRadius: 16, padding: '1rem 1.25rem', border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>{label}</div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginTop: 4 }}>{value}</div>
    </div>
);

const card = { background: '#fff', borderRadius: 18, padding: '1.35rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)' };
const subCard = { background: '#f8fafc', borderRadius: 12, padding: '0.95rem 1rem', border: '1px solid #e2e8f0' };
const secTitle = { margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 };
const muted = { fontSize: '0.84rem', color: '#64748b', marginTop: 2 };
const inp = { width: '100%', padding: '0.65rem 0.85rem', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: '0.9rem', boxSizing: 'border-box' };
const topBtn = (bg) => ({ padding: '8px 14px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
const actionBtn = (bg) => ({ padding: '7px 12px', borderRadius: 9, border: 'none', background: bg, color: '#fff', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 });
const alertStyle = (bg, color, border) => ({ background: bg, color, border: `1px solid ${border}`, borderRadius: 12, padding: '0.85rem 1rem', fontSize: '0.88rem', fontWeight: 600 });
