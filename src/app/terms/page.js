import TermsConditions from '../../components/TermsConditions';
import Breadcrumbs from '../../components/Breadcrumbs';
import { SEO_DATA } from '../../data/seoData';
import { breadcrumbSchema, canonicalUrl, jsonLd, SITE_NAME, webPageSchema } from '../../lib/seo';

const URL = canonicalUrl('/terms');

export const metadata = {
    title: { absolute: SEO_DATA.TERMS.title },
    description: SEO_DATA.TERMS.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.TERMS.title,
        description: SEO_DATA.TERMS.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.TERMS.title,
        description: SEO_DATA.TERMS.description,
    },
};

export default function TermsPage() {
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'Terms & Conditions', path: '/terms' },
    ];

    const schemas = [
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.TERMS.title,
            description: SEO_DATA.TERMS.description,
            type: 'WebPage',
        }),
    ].filter(Boolean);

    return (
        <>
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(s) }} />
            ))}
            <div className="container" style={{ paddingTop: '6.25rem' }}>
                <Breadcrumbs items={breadcrumbs} tone="light" />
            </div>
            <TermsConditions />
        </>
    );
}
