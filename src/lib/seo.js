/* global process */
// Central SEO, GEO/AEO, canonical URL, and structured-data helpers.

import { getReraCredentialSchemas, getReraRegistrations } from './rera.js';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bharatproperties.co').replace(/\/$/, '');
export const SITE_NAME = 'Bharat Properties';
export const DEFAULT_OG_IMAGE = '/opengraph-image';
export const PHONE = '+91-9991333570';
export const SECONDARY_PHONE = '+91-9991000570';
export const EMAIL = 'info@bharatproperties.co';
export const RERA_NUMBER = getReraRegistrations()[0]?.number || '';

export const SOCIAL_PROFILES = [
    process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/bharatproperties570',
    process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/bhaaratproperties',
    process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://www.linkedin.com/company/42752175/',
    process.env.NEXT_PUBLIC_TWITTER_URL,
    process.env.NEXT_PUBLIC_YOUTUBE_URL,
].filter(Boolean);

// Single source of truth for verified office locations.
// Note: Mohali postal code is intentionally blank until owner confirmation.
export const BRANCHES = [
    {
        id: 'kurukshetra',
        isHeadquarters: true,
        shortLabel: 'Our Headquarters',
        tabLabel: 'Kurukshetra',
        name: 'Bharat Properties, Kurukshetra (HQ)',
        street: 'Shop No 166, Sector 3 Market',
        city: 'Kurukshetra',
        region: 'Haryana',
        postalCode: '136118',
        country: 'IN',
        phone: '+91-9991333570',
        displayAddress: 'Shop No 166, Sector 3 Market, Kurukshetra, Haryana 136118',
        geo: { lat: 29.9608111, lng: 76.8934231 },
        placeId: 'ChIJKzFpydBGDjkRbTCco1_G2I4',
        mapUrl: 'https://maps.app.goo.gl/Yfr1YSYGP1mrLbNR6',
    },
    {
        id: 'mohali',
        isHeadquarters: false,
        shortLabel: 'Mohali Branch',
        tabLabel: 'Mohali',
        name: 'Bharat Properties, Mohali',
        street: 'PR 7, Airport Road, Sector 82 Industrial Area',
        city: 'Mohali',
        region: 'Punjab',
        postalCode: '',
        country: 'IN',
        phone: '+91-9991000570',
        displayAddress: 'PR 7, Airport Road, Sector 82 Industrial Area, Mohali, Punjab',
        geo: { lat: 30.6327022, lng: 76.7663162 },
        mapUrl: 'https://maps.app.goo.gl/SrXsJrh5L23qLEtM6',
    },
];

// Verified priority real estate markets with active coverage.
export const AREAS_SERVED = [
    'Kurukshetra',
    'Mohali',
    'Chandigarh',
    'Panchkula',
    'Zirakpur',
    'Kharar',
    'New Chandigarh',
];

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;
const SAFE_SLUG_RE = /^[a-z0-9][a-z0-9_-]{1,159}$/i;
const UNAVAILABLE_STATUS_RE =
    /^(sold|sold out|rented|rented out|leased|leased out|closed|unavailable|inactive|archived|expired|cancelled|withdrawn|not available)$/i;
const PLACEHOLDER_VALUE_RE = /^(unknown|confidential|on request|n\/a|na|null|undefined|-+)$/i;

export function cleanText(value, max = 0) {
    if (value === null || value === undefined) return '';
    const text = String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!max || text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    return cut.slice(0, Math.max(cut.lastIndexOf(' '), 0) || cut.length).replace(/[,;:\-\s]+$/, '') + '…';
}

export function isMongoObjectId(value) {
    return typeof value === 'string' && OBJECT_ID_RE.test(value.trim());
}

