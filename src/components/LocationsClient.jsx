/* global process */
'use client';

import React, { useEffect, useMemo } from 'react';
import Script from 'next/script';
import { BRANCHES } from '../lib/seo';

export default function LocationsClient() {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

    const configuration = useMemo(
        () => ({
            locations: BRANCHES.map((b) => ({
                title: b.name,
                address1: b.street,
                address2: `${b.city}, ${b.region}${b.postalCode ? ` ${b.postalCode}` : ''}, India`,
                coords: b.geo,
                ...(b.placeId ? { placeId: b.placeId } : {}),
            })),
            mapOptions: {
                center: { lat: 30.3, lng: 76.82 },
                fullscreenControl: true,
                mapTypeControl: false,
                streetViewControl: false,
                zoom: 8,
                zoomControl: true,
                maxZoom: 17,
                mapId: '',
            },
            mapsApiKey: apiKey,
            capabilities: {
                input: true,
                autocomplete: true,
                directions: true,
                distanceMatrix: true,
                details: true,
                actions: false,
            },
        }),
        [apiKey]
    );

    useEffect(() => {
        if (!apiKey) return;
        const configureLocator = async () => {
            if (typeof customElements !== 'undefined') {
                try {
                    await customElements.whenDefined('gmpx-store-locator');
                    const locator = document.querySelector('gmpx-store-locator');
                    if (locator) {
                        locator.configureFromQuickBuilder(configuration);
                    }
                } catch (error) {
                    console.error('Error configuring store locator:', error);
                }
            }
        };

        if (document.readyState === 'complete') {
            configureLocator();
        } else {
            window.addEventListener('load', configureLocator);
            return () => window.removeEventListener('load', configureLocator);
        }
    }, [apiKey, configuration]);

    if (!apiKey) {
        return null;
    }

    return (
        <div
            style={{
                height: '520px',
                width: '100%',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                boxShadow: 'var(--shadow-md)',
            }}
        >
            <Script
                src="https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.11/index.min.js"
                type="module"
                strategy="afterInteractive"
            />
            <style jsx global>{`
                gmpx-store-locator {
                    width: 100%;
                    height: 100%;
                    --gmpx-color-surface: #fff;
                    --gmpx-color-on-surface: #212121;
                    --gmpx-color-on-surface-variant: #757575;
                    --gmpx-color-primary: #0f172a;
                    --gmpx-color-outline: #e0e0e0;
                    --gmpx-font-family-base: 'Outfit', sans-serif;
                    --gmpx-font-family-headings: 'Outfit', sans-serif;
                    --gmpx-font-size-base: 0.875rem;
                }
            `}</style>
            <div
                style={{ width: '100%', height: '100%' }}
                dangerouslySetInnerHTML={{
                    __html: `
                        <gmpx-api-loader
                            key="${apiKey.replace(/"/g, '&quot;')}"
                            solution-channel="GMP_QB_locatorplus_v11_cABCDE"
                        ></gmpx-api-loader>
                        <gmpx-store-locator map-id="DEMO_MAP_ID"></gmpx-store-locator>
                    `,
                }}
            />
        </div>
    );
}
