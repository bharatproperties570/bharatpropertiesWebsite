import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
    ALLOWED_CITIES,
    ALLOWED_CITY_SLUGS,
    CITY_DATA,
    findAllowedCity,
    isAllowedCity,
} from '../src/data/cityData.js';
import { BLOG_DATA, findBlogBySlug } from '../src/data/blogData.js';
import { FAQS, AEO_REAL_ESTATE_QUESTIONS } from '../src/content/faqs.js';
import {
    BRANCHES,
    SITE_URL,
    articleSchema,
    breadcrumbSchema,
    canonicalUrl,
    cityPageSchemas,
    citySlug,
    faqPageSchema,
    isIndexableListing,
    isIndexableProject,
    isMongoObjectId,
    isUnavailableStatus,
    isValidPublicSlug,
    jsonLd,
    organizationGraph,
    projectSchema,
    propertySchema,
} from '../src/lib/seo.js';
import { getReraRegistrations } from '../src/lib/rera.js';
import {
    SITEMAP_LISTING_LIMIT,
    buildSitemapEntries,
    buildSitemapResult,
} from '../src/lib/sitemapBuilder.js';
import {
    resolveLookupText,
    sanitizeProxyResponse,
    sanitizePublicListing,
    sanitizePublicProject,
    sanitizePublicReviewsPayload,
    sanitizeSafeUrl,
} from '../src/lib/crmPublicAllowlist.js';
import { mapDealToProperty, mapProjectToWebProject } from '../src/services/crmService.js';
import { MAX_PROXY_LIMIT, sanitizeProxyQuery } from '../src/lib/proxyUtils.js';
import {
    parseStrictBoolean,
    validateLeadPayload,
    validatePropertyPayload,
    validateWaSiteVisitPayload,
} from '../src/lib/formValidation.js';
import {
    getOfficialAuthorityResources,
    normalizeNewsItems,
} from '../src/services/NewsService.js';

describe('City Allowlist & Slug Validation', () => {
    it('restricts CITY_DATA strictly to the 7 approved priority cities', () => {
        assert.deepEqual(
            CITY_DATA.map((c) => c.name),
            ALLOWED_CITIES
        );
        assert.equal(ALLOWED_CITY_SLUGS.length, 7);
        assert.equal(isAllowedCity('Kurukshetra'), true);
        assert.equal(isAllowedCity('new-chandigarh'), true);
        assert.equal(isAllowedCity('Delhi'), false);
        assert.equal(isAllowedCity('Gurgaon'), false);
        assert.equal(findAllowedCity('New Chandigarh')?.slug, 'new-chandigarh');
        assert.equal(findAllowedCity('unknown-city'), null);
    });

    it('validates public slugs and identifies raw Mongo ObjectIds cleanly', () => {
        assert.equal(citySlug('New Chandigarh'), 'new-chandigarh');
        assert.equal(isValidPublicSlug('sector-3-plot-kurukshetra'), true);
        assert.equal(isValidPublicSlug('villa_12'), true);
        assert.equal(isValidPublicSlug('bad slug with spaces'), false);
        assert.equal(isValidPublicSlug('foo/bar'), false);
        assert.equal(isValidPublicSlug('undefined'), false);
        assert.equal(isValidPublicSlug('null'), false);
        assert.equal(isMongoObjectId('665f1a2b3c4d5e6f7a8b9c0d'), true);
        assert.equal(isMongoObjectId('sector-3-plot-kurukshetra'), false);
    });
});

describe('Canonical URL Generation', () => {
    it('normalizes relative and absolute paths without trailing slashes or query params', () => {
        assert.equal(canonicalUrl('/'), SITE_URL);
        assert.equal(canonicalUrl(''), SITE_URL);
        assert.equal(canonicalUrl('/kurukshetra/'), `${SITE_URL}/kurukshetra`);
        assert.equal(canonicalUrl('mohali?ref=utm#top'), `${SITE_URL}/mohali`);
        assert.equal(canonicalUrl('https://bharatproperties.co/property/plot-1/?x=1'), `${SITE_URL}/property/plot-1`);
    });
});