export function isValidPublicSlug(slug) {
    if (typeof slug !== 'string') return false;
    const trimmed = slug.trim();
    if (!trimmed || PLACEHOLDER_VALUE_RE.test(trimmed)) return false;
    if (/[\s?#%\\/]/.test(trimmed)) return false;
    return SAFE_SLUG_RE.test(trimmed);
}

export function isUnavailableStatus(status) {
    if (!status) return false;
    const normalized = cleanText(status).toLowerCase();
    return UNAVAILABLE_STATUS_RE.test(normalized);
}

export function isIndexableListing(listing) {
    if (!listing || typeof listing !== 'object') return false;
    if (listing.isPublished === false || listing.isPrivate === true || listing.isArchived === true) {
        return false;
    }
    const status = listing.status || listing.availabilityStatus || '';
    if (isUnavailableStatus(status)) return false;
    const candidateSlug = listing.slug || listing.id || listing._id;
    return isValidPublicSlug(String(candidateSlug || ''));
}

export function isIndexableProject(project) {
    if (!project || typeof project !== 'object') return false;
    if (project.isPublished === false || project.isPrivate === true || project.isArchived === true) {
        return false;
    }
    const status = project.status || project.availabilityStatus || '';
    if (isUnavailableStatus(status)) return false;
    const candidateSlug = project.slug || project.id || project._id;
    return isValidPublicSlug(String(candidateSlug || ''));
}

export function canonicalUrl(path = '/') {
    if (typeof path !== 'string' || !path.trim()) return SITE_URL;
    let raw = path.trim();
    if (/^https?:\/\//i.test(raw)) {
        try {
            const parsed = new URL(raw);
            raw = parsed.pathname || '/';
        } catch {
            return SITE_URL;
        }
    }
    const withoutQuery = raw.split('#')[0].split('?')[0];
    const normalized = ('/' + withoutQuery).replace(/\/+/g, '/').replace(/\/+$/, '') || '/';
    return normalized === '/' ? SITE_URL : `${SITE_URL}${normalized}`;
}

export function absoluteUrl(url) {
    if (!url || typeof url !== 'string') return undefined;
    const trimmed = url.trim();
    if (!trimmed) return undefined;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `${SITE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export function firstImage(images) {
    const first = Array.isArray(images) ? images[0] : null;
    if (typeof first === 'string') return first.trim() || undefined;
    if (first && typeof first === 'object' && typeof first.url === 'string') {
        return first.url.trim() || undefined;
    }
    return undefined;
}

export function citySlug(name) {
    return String(name || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-');
}

/** XSS-safe JSON-LD serialization for embedding inside a <script> tag. */
export function jsonLd(data) {
    return JSON.stringify(data)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

const toNumber = (v) => {
    const n = typeof v === 'object' && v !== null ? Number(v.amount ?? v.value) : Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
};

const cleanLocationField = (value) => {
    const text = cleanText(value);
    if (!text || PLACEHOLDER_VALUE_RE.test(text)) return undefined;
    return text;
};

export function breadcrumbSchema(items) {
    if (!Array.isArray(items) || !items.length) return null;
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: cleanText(item.name),
            item: canonicalUrl(item.path),
        })),
    };
}

export function webPageSchema({ url, title, description, type = 'WebPage', breadcrumbId, mainEntityId } = {}) {
    const resolvedUrl = canonicalUrl(url || '/');
    return {
        '@context': 'https://schema.org',
        '@type': type,
        '@id': `${resolvedUrl}#webpage`,
        url: resolvedUrl,
        name: cleanText(title) || SITE_NAME,
        description: cleanText(description, 320) || undefined,
        inLanguage: 'en-IN',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#org` },
        breadcrumb: breadcrumbId ? { '@id': breadcrumbId } : undefined,
        mainEntity: mainEntityId ? { '@id': mainEntityId } : undefined,
    };
}

function branchNode(branch) {
    return {
        '@type': 'RealEstateAgent',
        '@id': `${SITE_URL}/#branch-${branch.id}`,
        name: branch.name,
        url: `${SITE_URL}/locations`,
        telephone: branch.phone || PHONE,
        parentOrganization: { '@id': `${SITE_URL}/#org` },
        address: {
            '@type': 'PostalAddress',
            streetAddress: branch.street,
            addressLocality: branch.city,
            addressRegion: branch.region,
            postalCode: branch.postalCode || undefined,
            addressCountry: branch.country || 'IN',
        },
        geo: branch.geo
            ? {
                  '@type': 'GeoCoordinates',
                  latitude: branch.geo.lat,
                  longitude: branch.geo.lng,
              }
            : undefined,
        hasMap:
            branch.mapUrl ||
            (branch.placeId ? `https://www.google.com/maps/place/?q=place_id:${branch.placeId}` : undefined),
    };
}

/** Site-wide entity graph: WebSite + Primary RealEstateAgent + verified branches. */
export function organizationGraph() {
    const credentials = getReraCredentialSchemas();
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                url: SITE_URL,
                name: SITE_NAME,
                inLanguage: 'en-IN',
                publisher: { '@id': `${SITE_URL}/#org` },
                potentialAction: {
                    '@type': 'SearchAction',
                    target: `${SITE_URL}/search?q={search_term_string}`,
                    'query-input': 'required name=search_term_string',
                },
            },
            {
                '@type': 'RealEstateAgent',
                '@id': `${SITE_URL}/#org`,
                name: SITE_NAME,
                url: SITE_URL,
                logo: { '@type': 'ImageObject', url: absoluteUrl('/assets/logo.png') },
                image: absoluteUrl(DEFAULT_OG_IMAGE),
                telephone: PHONE,
                email: EMAIL,
                sameAs: SOCIAL_PROFILES.length ? SOCIAL_PROFILES : undefined,
                areaServed: AREAS_SERVED.map((name) => ({ '@type': 'City', name })),
                hasCredential: credentials,
                contactPoint: BRANCHES.map((branch) => ({
                    '@type': 'ContactPoint',
                    telephone: branch.phone,
                    contactType: 'customer support',
                    areaServed: branch.city,
                    availableLanguage: ['English', 'Hindi', 'Punjabi'],
                })),
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: BRANCHES[0].street,
                    addressLocality: BRANCHES[0].city,
                    addressRegion: BRANCHES[0].region,
                    postalCode: BRANCHES[0].postalCode || undefined,
                    addressCountry: BRANCHES[0].country || 'IN',
                },
            },
            ...BRANCHES.map(branchNode),
        ],
    };
}

