'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, CheckCircle2, Compass, Home, LandPlot, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';
import Hero from '../../components/Hero';
import Breadcrumbs from '../../components/Breadcrumbs';
import CityShowcase from '../../components/CityShowcase';
import { useGlobal } from '../../context/GlobalContext';
import FeaturedDeals from '../../components/FeaturedDeals';
import FeaturedProjects from '../../components/FeaturedProjects';
import NewsSection from '../../components/NewsSection';
import AnswerFirst from '../../components/AnswerFirst';
import FAQ from '../../components/FAQ';
import { FAQS } from '../../content/faqs';
import { buildCityAnswerFirst, citySlug, PHONE, SECONDARY_PHONE } from '../../lib/seo';

export default function CityPageClient({
    cityData,
    initialDeals = [],
    initialProjects = [],
    initialNews = null,
    breadcrumbs = [],
    nearbyCities = [],
}) {
    const router = useRouter();
    const cityName = cityData.name;
    const { setSelectedCity, setShowConsultationModal } = useGlobal();

    useEffect(() => {
        if (cityName) setSelectedCity(cityName);
    }, [cityName, setSelectedCity]);

    const handleSearch = (term) => {
        const params = new URLSearchParams();
        if (term) params.set('q', term);
        params.set('city', cityName);
        router.push(`/search?${params.toString()}`);
    };

    const slug = cityData.slug || citySlug(cityName);
    const cityFaqs = FAQS[slug] || [];
    const hasVerifiedLiveCounts = initialProjects.length > 0 || initialDeals.length > 0;

    return (
        <>
            <Hero onSearch={handleSearch} city={cityName} videos={cityData?.videos} image={cityData?.image} />

            <section className="container" style={{ paddingTop: '1.5rem' }}>
                <Breadcrumbs items={breadcrumbs} tone="light" />
                <AnswerFirst text={buildCityAnswerFirst(cityData, cityData)} />

                {hasVerifiedLiveCounts && (
                    <div
                        style={{
                            maxWidth: '1200px',
                            margin: '0 auto 1.5rem',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                            padding: '1rem 1.5rem',
                            background: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                        }}
                    >
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.95rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                            {initialDeals.length > 0 && (
                                <span>Currently Listed Properties in {cityName}: {initialDeals.length}</span>
                            )}
                            {initialProjects.length > 0 && (
                                <span>Public Projects Listed in {cityName}: {initialProjects.length}</span>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowConsultationModal?.(true)}
                            style={{
                                padding: '0.55rem 1.2rem',
                                borderRadius: '8px',
                                background: 'var(--color-primary)',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                            }}
                        >
                            Request {cityName} Site Visit
                        </button>
                    </div>
                )}
            </section>

            <FeaturedDeals city={cityName} initialData={initialDeals} defaultTab="latest" />
            <FeaturedProjects city={cityName} initialData={initialProjects} />

            <CityShowcase
                city={cityData}
                liveProjectsCount={initialProjects.length}
                liveListingsCount={initialDeals.length}
            />

            <section style={{ padding: '4rem 0', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
                <div className="container">
                    <div style={{ maxWidth: '780px', marginBottom: '2.5rem' }}>
                        <span
                            style={{
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                color: 'var(--color-accent)',
                            }}
                        >
                            Local Real Estate Guide — {cityData.state}
                        </span>
                        <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginTop: '0.4rem', marginBottom: '0.9rem', color: 'var(--color-primary)' }}>
                            Property Segments &amp; Local Market Overview in {cityName}
                        </h2>
                        <p style={{ color: 'var(--color-secondary)', lineHeight: 1.75, fontSize: '1.02rem' }}>
                            {cityData.introduction}
                        </p>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '2.5rem',
                        }}
                    >
                        <article style={{ padding: '1.75rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                                <Home size={20} aria-hidden="true" />
                                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Residential Properties in {cityName}</h3>
                            </div>
                            <p style={{ color: '#475569', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '1rem' }}>
                                {cityData.residentialOverview}
                            </p>
                            <Link
                                href={`/search?city=${encodeURIComponent(cityName)}&category=Residential`}
                                style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.9rem' }}
                            >
                                Browse {cityName} Residential Listings →
                            </Link>
                        </article>

                        <article style={{ padding: '1.75rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                                <Building2 size={20} aria-hidden="true" />
                                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Commercial Properties in {cityName}</h3>
                            </div>
                            <p style={{ color: '#475569', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '1rem' }}>
                                {cityData.commercialOverview}
                            </p>
                            <Link
                                href={`/search?city=${encodeURIComponent(cityName)}&category=Commercial`}
                                style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.9rem' }}
                            >
                                Browse {cityName} Commercial Spaces →
                            </Link>
                        </article>

                        {cityData.agriculturalNote && (
                            <article style={{ padding: '1.75rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                                    <LandPlot size={20} aria-hidden="true" />
                                    <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Agricultural &amp; Periphery Land Advisory</h3>
                                </div>
                                <p style={{ color: '#475569', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '1rem' }}>
                                    {cityData.agriculturalNote}
                                </p>
                                <Link
                                    href={`/search?city=${encodeURIComponent(cityName)}&category=Agricultural`}
                                    style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.9rem' }}
                                >
                                    Check {cityName} Land Listings →
                                </Link>
                            </article>
                        )}
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '2.5rem',
                        }}
                    >
                        <div style={{ padding: '1.75rem', borderRadius: '16px', background: '#0f172a', color: '#f8fafc' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem', color: '#fbbf24' }}>
                                <ShieldCheck size={20} aria-hidden="true" />
                                <h3 style={{ fontSize: '1.1rem', color: '#ffffff', margin: 0 }}>
                                    Buyer Verification Checklist ({cityName})
                                </h3>
                            </div>
                            <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginBottom: '0.9rem' }}>
                                Relevant Authorities: {cityData.authority}
                            </p>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
                                {(cityData.dueDiligenceFocus || []).map((item, idx) => (
                                    <li key={idx} style={{ display: 'flex', gap: '0.55rem', fontSize: '0.92rem', color: '#e2e8f0', lineHeight: 1.55 }}>
                                        <CheckCircle2 size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div style={{ padding: '1.75rem', borderRadius: '16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem', color: 'var(--color-primary)' }}>
                                <MapPin size={20} aria-hidden="true" />
                                <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Key Sectors &amp; Localities in {cityName}</h3>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                {(cityData.keyLocalities || []).map((loc) => (
                                    <Link
                                        key={loc}
                                        href={`/search?city=${encodeURIComponent(cityName)}&q=${encodeURIComponent(loc.split('(')[0].trim())}`}
                                        style={{
                                            padding: '0.4rem 0.85rem',
                                            borderRadius: '9999px',
                                            background: '#ffffff',
                                            border: '1px solid #cbd5e1',
                                            fontSize: '0.86rem',
                                            color: 'var(--color-primary)',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {loc}
                                    </Link>
                                ))}
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowConsultationModal?.(true)}
                                    style={{
                                        padding: '0.65rem 1.25rem',
                                        borderRadius: '8px',
                                        background: 'var(--color-primary)',
                                        color: '#ffffff',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                    }}
                                >
                                    Enquire for {cityName}
                                </button>
                                <Link
                                    href="/locations"
                                    style={{
                                        padding: '0.65rem 1.25rem',
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        background: '#ffffff',
                                        color: 'var(--color-primary)',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                    }}
                                >
                                    <PhoneCall size={15} aria-hidden="true" />
                                    <span>Branches: {PHONE} / {SECONDARY_PHONE}</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {nearbyCities.length > 0 && (
                        <div
                            style={{
                                padding: '1.25rem 1.5rem',
                                borderRadius: '12px',
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                gap: '0.75rem',
                            }}
                        >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-primary)' }}>
                                <Compass size={16} aria-hidden="true" />
                                Nearby Markets &amp; Planning Tools:
                            </span>
                            {nearbyCities.map((near) => (
                                <Link
                                    key={near.slug}
                                    href={`/${near.slug}`}
                                    style={{
                                        padding: '0.35rem 0.85rem',
                                        borderRadius: '9999px',
                                        background: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '0.85rem',
                                        fontWeight: 600,
                                        color: 'var(--color-primary)',
                                    }}
                                >
                                    Properties in {near.name}
                                </Link>
                            ))}
                            <Link href="/maps" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-accent)', marginLeft: 'auto' }}>
                                View Map Explorer →
                            </Link>
                            <Link href="/calculator" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-accent)' }}>
                                EMI Calculator →
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {cityFaqs.length > 0 && (
                <FAQ faqs={cityFaqs} title={`Frequently Asked Questions — Property in ${cityName}`} />
            )}

            <NewsSection city={cityName} initialNews={initialNews} />
        </>
    );
}