describe('Branch Consistency & RERA Env Handling', () => {
    it('keeps verified Kurukshetra and Mohali branch facts without inventing Mohali PIN code', () => {
        const kkr = BRANCHES.find((b) => b.id === 'kurukshetra');
        const moh = BRANCHES.find((b) => b.id === 'mohali');
        assert.equal(kkr.postalCode, '136118');
        assert.equal(kkr.phone, '+91-9991333570');
        assert.equal(moh.postalCode, '');
        assert.equal(moh.phone, '+91-9991000570');
        assert.match(moh.street, /Sector 82 Industrial Area/);
    });

    it('reads RERA registrations only from configured env vars and ignores placeholders', () => {
        assert.deepEqual(getReraRegistrations({}), []);
        assert.deepEqual(getReraRegistrations({ NEXT_PUBLIC_RERA_NUMBER: 'TODO_OWNER' }), []);
        const valid = getReraRegistrations({
            NEXT_PUBLIC_RERA_NUMBER_HARYANA: 'HRERA-PKL-TEST-01',
            NEXT_PUBLIC_RERA_NUMBER_PUNJAB: 'PBRERA-SAS-TEST-02',
        });
        assert.equal(valid.length, 2);
        assert.equal(valid[0].number, 'HRERA-PKL-TEST-01');
    });
});

describe('Sitemap Limit Alignment, Truncation Detection & Filtering', () => {
    it('aligns MAX_PROXY_LIMIT with SITEMAP_LISTING_LIMIT (500) so sitemap retrieval is not truncated at 200', () => {
        assert.equal(SITEMAP_LISTING_LIMIT, 500);
        assert.equal(MAX_PROXY_LIMIT, 500);
        const query500 = sanitizeProxyQuery('/api/public/listings?limit=500&city=Kurukshetra');
        assert.ok(query500.includes('limit=500'));
        assert.ok(!query500.includes('limit=200'));

        const clamped = sanitizeProxyQuery('/api/public/listings?all=1&limit=99999&evil[$gt]=1');
        assert.ok(clamped.includes('limit=500'));
        assert.ok(!clamped.includes('all='));
        assert.ok(!clamped.includes('evil'));
    });

    it('excludes unpublished, private, unavailable, malformed, and duplicate URLs', () => {
        const entries = buildSitemapEntries({
            cities: CITY_DATA,
            blogs: BLOG_DATA,
            projects: [
                { id: '1', slug: 'aerocity-enclave', status: 'Ready to move', isPublished: true },
                { id: '1b', slug: 'aerocity-enclave', status: 'Ready to move', isPublished: true },
                { id: '2', slug: 'draft-project', status: 'Active', isPublished: false },
                { id: '3', slug: 'closed-project', status: 'Sold Out', isPublished: true },
                { id: '4', slug: 'bad project?', status: 'Active', isPublished: true },
            ],
            listings: [
                { id: 'a', slug: 'sector-3-plot', status: 'Available', isPublished: true, updatedAt: '2026-02-01T00:00:00Z' },
                { id: 'a2', slug: 'sector-3-plot', status: 'Available', isPublished: true },
                { id: 'b', slug: 'sold-house', status: 'Sold', isPublished: true },
                { id: 'c', slug: 'private-unit', status: 'Available', isPrivate: true },
                { id: 'd', slug: 'unpublished-unit', status: 'Available', isPublished: false },
            ],
        });

        const urls = entries.map((e) => e.url);
        assert.equal(new Set(urls).size, urls.length, 'sitemap must not contain duplicate URLs');
        assert.ok(urls.includes(`${SITE_URL}/project/aerocity-enclave`));
        assert.ok(urls.includes(`${SITE_URL}/property/sector-3-plot`));
        assert.ok(!urls.some((u) => u.includes('draft-project')));
        assert.ok(!urls.some((u) => u.includes('closed-project')));
        assert.ok(!urls.some((u) => u.includes('sold-house')));
        assert.ok(!urls.some((u) => u.includes('private-unit')));
        assert.ok(!urls.some((u) => u.includes('unpublished-unit')));
        assert.ok(!urls.some((u) => u.includes('delhi')));

        const listingEntry = entries.find((e) => e.url.endsWith('/property/sector-3-plot'));
        assert.ok(listingEntry.lastModified instanceof Date);
    });

    it('detects potential sitemap truncation rather than claiming full coverage at limit cap', () => {
        const belowCap = buildSitemapResult({
            listings: [{ id: '1', slug: 'plot-1', status: 'Available', isPublished: true }],
            listingFetchLimit: SITEMAP_LISTING_LIMIT,
        });
        assert.equal(belowCap.isPotentiallyTruncated, false);

        const atCap = buildSitemapResult({
            listings: Array.from({ length: SITEMAP_LISTING_LIMIT }, (_, i) => ({
                id: `id-${i}`,
                slug: `plot-${i}`,
                status: 'Available',
                isPublished: true,
            })),
            listingFetchLimit: SITEMAP_LISTING_LIMIT,
            rawListingCount: SITEMAP_LISTING_LIMIT,
        });
        assert.equal(atCap.isPotentiallyTruncated, true);
    });

    it('detects unavailable lifecycle statuses accurately', () => {
        assert.equal(isUnavailableStatus('Sold'), true);
        assert.equal(isUnavailableStatus('Rented Out'), true);
        assert.equal(isUnavailableStatus('Closed'), true);
        assert.equal(isUnavailableStatus('Unavailable'), true);
        assert.equal(isUnavailableStatus('Available'), false);
        assert.equal(isIndexableListing({ id: '1', slug: 'ok-plot', status: 'Sold' }), false);
        assert.equal(isIndexableProject({ id: '1', slug: 'ok-proj', isPublished: false }), false);
    });
});

