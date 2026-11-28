import React from 'react';
import Image from 'next/image';
import { MapPin, Bed, Bath, Square, Plus, Heart, Building2 } from 'lucide-react';

const PropertyCard = ({ property, onClick }) => {
    const locationStr = property.location
        ? (typeof property.location === 'object' ? property.location.city || 'Unknown' : property.location)
        : 'Unknown';

    return (
        <div 
            className="hover-lift"
            style={{
                backgroundColor: 'white',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
                transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'pointer',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid rgba(15, 23, 42, 0.05)',
                position: 'relative'
            }}
            onClick={onClick}
        >
            <div style={{ position: 'relative', height: '260px', overflow: 'hidden', aspectRatio: '16/9' }}>
                {property.image ? (
                    <Image
                        src={property.image}
                        alt={`${property.title || 'Property'} in ${locationStr} - Bharat Properties`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        style={{ objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
                        className="property-image-hover"
                        loading="lazy"
                    />
                ) : (
                    <div className="property-image-placeholder" style={{
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        color: '#94a3b8'
                    }}>
                        <Building2 size={48} strokeWidth={1.5} />
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', color: '#64748b' }}>IMAGE COMING SOON</span>
                    </div>
                )}

                {/* Subcategory Badge - Glassmorphism */}
                {property.subCategory && property.subCategory !== 'Property' && (
                    <div style={{
                        position: 'absolute',
                        top: '1rem',
                        left: '1rem',
                        backgroundColor: 'rgba(59, 130, 246, 0.9)',
                        backdropFilter: 'blur(12px)',
                        color: 'white',
                        padding: '0.4rem 1.2rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        zIndex: 2,
                        width: 'fit-content'
                    }}>
                        {property.subCategory}
                    </div>
                )}

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (property.onWishlist) property.onWishlist(property);
                    }}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '4.5rem',
                        backgroundColor: 'white',
                        color: property.isWishlisted ? 'var(--color-accent)' : 'var(--color-text-muted)',
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'var(--shadow-md)',
                        cursor: 'pointer',
                        zIndex: 10,
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    title="Add to Wishlist"
                >
                    <Heart size={20} fill={property.isWishlisted ? 'var(--color-accent)' : 'none'} />
                </button>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (property.onCompare) property.onCompare(property);
                    }}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        backgroundColor: 'white',
                        color: 'var(--color-primary)',
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'var(--shadow-md)',
                        cursor: 'pointer',
                        zIndex: 10,
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(90deg) scale(1.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(0) scale(1)'}
                >
                    <Plus size={20} />
                </button>

                {/* Price Tag - Premium Accent */}
                <div style={{
                    position: 'absolute',
                    bottom: '1rem',
                    right: '1rem',
                    background: 'white',
                    color: 'var(--color-primary)',
                    padding: '0.5rem 1.2rem',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-premium)',
                    zIndex: 2,
                    border: '1px solid rgba(15, 23, 42, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px'
                }}>
                    <span style={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: '1.1' }}>{property.price}</span>
                    {property.pricingNature?.negotiable && (
                        <span style={{ fontSize: '0.55rem', fontWeight: 800, color: 'var(--color-gold)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Negotiable</span>
                    )}
                    {property.pricingNature?.fixed && (
                        <span style={{ fontSize: '0.55rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Fixed</span>
                    )}
                </div>

                {/* Sustainability Score Badge (Future Feature) */}
                <div style={{
                    position: 'absolute',
                    bottom: '1rem',
                    left: '1rem',
                    display: 'flex',
                    gap: '8px'
                }}>
                    <div style={{
                        backgroundColor: 'var(--color-emerald)',
                        color: 'white',
                        padding: '0.3rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}>
                        🌱 A+ Eco
                    </div>
                    {Boolean(property.siteVisitCount && property.siteVisitCount > 0) && (
                        <div style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            color: 'var(--color-primary)',
                            padding: '0.3rem 0.75rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: 'var(--shadow-sm)'
                        }}>
                            👀 {property.siteVisitCount} Site Visits
                        </div>
                    )}
                </div>
            </div>

            <div style={{ padding: '1.75rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', color: 'var(--color-primary)', fontWeight: 700, lineHeight: 1.2 }}>
                        <a href={`/property/${encodeURIComponent(property.slug || property.id)}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {property.title}
                        </a>
                    </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                    <MapPin size={16} />
                    <span>{property.location ? (typeof property.location === 'object' ? property.location.city || 'Unknown' : property.location) : 'Unknown'}</span>
                </div>

                {property.isRental || property.rentalTrust ? (
                    <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {property.rentalTrust?.hasActiveMandate && (
                                <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                                    Verified Mandate
                                </span>
                            )}
                            {property.rentalTrust?.physicalInspectionPassed && (
                                <span style={{ backgroundColor: '#dcfce7', color: '#166534', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                                    Inspected
                                </span>
                            )}
                            {property.rentalTrust?.liveHeartbeatHealthy && (
                                <span style={{ backgroundColor: '#ecfeff', color: '#0e7490', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                                    72h Live Available
                                </span>
                            )}
                        </div>
                        <div style={{ padding: '0.6rem 0.75rem', backgroundColor: 'var(--color-bg-light)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            Deposit: <strong style={{ color: 'var(--color-primary)' }}>₹{Number(property.rentalTrust?.securityDeposit || 0).toLocaleString('en-IN')}</strong>
                            {property.rentalTrust?.preferredTenantType ? ` · Preferred: ${property.rentalTrust.preferredTenantType}` : ''}
                        </div>
                    </div>
                ) : (
                    <div style={{ marginBottom: '1.5rem', padding: '0.75rem', backgroundColor: 'var(--color-bg-light)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: 'var(--color-emerald)', fontWeight: 700 }}>↑ +12%</span>
                        <span style={{ color: 'var(--color-text-muted)' }}>Est. 5-yr growth</span>
                    </div>
                )}

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '1.25rem',
                    marginTop: 'auto',
                    fontSize: '0.9rem',
                    color: 'var(--color-text-main)',
                    fontWeight: 500
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Bed size={18} style={{ color: 'var(--color-text-muted)' }} />
                        <span>{property.beds} <span style={{ opacity: 0.6, fontSize: '0.8rem' }}>BHK</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Bath size={18} style={{ color: 'var(--color-text-muted)' }} />
                        <span>{property.baths} <span style={{ opacity: 0.6, fontSize: '0.8rem' }}>Bath</span></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Square size={18} style={{ color: 'var(--color-text-muted)' }} />
                        <span>
                            {property.sqft} 
                            <span style={{ opacity: 0.6, fontSize: '0.8rem' }}> {property.builtupDetails?.unit || 'Sqft'}</span>
                            {property.sizeLabel && (
                                <span style={{ 
                                    display: 'block', 
                                    fontSize: '0.75rem', 
                                    color: 'var(--color-primary)', 
                                    fontWeight: 700,
                                    marginTop: '2px'
                                }}>
                                    ({property.sizeLabel})
                                </span>
                            )}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertyCard;