export function projectSchema(project, url) {
    const canonical = canonicalUrl(url);
    const images = (project.images || [])
        .map((i) => (typeof i === 'string' ? i : i?.url))
        .filter(Boolean)
        .slice(0, 6);
    const city = cleanLocationField(project.address?.city || project.location);
    const region = cleanLocationField(project.address?.state);
    const reraValue = cleanLocationField(project.rera || project.reraNumber);

    return {
        '@context': 'https://schema.org',
        '@type': 'Place',
        '@id': `${canonical}#project`,
        name: cleanText(project.name),
        url: canonical,
        description: cleanText(project.overview || project.description, 500) || undefined,
        image: images.length ? images : undefined,
        address:
            city || region
                ? {
                      '@type': 'PostalAddress',
                      addressLocality: city,
                      addressRegion: region,
                      addressCountry: 'IN',
                  }
                : undefined,
        additionalProperty: [
            project.developer?.name && {
                '@type': 'PropertyValue',
                name: 'Developer',
                value: cleanText(project.developer.name),
            },
            reraValue && {
                '@type': 'PropertyValue',
                name: 'RERA Registration',
                value: reraValue,
            },
            project.status && {
                '@type': 'PropertyValue',
                name: 'Status',
                value: cleanText(project.status),
            },
        ].filter(Boolean),
    };
}

export function propertySchema(property, url) {
    const canonical = canonicalUrl(url);
    const images = (property.images || [])
        .map((i) => (typeof i === 'string' ? i : i?.url))
        .filter(Boolean)
        .slice(0, 6);
    const unavailable = isUnavailableStatus(property.status);
    const price = !unavailable && !property.priceOnRequest ? toNumber(property.rawPrice) : undefined;

    const streetAddress = cleanLocationField(property.location?.address);
    const addressLocality = cleanLocationField(property.location?.locality || property.location?.city);
    const addressRegion = cleanLocationField(property.location?.state);

    return {
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        '@id': `${canonical}#listing`,
        name: cleanText(property.title || property.unitName) || 'Property Listing',
        url: canonical,
        description: cleanText(property.description, 500) || undefined,
        image: images.length ? images : undefined,
        offers: price
            ? {
                  '@type': 'Offer',
                  price,
                  priceCurrency: 'INR',
                  availability: 'https://schema.org/InStock',
                  seller: { '@id': `${SITE_URL}/#org` },
              }
            : undefined,
        contentLocation:
            streetAddress || addressLocality || addressRegion
                ? {
                      '@type': 'Place',
                      address: {
                          '@type': 'PostalAddress',
                          streetAddress,
                          addressLocality,
                          addressRegion,
                          addressCountry: 'IN',
                      },
                  }
                : undefined,
    };
}

export function faqPageSchema(faqs) {
    const validFaqs = (faqs || []).filter(
        (f) =>
            f &&
            typeof f.question === 'string' &&
            typeof f.answer === 'string' &&
            f.question.trim() &&
            f.answer.trim() &&
            !f.answer.includes('TODO_OWNER')
    );
    if (!validFaqs.length) return null;
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: validFaqs.map((f) => ({
            '@type': 'Question',
            name: cleanText(f.question),
            acceptedAnswer: {
                '@type': 'Answer',
                text: cleanText(f.answer),
            },
        })),
    };
}

export function cityPageSchemas({ url, title, description, breadcrumbs = [], faqs = [], projects = [], listings = [] }) {
    const schemas = [];
    const crumbs = breadcrumbSchema(breadcrumbs);
    if (crumbs) schemas.push(crumbs);
    schemas.push(
        webPageSchema({
            url,
            title,
            description,
            type: 'CollectionPage',
        })
    );
    const faqSchema = faqPageSchema(faqs);
    if (faqSchema) schemas.push(faqSchema);

    const itemElements = [];
    for (const proj of projects.slice(0, 10)) {
        const slug = proj.slug || proj.id;
        if (!slug) continue;
        itemElements.push({
            '@type': 'ListItem',
            position: itemElements.length + 1,
            name: cleanText(proj.name || proj.title),
            url: canonicalUrl(`/project/${encodeURIComponent(slug)}`),
        });
    }
    for (const prop of listings.slice(0, 10)) {
        const slug = prop.slug || prop.id;
        if (!slug) continue;
        itemElements.push({
            '@type': 'ListItem',
            position: itemElements.length + 1,
            name: cleanText(prop.title || prop.unitName),
            url: canonicalUrl(`/property/${encodeURIComponent(slug)}`),
        });
    }

    if (itemElements.length > 0) {
        schemas.push({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: cleanText(title),
            numberOfItems: itemElements.length,
            itemListElement: itemElements,
        });
    }

    return schemas;
}