describe('News Feed Separation & Validation', () => {
    it('keeps static official portals separate from live RSS news and returns honest empty array on empty feeds', () => {
        const portals = getOfficialAuthorityResources();
        assert.equal(portals.length, 6);
        assert.ok(portals.every((p) => p.url.startsWith('https://') && p.title && p.region));

        assert.deepEqual(normalizeNewsItems([]), []);
        assert.deepEqual(normalizeNewsItems(null), []);
    });

    it('filters out articles with invalid dates, missing links/titles, or unsafe protocols and strips RSS HTML', () => {
        const nowMs = Date.parse('2026-12-10T10:00:00Z');
        const normalized = normalizeNewsItems(
            [
                {
                    title: 'Valid HSVP Sector Update',
                    link: 'https://news.example.com/hsvp-sector',
                    pubDate: '2026-12-01T08:00:00Z',
                    source: 'Tribune News',
                    description: '<p>HSVP sector infrastructure <b>work</b> <script>alert(1)</script> continues.</p>',
                },
                {
                    title: 'Missing Date Item',
                    link: 'https://news.example.com/no-date',
                    pubDate: null,
                    source: 'Tribune News',
                },
                {
                    title: 'Invalid Date Item',
                    link: 'https://news.example.com/bad-date',
                    pubDate: 'not-a-real-date',
                    source: 'Tribune News',
                },
                {
                    title: 'Future Forged Date Item',
                    link: 'https://news.example.com/future',
                    pubDate: '2032-01-01T00:00:00Z',
                    source: 'Tribune News',
                },
                {
                    title: 'Unsafe Javascript Link',
                    link: 'javascript:alert(1)',
                    pubDate: '2026-12-01T08:00:00Z',
                    source: 'Bad Source',
                },
            ],
            { nowMs }
        );

        assert.equal(normalized.length, 1);
        assert.equal(normalized[0].title, 'Valid HSVP Sector Update');
        assert.equal(normalized[0].source, 'Tribune News');
        assert.ok(!normalized[0].description.includes('<script>'));
        assert.ok(!normalized[0].description.includes('<p>'));
    });
});

