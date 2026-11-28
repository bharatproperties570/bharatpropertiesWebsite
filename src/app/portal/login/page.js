'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { portalApi } from '../../../services/portalService';

export default function PortalLoginPage() {
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [portalRole, setPortalRole] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('request'); // 'request' | 'verify'
    const [channelInfo, setChannelInfo] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const res = await portalApi.requestOtp(identifier.trim(), portalRole || undefined);
            setChannelInfo(res);
            setPortalRole(res.portalRole || portalRole || 'owner');
            setStep('verify');
        } catch (err) {
            setError(err.message || 'Unable to send OTP. Ensure your mobile/email is registered with Bharat Properties.');
        } finally {
            setBusy(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const res = await portalApi.verifyOtp(identifier.trim(), otp.trim(), portalRole || undefined);
            router.push(res.portalRole === 'tenant' ? '/portal/tenant' : '/portal/owner');
        } catch (err) {
            setError(err.message || 'Invalid or expired OTP.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '7rem 1rem 3rem' }}>
            <div style={{ maxWidth: 460, width: '100%', background: '#fff', borderRadius: 24, padding: '2.25rem', boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem' }}>
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: '#0f172a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <KeyRound size={22} />
                    </div>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Owner & Tenant Portal</h1>
                        <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>OTP sign-in connected live to Bharat Properties CRM</p>
                    </div>
                </div>

                {error && (
                    <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.86rem' }}>
                        {error}
                    </div>
                )}

                {step === 'request' ? (
                    <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={lbl}>Registered Mobile Number or Email</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. 9811112222 or owner@example.com"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                style={inp}
                            />
                        </div>
                        <div>
                            <label style={lbl}>Portal Access As (Optional)</label>
                            <select value={portalRole} onChange={(e) => setPortalRole(e.target.value)} style={inp}>
                                <option value="">Auto-detect Role</option>
                                <option value="owner">Property Owner / Landlord</option>
                                <option value="tenant">Tenant / Applicant</option>
                            </select>
                        </div>
                        <button type="submit" disabled={busy} style={btnPrimary}>
                            {busy ? 'Dispatching OTP...' : 'Send Login OTP'} <ArrowRight size={16} />
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '0.75rem 1rem', fontSize: '0.84rem', color: '#166534' }}>
                            <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                            OTP sent via <strong>{channelInfo?.channelMode === 'sms_whatsapp' ? 'SMS (DLT) + WhatsApp' : 'WhatsApp + Email'}</strong> to <strong>{identifier}</strong>.
                        </div>
                        {Array.isArray(channelInfo?.rolesAvailable) && channelInfo.rolesAvailable.length > 1 && (
                            <div>
                                <label style={lbl}>Sign In Role</label>
                                <select value={portalRole} onChange={(e) => setPortalRole(e.target.value)} style={inp}>
                                    {channelInfo.rolesAvailable.map((r) => (
                                        <option key={r} value={r}>{r === 'owner' ? 'Property Owner' : 'Tenant'}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div>
                            <label style={lbl}>Enter 6-Digit OTP</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                required
                                maxLength={8}
                                placeholder="••••••"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                style={{ ...inp, letterSpacing: '0.35em', fontWeight: 800, textAlign: 'center', fontSize: '1.15rem' }}
                            />
                        </div>
                        <button type="submit" disabled={busy} style={btnPrimary}>
                            {busy ? 'Verifying...' : 'Verify & Open Portal'} <ArrowRight size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={() => { setStep('request'); setOtp(''); }}
                            style={{ background: 'none', border: 'none', color: '#475569', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                        >
                            <RefreshCw size={13} /> Change Mobile / Email or Resend
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

const lbl = { display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: 6 };
const inp = { width: '100%', padding: '0.75rem 0.95rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.95rem', boxSizing: 'border-box' };
const btnPrimary = { width: '100%', padding: '0.9rem', borderRadius: 12, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
