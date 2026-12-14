'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, Landmark } from 'lucide-react';
import NewsCard from './NewsCard';
import { fetchRealEstateNews, getOfficialAuthorityResources } from '../services/NewsService';

const NewsSection = ({ city = null, initialNews = null }) => {
    const initialValid = Array.isArray(initialNews)
        ? initialNews.filter((item) => item?.title && item?.link && item?.pubDate && item?.source)
        : [];
    const [news, setNews] = useState(initialValid);
    const [loading, setLoading] = useState(initialNews === null);
    const [fetchFailed, setFetchFailed] = useState(false);

    useEffect(() => {
        if (initialNews !== null) return;
        let isMounted = true;
        const loadNews = async () => {
            try {
                setLoading(true);
                setFetchFailed(false);
                const data = await fetchRealEstateNews(city);
                if (isMounted) {
                    setNews(Array.isArray(data) ? data : []);
                    setLoading(false);
                }
            } catch {
                if (isMounted) {
                    setNews([]);
                    setFetchFailed(true);
                    setLoading(false);
                }
            }
        };
        loadNews();
        return () => {
            isMounted = false;
        };
    }, [city, initialNews]);

    const portals = getOfficialAuthorityResources();

    return (
        <section style={{ padding: 'var(--spacing-lg) 0', backgroundColor: 'var(--color-bg-white)' }}>
            <div className="container reveal">
                <div style={{ marginBottom: '2.5rem' }}>
                    <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                        {city ? `Real Estate News: ${city}` : 'Regional Real Estate News'}
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.02rem' }}>
                        Verified external articles covering Haryana, Punjab, Chandigarh, and housing finance updates.
                    </p>
                </div>

                {loading ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-lg)' }}>
                        <RefreshCw className="animate-spin" size={34} style={{ margin: '0 auto 0.85rem', display: 'block' }} />
                        <p style={{ margin: 0 }}>Checking verified news feeds...</p>
                    </div>
                ) : fetchFailed || news.length === 0 ? (
                    <div
                        role="status"
                        style={{
                            padding: '2.25rem 1.5rem',
                            textAlign: 'center',
                            color: 'var(--color-secondary)',
                            backgroundColor: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: 'var(--radius-lg)',
                        }}
                    >
                        <p style={{ margin: 0, fontWeight: 600 }}>
                            No verified live news articles are currently available{city ? ` for ${city}` : ''}.
                        </p>
                        <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                            Use the official government portals below to check direct statutory notices and planning updates.
                        </p>
                    </div>
                ) : (
                    <div className="ticker-wrapper" style={{ overflow: 'hidden', padding: '0.5rem 0', position: 'relative' }}>
                        <div
                            className="ticker-track"
                            style={{
                                display: 'flex',
                                gap: '1.5rem',
                                animation: 'ticker 45s linear infinite',
                                width: 'fit-content',
                            }}
                        >
                            {[...news, ...news].map((item, index) => (
                                <div key={`${item.link}-${index}`} style={{ flex: '0 0 340px' }}>
                                    <NewsCard news={item} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Clearly Separated Official Government Portals */}
                <div
                    style={{
                        marginTop: '3rem',
                        padding: '2rem',
                        borderRadius: '18px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', color: 'var(--color-primary)' }}>
                        <Landmark size={20} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
                            Official Government &amp; Authority Portals
                        </h3>
                    </div>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        Static external reference portals for independent verification (not live news announcements):
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                        {portals.map((portal) => (
                            <a
                                key={portal.id}
                                href={portal.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    padding: '1.15rem 1.25rem',
                                    borderRadius: '12px',
                                    backgroundColor: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.4rem',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong style={{ fontSize: '0.96rem', color: 'var(--color-primary)' }}>{portal.title}</strong>
                                    <ExternalLink size={14} style={{ color: 'var(--color-accent)', flexShrink: 0 }} aria-hidden="true" />
                                </div>
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-accent)' }}>{portal.region}</span>
                                <p style={{ fontSize: '0.84rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>{portal.description}</p>
                            </a>
                        ))}
                    </div>
                </div>

                <style jsx>{`
                    @keyframes spin {
                        from {
                            transform: rotate(0deg);
                        }
                        to {
                            transform: rotate(360deg);
                        }
                    }
                    .animate-spin {
                        animation: spin 1.5s linear infinite;
                    }
                    @keyframes ticker {
                        0% {
                            transform: translateX(0);
                        }
                        100% {
                            transform: translateX(calc(-50% - 0.75rem));
                        }
                    }
                    .ticker-wrapper:hover .ticker-track {
                        animation-play-state: paused;
                    }
                    .ticker-track {
                        will-change: transform;
                    }
                `}</style>
            </div>
        </section>
    );
};

export default NewsSection;