describe('Structured Data & FAQ Filtering', () => {
    it('generates XSS-safe JSON-LD and suppresses Offer on unavailable or priceOnRequest properties', () => {
        const serialized = jsonLd({ text: '<script>alert(1)</script>' });
        assert.ok(!serialized.includes('<script>'));
        assert.ok(serialized.includes('\\u003cscript\\u003e'));

        const graph = organizationGraph();
        assert.equal(graph['@graph'][0]['@type'], 'WebSite');
        assert.equal(graph['@graph'][1]['@id'], `${SITE_URL}/#org`);

        const soldListing = propertySchema(
            {
                title: 'Plot 42 Sector 5',
                rawPrice: 12000000,
                status: 'Sold',
                location: { address: 'Confidential', city: 'Kurukshetra', state: 'Haryana' },
            },
            '/property/plot-42-sector-5'
        );
        assert.equal(soldListing.offers, undefined);
        assert.equal(soldListing.contentLocation.address.streetAddress, undefined);

        const activeListing = propertySchema(
            {
                title: 'Plot 43 Sector 5',
                rawPrice: 12000000,
                status: 'Available',
                location: { address: 'Plot 43', city: 'Kurukshetra', state: 'Haryana' },
            },
            '/property/plot-43-sector-5'
        );
        assert.equal(activeListing.offers.priceCurrency, 'INR');
        assert.equal(activeListing.offers.availability, 'https://schema.org/InStock');
    });

    it('keeps FAQs and blogs clean of TODO_OWNER placeholders and validates schemas', () => {
        assert.ok(AEO_REAL_ESTATE_QUESTIONS.length >= 6);
        for (const key of Object.keys(FAQS)) {
            for (const item of FAQS[key]) {
                assert.ok(!item.answer.includes('TODO_OWNER'), `Unexpected TODO_OWNER in FAQS.${key}`);
            }
        }
        assert.equal(
            faqPageSchema([
                { question: 'Valid?', answer: 'Yes.' },
                { question: 'Draft?', answer: 'TODO_OWNER replace' },
            ]).mainEntity.length,
            1
        );

        const article = articleSchema(BLOG_DATA[0], `/blog/${BLOG_DATA[0].slug}`);
        assert.equal(article.author['@type'], 'Organization');
        assert.ok(findBlogBySlug('top-5-investment-locations-in-north-india-for-2026'));

        const proj = projectSchema(
            { name: 'Test Township', location: 'Unknown', address: { city: 'Mohali', state: 'Punjab' } },
            '/project/test-township'
        );
        assert.equal(proj['@type'], 'Place');

        const crumbs = breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Kurukshetra', path: '/kurukshetra' },
        ]);
        assert.equal(crumbs.itemListElement.length, 2);

        const citySchemas = cityPageSchemas({
            url: '/kurukshetra',
            title: 'Properties in Kurukshetra',
            description: 'Desc',
            breadcrumbs: [
                { name: 'Home', path: '/' },
                { name: 'Kurukshetra', path: '/kurukshetra' },
            ],
            faqs: FAQS.kurukshetra,
            projects: [{ slug: 'p-1', name: 'Project One' }],
        });
        assert.ok(citySchemas.some((s) => s['@type'] === 'CollectionPage'));
        assert.ok(citySchemas.some((s) => s['@type'] === 'ItemList'));
    });
});

