/* global process */

'use client';

import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

const ProjectLocation = ({ address, projectName }) => {
    const cleanParts = [address?.street, address?.locality, address?.city, address?.state, address?.zip, address?.country]
        .filter((v) => v && typeof v === 'string' && !/^(unknown|confidential|n\/a)$/i.test(v.trim()));
    const fullAddress = cleanParts.join(', ') || projectName;
    const hasMapsKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

    // Google Maps URL
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

    return (
        <section style={{ padding: '3rem 0', backgroundColor: '#F9FAFB' }}>
            <div className="container">
                <h2 style={{
                    fontSize: '2rem',
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    marginBottom: '2rem'
                }}>
                    Location & Address
                </h2>

                <style>{`
                    .project-location-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 2rem;
                    }
                    @media (max-width: 768px) {
                        .project-location-grid {
                            grid-template-columns: 1fr;
                        }
                    }
                `}</style>

                <div className="project-location-grid">
                    {/* Address Details */}
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: 'var(--radius-lg)',
                        padding: '2rem',
                        boxShadow: 'var(--shadow-md)',
                        border: '1px solid #e2e8f0'
                    }}>
                        <h3 style={{
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            color: 'var(--color-text-main)',
                            marginBottom: '1.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <MapPin size={24} color="var(--color-primary)" />
                            Project Address
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                    Street
                                </div>
                                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                    {address.street}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                    Locality
                                </div>
                                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                    {address.locality}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                        City
                                    </div>
                                    <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                        {address.city}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                        PIN Code
                                    </div>
                                    <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                        {address.zip}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>
                                    State
                                </div>
                                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                                    {address.state}, {address.country}
                                </div>
                            </div>
                        </div>

                        {/* Get Directions Button */}
                        <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                marginTop: '1.5rem',
                                padding: '0.75rem 1.5rem',
                                backgroundColor: 'var(--color-primary)',
                                color: 'white',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                fontWeight: 600,
                                transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-secondary)'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-primary)'}
                        >
                            <Navigation size={18} />
                            Get Directions
                        </a>
                    </div>

                    {/* Map Placeholder */}
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-md)',
                        border: '1px solid #e2e8f0',
                        height: '400px'
                    }}>
                        {hasMapsKey ? (
                            <iframe
                                title={`${projectName} Location`}
                                src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(fullAddress)}`}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        ) : (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                backgroundColor: '#f1f5f9',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '2rem',
                                textAlign: 'center',
                                gap: '0.85rem'
                            }}>
                                <MapPin size={44} color="var(--color-primary)" aria-hidden="true" />
                                <p style={{ color: '#334155', fontWeight: 700, margin: 0 }}>
                                    {projectName}
                                </p>
                                <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0, maxWidth: '320px' }}>
                                    {fullAddress}
                                </p>
                                <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        padding: '0.7rem 1.25rem',
                                        borderRadius: '10px',
                                        background: 'var(--color-primary)',
                                        color: '#ffffff',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        textDecoration: 'none',
                                    }}
                                >
                                    <Navigation size={16} aria-hidden="true" /> View on Google Maps
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProjectLocation;
