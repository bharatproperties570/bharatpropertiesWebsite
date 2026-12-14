import React from 'react';
import Link from 'next/link';
import { Building2, Compass, FileCheck2, ShieldCheck } from 'lucide-react';

const MarketTrends = () => {
    const pillars = [
        {
            icon: <Compass size={26} color="var(--color-gold)" aria-hidden="true" />,
            title: 'Connectivity Corridors',
            tag: 'NH-44 • PR 7 • NH-205A',
            desc: 'Evaluating access along PR 7 Airport Road (Mohali–Zirakpur), GT Road (Kurukshetra), and Madhya Marg Extension (New Chandigarh).',
        },
        {
            icon: <Building2 size={26} color="var(--color-gold)" aria-hidden="true" />,
            title: 'Planned Authority Sectors',
            tag: 'HSVP • GMADA • Estate Office',
            desc: 'Clear comparison between planned government authority plots, gated private promoter townships, and municipal colonies.',
        },
        {
            icon: <ShieldCheck size={26} color="var(--color-gold)" aria-hidden="true" />,
            title: 'RERA & Title Verification',
            tag: 'HRERA • Punjab RERA',
            desc: 'Buyer-focused due diligence covering RERA registration, Jamabandi / Mutation entries, and authority No Dues status before agreement.',
        },
        {
            icon: <FileCheck2 size={26} color="var(--color-gold)" aria-hidden="true" />,
            title: 'Residential & Commercial Clarity',
            tag: 'End-Use & Business',
            desc: 'Matching zoning, road width, utility approvals, and ownership transfer requirements across plots, flats, SCOs, and land.',
        },
    ];

    return (
        <section style={{ padding: 'var(--spacing-lg) 0', backgroundColor: 'var(--color-primary)', color: 'white', overflow: 'hidden' }}>
            <div className="container">
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        flexWrap: 'wrap',
                        marginBottom: '3rem',
                        gap: '2rem',
                    }}
                >
                    <div style={{ maxWidth: '640px' }}>
                        <span
                            style={{
                                color: 'var(--color-gold)',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                            }}
                        >
                            Regional Buyer Fundamentals
                        </span>
                        <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', color: 'white', marginTop: '0.5rem' }}>
                            What Shapes Smart Property Decisions in Tricity &amp; Haryana
                        </h2>
                    </div>
                    <Link
                        href="/blog"
                        style={{
                            padding: '0.85rem 1.5rem',
                            borderRadius: '10px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#fbbf24',
                            fontWeight: 600,
                            fontSize: '0.92rem',
                        }}
                    >
                        Read Buyer Guides →
                    </Link>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1.5rem',
                    }}
                >
                    {pillars.map((item) => (
                        <div
                            key={item.title}
                            style={{
                                padding: '2rem',
                                borderRadius: 'var(--radius-lg)',
                                background: 'rgba(255, 255, 255, 0.04)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.85rem',
                            }}
                        >
                            <div
                                style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '12px',
                                    background: 'rgba(251, 191, 36, 0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {item.icon}
                            </div>
                            <span style={{ color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                {item.tag}
                            </span>
                            <h3 style={{ color: '#ffffff', fontSize: '1.2rem', margin: 0 }}>{item.title}</h3>
                            <p style={{ opacity: 0.82, lineHeight: 1.65, fontSize: '0.92rem', margin: 0 }}>{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default MarketTrends;