describe('CRM Public Field Allowlist & Adversarial Security Boundary', () => {
    it('strips owner PII, internal fields, extra nested objects, raw ObjectIds, Confidential text, and unsafe URLs', () => {
        assert.equal(sanitizeSafeUrl('javascript:alert(1)'), undefined);
        assert.equal(sanitizeSafeUrl('https://cdn.example.com/a.jpg'), 'https://cdn.example.com/a.jpg');
        assert.equal(resolveLookupText('Confidential', ''), '');
        assert.equal(resolveLookupText('65f1a2b3c4d5e6f7a8b9c0d1', 'Residential'), 'Residential');

        const adversarialUpstream = {
            _id: '665f1a2b3c4d5e6f7a8b9c0d',
            isPublished: true,
            status: '65f1a2b3c4d5e6f7a8b9c0d1',
            price: 15000000,
            category: { _id: '65f1a2b3c4d5e6f7a8b9c0d2', lookup_value: 'Residential' },
            subCategory: { _id: '65f1a2b3c4d5e6f7a8b9c0d3', name: '65f1a2b3c4d5e6f7a8b9c0d3' },
            owner: { name: 'Private Owner', mobile: '9999999999' },
            ownerName: 'Private Owner',
            ownerPhone: '9999999999',
            ownerEmail: 'owner@secret.example',
            owners: [{ name: 'Hidden', phone: '9888888888' }],
            associates: [{ contact: 'c1', relationship: 'Broker' }],
            associateName: 'Broker X',
            associatePhone: '9777777777',
            associatedContact: { name: 'Hidden Contact', email: 'secret@example.com' },
            partyStructure: { seller: 'Secret' },
            assignedTo: { name: 'Internal Broker', mobile: '9111111111' },
            assignment: { history: [{ notes: 'Internal note' }] },
            createdBy: 'staff_user_1',
            internalRM: 'rm_id',
            commission: { brokeragePercent: 2 },
            dealScore: 92,
            dealProbability: 80,
            verificationNotes: 'Owner urgent',
            offerHistory: [{ amount: 12000000, remarks: 'Secret offer' }],
            negotiationRounds: [{ buyerOffer: 12500000 }],
            leadId: 'lead_123',
            visitedUnit: 'Unit 99 Secret',
            remarks: 'Seller desperate to close at 1.35 Cr cash',
            internalNotes: 'Confidential negotiation margin',
            negotiationNotes: 'Lowest offer 1.30 Cr',
            flexiblePercentage: 60,
            documents: [{ url: 'https://private.example/kyc.pdf' }],
            inventoryDocuments: [{ linkedContactMobile: '9999999999' }],
            kyc: { pan: 'ABCDE1234F' },
            authorityVerification: { fileNumber: 'SECRET-FILE-99' },
            siteVisitCount: 14,
            visits: [{ date: '2026-01-10', visitor: 'X' }],
            stageHistory: [{ stage: 'Negotiation' }],
            auditLog: [{ actor: 'admin' }],
            rentalConfig: { internalNotes: 'Secret landlord terms', ownerBrokerageAmount: 50000 },
            block: 'Block B',
            unitNo: '101',
            unitNumber: '101',
            latitude: '29.96',
            longitude: '76.89',
            unitSpecification: {
                builtUpArea: { value: 1800, unit: 'Sq.Ft.', internalMarkup: 999999 },
            },
            inventoryInfo: {
                unitNo: '101',
                unitNumber: '101',
                ownerPhone: '9777777777',
                remarks: 'Internal inventory note',
                inventoryDocuments: [{ url: 'https://private.example/inv.pdf' }],
            },
            websiteMetadata: {
                slug: 'sector-3-plot-101',
                title: 'Corner Plot in Sector 3',
                shareLocation: false,
                shareUnitNumber: false,
                secretInternalTag: 'drop-me',
            },
            images: ['https://cdn.example.com/ok.jpg', 'javascript:alert(1)'],
            address: {
                hNo: '101',
                address: 'House 101',
                street: 'Lane 2',
                landmark: 'Near Secret Gate',
                area: 'Sector 3 Block B',
                tehsil: 'Thanesar',
                postOffice: 'KKR PO',
                pincode: '136118',
                zip: '136118',
                locality: 'Sector 3',
                city: 'Kurukshetra',
                state: 'Haryana',
            },
            locationDetails: {
                city: 'Kurukshetra',
                locality: 'Sector 3',
                tehsil: 'Thanesar',
            },
        };

        const sanitized = sanitizePublicListing(adversarialUpstream);
        assert.ok(sanitized);

        // Must reject raw ObjectId status & raw ObjectId nested subCategory
        assert.equal(sanitized.status, undefined);
        assert.equal(sanitized.category, 'Residential');
        assert.equal(sanitized.subCategory, undefined);

        // Must strip all sensitive top-level fields
        for (const forbidden of [
            'owner', 'ownerName', 'ownerPhone', 'ownerEmail', 'owners',
            'associates', 'associateName', 'associatePhone', 'associatedContact',
            'partyStructure', 'assignedTo', 'assignment', 'createdBy', 'internalRM',
            'commission', 'dealScore', 'dealProbability', 'verificationNotes',
            'offerHistory', 'negotiationRounds', 'leadId', 'visitedUnit',
            'remarks', 'internalNotes', 'negotiationNotes', 'flexiblePercentage',
            'documents', 'inventoryDocuments', 'kyc', 'authorityVerification',
            'siteVisitCount', 'visits', 'stageHistory', 'auditLog', 'rentalConfig', 'inventoryInfo',
        ]) {
            assert.equal(sanitized[forbidden], undefined, `${forbidden} must never leak from sanitizePublicListing`);
        }

        // Must strip unknown nested keys on allowed objects & unsafe URLs
        assert.equal(sanitized.unitSpecification.builtUpArea.value, 1800);
        assert.equal(sanitized.unitSpecification.builtUpArea.internalMarkup, undefined);
        assert.equal(sanitized.websiteMetadata.secretInternalTag, undefined);
        assert.deepEqual(sanitized.images, ['https://cdn.example.com/ok.jpg']);

        // Redaction flags must hide ALL exact location & unit fields while preserving coarse locality/city/state
        assert.equal(sanitized.block, undefined);
        assert.equal(sanitized.unitNo, undefined);
        assert.equal(sanitized.inventoryId.unitNo, undefined);
        assert.equal(sanitized.latitude, null);
        assert.equal(sanitized.longitude, null);
        assert.equal(sanitized.address.hNo, undefined);
        assert.equal(sanitized.address.address, undefined);
        assert.equal(sanitized.address.street, undefined);
        assert.equal(sanitized.address.landmark, undefined);
        assert.equal(sanitized.address.area, undefined);
        assert.equal(sanitized.address.tehsil, undefined);
        assert.equal(sanitized.address.postOffice, undefined);
        assert.equal(sanitized.address.pincode, undefined);
        assert.equal(sanitized.address.zip, undefined);
        assert.equal(sanitized.locationDetails.tehsil, undefined);
        assert.equal(sanitized.address.locality, 'Sector 3');
        assert.equal(sanitized.address.city, 'Kurukshetra');

        const mapped = mapDealToProperty(adversarialUpstream);
        assert.ok(mapped);
        assert.equal(mapped.slug, 'sector-3-plot-101');
        assert.equal(mapped.unitNo, 'N/A');
        assert.equal(mapped.coords, null);
        assert.equal(mapped.status, 'Available');
    });

    it('enforces real CRM Project schema allowlist without inventing flags and strips nested leaks', () => {
        const dirtyProject = {
            _id: 'proj1',
            isPublished: true,
            name: 'Aerocity Square',
            developerId: 'dev_999',
            owner: { name: 'Internal Admin' },
            assign: ['user_1'],
            team: ['team_1'],
            teams: ['team_2'],
            visibleTo: 'Team',
            department: 'Sales-North',
            tenantId: 'tenant_1',
            approvedBank: 'HDFC, SBI',
            projectDocuments: [{ documentName: 'Secret Internal Approval', url: 'https://secret/doc.pdf' }],
            masterPlan: { imageUrl: 'https://internal/grid.png', isLocked: true },
            address: {
                hNo: 'SCO 1',
                street: 'PR 7 Airport Road',
                locality: 'Sector 82',
                city: 'Mohali',
                state: 'Punjab',
                pincode: '140308',
                internalCoordNote: 'drop-me',
            },
            amenities: {
                'Swimming Pool': true,
                '24x7 Security': 'true',
                secretNestedObject: { phone: '99999' },
            },
            pricing: {
                basePrice: { amount: '1.2 Cr', unit: 'Total', internalCost: '90L' },
                unitPrices: [{ block: 'A', subCategory: 'Plot', size: '200 SqYd', price: '1.2 Cr', margin: 500 }],
                masterCharges: [{ name: 'Secret Margin' }],
                paymentPlans: [{ name: 'Internal Plan' }],
            },
            blocks: [
                {
                    name: 'Tower A',
                    floors: '12',
                    units: '48',
                    status: '65f1a2b3c4d5e6f7a8b9c0d1',
                    internalBrokerFee: 999,
                },
            ],
            floorPlans: [{ url: 'https://cdn.example.com/plan.pdf', title: '3 BHK Layout', extraInternal: 'drop' }],
            associatedDeals: [
                {
                    _id: 'deal1',
                    isPublished: true,
                    documents: [{ url: 'https://secret.example/kcc.pdf' }],
                    remarks: 'Internal discount',
                    owner: { name: 'Hidden Seller' },
                    address: { address: 'Confidential', city: 'Mohali' },
                    rentalTrust: {
                        hasActiveMandate: true,
                        physicalInspectionPassed: true,
                        legalOwnershipVerified: true,
                    },
                },
            ],
        };

        const proj = sanitizePublicProject(dirtyProject);
        assert.ok(proj);
        for (const forbidden of [
            'developerId', 'owner', 'assign', 'team', 'teams', 'visibleTo',
            'department', 'tenantId', 'projectDocuments', 'masterPlan',
        ]) {
            assert.equal(proj[forbidden], undefined, `${forbidden} must never leak from sanitizePublicProject`);
        }

        assert.equal(proj.address.pincode, '140308');
        assert.equal(proj.address.zip, '140308');
        assert.equal(proj.address.internalCoordNote, undefined);
        assert.deepEqual(proj.approvedBanks, ['HDFC', 'SBI']);
        assert.deepEqual(proj.amenities, { 'Swimming Pool': true, '24x7 Security': true });
        assert.equal(proj.pricing.basePrice.internalCost, undefined);
        assert.equal(proj.pricing.unitPrices[0].margin, undefined);
        assert.equal(proj.pricing.masterCharges, undefined);
        assert.equal(proj.pricing.paymentPlans, undefined);
        assert.equal(proj.blocks[0].status, undefined);
        assert.equal(proj.blocks[0].internalBrokerFee, undefined);
        assert.equal(proj.blocks[0].totalFloors, '12');
        assert.equal(proj.floorPlans[0].url, 'https://cdn.example.com/plan.pdf');
        assert.equal(proj.floorPlans[0].extraInternal, undefined);
        assert.equal(proj.associatedDeals[0].documents, undefined);
        assert.equal(proj.associatedDeals[0].owner, undefined);
        assert.equal(proj.associatedDeals[0].rentalTrust.legalOwnershipVerified, true);

        const mappedProj = mapProjectToWebProject(dirtyProject);
        assert.equal(mappedProj.address.zip, '140308');
    });

    it('drops unpublished records cleanly and filters review ratings safely', () => {
        assert.equal(sanitizePublicListing({ _id: '1', isPublished: false }), null);
        assert.equal(sanitizePublicListing({ _id: '1', isPublished: true, isPrivate: true }), null);
        assert.equal(sanitizePublicProject({ _id: '1', isPublished: false }), null);
        assert.equal(mapProjectToWebProject({ _id: '1', isPublished: false }), null);

        const reviews = sanitizePublicReviewsPayload({
            rating: 5,
            totalReviews: 1,
            reviews: [{ name: 'Buyer', rating: 99, review: 'Great support!', photo: 'javascript:bad()' }],
        });
        assert.equal(reviews.reviews[0].rating, 0);
        assert.equal(reviews.reviews[0].photo, undefined);

        const proxyFiltered = sanitizeProxyResponse('/listings', {
            success: true,
            data: [
                { _id: '1', isPublished: false, remarks: 'Secret' },
                { _id: '2', isPublished: true, remarks: 'Secret', websiteMetadata: { slug: 'ok-plot' } },
            ],
        });
        assert.equal(proxyFiltered.data.length, 1);
        assert.equal(proxyFiltered.data[0].remarks, undefined);
    });
});