const safeIsoDate = (d) => {
    if (!d) return undefined;
    try {
        const date = new Date(d);
        return isNaN(date.getTime()) ? undefined : date.toISOString();
    } catch {
        return undefined;
    }
};

export function articleSchema(article, url) {
    const canonical = canonicalUrl(url);
    const isoDate = safeIsoDate(article.date);
    const rawAuthor = cleanText(article.author);
    const isTeamAuthor = !rawAuthor || /bharat properties/i.test(rawAuthor);

    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline: cleanText(article.title),
        description: cleanText(article.excerpt, 320),
        image: article.image ? absoluteUrl(article.image) : undefined,
        datePublished: isoDate,
        dateModified: isoDate,
        author: isTeamAuthor
            ? {
                  '@type': 'Organization',
                  name: SITE_NAME,
                  url: SITE_URL,
              }
            : {
                  '@type': 'Person',
                  name: rawAuthor,
              },
        publisher: {
            '@id': `${SITE_URL}/#org`,
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonical,
        },
    };
}

export function buildCityAnswerFirst(city, profile = null) {
    if (profile?.answerFirst) {
        return profile.answerFirst;
    }
    const name = cleanText(city?.name) || 'North India';
    const state =
        cleanText(city?.state) ||
        (['Kurukshetra', 'Panchkula'].includes(name)
            ? 'Haryana'
            : ['Mohali', 'Zirakpur', 'Kharar', 'New Chandigarh'].includes(name)
              ? 'Punjab'
              : name === 'Chandigarh'
                ? 'Chandigarh (UT)'
                : 'North India');

    return `${name} (${state}) is one of Bharat Properties' active real estate markets. Buyers and investors can review residential plots, apartments, builder floors, and commercial spaces in ${name} with guided site visits and pre-purchase record checks before committing.`;
}

export function buildProjectAnswerFirst(project) {
    const name = cleanText(project.name) || 'Project';
    const city = cleanLocationField(project.address?.city || project.location);
    const developer = cleanText(project.developer?.name || (typeof project.developer === 'string' ? project.developer : ''));
    const category = cleanText(project.category || project.type);
    const price = project.pricing?.basePrice?.amount
        ? `${project.pricing.basePrice.amount} ${project.pricing.basePrice.unit || ''}`.trim()
        : project.price && !/contact|request/i.test(project.price)
          ? cleanText(project.price)
          : '';
    const rera = cleanLocationField(project.rera || project.reraNumber);

    const parts = [];
    parts.push(`${name} is a${category ? ` ${category}` : ''} real estate project${city ? ` in ${city}` : ''}${developer ? ` by ${developer}` : ''}.`);
    if (price) parts.push(`Listed base price starts at ${price}.`);
    if (rera) parts.push(`RERA reference: ${rera}.`);
    parts.push('Contact Bharat Properties to confirm current unit availability, schedule a site visit, and review project approvals before booking.');
    return parts.join(' ');
}

export function buildPropertyAnswerFirst(property) {
    const title = cleanText(property.title || property.unitName) || 'Property Listing';
    const city = cleanLocationField(property.location?.city);
    const locality = cleanLocationField(property.location?.locality || property.location?.address);
    const subCategory = cleanText(property.subCategory || property.category);
    const size = property.sqft
        ? `${property.sqft} ${property.builtupDetails?.unit || 'Sq. Ft.'}`
        : property.sizeLabel && !/^standard$/i.test(property.sizeLabel)
          ? cleanText(property.sizeLabel)
          : '';
    const price = !property.priceOnRequest && property.price && !/contact|request/i.test(property.price)
        ? cleanText(property.price)
        : '';

    const parts = [];
    const locationPart = [locality, city].filter(Boolean).join(', ');
    parts.push(`${title} is a listed property${locationPart ? ` in ${locationPart}` : ''}.`);
    if (subCategory) parts.push(`Property type: ${subCategory}.`);
    if (size) parts.push(`Area: ${size}.`);
    if (price) parts.push(`Listed price: ${price}.`);
    if (isUnavailableStatus(property.status)) {
        parts.push(`Current status: ${cleanText(property.status)}. Browse active properties in the same corridor or contact Bharat Properties for comparable options.`);
    } else {
        parts.push('Schedule a physical inspection and due-diligence document walkthrough with Bharat Properties.');
    }
    return parts.join(' ');
}
