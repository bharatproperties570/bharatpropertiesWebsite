import { notFound, permanentRedirect } from 'next/navigation';
import { getProject } from '../../../lib/data';
import { findAllowedCity } from '../../../data/cityData';
import { fetchFeaturedProjects } from '../../../services/crmService';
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
    projectSchema,
    SITE_NAME,
    webPageSchema,
} from '../../../lib/seo';
import ProjectPageClient from './ProjectPageClient';

export const revalidate = 300;

const decode = (value) => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const withCity = (name, city) => (city && !name.toLowerCase().includes(city.toLowerCase()) ? `${name} in ${city}` : name);
const cityOf = (project) =>
    project.address?.city || (project.location && project.location !== 'Unknown' ? project.location : '');

export async function generateMetadata({ params }) {
    const { id } = await params;
    const rawId = decode(id);
    const project = await getProject(rawId);

    if (!project || project.isPublished === false || project.isPrivate === true) {
        return {
            title: 'Project Not Found',
            robots: { index: false, follow: false },
        };
    }

    const unavailable = isUnavailableStatus(project.status);
    const city = cityOf(project);
    const title = project.seo?.title
        ? { absolute: cleanText(project.seo.title) }
        : `${withCity(project.name, city)} — Overview, Floor Plans & Site Visit`;
    const description =
        cleanText(project.seo?.description || project.overview || project.description, 158) ||
        `Explore ${withCity(project.name, city)}: unit options, location context, amenities, and site visit scheduling with Bharat Properties.`;
    const canonicalSlug = project.slug || project.id || rawId;
    const path = `/project/${encodeURIComponent(canonicalSlug)}`;
    const url = canonicalUrl(path);
    const image = absoluteUrl(project.featuredImage || firstImage(project.images));
    const ogTitle = project.seo?.title ? cleanText(project.seo.title) : withCity(project.name, city);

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
            images: image ? [{ url: image, alt: project.name }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title: ogTitle,
            description,
            images: image ? [image] : undefined,
        },
    };
}

export default async function ProjectPage({ params }) {
    const { id } = await params;
    const rawId = decode(id);
    const project = await getProject(rawId);

    if (!project || project.isPublished === false || project.isPrivate === true) {
        notFound();
    }

    if (
        project.slug &&
        isValidPublicSlug(project.slug) &&
        !isMongoObjectId(project.slug) &&
        rawId !== project.slug
    ) {
        permanentRedirect(`/project/${encodeURIComponent(project.slug)}`);
    }

    const canonicalSlug = project.slug || project.id || rawId;
    const path = `/project/${encodeURIComponent(canonicalSlug)}`;
    const url = canonicalUrl(path);
    const city = cityOf(project);
    const allowedCity = findAllowedCity(city);
    const cityPath = allowedCity ? `/${citySlug(allowedCity.slug)}` : city ? `/search?city=${encodeURIComponent(city)}` : '';

    const breadcrumbs = [
        { name: 'Home', path: '/' },
        ...(city && cityPath ? [{ name: city, path: cityPath }] : []),
        { name: project.name, path },
    ];

    const unavailable = isUnavailableStatus(project.status);
    const moreCityProjects = city
        ? await fetchFeaturedProjects('All', city)
              .then((list) =>
                  (Array.isArray(list) ? list : [])
                      .filter(
                          (item) =>
                              item &&
                              (item.slug || item.id) !== canonicalSlug &&
                              item.id !== project.id &&
                              !isUnavailableStatus(item.status)
                      )
                      .slice(0, 4)
              )
              .catch(() => [])
        : [];

    const graph = [
        projectSchema(project, url),
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url,
            title: withCity(project.name, city),
            description: cleanText(project.seo?.description || project.overview || project.description, 200),
            type: 'ItemPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {graph.map((item, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
            ))}
            <ProjectPageClient
                initialProject={project}
                breadcrumbs={breadcrumbs}
                unavailable={unavailable}
                cityPath={cityPath}
                cityName={city}
                moreCityProjects={moreCityProjects}
            />
        </>
    );
}