describe('Strict Form Input Validation & CRM Contract Parity', () => {
    it('never turns string "false" into boolean true and rejects invalid booleans', () => {
        const errs = [];
        assert.equal(parseStrictBoolean(false, 'petAllowed', errs), false);
        assert.equal(parseStrictBoolean('false', 'petAllowed', errs), false);
        assert.equal(parseStrictBoolean('0', 'petAllowed', errs), false);
        assert.equal(parseStrictBoolean('true', 'petAllowed', errs), true);
        assert.equal(parseStrictBoolean('1', 'petAllowed', errs), true);
        assert.equal(errs.length, 0);

        parseStrictBoolean('yes', 'hasPets', errs);
        parseStrictBoolean(2, 'parkingRequired', errs);
        parseStrictBoolean({}, 'vegetarianOnly', errs);
        assert.equal(errs.length, 3);

        const leadBadBool = validateLeadPayload({
            name: 'Aarav',
            mobile: '9991333570',
            hasPets: 'maybe',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(leadBadBool.isValid, false);

        const leadStringFalse = validateLeadPayload({
            name: 'Aarav',
            mobile: '9991333570',
            hasPets: 'false',
            parkingRequired: 'false',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(leadStringFalse.isValid, true);
        assert.equal(leadStringFalse.data.hasPets, false);
        assert.equal(leadStringFalse.data.parkingRequired, false);
    });

    it('rejects malformed phones, oversized text, invalid dates/times, honeypot, and fast timing', () => {
        for (const badPhone of ['1234567890', 'abc9991333570', '+9112345', '0000000000', '99913']) {
            const res = validateLeadPayload({
                name: 'Test Buyer',
                mobile: badPhone,
                _renderedAt: Date.now() - 5000,
            });
            assert.equal(res.isValid, false, `Expected malformed phone ${badPhone} to fail`);
        }

        const oversized = validateLeadPayload({
            name: 'Test Buyer',
            mobile: '9991333570',
            remarks: 'x'.repeat(1600),
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(oversized.isValid, false);

        const badDate = validateLeadPayload({
            name: 'Test Buyer',
            mobile: '9991333570',
            dueDate: '2026-02-31',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(badDate.isValid, false);

        const badTime = validateWaSiteVisitPayload({
            token: 'abc.def.ghi',
            date: '2026-12-20',
            time: '25:99',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(badTime.isValid, false);

        const spam = validateLeadPayload({ name: 'Bot', mobile: '9991333570', _gotcha: 'http://spam.example' });
        assert.equal(spam.isValid, false);

        const tooFast = validateLeadPayload({
            name: 'Fast Bot',
            mobile: '9991333570',
            _renderedAt: Date.now() - 50,
        });
        assert.equal(tooFast.isValid, false);
    });

    it('preserves CRM /submit-property and /submit-lead payload parity without renaming CRM endpoints', () => {
        const crmServiceSource = fs.readFileSync(
            path.join(process.cwd(), 'src/services/crmService.js'),
            'utf8'
        );
        assert.ok(crmServiceSource.includes("'/submit-property'"));
        assert.ok(crmServiceSource.includes("'/submit-lead'"));
        assert.ok(!crmServiceSource.includes("'/submit-listing'"));

        const nriVisit = validateLeadPayload({
            name: 'Riya Kapoor',
            mobile: '+12125551234',
            activityType: 'Site Visit',
            intent: 'Rent',
            preferredRentMax: '35000',
            dueDate: '2026-12-20',
            dueTime: '11:00',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(nriVisit.isValid, true);
        assert.equal(nriVisit.data.mobile, '+12125551234');
        assert.equal(nriVisit.data.preferredRentMax, 35000);

        const prop = validatePropertyPayload({
            projectName: 'Aerocity',
            intent: 'Rent',
            propertyType: 'Commercial',
            monthlyRent: 45000,
            petAllowed: 'false',
            parkingIncluded: 'true',
            contact: { name: 'Vikram Gill', mobile: '9991000570', city: 'Mohali' },
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(prop.isValid, true);
        assert.equal(prop.data.propertyType, 'Commercial');
        assert.equal(prop.data.monthlyRent, 45000);
        assert.equal(prop.data.petAllowed, false);
        assert.equal(prop.data.parkingIncluded, true);
    });
});
