import { CITY_DATA, isAllowedCity } from '../data/cityData.js';
import { BLOG_DATA } from '../data/blogData.js';
import {
    canonicalUrl,
    citySlug,
    isIndexableListing,
    isIndexableProject,
    isValidPublicSlug,
} from './seo.js';

export const SITEMAP_MAX_URLS = 50000;
export const SITEMAP_LISTING_LIMIT = 500;

export const STATIC_SITEMAP_ROUTES = [
    { path: '/', priority: 1, changeFrequency: 'daily' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/blog', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/calculator', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/maps', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/locations', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
];

function safeLastModified(record) {
    const raw = record?.updatedAt || record?.modifiedAt;
    if (!raw) return undefined;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return undefined;
    const year = d.getUTCFullYear();
    if (year < 2020 || d.getTime() > Date.now() + 86400000) return undefined;
    return d;
}

export function buildSitemapResult({
    projects = [],
    listings = [],
    cities = CITY_DATA,
    blogs = BLOG_DATA,
    listingFetchLimit = SITEMAP_LISTING_LIMIT,
    rawListingCount = Array.isArray(listings) ? listings.length : 0,
} = {}) {
    const seen = new Set();
    const entries = [];

    const pushEntry = (entry) => {
        if (!entry || !entry.url || seen.has(entry.url) || entries.length >= SITEMAP_MAX_URLS) {
            return;
        }
        seen.add(entry.url);
        entries.push(entry);
    };

    for (const route of STATIC_SITEMAP_ROUTES) {
        pushEntry({
            url: canonicalUrl(route.path),
            changeFrequency: route.changeFrequency,
            priority: route.priority,
        });
    }

    for (const city of Array.isArray(cities) ? cities : []) {
        if (!city?.name || !isAllowedCity(city.slug || city.name)) continue;
        pushEntry({
            url: canonicalUrl(`/${citySlug(city.slug || city.name)}`),
            changeFrequency: 'weekly',
            priority: 0.85,
        });
    }

    for (const post of Array.isArray(blogs) ? blogs : []) {
        const slug = post?.slug || post?.id;
        if (!isValidPublicSlug(slug)) continue;
        pushEntry({
            url: canonicalUrl(`/blog/${encodeURIComponent(slug)}`),
            changeFrequency: 'monthly',
            priority: 0.65,
        });
    }

    for (const project of Array.isArray(projects) ? projects : []) {
        if (!isIndexableProject(project)) continue;
        const slug = String(project.slug || project.id || project._id).trim();
        if (!isValidPublicSlug(slug)) continue;
        const lastModified = safeLastModified(project);
        pushEntry({
            url: canonicalUrl(`/project/${encodeURIComponent(slug)}`),
            changeFrequency: 'weekly',
            priority: 0.8,
            ...(lastModified ? { lastModified } : {}),
        });
    }

    for (const listing of Array.isArray(listings) ? listings : []) {
        if (!isIndexableListing(listing)) continue;
        const slug = String(listing.slug || listing.id || listing._id).trim();
        if (!isValidPublicSlug(slug)) continue;
        const lastModified = safeLastModified(listing);
        pushEntry({
            url: canonicalUrl(`/property/${encodeURIComponent(slug)}`),
            changeFrequency: 'weekly',
            priority: 0.75,
            ...(lastModified ? { lastModified } : {}),
        });
    }

    const isPotentiallyTruncated =
        Number.isFinite(listingFetchLimit) &&
        listingFetchLimit > 0 &&
        rawListingCount >= listingFetchLimit;

    return {
        entries,
        isPotentiallyTruncated,
        rawListingCount,
        listingFetchLimit,
    };
}

export function buildSitemapEntries(options = {}) {
    return buildSitemapResult(options).entries;
}
