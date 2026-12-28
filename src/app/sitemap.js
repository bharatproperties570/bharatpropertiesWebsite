import { CITY_DATA } from '../data/cityData';
import { BLOG_DATA } from '../data/blogData';
import { fetchProjects, fetchListings } from '../services/crmService';
import { buildSitemapResult, SITEMAP_LISTING_LIMIT } from '../lib/sitemapBuilder';

export const revalidate = 3600;

let lastValidProjects = [];
let lastValidListings = [];

export default async function sitemap() {
    const [projectsRes, listingsRes] = await Promise.allSettled([
        fetchProjects(),
        fetchListings({ limit: SITEMAP_LISTING_LIMIT }),
    ]);

    let projects = lastValidProjects;
    if (projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value)) {
        if (projectsRes.value.length > 0 || lastValidProjects.length === 0) {
            lastValidProjects = projectsRes.value;
            projects = projectsRes.value;
        }
    }

    let listings = lastValidListings;
    if (listingsRes.status === 'fulfilled' && Array.isArray(listingsRes.value)) {
        if (listingsRes.value.length > 0 || lastValidListings.length === 0) {
            lastValidListings = listingsRes.value;
            listings = listingsRes.value;
        }
    }

    const result = buildSitemapResult({
        projects,
        listings,
        cities: CITY_DATA,
        blogs: BLOG_DATA,
        listingFetchLimit: SITEMAP_LISTING_LIMIT,
        rawListingCount: listings.length,
    });

    if (result.isPotentiallyTruncated) {
        console.warn(
            `[sitemap] Upstream listing count (${result.rawListingCount}) reached limit (${SITEMAP_LISTING_LIMIT}); CRM /api/public/listings has no pagination cursor, so sitemap listing coverage may be partial.`
        );
    }

    return result.entries;
}
