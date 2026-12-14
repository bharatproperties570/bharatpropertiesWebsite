import Link from 'next/link';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import LocationsClient from '../../components/LocationsClient';
import { CITY_DATA } from '../../data/cityData';
import { SEO_DATA } from '../../data/seoData';
import {
    BRANCHES,
    breadcrumbSchema,
    canonicalUrl,
    EMAIL,
    jsonLd,
    organizationGraph,
    SITE_NAME,
    webPageSchema,
} from '../../lib/seo';

const URL = canonicalUrl('/locations');

export const metadata = {
    title: { absolute: SEO_DATA.LOCATIONS.title },
    description: SEO_DATA.LOCATIONS.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.LOCATIONS.title,
        description: SEO_DATA.LOCATIONS.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.LOCATIONS.title,
        description: SEO_DATA.LOCATIONS.description,
    },
};

export default function LocationsPage() {
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Office Locations', path: '/locations' },
    ];

    const schemas = [
        organizationGraph(),
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.LOCATIONS.title,
            description: SEO_DATA.LOCATIONS.description,
            type: 'ContactPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <section style={{ paddingTop: '6.5rem', paddingBottom: '5rem', backgroundColor: '#f8fafc', minHeight: '85vh' }}>
                <div className="container">
                    <Breadcrumbs items={breadcrumbs} tone="light" />
                    <header style={{ maxWidth: '760px', marginBottom: '2.5rem' }}>
                        <span
                            style={{
                                display: 'inline-block',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                color: 'var(--color-accent)',
                                marginBottom: '0.5rem',
                            }}
                        >
                            Offices &amp; Service Coverage
                        </span>
                        <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 2.75rem)', color: 'var(--color-primary)', marginBottom: '0.9rem' }}>
                            Bharat Properties Offices in Kurukshetra &amp; Mohali
                        </h1>
                        <p style={{ color: 'var(--color-secondary)', fontSize: '1.05rem', lineHeight: 1.7 }}>
                            Connect with our real estate advisors in person or by phone across Haryana and the Chandigarh Tricity region.
                        </p>
                    </header>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '2.5rem',
                        }}
                    >
                        {BRANCHES.map((branch) => (
                            <article
                                key={branch.id}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '18px',
                                    padding: '2rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: 'var(--shadow-sm)',
                                }}
                            >
                                <span
                                    style={{
                                        display: 'inline-block',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '9999px',
                                        background: branch.isHeadquarters ? '#0f172a' : '#f1f5f9',
                                        color: branch.isHeadquarters ? '#fbbf24' : '#0f172a',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        marginBottom: '0.9rem',
                                    }}
                                >
                                    {branch.shortLabel}
                                </span>
                                <h2 style={{ fontSize: '1.35rem', color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                                    {branch.name}
                                </h2>
                                <p style={{ display: 'flex', gap: '0.6rem', color: '#475569', marginBottom: '0.75rem', lineHeight: 1.6 }}>
                                    <MapPin size={18} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                                    <span>{branch.displayAddress}</span>
                                </p>
                                <p style={{ display: 'flex', gap: '0.6rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '0.75rem' }}>
                                    <Phone size={18} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                                    <a href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}>{branch.phone}</a>
                                </p>
                                <p style={{ display: 'flex', gap: '0.6rem', color: '#475569', marginBottom: '1.25rem' }}>
                                    <Mail size={18} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <a
                                        href={branch.mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.4rem',
                                            padding: '0.65rem 1.2rem',
                                            borderRadius: '8px',
                                            background: 'var(--color-primary)',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            fontSize: '0.9rem',
                                        }}
                                    >
                                        <span>Open in Google Maps</span>
                                        <ExternalLink size={15} aria-hidden="true" />
                                    </a>
                                    <Link
                                        href={`/${branch.city.toLowerCase()}`}
                                        style={{
                                            padding: '0.65rem 1.2rem',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            background: '#f8fafc',
                                            color: 'var(--color-primary)',
                                            fontWeight: 600,
                                            fontSize: '0.9rem',
                                        }}
                                    >
                                        Browse {branch.city} Properties
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div style={{ marginBottom: '2.5rem' }}>
                        <LocationsClient />
                    </div>

                    <div
                        style={{
                            padding: '1.75rem',
                            borderRadius: '16px',
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                        }}
                    >
                        <h2 style={{ fontSize: '1.2rem', color: 'var(--color-primary)', marginBottom: '0.85rem' }}>
                            Active Service Cities
                        </h2>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                            {CITY_DATA.map((city) => (
                                <Link
                                    key={city.slug}
                                    href={`/${city.slug}`}
                                    style={{
                                        padding: '0.45rem 0.95rem',
                                        borderRadius: '9999px',
                                        background: '#f1f5f9',
                                        color: 'var(--color-primary)',
                                        fontWeight: 600,
                                        fontSize: '0.88rem',
                                    }}
                                >
                                    Properties in {city.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
