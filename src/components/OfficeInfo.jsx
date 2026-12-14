'use client';

import React from 'react';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';
import LocationsClient from './LocationsClient';
import { BRANCHES } from '../lib/seo';

const OfficeInfo = () => {
    const hq = BRANCHES[0];
    const mohali = BRANCHES[1];

    return (
        <section
            style={{
                padding: '5rem 0',
                background: 'var(--color-bg-light)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <div className="container">
                <div className="reveal" style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                    <span
                        style={{
                            color: 'var(--color-accent)',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.2em',
                            fontSize: '0.9rem',
                            display: 'inline-block',
                            marginBottom: '0.85rem',
                        }}
                    >
                        Our Headquarters &amp; Regional Branch
                    </span>

                    <h2
                        style={{
                            fontSize: 'clamp(2rem, 4vw, 3.25rem)',
                            fontFamily: 'var(--font-heading)',
                            color: 'var(--color-primary)',
                            lineHeight: 1.2,
                            letterSpacing: '-0.03em',
                            maxWidth: '800px',
                            margin: '0 auto',
                        }}
                    >
                        Visit Our Verified <span className="gradient-text">Offices</span>
                    </h2>
                </div>

                <div
                    className="reveal"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                        gap: '3.5rem',
                        alignItems: 'start',
                    }}
                >
                    <div className="hover-lift" style={{ position: 'relative' }}>
                        <LocationsClient />
                        {!hq && null}
                        <div
                            style={{
                                marginTop: '1rem',
                                padding: '1.25rem',
                                borderRadius: '1.25rem',
                                background: '#ffffff',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '1rem',
                            }}
                        >
                            <div>
                                <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                                    Direct Google Maps Links
                                </div>
                                <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                                    Open turn-by-turn directions to either office.
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <a
                                    href={hq.mapUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        padding: '0.5rem 0.95rem',
                                        borderRadius: '8px',
                                        background: 'var(--color-primary)',
                                        color: '#ffffff',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                    }}
                                >
                                    Kurukshetra HQ Map
                                </a>
                                <a
                                    href={mohali.mapUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        padding: '0.5rem 0.95rem',
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        background: '#f8fafc',
                                        color: 'var(--color-primary)',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                    }}
                                >
                                    Mohali Branch Map
                                </a>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {BRANCHES.map((branch, idx) => (
                                <div
                                    key={branch.id}
                                    className="glass-premium hover-lift reveal"
                                    style={{
                                        padding: '2rem',
                                        borderRadius: '1.75rem',
                                        border: '1px solid rgba(255,255,255,0.7)',
                                        display: 'grid',
                                        gridTemplateColumns: 'auto 1fr',
                                        gap: '1.5rem',
                                        alignItems: 'center',
                                    }}
                                >
                                    <div
                                        style={{
                                            background: idx === 0 ? 'var(--grad-premium)' : 'var(--grad-indigo)',
                                            width: '58px',
                                            height: '58px',
                                            borderRadius: '1.1rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            boxShadow: 'var(--shadow-lg)',
                                        }}
                                    >
                                        <MapPin size={26} aria-hidden="true" />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-accent)' }}>
                                            {branch.shortLabel}
                                        </span>
                                        <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-primary)', margin: 0 }}>
                                            {branch.tabLabel}
                                        </h3>
                                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', lineHeight: 1.5, margin: 0 }}>
                                            {branch.street},
                                            <br />
                                            {branch.city}, {branch.region}
                                            {branch.postalCode ? ` ${branch.postalCode}` : ''}
                                        </p>
                                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', marginTop: '0.5rem' }}>
                                            <a
                                                href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}
                                                style={{
                                                    color: 'var(--color-accent)',
                                                    textDecoration: 'none',
                                                    fontSize: '0.96rem',
                                                    fontWeight: 800,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.45rem',
                                                }}
                                            >
                                                <Phone size={16} aria-hidden="true" /> {branch.phone}
                                            </a>
                                            <a
                                                href={branch.mapUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    color: 'var(--color-primary)',
                                                    textDecoration: 'none',
                                                    fontSize: '0.96rem',
                                                    fontWeight: 800,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.45rem',
                                                }}
                                            >
                                                <Navigation size={16} aria-hidden="true" /> Directions
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div
                            className="glass-premium reveal"
                            style={{
                                marginTop: '1.75rem',
                                display: 'inline-flex',
                                gap: '1rem',
                                alignItems: 'center',
                                padding: '0.9rem 1.5rem',
                                borderRadius: '2rem',
                                border: '1px solid rgba(255,255,255,0.4)',
                                boxShadow: 'var(--shadow-md)',
                            }}
                        >
                            <Clock color="var(--color-accent)" size={22} aria-hidden="true" />
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', fontWeight: 500, margin: 0 }}>
                                Call ahead to confirm appointment availability at our Kurukshetra or Mohali office.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default OfficeInfo;
