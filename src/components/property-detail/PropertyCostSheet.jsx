'use client';

import React, { useState } from 'react';
import { Calculator, CheckCircle, Scale, ShieldCheck, Landmark } from 'lucide-react';

const formatCurrency = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹ 0';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(val);
};

const PropertyCostSheet = ({ property }) => {
    const [gender, setGender] = useState('male');

    if (!property || !property.rawPrice || property.priceOnRequest) return null;

    const rawPrice = Number(property.rawPrice);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) return null;

    const collectorRate = Number(property.collectorRate || 0);
    const collectorRateUnit = property.collectorRateUnit || 'Sq Yard';
    const collectorValue = Number(property.collectorValue || 0);

    // Illustrative state stamp-duty slab options
    let stampDutyPercent = 7;
    if (gender === 'female') stampDutyPercent = 5;
    else if (gender === 'joint') stampDutyPercent = 6;

    const registrationPercent = 1;
    const legalCharges = 15000;

    const stampDutyAmount = Math.round(rawPrice * (stampDutyPercent / 100));
    const registrationAmount = Math.round(rawPrice * (registrationPercent / 100));
    const totalEstimatedGovtCharges = stampDutyAmount + registrationAmount + legalCharges;
    const estimatedTotal = rawPrice + totalEstimatedGovtCharges;

    return (
        <section style={{ marginTop: '4rem' }}>
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: 'var(--color-primary)',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.15em',
                    marginBottom: '2rem',
                }}
            >
                <span style={{ width: '40px', height: '1px', backgroundColor: 'var(--color-gold)' }} />
                Illustrative Cost Breakdown &amp; Stamp Duty Estimate
            </div>

            <div
                className="glass-card"
                style={{ backgroundColor: '#fff', borderRadius: '28px', border: '1px solid #e2e8f0', overflow: 'hidden' }}
            >
                <div
                    style={{
                        padding: '2rem',
                        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                        color: 'white',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '14px', color: '#fbbf24' }}>
                            <Calculator size={24} aria-hidden="true" />
                        </div>
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>Estimated Registration Breakdown</div>
                            <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                                Select buyer ownership category to estimate stamp duty on the full listed consideration
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            padding: '6px 14px',
                            background: 'rgba(34, 197, 94, 0.15)',
                            borderRadius: '20px',
                            border: '1px solid rgba(34, 197, 94, 0.35)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}
                    >
                        <ShieldCheck size={14} style={{ color: '#4ade80' }} aria-hidden="true" />
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4ade80', textTransform: 'uppercase' }}>
                            Standard Registered Value
                        </span>
                    </div>
                </div>

                <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                            Ownership Registration Category
                        </label>
                        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                            {[
                                { id: 'male', label: 'Male Owner (7% Illustrative)' },
                                { id: 'joint', label: 'Joint Owner (6% Illustrative)' },
                                { id: 'female', label: 'Female Owner (5% Illustrative)' },
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setGender(opt.id)}
                                    style={{
                                        padding: '0.65rem 1.1rem',
                                        borderRadius: '10px',
                                        border: '1px solid',
                                        borderColor: gender === opt.id ? 'var(--color-primary)' : '#cbd5e1',
                                        background: gender === opt.id ? 'var(--color-primary)' : '#f8fafc',
                                        color: gender === opt.id ? '#ffffff' : '#334155',
                                        fontWeight: 600,
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem' }}>
                        <div style={{ padding: '16px 20px', border: '1px solid #e2e8f0', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#334155' }}>Listed Base Price</span>
                            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>{formatCurrency(rawPrice)}</span>
                        </div>

                        {collectorValue > 0 && (
                            <div style={{ padding: '14px 20px', background: '#f8fafc', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem', color: '#475569' }}>
                                <span>
                                    Notified Collector / Circle Reference {collectorRate > 0 ? `(₹${collectorRate.toLocaleString('en-IN')} / ${collectorRateUnit})` : ''}
                                </span>
                                <strong style={{ color: '#0F172A' }}>{formatCurrency(collectorValue)}</strong>
                            </div>
                        )}

                        <div style={{ border: '1px solid #e2e8f0', borderRadius: '18px', overflow: 'hidden' }}>
                            <div style={{ padding: '14px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Landmark size={14} aria-hidden="true" /> Estimated Government &amp; Legal Dues
                                </span>
                                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>{formatCurrency(totalEstimatedGovtCharges)}</span>
                            </div>
                            <div style={{ padding: '18px 20px', display: 'grid', gap: '10px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Illustrative Stamp Duty ({stampDutyPercent}%)</span>
                                    <span style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 700 }}>{formatCurrency(stampDutyAmount)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Registration Estimate ({registrationPercent}%)</span>
                                    <span style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 700 }}>{formatCurrency(registrationAmount)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        Estimated Drafting &amp; Legal Documentation <Scale size={12} aria-hidden="true" />
                                    </span>
                                    <span style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 700 }}>{formatCurrency(legalCharges)}</span>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                padding: '20px 24px',
                                background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                                borderRadius: '20px',
                                color: 'white',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '1rem',
                            }}
                        >
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                                    Illustrative Total (Excl. Brokerage / Taxes)
                                </div>
                                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
                                    Brokerage, GST (if applicable), and society charges vary by transaction
                                </div>
                            </div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fbbf24' }}>
                                {formatCurrency(estimatedTotal)}
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                        <CheckCircle size={14} style={{ color: '#10b981' }} aria-hidden="true" />
                        <span style={{ fontSize: '0.78rem', color: '#64748b', textAlign: 'center' }}>
                            Illustrative estimate only. Confirm exact state stamp duty slabs, collector rates, and applicable charges at your local sub-registrar tehsil office prior to execution.
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PropertyCostSheet;
