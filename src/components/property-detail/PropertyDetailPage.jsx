'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PropertyHeader from './PropertyHeader';
import PropertyOverview from './PropertyOverview';
import PropertyBuiltup from './PropertyBuiltup';
import PropertyCostSheet from './PropertyCostSheet';
import PropertyLocation from './PropertyLocation';
import PropertyMedia from './PropertyMedia';
import SiteVisitForm from '../project-detail/SiteVisitForm';
import NewsSection from '../NewsSection';
import Breadcrumbs from '../Breadcrumbs';
// No static imports anymore
import { fetchListingBySlug } from '../../services/crmService';
import SkeletonLoader from '../SkeletonLoader';
import AnswerFirst from '../AnswerFirst';
import { buildPropertyAnswerFirst, isUnavailableStatus } from '../../lib/seo';

const PropertyDetailPage = ({
    propertyId,
    initialProperty = null,
    breadcrumbs = [],
    unavailable = false,
    cityPath = '',
    cityName = '',
    moreCityListings = [],
    onAddToCompare,
    onBookConsultation,
}) => {
    const [property, setProperty] = useState(initialProperty);
    const [loading, setLoading] = useState(!initialProperty);

    useEffect(() => {
        window.scrollTo(0, 0);
        // Server already supplied the listing (SSR/ISR): skip the client round-trip.
        if (initialProperty) {
            setProperty(initialProperty);
            setLoading(false);
            return;
        }
        const fetchProperty = async () => {
            setLoading(true);
            try {
                // Try CRM only
                const data = await fetchListingBySlug(propertyId);
                if (data) {
                    setProperty(data);
                } else {
                    setProperty(null);
                }
            } catch (error) {
                console.error("Error fetching dynamic property:", error);
                setProperty(null);
            } finally {
                setLoading(false);
            }
        };
        fetchProperty();
    }, [propertyId, initialProperty]);

    if (loading) {
        return <SkeletonLoader type="detail" />;
    }

    if (!property) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', gap: '1rem' }}>
                <div style={{ fontSize: '4rem', fontWeight: 900, color: '#CBD5E1' }}>404</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>Property View Not Found</div>
                <button onClick={() => window.history.back()} style={{ padding: '0.75rem 2rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>Go Back</button>
            </div>
        );
    }

    const isUnavailable = unavailable || isUnavailableStatus(property.status);

    return (
        <div style={{ backgroundColor: '#fff', minHeight: '100vh' }}>
            {/* Full Bleed Header */}
            <PropertyHeader
                property={property}
                onAddToCompare={onAddToCompare}
                onBookConsultation={onBookConsultation}
            />

            <div className="container" style={{ paddingTop: '1.25rem' }}>
                <Breadcrumbs items={breadcrumbs} tone="light" />
                {isUnavailable && (
                    <div
                        role="status"
                        style={{
                            marginBottom: '1rem',
                            padding: '1.1rem 1.4rem',
                            borderRadius: '12px',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#991b1b',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                        }}
                    >
                        <div>
                            <strong>Listing Currently Unavailable ({property.status || 'Closed'})</strong>
                            <p style={{ margin: '0.2rem 0 0', fontSize: '0.92rem' }}>
                                This property record is archived for reference. Browse active listings in {cityName || 'our verified markets'} or request comparable options.
                            </p>
                        </div>
                        <Link
                            href={cityPath || '/search'}
                            style={{
                                padding: '0.55rem 1.1rem',
                                borderRadius: '8px',
                                background: '#991b1b',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                            }}
                        >
                            Explore Active {cityName || ''} Properties
                        </Link>
                    </div>
                )}
            </div>

            <AnswerFirst text={buildPropertyAnswerFirst(property)} />

            <section className="container" style={{ position: 'relative', marginTop: '3rem', paddingBottom: '6rem' }}>
                <div className="property-detail-grid">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
                        {/* Highlights & Technical Specs first */}
                        <PropertyOverview property={property} />

                        {/* Premium Editorial Listing Description Card */}
                        {property.description && (
                            <section style={{
                                padding: '3rem',
                                borderRadius: '36px',
                                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                                border: '1px solid rgba(226, 232, 240, 0.8)',
                                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.03)'
                            }}>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '12px', 
                                    color: '#4f46e5', 
                                    fontWeight: 800, 
                                    fontSize: '0.85rem', 
                                    textTransform: 'uppercase', 
                                    letterSpacing: '0.15em', 
                                    marginBottom: '2rem' 
                                }}>
                                    <span style={{ width: '40px', height: '1.5px', backgroundColor: '#e2e8f0' }}></span>
                                    <span>About This Property</span>
                                    <span style={{ fontWeight: 900, color: '#0F172A' }}>Detailed Overview</span>
                                </div>
                                
                                <div style={{ 
                                    fontSize: '1.1rem', 
                                    color: '#334155', 
                                    lineHeight: '1.8', 
                                    fontWeight: 400,
                                    whiteSpace: 'pre-line' 
                                }}>
                                    {property.description}
                                </div>
                            </section>
                        )}
                        
                        {/* Media Showcase */}
                        {property.media && property.media.length > 0 && (
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--color-primary)', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                                    Visual Tour
                                </div>
                                <PropertyMedia media={property.media} />
                            </section>
                        )}
                        
                        {property.builtupDetails && <PropertyBuiltup builtup={property.builtupDetails} furnishing={property.construction} />}
                        
                        {/* Landed Cost Sheet Dynamic Stamp Duty Calculator */}
                        <PropertyCostSheet property={property} />
                    </div>

                    <aside className="property-detail-sidebar">
                        {property.location && (
                            <div className="glass-card" style={{ padding: '2rem', border: '1px solid #f1f5f9' }}>
                                <PropertyLocation location={property.location} unitNumber={property.unitNo || property.unitNumber} />
                            </div>
                        )}
                        
                        {/* Quick Action Card */}
                        <div style={{ 
                            padding: '2.5rem', 
                            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', 
                            borderRadius: '32px', 
                            color: 'white',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Interest in this property?</h3>
                            <p style={{ opacity: 0.7, marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.5 }}>Our property experts are ready to assist you with a VIP tour and documentation.</p>
                            <button 
                                onClick={() => document.getElementById('visit-form')?.scrollIntoView({ behavior: 'smooth' })}
                                style={{ width: '100%', padding: '1.25rem', background: 'var(--grad-gold)', border: 'none', borderRadius: '16px', color: 'var(--color-primary)', fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s' }}
                                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                            >
                                Schedule VIP Visit
                            </button>
                        </div>
                    </aside>
                </div>

                {/* Conversion Section (Form) */}
                <div id="visit-form" style={{ marginTop: '4rem', padding: '4rem 0', backgroundColor: '#F8FAFC', borderRadius: '32px' }}>
                    <SiteVisitForm 
                        projectName={property.projectName} 
                        block={property.block} 
                        unitNo={property.unitNo || property.unitNumber} 
                        propertyTitle={property.title || property.unitName} 
                    />
                </div>

                {(moreCityListings.length > 0 || cityPath) && (
                    <section style={{ marginTop: '3rem', padding: '2rem', borderRadius: '20px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                            <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--color-primary)' }}>
                                More Active Properties {cityName ? `in ${cityName}` : ''}
                            </h2>
                            <Link href={cityPath || '/search'} style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.92rem' }}>
                                View All {cityName || ''} Listings →
                            </Link>
                        </div>
                        {moreCityListings.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                {moreCityListings.map((item) => (
                                    <Link
                                        key={item.id || item.slug}
                                        href={`/property/${encodeURIComponent(item.slug || item.id)}`}
                                        style={{
                                            padding: '1rem',
                                            borderRadius: '12px',
                                            background: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            display: 'block',
                                        }}
                                    >
                                        <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                                            {item.title || item.unitName || 'Property Listing'}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                            {item.price || 'Contact for Price'}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </section>

            <NewsSection city={property.location?.city} />
        </div>
    );
};

export default PropertyDetailPage;
