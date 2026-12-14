import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import HeroSection from '../components/BP_Hero_Final_v4';
import SearchBarOverlay from '../components/SearchBarOverlay';
import AnswerFirst from '../components/AnswerFirst';
import CityGrid from '../components/CityGrid';
import ReviewsSection from '../components/ReviewsSection';
import NewsSection from '../components/NewsSection';
import BlogSection from '../components/BlogSection';
import { AboutSection, ContactSection } from '../components/Sections';
import FeaturedDeals from '../components/FeaturedDeals';
import FeaturedProjects from '../components/FeaturedProjects';
import FAQ from '../components/FAQ';
import { organizationGraph, faqPageSchema, canonicalUrl, jsonLd, SITE_NAME } from '../lib/seo';
import { CITY_DATA } from '../data/cityData';
import { SEO_DATA } from '../data/seoData';
import { FAQS } from '../content/faqs';
import { fetchFeaturedDeals, fetchFeaturedProjects, fetchGoogleReviews } from '../services/crmService';
import { fetchRealEstateNews } from '../services/NewsService';

const OfficeInfo = dynamic(() => import('../components/OfficeInfo'), {
    loading: () => <div style={{ minHeight: '420px', background: '#0f172a' }} />,
});
const MarketTrends = dynamic(() => import('../components/MarketTrends'), {
    loading: () => <div style={{ minHeight: '360px', background: '#f8fafc' }} />,
});

export const revalidate = 300;

export const metadata = {
    title: { absolute: SEO_DATA.HOME.title },
    description: SEO_DATA.HOME.description,
    keywords: SEO_DATA.HOME.keywords,
    alternates: { canonical: canonicalUrl('/') },
    openGraph: {
        title: SEO_DATA.HOME.title,
        description: SEO_DATA.HOME.description,
        url: canonicalUrl('/'),
        siteName: SITE_NAME,
        type: 'website',
        locale: 'en_IN',
    },
};

export default async function HomePage() {
    const [hotDeals, allProjects, googleReviews, newsData] = await Promise.all([
        fetchFeaturedDeals('hot').catch(() => []),
        fetchFeaturedProjects('All').catch(() => []),
        fetchGoogleReviews().catch(() => ({ reviews: [], rating: 0, totalReviews: 0 })),
        fetchRealEstateNews().catch(() => []),
    ]);

    const faqSchema = faqPageSchema(FAQS.homepage);

    return (
        <div id="bp-root-v4-5-definitive-sync">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationGraph()) }} />
            {faqSchema && (
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
            )}

            <HeroSection />
            <SearchBarOverlay />

            <section className="container" style={{ paddingTop: '1.5rem', paddingBottom: '0.5rem' }}>
                <AnswerFirst text="Bharat Properties is a real estate consultancy with offices in Kurukshetra (Shop No 166, Sector 3 Market) and Mohali (PR 7, Airport Road, Sector 82 Industrial Area). We assist homebuyers, business owners, and landowners across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh with residential, commercial, and land transactions backed by pre-purchase record checks." />

                <nav
                    aria-label="Explore Primary Real Estate Markets"
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.6rem',
                        margin: '1rem auto 1.75rem',
                    }}
                >
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                        Primary Markets:
                    </span>
                    {CITY_DATA.map((c) => (
                        <Link
                            key={c.slug}
                            href={`/${c.slug}`}
                            style={{
                                padding: '0.4rem 0.9rem',
                                borderRadius: '9999px',
                                background: '#ffffff',
                                border: '1px solid #e2e8f0',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                color: 'var(--color-primary)',
                            }}
                        >
                            Properties in {c.name}
                        </Link>
                    ))}
                    <Link
                        href="/maps"
                        style={{
                            padding: '0.4rem 0.9rem',
                            borderRadius: '9999px',
                            background: 'var(--color-primary)',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: '#ffffff',
                        }}
                    >
                        Interactive Sector Maps
                    </Link>
                </nav>
            </section>

            <FeaturedDeals initialData={hotDeals} />
            <FeaturedProjects initialData={allProjects} />

            <div id="cities">
                <CityGrid />
            </div>

            <ReviewsSection initialData={googleReviews} />
            <OfficeInfo />
            <MarketTrends />
            <AboutSection />
            <BlogSection />
            <NewsSection initialNews={newsData} />
            <FAQ
                faqs={FAQS.homepage}
                title="Real Estate Answers & Buyer Questions"
                subtitle="Clear, practical answers covering Kurukshetra, Mohali, Haryana, Punjab, commercial search, and document verification."
            />
            <ContactSection />
        </div>
    );
}
