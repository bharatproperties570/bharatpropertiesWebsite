// Controlled allowlist of verified primary service markets and local market profiles.
// Do not add unverified cities here until genuine local market data and coverage exist.

export const ALLOWED_CITIES = [
    'Kurukshetra',
    'Mohali',
    'Chandigarh',
    'Panchkula',
    'Zirakpur',
    'Kharar',
    'New Chandigarh',
];

export const ALLOWED_CITY_SLUGS = [
    'kurukshetra',
    'mohali',
    'chandigarh',
    'panchkula',
    'zirakpur',
    'kharar',
    'new-chandigarh',
];

export const CITY_DATA = [
    {
        slug: 'kurukshetra',
        name: 'Kurukshetra',
        state: 'Haryana',
        authority: 'HSVP (HUDA), Municipal Council Thanesar & Haryana RERA',
        image: '/images/kurukshetra_drone.webp',
        videos: [
            'https://cdn.pixabay.com/video/2024/01/15/196882-903542311_large.mp4',
            'https://cdn.pixabay.com/video/2024/03/12/203442-920442451_large.mp4',
            'https://cdn.pixabay.com/video/2021/04/13/71004-539071536_large.mp4',
        ],
        description: 'Headquarters & Sectoral Growth Hub',
        answerFirst:
            'Kurukshetra (Haryana) is Bharat Properties’ headquarters market, anchored by HSVP planned sectors along NH-44 and Pipli Road. Buyers can explore residential plots, independent builder floors, Sector 3/17/Pipli commercial spaces, and verified rural-periphery land with on-ground title and HRERA checks.',
        introduction:
            'Anchored by National Highway 44 (GT Road), educational institutions including Kurukshetra University, and planned Haryana Shehri Vikas Pradhikaran (HSVP) sectors, Kurukshetra serves end-user families, professionals, and regional business owners across northern Haryana.',
        residentialOverview:
            'Residential demand in Kurukshetra is led by plotted HSVP sectors (such as Sector 3, Sector 4, Sector 5, Sector 7, Sector 8, Sector 13, and Sector 30), independent kothis, stilt-plus builder floors, and licensed private residential townships around Pipli Road and Mohan Nagar.',
        commercialOverview:
            'Commercial activity concentrates around Sector 3 Market (home to Bharat Properties HQ at Shop No. 166), Sector 17 shopping complex, Sector 10, Railway Road, and highway-facing SCO/SCF corridors along Pipli Road and NH-44 serving retail, clinics, coaching centres, and offices.',
        agriculturalNote:
            'Agricultural and periphery parcels along Pehowa Road, Ladwa Road, and Umri require verification of revenue records (Jamabandi, Khasra Girdawari, Intkal), approach-road demarcation, CLU applicability, and Haryana Act 7A NOC requirements before executing an agreement.',
        keyLocalities: [
            'Sector 3 & Sector 4 (HSVP)',
            'Sector 5 & Sector 7',
            'Sector 8 & Sector 13',
            'Sector 17 Commercial Hub',
            'Pipli Road & NH-44 Belt',
            'Sector 30 & Umri Corridor',
        ],
        dueDiligenceFocus: [
            'Verify HSVP re-allotment letter, transfer permission, and pending dues for sectoral plots.',
            'Check Haryana RERA (HRERA) registration and DTCP licence status for private townships.',
            'Confirm municipal limits, approach road width, and clean Jamabandi mutation on outer parcels.',
        ],
        nearbyCities: ['panchkula', 'chandigarh', 'mohali'],
    },
    {
        slug: 'mohali',
        name: 'Mohali',
        state: 'Punjab',
        authority: 'GMADA (PUDA), Municipal Corporation Mohali & Punjab RERA',
        image: '/images/mohali_drone.webp',
        videos: [
            'https://cdn.pixabay.com/video/2021/04/10/70562-536962451_large.mp4',
            'https://cdn.pixabay.com/video/2024/02/20/201242-914942311_large.mp4',
            'https://cdn.pixabay.com/video/2024/06/05/215358_large.mp4',
        ],
        description: 'Airport Road & IT City Corridor',
        answerFirst:
            'Mohali (SAS Nagar, Punjab) is a major Tricity residential, IT, and commercial corridor served directly from Bharat Properties’ branch on PR 7 Airport Road, Sector 82 Industrial Area. Key inventory includes GMADA plotted sectors, Aerocity and IT City opportunities, high-rise flats, and industrial/commercial plots.',
        introduction:
            'Connected seamlessly to Chandigarh International Airport via the PR 7 Ring Road corridor and supported by GMADA master planning, Mohali attracts Tricity end-users, NRI buyers, and commercial enterprises across Phases 1–11, Aerocity, IT City, and Sector 82.',
        residentialOverview:
            'Mohali offers a wide spectrum of housing: established Phases 1–11 and Sectors 66–71 independent houses, GMADA-allotted plots in Aerocity and Eco-style urban extensions, gated high-rise condominiums along Landran–Banur and Airport Road, and newly developed Sector 88–89 residential belts.',
        commercialOverview:
            'Commercial and enterprise spaces centre on Sector 82 JLPL Industrial Area (our Mohali branch corridor), IT City knowledge parks, Aerocity Block markets, Sector 62/68 city centres, and high-visibility Airport Road showrooms suited to corporate offices, hospitality, and modern retail.',
        agriculturalNote:
            'Within urban Mohali sectors, residential and industrial zones follow GMADA Master Plan land-use designations. For rural pockets bordering Landran or Banur corridors, buyers must verify Change of Land Use (CLU), GMADA zoning plan conformity, and revenue Fard records.',
        keyLocalities: [
            'Sector 82 Industrial Area & PR 7 Airport Road',
            'Aerocity (Blocks A–J)',
            'IT City & Sector 83',
            'Sector 66, 68 & Sector 70',
            'Sector 88 & Sector 89',
            'Sector 115–117 Residential Belt',
        ],
        dueDiligenceFocus: [
            'Verify Punjab RERA registration and GMADA layout approval before booking under-construction units.',
            'Confirm GMADA NOC / Letter of Intent / Conveyance Deed chain on resale plotted properties.',
            'Review society maintenance agreements, OC/CC certificates, and parking allocation in high-rise towers.',
        ],
        nearbyCities: ['chandigarh', 'kharar', 'zirakpur', 'new-chandigarh', 'panchkula'],
    },
    {
        slug: 'chandigarh',
        name: 'Chandigarh',
        state: 'Chandigarh',
        authority: 'Chandigarh Administration, Estate Office & Chandigarh Housing Board',
        image: '/images/chandigarh_drone.webp',
        videos: [
            'https://cdn.pixabay.com/video/2024/02/20/201242-914942311_large.mp4',
            'https://cdn.pixabay.com/video/2021/04/10/70562-536962451_large.mp4',
            'https://cdn.pixabay.com/video/2023/05/12/162642-826384251_large.mp4',
        ],
        description: 'Planned Tricity Civic & Heritage Core',
        answerFirst:
            'Chandigarh (Union Territory) is the planned urban hub of the Tricity, regulated by Chandigarh Estate Office and Municipal Corporation bylaws. Property activity focuses on freehold/leasehold sectoral kothis, Chandigarh Housing Board flats, Sector 17/22/34 SCOs, and Industrial Area commercial units.',
        introduction:
            'Known for Le Corbusier’s sectoral grid, wide tree-lined avenues, medical institutions (PGIMER), and administrative offices, Chandigarh maintains strict architectural controls, low residential density, and clearly regulated transfer rules across Northern Sectors (1–30) and Southern Sectors (31–63).',
        residentialOverview:
            'Residential options include full-size independent kanal/marla houses across Northern and Southern sectors, CHB flats, and cooperative society apartments in Sector 48–51. Independent builder-floor registration rules follow prevailing UT Administration & statutory court directives, which should always be verified prior to transaction.',
        commercialOverview:
            'Prime commercial supply spans SCOs and SCFs in Sector 17, Sector 22, Sector 34, and Sector 35, complemented by Industrial Area Phase I and Phase II (including IT/showroom zones and Elante-adjacent business hubs) suited to flagship retail, banks, and corporate offices.',
        agriculturalNote:
            'Chandigarh’s core sectoral city operates under strict urban zoning and periphery control regulations, with virtually no open speculative agricultural zoning; buyers evaluating UT periphery villages must check Estate Office periphery control restrictions.',
        keyLocalities: [
            'Northern Sectors (Sector 2–21)',
            'Central Sectors (Sector 17, 22, 34, 35)',
            'Southern Residential Sectors (Sector 32–46)',
            'Sector 48–51 Society Belt',
            'Manimajra & Modern Housing Complex',
            'Industrial Area Phase I & II',
        ],
        dueDiligenceFocus: [
            'Confirm whether the property is freehold or leasehold and check conversion dues with the Chandigarh Estate Office.',
            'Review sanctioned building plans and Estate Office misuse/building-violation clearance reports.',
            'Verify current regulatory rules regarding independent floor vs full-plot ownership and transfer.',
        ],
        nearbyCities: ['mohali', 'panchkula', 'zirakpur', 'new-chandigarh'],
    },
    {
        slug: 'panchkula',
        name: 'Panchkula',
        state: 'Haryana',
        authority: 'HSVP (HUDA), Municipal Corporation Panchkula & Haryana RERA',
        image: '/images/panchkula_drone.webp',
        videos: [
            'https://cdn.pixabay.com/video/2023/10/24/186358-877712165_large.mp4',
            'https://cdn.pixabay.com/video/2024/04/20/208884_large.mp4',
            'https://cdn.pixabay.com/video/2024/06/20/217558_large.mp4',
        ],
        description: 'Shivalik Foothills & Planned Haryana Hub',
        answerFirst:
            'Panchkula (Haryana) combines planned HSVP residential sectors, Shivalik foothill views, and direct connectivity to Chandigarh and Shimla Highway (NH-5). Key markets include Mansa Devi Complex (MDC), Sector 2–21, Trans-Ghaggar sectors (23–28), Sector 20 group housing, and Pinjore–Kalka townships.',
        introduction:
            'Bordering Chandigarh to the east and flanked by the Morni foothills and Ghaggar river corridor, Panchkula is favoured for calm residential streets, planned green belts, government establishments, and clean HSVP infrastructure.',
        residentialOverview:
            'Buyers explore independent plots and builder floors across Sector 2–17, premium residences in Mansa Devi Complex (MDC Sector 4, 5, 6), Trans-Ghaggar sectors (Sector 23, 24, 25, 26, 27, 28), society apartments in Sector 20, and plotted townships along Panchkula Extension / Barwala and Pinjore.',
        commercialOverview:
            'Commercial zones include Sector 5, Sector 9, Sector 11, and Sector 14 neighbourhood markets, Sector 20 commercial booths/SCOs, Industrial Area Phase I & II, and IT Park Panchkula serving retail showrooms, medical clinics, offices, and hospitality.',
        agriculturalNote:
            'In hill-adjacent Pinjore–Raipur Rani–Barwala periphery belts, land transactions require verifying Aravalli/Shivalik ecological or PLPA restrictions (where applicable), jamabandi records, and valid DTCP CLU before non-agricultural use.',
        keyLocalities: [
            'Mansa Devi Complex (MDC)',
            'Sector 4, 6, 7, 8 & 11',
            'Sector 20 Society Apartments',
            'Trans-Ghaggar Sectors (23–28)',
            'Panchkula Extension / Sector 31–32',
            'Pinjore–Kalka Highway Belt',
        ],
        dueDiligenceFocus: [
            'Obtain an updated HSVP NDC and re-allotment / conveyance history for HUDA sectors.',
            'Check Haryana RERA registration and occupancy certificates for new society flats in Sector 20 and Extension belts.',
            'Verify ecological / forest-clearance status on hill-bordering parcels near Morni or Pinjore.',
        ],
        nearbyCities: ['chandigarh', 'zirakpur', 'mohali', 'kurukshetra'],
    },
    {
        slug: 'zirakpur',
        name: 'Zirakpur',
        state: 'Punjab',
        authority: 'Municipal Council Zirakpur, GMADA Master Plan & Punjab RERA',
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1600',
        videos: [
            'https://cdn.pixabay.com/video/2021/04/10/70562-536962451_large.mp4',
            'https://cdn.pixabay.com/video/2023/12/30/194888-900542311_large.mp4',
            'https://cdn.pixabay.com/video/2024/06/25/218258_large.mp4',
        ],
        description: 'Tricity Highway & Airport Junction',
        answerFirst:
            'Zirakpur (SAS Nagar district, Punjab) sits at the tri-junction of the Chandigarh–Ambala Highway (NH-152), Patiala Road (NH-7), and PR-7 Airport Ring Road. Inventory spans high-rise gated apartments, independent builder floors, VIP Road residences, and highway commercial complexes.',
        introduction:
            'Acting as the southern gateway to Chandigarh and minutes from Mohali’s PR 7 Airport Road, Zirakpur attracts families and commuters seeking modern apartment amenities, retail convenience, and quick highway access toward Panchkula, Ambala, and Patiala.',
        residentialOverview:
            'Residential housing in Zirakpur primarily comprises gated multi-storey apartment societies and stilt-plus-3/4 builder floors distributed across VIP Road, Peer Muchalla (adjacent to Panchkula Sector 20), Gazipur, Patiala Highway, and the PR-7 Airport Road stretch.',
        commercialOverview:
            'High-visibility retail malls, wholesale business centres, hotel-cum-office developments, and neighbourhood SCOs line the Chandigarh–Ambala Highway and PR-7 Ring Road, catering to showrooms, co-working spaces, and regional F&B brands.',
        agriculturalNote:
            'Rapidly urbanizing pockets along Gazipur, Dhakoli borders, and Patiala Road require confirming Municipal Council Zirakpur regularisation, valid RERA/CLU approvals, and stormwater/road connectivity rather than relying on unapproved agricultural subdivisions.',
        keyLocalities: [
            'VIP Road',
            'PR 7 Airport Ring Road',
            'Peer Muchalla (Adjoining Panchkula Sec 20)',
            'Patiala Road (NH-7)',
            'Ambala Highway & Lohgarh',
            'Dhakoli & Baltana',
        ],
        dueDiligenceFocus: [
            'Verify Punjab RERA registration, project completion timeline, and Partial/Full Occupancy Certificate.',
            'Inspect water supply source, power backup capacity, STP functioning, and society RWA handover status.',
            'Check sanctioned municipal building plan and flat registry feasibility (especially for builder floors).',
        ],
        nearbyCities: ['mohali', 'chandigarh', 'panchkula', 'kharar'],
    },
    {
        slug: 'kharar',
        name: 'Kharar',
        state: 'Punjab',
        authority: 'Municipal Council Kharar, GMADA Regional Plan & Punjab RERA',
        image: '/images/cities/kharar.png',
        videos: [
            'https://cdn.pixabay.com/video/2023/10/24/186358-877712165_large.mp4',
            'https://cdn.pixabay.com/video/2024/01/24/197942-906226451_large.mp4',
            'https://cdn.pixabay.com/video/2024/04/25/209558_large.mp4',
        ],
        description: 'Greater Mohali Residential Growth Belt',
        answerFirst:
            'Kharar (SAS Nagar district, Punjab) extends west from Mohali along NH-205A (Chandigarh–Ludhiana Highway) and Landran Road. It offers value-oriented independent builder floors, gated residential plots, student/professional apartments, highway retail, and verified periphery parcels.',
        introduction:
            'Located directly adjacent to Mohali Sectors 115–127 and connected by the Kharar elevated corridor and Landran–Banur stretch, Kharar serves first-time Tricity homebuyers, university commuters, and regional retail operators.',
        residentialOverview:
            'Residential options span affordable 2/3 BHK builder floors and society apartments around Sunny Enclave, Shivjot Enclave, Gillco Valley, and Khanpur, alongside plotted enclaves along the Kharar–Kurali and Kharar–Landran belts.',
        commercialOverview:
            'Commercial spaces consist of highway-front showrooms, mixed-use bays, coaching/educational spaces, and local market booths serving growing residential catchments in Sector 115, Sector 125, and Sunny Enclave.',
        agriculturalNote:
            'Because Kharar’s outer villages sit on active agrarian belts bordering Kurali and Landran, land buyers must carefully verify Jamabandi ownership chains, partition (Takseem) status, GMADA Master Plan zoning, and municipal/PUDA layout approvals.',
        keyLocalities: [
            'Sunny Enclave & Sector 125',
            'Sector 115 (Kharar–Landran Road)',
            'Gillco Valley & Sector 127',
            'Chandigarh–Kharar Highway (NH-205A)',
            'Kharar–Kurali Road Corridor',
            'Desumajra & Jhungian',
        ],
        dueDiligenceFocus: [
            'Distinguish clearly between GMADA/RERA-approved colonies and unapproved subdivisions before paying booking amounts.',
            'Verify municipal water, sewer connections, and approach-road width documented in the colony approval.',
            'Check complete chain of sale deeds and bank home-loan empanelment status.',
        ],
        nearbyCities: ['mohali', 'new-chandigarh', 'chandigarh', 'zirakpur'],
    },
    {
        slug: 'new-chandigarh',
        name: 'New Chandigarh',
        state: 'Punjab',
        authority: 'GMADA (Mullanpur Local Planning Area) & Punjab RERA',
        image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1600',
        videos: [
            'https://cdn.pixabay.com/video/2023/12/04/191989-890786523_large.mp4',
            'https://cdn.pixabay.com/video/2025/05/27/282084_large.mp4',
            'https://cdn.pixabay.com/video/2024/05/20/212858_large.mp4',
        ],
        description: 'Mullanpur Master-Planned Urban Expansion',
        answerFirst:
            'New Chandigarh (Mullanpur LPA, SAS Nagar district, Punjab) is a GMADA master-planned urban extension north-west of Chandigarh via Dakshin Marg and Madhya Marg extensions. Opportunities centre on Eco City residential plots, integrated private townships, villas, and Medicity institutional/commercial corridors.',
        introduction:
            'Designed under the Mullanpur Master Plan against the Shivalik backdrop and linked directly to PGI Chandigarh and Sector 11/15 via wide dual-carriageway roads, New Chandigarh focuses on low-density plotted developments, Eco City sectors, Medicity health infrastructure, and planned commercial hubs.',
        residentialOverview:
            'Housing inventory centres on GMADA Eco City I & II plotted sectors alongside large integrated RERA-registered private townships featuring residential plots, independent villas, and low-rise/high-rise residences along the PR-4 and Madhya Marg Extension axes.',
        commercialOverview:
            'Commercial and institutional formats include township SCO bays, neighbourhood convenience plazas, and designated institutional/healthcare sites near Medicity serving hospitals, clinics, corporate offices, and hospitality operators.',
        agriculturalNote:
            'Surrounding Mullanpur–Siswan–Baddi corridors remain closely governed by the Mullanpur Master Plan and Eco-Sensitive / Forest / Periphery norms. Agricultural or farmhouse buyers should obtain official GMADA zoning maps and verify Punjab Periphery Act rules.',
        keyLocalities: [
            'Eco City Phase I & II (GMADA)',
            'Medicity Zone',
            'Madhya Marg Extension Corridor',
            'PR-4 & PR-6 Road Belts',
            'Integrated Township Pockets',
            'Mullanpur Barrier Approach',
        ],
        dueDiligenceFocus: [
            'Check whether plots fall under GMADA direct allotment (Eco City) or a Punjab RERA-licensed private promoter.',
            'Verify Possession Letter, development charges (EDC/IDC) status, and actual site infrastructure completion.',
            'Confirm master-plan land-use conformity and forest/periphery clearance outside licensed township boundaries.',
        ],
        nearbyCities: ['chandigarh', 'mohali', 'kharar', 'panchkula'],
    },
];

export function isAllowedCity(value) {
    return Boolean(findAllowedCity(value));
}

export function findAllowedCity(value) {
    if (!value || typeof value !== 'string') return null;
    let decoded = value;
    try {
        decoded = decodeURIComponent(value);
    } catch {
        decoded = value;
    }
    const normalized = decoded.toLowerCase().trim().replace(/\s+/g, '-');
    return (
        CITY_DATA.find(
            (c) => c.slug === normalized || c.name.toLowerCase().trim().replace(/\s+/g, '-') === normalized
        ) || null
    );
}

export const CITY_FALLBACK_IMAGES = {
  'Kharar': '/images/mohali_drone.webp',
  'Zirakpur': '/images/mohali_drone.webp',
  'New Chandigarh': '/images/chandigarh_drone.webp',
};

export const getCityImage = (cityName, rawImage = '') => {
  if (rawImage && rawImage.startsWith('/images/')) return rawImage;
  if (cityName && CITY_FALLBACK_IMAGES[cityName]) return CITY_FALLBACK_IMAGES[cityName];
  if (rawImage) return rawImage;
  return '/images/kurukshetra_drone.webp';
};
