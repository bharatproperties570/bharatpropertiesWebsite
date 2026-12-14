import HomeLoanCalculator from '../../components/HomeLoanCalculator';
import Breadcrumbs from '../../components/Breadcrumbs';
import { SEO_DATA } from '../../data/seoData';
import { breadcrumbSchema, canonicalUrl, jsonLd, SITE_NAME, webPageSchema } from '../../lib/seo';

const URL = canonicalUrl('/calculator');

export const metadata = {
    title: { absolute: SEO_DATA.CALCULATOR.title },
    description: SEO_DATA.CALCULATOR.description,
    alternates: { canonical: URL },
    robots: { index: true, follow: true },
    openGraph: {
        title: SEO_DATA.CALCULATOR.title,
        description: SEO_DATA.CALCULATOR.description,
        url: URL,
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
    },
    twitter: {
        card: 'summary_large_image',
        title: SEO_DATA.CALCULATOR.title,
        description: SEO_DATA.CALCULATOR.description,
    },
};

export default function CalculatorPage() {
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'EMI Calculator', path: '/calculator' },
    ];

    const schemas = [
        breadcrumbSchema(breadcrumbs),
        webPageSchema({
            url: URL,
            title: SEO_DATA.CALCULATOR.title,
            description: SEO_DATA.CALCULATOR.description,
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
            <HomeLoanCalculator />
            <div className="container" style={{ paddingBottom: '2.5rem' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                    Illustrative estimate only. Actual interest rates, processing fees, and loan eligibility depend on your lending bank or housing finance institution.
                </p>
            </div>
        </>
    );
}
