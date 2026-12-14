'use client';

import React from 'react';
import { ExternalLink, Clock, Newspaper } from 'lucide-react';

const NewsCard = ({ news }) => {
    if (!news?.title || !news?.link || !news?.pubDate) return null;

    const isPriority = news.priorityScore >= 100;
    const upperTitle = String(news.title).toUpperCase();

    let tag = 'Real Estate News';
    if (upperTitle.includes('HSVP') || upperTitle.includes('HUDA')) tag = 'HSVP News';
    else if (upperTitle.includes('GMADA')) tag = 'GMADA News';
    else if (upperTitle.includes('PUDA')) tag = 'PUDA News';
    else if (upperTitle.includes('RERA')) tag = 'RERA Update';
    else if (upperTitle.includes('HOME LOAN')) tag = 'Home Loans';

    const parsedDate = new Date(news.pubDate);
    const formattedDate = Number.isFinite(parsedDate.getTime())
        ? parsedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '';

    return (
        <article
            style={{
                backgroundColor: 'white',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid rgba(0,0,0,0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span
                    style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: isPriority ? '#92400e' : 'var(--color-primary)',
                        backgroundColor: isPriority ? '#fef3c7' : 'var(--color-bg-light)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        letterSpacing: '0.5px',
                    }}
                >
                    {tag}
                </span>
                {formattedDate && (
                    <span
                        style={{
                            fontSize: '0.8rem',
                            color: 'var(--color-text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                        }}
                    >
                        <Clock size={12} aria-hidden="true" />
                        {formattedDate}
                    </span>
                )}
            </div>

            <h3
                style={{
                    fontSize: '1.08rem',
                    fontWeight: 700,
                    lineHeight: 1.4,
                    color: 'var(--color-primary)',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flex: 1,
                    margin: 0,
                }}
            >
                {news.title}
            </h3>

            {news.description && (
                <p
                    style={{
                        fontSize: '0.86rem',
                        color: 'var(--color-text-muted)',
                        lineHeight: 1.55,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        margin: 0,
                    }}
                >
                    {news.description}
                </p>
            )}

            <div
                style={{
                    marginTop: 'auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '1rem',
                    borderTop: '1px solid #f1f5f9',
                    gap: '0.5rem',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    <Newspaper size={14} aria-hidden="true" />
                    <span>{news.source}</span>
                </div>
                <a
                    href={news.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        color: 'var(--color-accent)',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Read Article <ExternalLink size={14} aria-hidden="true" />
                </a>
            </div>
        </article>
    );
};

export default NewsCard;
