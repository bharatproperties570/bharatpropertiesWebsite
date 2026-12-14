import React from 'react';
import Link from 'next/link';
import { Map, Download } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import { SEO_DATA } from '../../data/seoData';
import { CITY_DATA } from '../../data/cityData';
import { breadcrumbSchema, canonicalUrl, jsonLd, SITE_NAME, webPageSchema } from '../../lib/seo';

const URL = canonicalUrl('/maps');

export const metadata = {
    title: { absolute: SEO_DATA.MAPS.title },
    description: SEO_DATA.MAPS.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.MAPS.title,
        description: SEO_DATA.MAPS.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.MAPS.title,
        description: SEO_DATA.MAPS.description,
    },
};

export default function MapsPage() {
    const maps = [
        {
            id: 1,
            title: 'HUDA Sector Map Book — Kurukshetra',
            description:
                'Comprehensive downloadable reference map book for HSVP (HUDA) residential and commercial sectors in Kurukshetra showing sector numbering, road layouts, and plot orientations.',
            fileUrl: '/Huda_Map_Book_KKR.pdf',
            cityLink: '/kurukshetra',
            cityName: 'Kurukshetra',
        },
    ];

    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Sector Maps', path: '/maps' },
    ];

    const schemas = [
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.MAPS.title,
            description: SEO_DATA.MAPS.description,
            type: 'CollectionPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <div style={{ minHeight: '80vh', padding: '6.5rem 1.5rem 4.5rem', backgroundColor: '#f8fafc' }}>
                <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <Breadcrumbs items={breadcrumbs} tone="light" />
                    <div style={{ textAlign: 'center', marginBottom: '3.25rem' }}>
                        <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 2.65rem)', color: 'var(--color-primary)', marginBottom: '0.9rem' }}>
                            Sector Layouts &amp; Map Downloads
                        </h1>
                        <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', maxWidth: '640px', margin: '0 auto', lineHeight: 1.7 }}>
                            Review official HSVP/sector layout references before visiting a site. Always cross-verify latest demarcation and allotment details with local development authorities.
                        </p>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                            gap: '2rem',
                            marginBottom: '3rem',
                        }}
                    >
                        {maps.map((map) => (
                            <article
                                key={map.id}
                                style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '16px',
                                    padding: '2rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: 'var(--shadow-sm)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    height: '100%',
                                }}
                            >
                                <div
                                    style={{
                                        backgroundColor: 'var(--color-primary)',
                                        width: '50px',
                                        height: '50px',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '1.25rem',
                                        color: '#fbbf24',
                                    }}
                                >
                                    <Map size={24} aria-hidden="true" />
                                </div>

                                <h2 style={{ fontSize: '1.25rem', color: 'var(--color-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>
                                    {map.title}
                                </h2>

                                <p style={{ color: '#475569', flexGrow: 1, marginBottom: '1.5rem', lineHeight: 1.65 }}>
                                    {map.description}
                                </p>

                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        borderTop: '1px solid #e2e8f0',
                                        paddingTop: '1.25rem',
                                        gap: '1rem',
                                    }}
                                >
                                    <Link
                                        href={map.cityLink}
                                        style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-primary)' }}
                                    >
                                        Explore {map.cityName} →
                                    </Link>
                                    <a
                                        href={map.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.45rem',
                                            color: 'var(--color-accent)',
                                            fontWeight: 700,
                                            fontSize: '0.92rem',
                                        }}
                                    >
                                        <Download size={17} aria-hidden="true" />
                                        Download PDF
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div
                        style={{
                            padding: '1.5rem',
                            borderRadius: '14px',
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '0.6rem',
                        }}
                    >
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-primary)' }}>
                            Browse Active Cities:
                        </span>
                        {CITY_DATA.map((city) => (
                            <Link
                                key={city.slug}
                                href={`/${city.slug}`}
                                style={{
                                    padding: '0.35rem 0.85rem',
                                    borderRadius: '9999px',
                                    background: '#f1f5f9',
                                    color: 'var(--color-primary)',
                                    fontSize: '0.86rem',
                                    fontWeight: 600,
                                }}
                            >
                                {city.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
