import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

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
import { buildSitemapEntries } from '../src/lib/sitemapBuilder.js';
import {
    resolveLookupText,
    sanitizeProxyResponse,
    sanitizePublicListing,
    sanitizePublicProject,
} from '../src/lib/crmPublicAllowlist.js';
import { mapDealToProperty, mapProjectToWebProject } from '../src/services/crmService.js';
import { sanitizeProxyQuery } from '../src/lib/proxyUtils.js';
import { validateLeadPayload, validatePropertyPayload } from '../src/lib/formValidation.js';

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

describe('Sitemap Filtering, Lifecycle & Deduplication', () => {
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

describe('CRM Public Field Allowlist & Security Boundary', () => {
    it('strips all sensitive CRM owner, broker, pipeline, document, and internal note fields', () => {
        const dirtyUpstream = {
            _id: '665f1a2b3c4d5e6f7a8b9c0d',
            isPublished: true,
            status: 'Available',
            price: 15000000,
            category: 'Residential',
            owner: { name: 'Private Owner', mobile: '9999999999' },
            ownerName: 'Private Owner',
            ownerPhone: '9999999999',
            owners: [{ name: 'Hidden', phone: '9888888888' }],
            associatedContact: { name: 'Hidden Contact', email: 'secret@example.com' },
            partyStructure: { seller: 'Secret' },
            assignedTo: { name: 'Internal Broker', mobile: '9111111111' },
            createdBy: 'staff_user_1',
            internalRM: 'rm_id',
            commission: 250000,
            dealScore: 92,
            leadId: 'lead_123',
            remarks: 'Seller desperate to close at 1.35 Cr cash',
            internalNotes: 'Confidential negotiation margin',
            negotiationNotes: 'Lowest offer 1.30 Cr',
            flexiblePercentage: 60,
            documents: [{ url: 'https://private.example/kyc.pdf' }],
            kyc: { pan: 'ABCDE1234F' },
            siteVisitCount: 14,
            visits: [{ date: '2026-01-10', visitor: 'X' }],
            stageHistory: [{ stage: 'Negotiation' }],
            auditLog: [{ actor: 'admin' }],
            inventoryInfo: {
                unitNo: '101',
                ownerPhone: '9777777777',
                remarks: 'Internal inventory note',
            },
            websiteMetadata: {
                slug: 'sector-3-plot-101',
                title: 'Corner Plot in Sector 3',
                shareLocation: false,
                shareUnitNumber: false,
            },
            address: {
                address: 'House 101',
                street: 'Lane 2',
                locality: 'Sector 3',
                city: 'Kurukshetra',
                state: 'Haryana',
            },
        };

        const sanitized = sanitizePublicListing(dirtyUpstream);
        assert.ok(sanitized);
        for (const forbidden of [
            'owner',
            'ownerName',
            'ownerPhone',
            'owners',
            'associatedContact',
            'partyStructure',
            'assignedTo',
            'createdBy',
            'internalRM',
            'commission',
            'dealScore',
            'leadId',
            'remarks',
            'internalNotes',
            'negotiationNotes',
            'flexiblePercentage',
            'documents',
            'kyc',
            'siteVisitCount',
            'visits',
            'stageHistory',
            'auditLog',
            'inventoryInfo',
        ]) {
            assert.equal(sanitized[forbidden], undefined, `${forbidden} must never leak from sanitizePublicListing`);
        }

        // Redaction flags must hide exact street/unit numbers while preserving city/locality
        assert.equal(sanitized.address.address, undefined);
        assert.equal(sanitized.address.street, undefined);
        assert.equal(sanitized.address.locality, 'Sector 3');
        assert.equal(sanitized.address.city, 'Kurukshetra');
        assert.equal(sanitized.inventoryId.unitNo, undefined);

        const mapped = mapDealToProperty(dirtyUpstream);
        assert.ok(mapped);
        assert.equal(mapped.slug, 'sector-3-plot-101');
        assert.equal(mapped.remarks, undefined);
        assert.equal(mapped.documents, undefined);
        assert.equal(mapped.siteVisitCount, undefined);
        assert.equal(mapped.flexiblePercentage, undefined);
        assert.equal(mapped.unitNo, 'N/A');
    });

    it('drops unpublished listings and projects completely', () => {
        assert.equal(sanitizePublicListing({ _id: '1', isPublished: false }), null);
        assert.equal(sanitizePublicProject({ _id: '1', isPublished: false }), null);
        assert.equal(mapProjectToWebProject({ _id: '1', isPublished: false }), null);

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

    it('sanitizes project associatedDeals, preserves structured floorPlans & rentalTrust, and blocks Confidential leaks', () => {
        assert.equal(resolveLookupText('Confidential', ''), '');
        assert.equal(resolveLookupText('665f1a2b3c4d5e6f7a8b9c0d', 'Residential'), 'Residential');

        const proj = sanitizePublicProject({
            _id: 'proj1',
            isPublished: true,
            name: 'Aerocity Square',
            floorPlans: [{ url: 'https://cdn.example.com/plan.pdf', title: '3 BHK Layout' }],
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
        });

        assert.equal(proj.floorPlans.length, 1);
        assert.equal(proj.floorPlans[0].url, 'https://cdn.example.com/plan.pdf');
        assert.equal(proj.associatedDeals[0].documents, undefined);
        assert.equal(proj.associatedDeals[0].remarks, undefined);
        assert.equal(proj.associatedDeals[0].owner, undefined);
        assert.equal(proj.associatedDeals[0].address.address, undefined);
        assert.equal(proj.associatedDeals[0].rentalTrust.legalOwnershipVerified, true);
    });
});

describe('Proxy Query & Form Validation', () => {
    it('strips bulk export params and clamps proxy limits strictly', () => {
        const clean = sanitizeProxyQuery('/api/public/listings?all=1&limit=99999&city=Kurukshetra&evil[$gt]=1');
        assert.ok(!clean.includes('all='));
        assert.ok(!clean.includes('evil'));
        assert.ok(clean.includes('limit=200'));
        assert.ok(clean.includes('city=Kurukshetra'));
    });

    it('validates Indian & international concatenated mobile numbers, rental fields, and propertyType parity', () => {
        const spam = validateLeadPayload({ name: 'Bot', mobile: '9991333570', _gotcha: 'http://spam.example' });
        assert.equal(spam.isValid, false);

        const valid = validateLeadPayload({
            name: 'Aarav Sharma',
            countryCode: '+91',
            mobile: '9991333570',
            email: 'aarav@example.com',
            city: 'Kurukshetra',
            activityType: 'General',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(valid.isValid, true);

        const nriVisit = validateLeadPayload({
            name: 'Riya Kapoor',
            mobile: '+12125551234',
            activityType: 'Site Visit',
            intent: 'Rent',
            preferredRentMax: 35000,
            dueDate: '2026-12-20',
            dueTime: '11:00',
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(nriVisit.isValid, true);
        assert.equal(nriVisit.data.mobile, '+12125551234');
        assert.equal(nriVisit.data.intent, 'Rent');

        const prop = validatePropertyPayload({
            projectName: 'Aerocity',
            intent: 'Rent',
            propertyType: 'Commercial',
            monthlyRent: 45000,
            contact: { name: 'Vikram Gill', mobile: '9991000570', city: 'Mohali' },
            _renderedAt: Date.now() - 5000,
        });
        assert.equal(prop.isValid, true);
        assert.equal(prop.data.propertyType, 'Commercial');
        assert.equal(prop.data.monthlyRent, 45000);
    });
});
