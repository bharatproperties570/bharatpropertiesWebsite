import { notFound } from 'next/navigation';
import { findAllowedCity, CITY_DATA } from '../../data/cityData';
import { SEO_DATA } from '../../data/seoData';
import { FAQS } from '../../content/faqs';
import {
    absoluteUrl,
    canonicalUrl,
    cityPageSchemas,
    isIndexableListing,
    isIndexableProject,
    jsonLd,
    SITE_NAME,
} from '../../lib/seo';
import { fetchFeaturedDeals, fetchFeaturedProjects } from '../../services/crmService';
import { fetchRealEstateNews } from '../../services/NewsService';
import CityPageClient from './CityPageClient';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
    return CITY_DATA.map((c) => ({ cityName: c.slug }));
}

export async function generateMetadata({ params }) {
    const { cityName } = await params;
    const city = findAllowedCity(cityName);
    if (!city) {
        return {
            title: 'City Not Found',
            robots: { index: false, follow: false },
        };
    }

    const seo = SEO_DATA.CITIES?.[city.name];
    const title = seo?.title || `Properties in ${city.name} | Bharat Properties`;
    const description =
        seo?.description ||
        `Explore residential plots, homes, and commercial spaces in ${city.name} (${city.state}) with Bharat Properties.`;
    const path = `/${city.slug}`;
    const url = canonicalUrl(path);
    const ogImage = absoluteUrl(city.image);

    return {
        title: { absolute: title },
        description,
        keywords: seo?.keywords,
        alternates: { canonical: url },
        robots: { index: true, follow: true },
        openGraph: {
            title,
            description,
            url,
            type: 'website',
            locale: 'en_IN',
            siteName: SITE_NAME,
            images: ogImage ? [{ url: ogImage, alt: `Real Estate in ${city.name}` }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ogImage ? [ogImage] : undefined,
        },
    };
}

export default async function CityPage({ params }) {
    const { cityName } = await params;
    const city = findAllowedCity(cityName);
    if (!city) notFound();

    const [dealsRes, projectsRes, newsRes] = await Promise.allSettled([
        fetchFeaturedDeals('latest', city.name),
        fetchFeaturedProjects('All', city.name),
        fetchRealEstateNews(city.name),
    ]);

    const initialDeals = dealsRes.status === 'fulfilled' && Array.isArray(dealsRes.value) ? dealsRes.value : [];
    const initialProjects =
        projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value) ? projectsRes.value : [];
    const initialNews = newsRes.status === 'fulfilled' && Array.isArray(newsRes.value) ? newsRes.value : [];

    const path = `/${city.slug}`;
    const url = canonicalUrl(path);
    const seo = SEO_DATA.CITIES?.[city.name];
    const pageTitle = seo?.title || `Properties in ${city.name} | Bharat Properties`;
    const pageDescription = seo?.description || city.answerFirst;
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: city.name, path },
    ];
    const cityFaqs = FAQS[city.slug] || [];
    const schemas = cityPageSchemas({
        url,
        title: pageTitle,
        description: pageDescription,
        breadcrumbs,
        faqs: cityFaqs,
        projects: initialProjects.filter(isIndexableProject),
        listings: initialDeals.filter(isIndexableListing),
    });

    const nearbyCities = (city.nearbyCities || [])
        .map((slug) => CITY_DATA.find((c) => c.slug === slug))
        .filter(Boolean);

    return (
        <>
            {schemas.map((schema, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
            ))}
            <CityPageClient
                cityData={city}
                initialDeals={initialDeals}
                initialProjects={initialProjects}
                initialNews={initialNews}
                breadcrumbs={breadcrumbs}
                nearbyCities={nearbyCities}
            />
        </>
    );
}
