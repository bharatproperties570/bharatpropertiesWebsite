import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, CheckCircle2, User } from 'lucide-react';
import { BLOG_DATA, findBlogBySlug } from '../../../data/blogData';
import { CITY_DATA } from '../../../data/cityData';
import Breadcrumbs from '../../../components/Breadcrumbs';
import {
    absoluteUrl,
    articleSchema,
    breadcrumbSchema,
    canonicalUrl,
    cleanText,
    jsonLd,
    SITE_NAME,
    webPageSchema,
} from '../../../lib/seo';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
    return BLOG_DATA.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const article = findBlogBySlug(decodeURIComponent(slug));
    if (!article) {
        return {
            title: 'Article Not Found',
            robots: { index: false, follow: false },
        };
    }

    const title = `${cleanText(article.title)} | Bharat Properties`;
    const description = cleanText(article.excerpt, 158);
    const path = `/blog/${article.slug}`;
    const url = canonicalUrl(path);
    const image = absoluteUrl(article.image);

    return {
        title: { absolute: title },
        description,
        alternates: { canonical: url },
        robots: { index: true, follow: true },
        openGraph: {
            title,
            description,
            url,
            type: 'article',
            locale: 'en_IN',
            siteName: SITE_NAME,
            publishedTime: article.date ? new Date(article.date).toISOString() : undefined,
            authors: [article.author || SITE_NAME],
            images: image ? [{ url: image, alt: article.title }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: image ? [image] : undefined,
        },
    };
}

export default async function BlogArticlePage({ params }) {
    const { slug } = await params;
    const rawSlug = decodeURIComponent(slug);
    const article = findBlogBySlug(rawSlug);
    if (!article) notFound();

    if (rawSlug !== article.slug) {
        permanentRedirect(`/blog/${article.slug}`);
    }

    const path = `/blog/${article.slug}`;
    const url = canonicalUrl(path);
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Real Estate Guides', path: '/blog' },
        { name: article.title, path },
    ];

    const schemas = [
        articleSchema(article, url),
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url,
            title: article.title,
            description: article.excerpt,
            type: 'WebPage',
        }),
    ].filter(Boolean);

    const relatedPosts = BLOG_DATA.filter((b) => b.slug !== article.slug).slice(0, 2);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <article style={{ paddingTop: '6.5rem', paddingBottom: '5rem', backgroundColor: '#ffffff', minHeight: '85vh' }}>
                <div className="container" style={{ maxWidth: '860px' }}>
                    <Breadcrumbs items={breadcrumbs} tone="light" />

                    <Link
                        href="/blog"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            color: 'var(--color-accent)',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            marginBottom: '1.25rem',
                        }}
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                        Back to All Guides
                    </Link>

                    <header style={{ marginBottom: '2rem' }}>
                        <span
                            style={{
                                display: 'inline-block',
                                padding: '0.3rem 0.8rem',
                                borderRadius: '9999px',
                                background: '#f1f5f9',
                                color: 'var(--color-primary)',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                marginBottom: '0.9rem',
                            }}
                        >
                            {article.category}
                        </span>
                        <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.65rem)', color: 'var(--color-primary)', lineHeight: 1.2, marginBottom: '1rem' }}>
                            {article.title}
                        </h1>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <User size={15} aria-hidden="true" />
                                {article.author}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Calendar size={15} aria-hidden="true" />
                                {article.date}
                            </span>
                        </div>
                    </header>

                    <div
                        style={{
                            position: 'relative',
                            height: 'clamp(240px, 40vw, 400px)',
                            width: '100%',
                            borderRadius: '18px',
                            overflow: 'hidden',
                            marginBottom: '2.5rem',
                        }}
                    >
                        <Image
                            src={article.image}
                            alt={article.title}
                            fill
                            priority
                            sizes="(max-width: 900px) 100vw, 860px"
                            style={{ objectFit: 'cover' }}
                        />
                    </div>

                    <div style={{ padding: '1.35rem 1.6rem', borderRadius: '14px', background: '#f8fafc', borderLeft: '4px solid var(--color-gold)', marginBottom: '2.5rem' }}>
                        <strong style={{ display: 'block', marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                            Key Summary
                        </strong>
                        <p style={{ margin: 0, color: '#334155', lineHeight: 1.7 }}>{article.excerpt}</p>
                    </div>

                    <div style={{ display: 'grid', gap: '2rem', marginBottom: '3rem' }}>
                        {(article.sections || []).map((section, idx) => (
                            <section key={idx}>
                                <h2 style={{ fontSize: '1.45rem', color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                                    {section.heading}
                                </h2>
                                {(section.paragraphs || []).map((para, pIdx) => (
                                    <p key={pIdx} style={{ color: '#334155', lineHeight: 1.8, marginBottom: '0.85rem', fontSize: '1.02rem' }}>
                                        {para}
                                    </p>
                                ))}
                                {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0 0', display: 'grid', gap: '0.65rem' }}>
                                        {section.bullets.map((bullet, bIdx) => (
                                            <li key={bIdx} style={{ display: 'flex', gap: '0.6rem', color: '#334155', lineHeight: 1.65 }}>
                                                <CheckCircle2 size={17} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '4px' }} aria-hidden="true" />
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>

                    <aside style={{ padding: '1.75rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem', color: 'var(--color-primary)' }}>
                            Explore Properties in Covered Cities
                        </h2>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                            {CITY_DATA.map((city) => (
                                <Link
                                    key={city.slug}
                                    href={`/${city.slug}`}
                                    style={{
                                        padding: '0.35rem 0.85rem',
                                        borderRadius: '9999px',
                                        background: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        color: 'var(--color-primary)',
                                    }}
                                >
                                    {city.name}
                                </Link>
                            ))}
                        </div>
                        {relatedPosts.length > 0 && (
                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                                <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--color-secondary)' }}>
                                    Related Guides:
                                </strong>
                                <div style={{ display: 'grid', gap: '0.45rem' }}>
                                    {relatedPosts.map((rel) => (
                                        <Link key={rel.slug} href={`/blog/${rel.slug}`} style={{ color: 'var(--color-accent)', fontWeight: 600, fontSize: '0.93rem' }}>
                                            {rel.title} →
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </article>
        </>
    );
}
