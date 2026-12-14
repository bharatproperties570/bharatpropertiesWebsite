import Link from 'next/link';
import Image from 'next/image';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { BLOG_DATA } from '../../data/blogData';
import { SEO_DATA } from '../../data/seoData';
import { CITY_DATA } from '../../data/cityData';
import Breadcrumbs from '../../components/Breadcrumbs';
import { breadcrumbSchema, canonicalUrl, jsonLd, SITE_NAME, webPageSchema } from '../../lib/seo';

const URL = canonicalUrl('/blog');

export const metadata = {
    title: { absolute: SEO_DATA.BLOG.title },
    description: SEO_DATA.BLOG.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.BLOG.title,
        description: SEO_DATA.BLOG.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.BLOG.title,
        description: SEO_DATA.BLOG.description,
    },
};

export default function BlogPage() {
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Real Estate Guides', path: '/blog' },
    ];

    const schemas = [
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.BLOG.title,
            description: SEO_DATA.BLOG.description,
            type: 'CollectionPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <div style={{ paddingTop: '6.5rem', paddingBottom: '5rem', backgroundColor: '#f8fafc', minHeight: '85vh' }}>
                <div className="container">
                    <Breadcrumbs items={breadcrumbs} tone="light" />
                    <header style={{ maxWidth: '720px', marginBottom: '3rem' }}>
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
                            Buyer Education &amp; Market Guides
                        </span>
                        <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 2.75rem)', color: 'var(--color-primary)', marginBottom: '0.9rem' }}>
                            Real Estate Insights &amp; Due-Diligence Guides
                        </h1>
                        <p style={{ fontSize: '1.05rem', color: 'var(--color-secondary)', lineHeight: 1.7 }}>
                            Practical articles covering Haryana and Punjab property verification, Kurukshetra and Mohali corridors, residential vs commercial considerations, and home-buying checklists.
                        </p>
                    </header>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '2rem',
                            marginBottom: '3.5rem',
                        }}
                    >
                        {BLOG_DATA.map((post) => (
                            <article
                                key={post.slug}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: 'var(--shadow-sm)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <Link href={`/blog/${post.slug}`} style={{ position: 'relative', height: '210px', display: 'block' }}>
                                    <Image
                                        src={post.image}
                                        alt={post.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        style={{ objectFit: 'cover' }}
                                    />
                                </Link>
                                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--color-accent)' }}>{post.category}</span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                            <Calendar size={13} aria-hidden="true" />
                                            {post.date}
                                        </span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                            <User size={13} aria-hidden="true" />
                                            {post.author}
                                        </span>
                                    </div>
                                    <h2 style={{ fontSize: '1.25rem', lineHeight: 1.35, marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                    </h2>
                                    <p style={{ color: '#475569', fontSize: '0.94rem', lineHeight: 1.65, flexGrow: 1, marginBottom: '1.25rem' }}>
                                        {post.excerpt}
                                    </p>
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontWeight: 700,
                                            color: 'var(--color-primary)',
                                            fontSize: '0.92rem',
                                        }}
                                    >
                                        Read Full Guide <ArrowRight size={15} aria-hidden="true" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div style={{ padding: '1.5rem', borderRadius: '14px', background: '#ffffff', border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-primary)' }}>Explore City Market Pages:</span>
                        {CITY_DATA.map((c) => (
                            <Link
                                key={c.slug}
                                href={`/${c.slug}`}
                                style={{
                                    padding: '0.35rem 0.85rem',
                                    borderRadius: '9999px',
                                    background: '#f1f5f9',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: 'var(--color-primary)',
                                }}
                            >
                                {c.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
