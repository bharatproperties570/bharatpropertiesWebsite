import AboutClient from '../../components/AboutClient';
import { SEO_DATA } from '../../data/seoData';
import { breadcrumbSchema, canonicalUrl, jsonLd, SITE_NAME, webPageSchema } from '../../lib/seo';

const URL = canonicalUrl('/about');

export const metadata = {
    title: { absolute: SEO_DATA.ABOUT.title },
    description: SEO_DATA.ABOUT.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.ABOUT.title,
        description: SEO_DATA.ABOUT.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.ABOUT.title,
        description: SEO_DATA.ABOUT.description,
    },
};

export default function AboutRoutePage() {
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
    ];

    const schemas = [
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.ABOUT.title,
            description: SEO_DATA.ABOUT.description,
            type: 'AboutPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <AboutClient breadcrumbs={breadcrumbs} />
        </>
    );
}
