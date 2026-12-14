import Link from 'next/link';
import { CITY_DATA } from '../data/cityData';

export const metadata = {
    title: 'Page Not Found | Bharat Properties',
    robots: { index: false, follow: false },
};

export default function NotFound() {
    return (
        <section
            style={{
                minHeight: '72vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '7rem 1.5rem 4rem',
                background: 'var(--color-bg-light)',
            }}
        >
            <div
                style={{
                    maxWidth: '720px',
                    width: '100%',
                    background: '#ffffff',
                    borderRadius: 'var(--radius-lg)',
                    padding: '3rem 2rem',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid #e2e8f0',
                    textAlign: 'center',
                }}
            >
                <span
                    style={{
                        display: 'inline-block',
                        padding: '0.35rem 0.9rem',
                        borderRadius: '9999px',
                        background: 'rgba(15, 23, 42, 0.08)',
                        color: 'var(--color-primary)',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        marginBottom: '1rem',
                    }}
                >
                    404 — Page Not Available
                </span>
                <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', marginBottom: '0.85rem', color: 'var(--color-primary)' }}>
                    This Page or Listing Could Not Be Found
                </h1>
                <p style={{ color: 'var(--color-text-muted)', maxWidth: '54ch', margin: '0 auto 2rem', lineHeight: 1.7 }}>
                    The page or property link may have moved, expired, or been unpublished. Explore our active service markets or search live listings below.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginBottom: '2.25rem' }}>
                    <Link
                        href="/"
                        style={{
                            padding: '0.75rem 1.4rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--color-primary)',
                            color: '#ffffff',
                            fontWeight: 600,
                        }}
                    >
                        Back to Homepage
                    </Link>
                    <Link
                        href="/search"
                        style={{
                            padding: '0.75rem 1.4rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #cbd5e1',
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                            background: '#f8fafc',
                        }}
                    >
                        Search Properties
                    </Link>
                    <Link
                        href="/locations"
                        style={{
                            padding: '0.75rem 1.4rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #cbd5e1',
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                            background: '#f8fafc',
                        }}
                    >
                        Visit Our Offices
                    </Link>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.85rem', color: 'var(--color-secondary)' }}>
                        Explore Verified Real Estate Markets
                    </h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
                        {CITY_DATA.map((city) => (
                            <Link
                                key={city.slug}
                                href={`/${city.slug}`}
                                style={{
                                    padding: '0.45rem 0.9rem',
                                    borderRadius: '9999px',
                                    background: '#f1f5f9',
                                    color: 'var(--color-primary)',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                }}
                            >
                                {city.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
