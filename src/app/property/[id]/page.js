import { notFound, permanentRedirect } from 'next/navigation';
import { getListing } from '../../../lib/data';
import { findAllowedCity } from '../../../data/cityData';
import { fetchFeaturedDeals } from '../../../services/crmService';
import {
    absoluteUrl,
    breadcrumbSchema,
    canonicalUrl,
    citySlug,
    cleanText,
    firstImage,
    isMongoObjectId,
    isUnavailableStatus,
    isValidPublicSlug,
    jsonLd,
    propertySchema,
    SITE_NAME,
    webPageSchema,
} from '../../../lib/seo';
import PropertyPageClient from './PropertyPageClient';

export const revalidate = 300;

const decode = (value) => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const nameOf = (p) => cleanText(p.title || p.unitName) || 'Property';
const placeOf = (p) => [p.location?.locality, p.location?.city].filter((v) => v && v !== 'Unknown').join(', ');
const withPlace = (name, place) =>
    place && !name.toLowerCase().includes((place.split(', ').pop() || '').toLowerCase())
        ? `${name} in ${place}`
        : name;

export async function generateMetadata({ params }) {
    const { id } = await params;
    const rawId = decode(id);
    const property = await getListing(rawId);

    if (!property || property.isPublished === false || property.isPrivate === true) {
        return {
            title: 'Property Not Found',
            robots: { index: false, follow: false },
        };
    }

    const unavailable = isUnavailableStatus(property.status);
    const place = placeOf(property);
    const title = property.seo?.title
        ? { absolute: cleanText(property.seo.title) }
        : withPlace(nameOf(property), place);
    const priced =
        !unavailable && !property.priceOnRequest && property.price && !/contact/i.test(property.price)
            ? ` Listed at ${property.price}.`
            : '';
    const description =
        cleanText(property.seo?.description || property.description, 158) ||
        `${withPlace(nameOf(property), place)}.${priced} Enquire with Bharat Properties for details and site visits.`;
    const canonicalSlug = property.slug || property.id || rawId;
    const path = `/property/${encodeURIComponent(canonicalSlug)}`;
    const url = canonicalUrl(path);
    const image = absoluteUrl(firstImage(property.images));
    const ogTitle = property.seo?.title ? cleanText(property.seo.title) : withPlace(nameOf(property), place);

    return {
        title,
        description,
        alternates: { canonical: url },
        robots: unavailable ? { index: false, follow: true } : { index: true, follow: true },
        openGraph: {
            title: ogTitle,
            description,
            url,
            type: 'website',
            locale: 'en_IN',
            siteName: SITE_NAME,
            images: image ? [{ url: image, alt: nameOf(property) }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title: ogTitle,
            description,
            images: image ? [image] : undefined,
        },
    };
}

export default async function PropertyPage({ params }) {
    const { id } = await params;
    const rawId = decode(id);
    const property = await getListing(rawId);

    if (!property || property.isPublished === false || property.isPrivate === true) {
        notFound();
    }

    if (
        property.slug &&
        isValidPublicSlug(property.slug) &&
        !isMongoObjectId(property.slug) &&
        rawId !== property.slug
    ) {
        permanentRedirect(`/property/${encodeURIComponent(property.slug)}`);
    }

    const canonicalSlug = property.slug || property.id || rawId;
    const path = `/property/${encodeURIComponent(canonicalSlug)}`;
    const url = canonicalUrl(path);
    const rawCity =
        property.location?.city && property.location.city !== 'Unknown' ? property.location.city : '';
    const allowedCity = findAllowedCity(rawCity);
    const cityPath = allowedCity ? `/${citySlug(allowedCity.slug)}` : rawCity ? `/search?city=${encodeURIComponent(rawCity)}` : '';

    const breadcrumbs = [
        { name: 'Home', path: '/' },
        ...(rawCity && cityPath ? [{ name: rawCity, path: cityPath }] : []),
        { name: nameOf(property), path },
    ];

    const unavailable = isUnavailableStatus(property.status);
    const moreCityListings = rawCity
        ? await fetchFeaturedDeals('latest', rawCity)
              .then((list) =>
                  (Array.isArray(list) ? list : [])
                      .filter(
                          (item) =>
                              item &&
                              (item.slug || item.id) !== canonicalSlug &&
                              item.id !== property.id &&
                              !isUnavailableStatus(item.status)
                      )
                      .slice(0, 4)
              )
              .catch(() => [])
        : [];

    const graph = [
        propertySchema(property, url),
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url,
            title: withPlace(nameOf(property), placeOf(property)),
            description: cleanText(property.seo?.description || property.description, 200),
            type: 'ItemPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {graph.map((item, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
            ))}
            <PropertyPageClient
                initialProperty={property}
                breadcrumbs={breadcrumbs}
                unavailable={unavailable}
                cityPath={cityPath}
                cityName={rawCity}
                moreCityListings={moreCityListings}
            />
        </>
    );
}
