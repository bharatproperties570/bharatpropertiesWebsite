import { CITY_DATA } from '../data/cityData';
import { BLOG_DATA } from '../data/blogData';
import { fetchProjects, fetchListings } from '../services/crmService';
import { buildSitemapEntries } from '../lib/sitemapBuilder';

export const revalidate = 3600;

let lastValidProjects = [];
let lastValidListings = [];

export default async function sitemap() {
    const [projectsRes, listingsRes] = await Promise.allSettled([
        fetchProjects(),
        fetchListings({ limit: 500 }),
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

    return buildSitemapEntries({
        projects,
        listings,
        cities: CITY_DATA,
        blogs: BLOG_DATA,
    });
}
