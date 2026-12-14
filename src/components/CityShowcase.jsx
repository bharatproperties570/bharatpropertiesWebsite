import React from 'react';
import Image from 'next/image';

export default function CityShowcase({ city, liveProjectsCount = 0, liveListingsCount = 0 }) {
    if (!city) return null;

    const totalLive = Number(liveProjectsCount || 0) + Number(liveListingsCount || 0);

    return (
        <section style={{ padding: '5rem 0', backgroundColor: '#F8FAFC' }}>
            <div
                className="container"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '3.5rem',
                    alignItems: 'center',
                }}
            >
                <div style={{ position: 'relative' }}>
                    <div
                        style={{
                            position: 'relative',
                            height: '440px',
                            width: '100%',
                            borderRadius: '24px',
                            overflow: 'hidden',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                        }}
                    >
                        <Image
                            src={city.image}
                            alt={`${city.name} real estate landscape`}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            style={{ objectFit: 'cover' }}
                        />
                    </div>
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '24px',
                            right: '16px',
                            backgroundColor: '#ffffff',
                            padding: '1rem 1.4rem',
                            borderRadius: '14px',
                            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                            border: '1px solid #e2e8f0',
                        }}
                    >
                        {totalLive > 0 ? (
                            <>
                                <div style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.35rem' }}>
                                    {totalLive} Live
                                </div>
                                <div style={{ color: '#64748B', fontSize: '0.84rem' }}>
                                    Published Listings &amp; Projects
                                </div>
                            </>
                        ) : (
                            <>
                                <div style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.05rem' }}>
                                    {city.state} Market
                                </div>
                                <div style={{ color: '#64748B', fontSize: '0.82rem' }}>
                                    Guided Site Visits Available
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div>
                    <span
                        style={{
                            color: 'var(--color-accent)',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            fontSize: '0.82rem',
                            marginBottom: '0.75rem',
                            display: 'block',
                        }}
                    >
                        {city.state} Real Estate Advisory
                    </span>
                    <h2
                        style={{
                            fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)',
                            fontWeight: 800,
                            marginBottom: '1.25rem',
                            color: '#0F172A',
                            lineHeight: 1.2,
                        }}
                    >
                        Buying &amp; Investing in{' '}
                        <span style={{ color: 'var(--color-primary)' }}>{city.name}</span>
                    </h2>
                    <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: 1.75, marginBottom: '1.75rem' }}>
                        {city.introduction || city.description}
                    </p>
                    <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#334155', fontWeight: 600, fontSize: '0.94rem' }}>
                            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-accent)', borderRadius: '50%' }} />
                            On-Ground Site Visits
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#334155', fontWeight: 600, fontSize: '0.94rem' }}>
                            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-accent)', borderRadius: '50%' }} />
                            Documentation &amp; Record Checks
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#334155', fontWeight: 600, fontSize: '0.94rem' }}>
                            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-accent)', borderRadius: '50%' }} />
                            Local Branch Support
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
