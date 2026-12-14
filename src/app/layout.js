/* global process */
import Script from 'next/script';
import { Outfit } from 'next/font/google';
import { GlobalProvider } from '../context/GlobalContext';
import ClientUI from '../components/ClientUI';
import ConnectedHeader from '../components/ConnectedHeader';
import ConnectedFooter from '../components/ConnectedFooter';
import ScrollReveal from '../components/ScrollReveal';
import '../styles/global.css';
import '../styles/variables.css';
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, canonicalUrl } from '../lib/seo';

const outfit = Outfit({ subsets: ['latin'], display: 'swap' });

const GA_MEASUREMENT_ID =
    typeof process.env.NEXT_PUBLIC_GA_ID === 'string' && /^G-[A-Z0-9]+$/i.test(process.env.NEXT_PUBLIC_GA_ID.trim())
        ? process.env.NEXT_PUBLIC_GA_ID.trim()
        : '';

const GSC_VERIFICATION =
    typeof process.env.NEXT_PUBLIC_GSC_VERIFICATION === 'string' && process.env.NEXT_PUBLIC_GSC_VERIFICATION.trim()
        ? process.env.NEXT_PUBLIC_GSC_VERIFICATION.trim()
        : '';

export const metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: 'Bharat Properties | Real Estate in Kurukshetra, Mohali & Chandigarh',
        template: '%s | Bharat Properties',
    },
    description:
        'Bharat Properties is a real estate consultancy with offices in Kurukshetra and Mohali. Explore plots, homes, and commercial spaces across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh.',
    alternates: { canonical: canonicalUrl('/') },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
    openGraph: {
        title: 'Bharat Properties | Real Estate in Kurukshetra, Mohali & Chandigarh',
        description:
            'Residential plots, homes, commercial spaces, and approved projects across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh.',
        type: 'website',
        locale: 'en_IN',
        siteName: SITE_NAME,
        url: canonicalUrl('/'),
        images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_NAME }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Bharat Properties | Real Estate in Kurukshetra, Mohali & Chandigarh',
        description:
            'Explore residential, commercial, and land opportunities in Kurukshetra, Mohali, Chandigarh, and Panchkula.',
        images: [DEFAULT_OG_IMAGE],
    },
    icons: {
        icon: [
            { url: '/favicon-light.png', media: '(prefers-color-scheme: light)' },
            { url: '/favicon-dark.png', media: '(prefers-color-scheme: dark)' },
        ],
        apple: [
            { url: '/favicon-light.png', media: '(prefers-color-scheme: light)' },
            { url: '/favicon-dark.png', media: '(prefers-color-scheme: dark)' },
        ],
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en-IN" suppressHydrationWarning>
            <body className={outfit.className} suppressHydrationWarning>
                <GlobalProvider>
                    <ScrollReveal />
                    <ConnectedHeader />
                    <main>{children}</main>
                    <ConnectedFooter />
                    <ClientUI />
                </GlobalProvider>

                {GA_MEASUREMENT_ID && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                            strategy="afterInteractive"
                        />
                        <Script id="google-analytics" strategy="afterInteractive">
                            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });`}
                        </Script>
                    </>
                )}
            </body>
        </html>
    );
}
