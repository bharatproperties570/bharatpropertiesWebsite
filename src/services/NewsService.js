/**
 * NewsService.js
 * Separates live RSS article ingestion from static official authority portal links.
 */

const RSS_FEEDS = [
    'https://realty.economictimes.indiatimes.com/rss/recentstories',
    'https://www.hindustantimes.com/rss/real-estate/rssfeed.xml',
    'https://gmada.gov.in/en/rss.xml',
];

const PROXY_URL = 'https://api.rss2json.com/v1/api.json?rss_url=';
const PRIORITY_KEYWORDS = ['HSVP', 'HUDA', 'GMADA', 'PUDA', 'Home Loan', 'Housing Board', 'RERA'];

export const OFFICIAL_AUTHORITY_PORTALS = [
    {
        id: 'hsvp-haryana',
        name: 'HSVP Haryana',
        title: 'Haryana Shehri Vikas Pradhikaran (HSVP)',
        url: 'https://hsvphry.org.in/',
        region: 'Haryana (Kurukshetra & Panchkula)',
        description: 'Official authority portal for sector plot records, transfer rules, and public notices in Haryana.',
    },
    {
        id: 'gmada-punjab',
        name: 'GMADA Punjab',
        title: 'Greater Mohali Area Development Authority (GMADA)',
        url: 'https://gmada.gov.in/',
        region: 'Mohali & New Chandigarh',
        description: 'Official planning and allotment portal covering Mohali, Aerocity, IT City, and Mullanpur LPA.',
    },
    {
        id: 'chb-chandigarh',
        name: 'CHB Chandigarh',
        title: 'Chandigarh Housing Board (CHB)',
        url: 'https://www.chbonline.in/',
        region: 'Chandigarh (UT)',
        description: 'Official housing board portal for CHB property transfer and scheme information.',
    },
    {
        id: 'dtcp-haryana',
        name: 'DTCP Haryana',
        title: 'Department of Town & Country Planning, Haryana',
        url: 'https://tcpharyana.gov.in/',
        region: 'Haryana',
        description: 'Official portal for checking colony licences, zoning plans, and Change of Land Use (CLU).',
    },
    {
        id: 'puda-punjab',
        name: 'PUDA Punjab',
        title: 'Department of Housing & Urban Development (PUDA)',
        url: 'https://pbhousing.gov.in/',
        region: 'Punjab (Mohali, Zirakpur, Kharar)',
        description: 'Official state portal for urban development norms and approved residential colonies.',
    },
    {
        id: 'ulb-haryana',
        name: 'ULB Haryana',
        title: 'Urban Local Bodies, Haryana',
        url: 'https://ulbharyana.gov.in/',
        region: 'Haryana Municipal Areas',
        description: 'Official municipal portal for property ID, NDC, and local urban services.',
    },
];

export function getOfficialAuthorityResources() {
    return OFFICIAL_AUTHORITY_PORTALS;
}

export function cleanNewsText(value, maxLen = 220) {
    if (!value || typeof value !== 'string') return '';
    const stripped = value
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/\s+/g, ' ')
        .trim();
    if (!maxLen || stripped.length <= maxLen) return stripped;
    return stripped.slice(0, maxLen - 1).trimEnd() + '…';
}

export function parseValidHttpUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
        return parsed.toString();
    } catch {
        return null;
    }
}

export function parseUsablePubDate(rawDate, nowMs = Date.now()) {
    if (!rawDate) return null;
    const d = new Date(rawDate);
    const ts = d.getTime();
    if (!Number.isFinite(ts)) return null;
    const year = d.getUTCFullYear();
    if (year < 2020 || ts > nowMs + 86400000) return null;
    return d.toISOString();
}

export function normalizeNewsItems(rawItems = [], { city = null, nowMs = Date.now() } = {}) {
    if (!Array.isArray(rawItems) || rawItems.length === 0) return [];

    const valid = [];
    const seen = new Set();

    for (const item of rawItems) {
        if (!item || typeof item !== 'object') continue;
        const title = cleanNewsText(item.title, 200);
        if (!title || title.length < 5) continue;

        const link = parseValidHttpUrl(item.link || item.url);
        if (!link) continue;

        const isoPubDate = parseUsablePubDate(item.pubDate || item.publishedAt, nowMs);
        if (!isoPubDate) continue;

        let hostnameSource = '';
        try {
            hostnameSource = new URL(link).hostname.replace(/^www\./, '');
        } catch {
            hostnameSource = '';
        }
        const source = cleanNewsText(item.source || item.author || hostnameSource, 80);
        if (!source) continue;

        const dedupeKey = `${title.toLowerCase()}::${link}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const description = cleanNewsText(item.description || item.content || '', 220);
        const contentUpper = `${title} ${description}`.toUpperCase();

        let priorityScore = 0;
        PRIORITY_KEYWORDS.forEach((keyword) => {
            if (contentUpper.includes(keyword.toUpperCase())) priorityScore += 100;
        });

        const matchesCity = city ? contentUpper.includes(String(city).toUpperCase()) : false;
        if (matchesCity) priorityScore += 50;

        if (city && !matchesCity && priorityScore < 100) {
            continue;
        }

        valid.push({
            title,
            link,
            pubDate: isoPubDate,
            source,
            description,
            priorityScore,
        });
    }

    return valid
        .sort((a, b) => {
            if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
            return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
        })
        .slice(0, 12);
}

async function fetchFeedWithTimeout(feedUrl, timeoutMs = 3500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(`${PROXY_URL}${encodeURIComponent(feedUrl)}`, {
            signal: controller.signal,
            next: { revalidate: 3600 },
        });
        clearTimeout(timer);
        if (!res.ok) return { items: [] };
        return await res.json();
    } catch {
        clearTimeout(timer);
        return { items: [] };
    }
}

export const fetchRealEstateNews = async (city = null) => {
    try {
        const results = await Promise.all(RSS_FEEDS.map((feed) => fetchFeedWithTimeout(feed, 3500)));
        const rawItems = results.flatMap((data) => (Array.isArray(data?.items) ? data.items : []));
        return normalizeNewsItems(rawItems, { city });
    } catch (error) {
        console.error('Error fetching real estate news:', error?.message || 'unknown');
        return [];
    }
};
