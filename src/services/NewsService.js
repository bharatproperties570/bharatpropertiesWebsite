/**
 * NewsService.js
 * Fetches real estate news with strict timeouts and verified official authority links.
 */

const RSS_FEEDS = [
    'https://realty.economictimes.indiatimes.com/rss/recentstories',
    'https://www.hindustantimes.com/rss/real-estate/rssfeed.xml',
    'https://gmada.gov.in/en/rss.xml',
];

const PROXY_URL = 'https://api.rss2json.com/v1/api.json?rss_url=';
const PRIORITY_KEYWORDS = ['HSVP', 'HUDA', 'GMADA', 'PUDA', 'Home Loan', 'Housing Board', 'RERA'];

const fetchOfficialAnnouncements = () => [
    {
        title: 'HSVP (Haryana Shehri Vikas Pradhikaran): Official Sector & Public Notice Portal',
        link: 'https://hsvphry.org.in/Pages/News_updates.aspx',
        pubDate: null,
        description: 'Official HSVP portal for sector policy notices, plot transfer guidelines, and public announcements across Haryana (Kurukshetra & Panchkula).',
        source: 'HSVP Haryana',
        isOfficial: true,
    },
    {
        title: 'GMADA (Greater Mohali Area Development Authority): Planning & Allotment Updates',
        link: 'https://gmada.gov.in/',
        pubDate: null,
        description: 'Official GMADA portal covering Mohali, Aerocity, IT City, New Chandigarh (Mullanpur LPA), and regional master plans.',
        source: 'GMADA Punjab',
        isOfficial: true,
    },
    {
        title: 'Chandigarh Housing Board & Estate Office Public Information',
        link: 'https://www.chbonline.in/',
        pubDate: null,
        description: 'Official Chandigarh Housing Board notices covering CHB schemes, property rules, and resident updates.',
        source: 'CHB Official',
        isOfficial: true,
    },
    {
        title: 'Department of Town & Country Planning, Haryana (DTCP) — Licence & CLU Portal',
        link: 'https://tcpharyana.gov.in/',
        pubDate: null,
        description: 'Official DTCP Haryana portal for verifying colony licences, Change of Land Use (CLU), and zoning plans.',
        source: 'DTCP Haryana',
        isOfficial: true,
    },
    {
        title: 'Department of Housing & Urban Development, Punjab (PUDA)',
        link: 'https://pbhousing.gov.in/',
        pubDate: null,
        description: 'Official Punjab housing and urban development portal covering state urban planning and colony regulations.',
        source: 'TCP / PUDA Punjab',
        isOfficial: true,
    },
    {
        title: 'Department of Urban Local Bodies, Haryana',
        link: 'https://ulbharyana.gov.in/',
        pubDate: null,
        description: 'Municipal property tax, NDC, and urban local body services across Haryana cities including Kurukshetra.',
        source: 'ULB Haryana',
        isOfficial: true,
    },
];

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
        const officialUpdates = fetchOfficialAnnouncements();
        const results = await Promise.all(RSS_FEEDS.map((feed) => fetchFeedWithTimeout(feed, 3500)));

        let allNews = [
            ...officialUpdates,
            ...results.flatMap((data) => (Array.isArray(data?.items) ? data.items : [])),
        ];

        allNews = allNews.filter(
            (item, index, self) => item?.title && index === self.findIndex((t) => t.title === item.title)
        );

        const scoredNews = allNews.map((item) => {
            let score = 0;
            const content = `${item.title || ''} ${item.description || ''}`.toUpperCase();

            PRIORITY_KEYWORDS.forEach((keyword) => {
                if (content.includes(keyword.toUpperCase())) score += 100;
            });

            if (city && content.includes(city.toUpperCase())) {
                score += 50;
            }

            if (item.isOfficial) {
                score += 500;
            }

            return { ...item, priorityScore: score };
        });

        const filteredNews = city
            ? scoredNews.filter(
                  (item) =>
                      item.priorityScore >= 50 ||
                      `${item.title || ''} ${item.description || ''}`.toLowerCase().includes(city.toLowerCase())
              )
            : scoredNews;

        return filteredNews
            .sort((a, b) => {
                if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
                const timeA = a.pubDate ? new Date(a.pubDate).getTime() || 0 : 0;
                const timeB = b.pubDate ? new Date(b.pubDate).getTime() || 0 : 0;
                return timeB - timeA;
            })
            .slice(0, 12);
    } catch (error) {
        console.error('Error fetching real estate news:', error?.message || 'unknown');
        return fetchOfficialAnnouncements();
    }
};
