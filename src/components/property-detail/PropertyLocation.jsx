import React from 'react';
import { Map, Navigation2 } from 'lucide-react';

const isPlaceholder = (val) => {
    if (!val || typeof val !== 'string') return true;
    return /^(confidential|unknown|on request|n\/a|na|-+)$/i.test(val.trim());
};

const PropertyLocation = ({ location, unitNumber }) => {
    if (!location) return null;

    const cleanAddress = !isPlaceholder(location.address) ? location.address : '';
    const cleanStreet = !isPlaceholder(location.street) ? location.street : '';
    const cleanLocality = !isPlaceholder(location.locality) ? location.locality : '';
    const cleanCity = !isPlaceholder(location.city) ? location.city : '';
    const cleanZip = !isPlaceholder(location.zip) ? location.zip : '';
    const cleanState = !isPlaceholder(location.state) ? location.state : '';
    const cleanCountry = !isPlaceholder(location.country) ? location.country : 'India';

    const queryParts = [cleanAddress, cleanStreet, cleanLocality, cleanCity, cleanState, cleanZip, cleanCountry].filter(Boolean);
    const mapsUrl = queryParts.length
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryParts.join(', '))}`
        : '';

    return (
        <div className="property-location-container">
            <div style={{ padding: '2.25rem', backgroundColor: '#0F172A', color: '#fff', borderRadius: '28px', boxShadow: '0 20px 25px -5px rgba(15,23,42,0.1)' }}>
                {unitNumber && !isPlaceholder(String(unitNumber)) && (
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1.5rem',
                            paddingBottom: '1.1rem',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                    >
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-gold)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Unit Reference
                        </span>
                        <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fff', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                            {unitNumber}
                        </span>
                    </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.75rem' }}>
                    <Map size={22} style={{ color: 'var(--color-gold)' }} aria-hidden="true" />
                    <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#ffffff' }}>Property Location</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {(cleanAddress || cleanStreet || cleanLocality) && (
                        <div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.65, fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                                Sector / Locality
                            </div>
                            <div style={{ fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 }}>
                                {[cleanAddress, cleanStreet].filter(Boolean).join(' ')}
                                {(cleanAddress || cleanStreet) && cleanLocality ? <br /> : null}
                                {cleanLocality}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: cleanZip ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                        {cleanCity && (
                            <div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.65, fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>City</div>
                                <div style={{ fontWeight: 700 }}>{cleanCity}</div>
                            </div>
                        )}
                        {cleanZip && (
                            <div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.65, fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Postal Code</div>
                                <div style={{ fontWeight: 700 }}>{cleanZip}</div>
                            </div>
                        )}
                    </div>

                    {(cleanState || cleanCountry) && (
                        <div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.65, fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>State / Country</div>
                            <div style={{ fontWeight: 700 }}>{[cleanState, cleanCountry].filter(Boolean).join(', ')}</div>
                        </div>
                    )}
                </div>

                {mapsUrl && (
                    <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            marginTop: '2rem',
                            width: '100%',
                            padding: '13px',
                            backgroundColor: '#fbbf24',
                            color: '#0f172a',
                            borderRadius: '12px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            textDecoration: 'none',
                        }}
                    >
                        <Navigation2 size={16} aria-hidden="true" /> Open Location on Google Maps
                    </a>
                )}
            </div>
        </div>
    );
};

export default PropertyLocation;
