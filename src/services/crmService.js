/* global process */
import axios from 'axios';
import {
  resolveLookupText,
  sanitizePublicListing,
  sanitizePublicProject,
  sanitizePublicReviewsPayload,
  sanitizePublicSettingsPayload,
} from '../lib/crmPublicAllowlist.js';

const cache = {
  featuredProjects: new Map(),
  featuredDeals: new Map(),
};
const CACHE_TTL_MS = 5 * 60 * 1000;

const isProd = process.env.NODE_ENV === 'production';
const isServer = typeof window === 'undefined';
const API_URL = isServer
  ? (process.env.CRM_API_BASE_URL || (isProd ? 'https://api.bharatproperties.co/api/public' : 'http://localhost:4000/api/public'))
  : (process.env.NEXT_PUBLIC_CRM_API_URL || '/api/public');
const API_KEY = isServer ? (process.env.CRM_API_KEY || '') : '';

if (isServer && !API_KEY && isProd) {
  console.warn('[crmService] CRM_API_KEY is not set - upstream CRM requests may be rejected.');
}

const crmApi = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    ...(API_KEY ? { 'X-API-KEY': API_KEY } : {}),
  },
});

if (!isServer) {
  crmApi.interceptors.request.use(
    (config) => {
      if (config.method === 'get') {
        config.params = { ...config.params, _t: Date.now() };
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
}

async function getWithRetry(url, config = {}) {
  try {
    return await crmApi.get(url, config);
  } catch (err) {
    const status = err?.response?.status;
    const isRetryable =
      !status || status >= 500 || err.code === 'ECONNABORTED' || err.code === 'ECONNREFUSED';
    if (isRetryable) {
      await new Promise((r) => setTimeout(r, 800));
      return await crmApi.get(url, config);
    }
    throw err;
  }
}

const flattenMeasurement = (measure, defaultUnit = '') => {
  if (!measure) return '';
  if (typeof measure === 'string' || typeof measure === 'number') return String(measure);
  if (typeof measure === 'object') {
    const val = measure.value || measure.amount || '';
    const unit = measure.unit || defaultUnit;
    return val ? `${val} ${unit}`.trim() : '';
  }
  return '';
};

const fixDriveUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('/uploads/') || url.startsWith('uploads/')) {
    const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
    const UPLOAD_BASE = (
      process.env.CRM_UPLOAD_BASE_URL ||
      process.env.NEXT_PUBLIC_CRM_UPLOAD_BASE_URL ||
      'https://api.bharatproperties.co'
    ).replace(/\/+$/, '');
    return `${UPLOAD_BASE}${normalizedUrl}`;
  }
  if (url.includes('drive.google.com')) {
    const fileIdMatch = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/);
    if (fileIdMatch && fileIdMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${fileIdMatch[1]}`;
    }
  }
  return url;
};

const formatPrice = (amount) => {
  if (!amount) return 'Contact for Price';
  let numericValue = amount;
  if (typeof amount === 'object') {
    numericValue = amount.amount || amount.value;
  }
  if (!numericValue || Number.isNaN(Number(numericValue))) return 'Contact for Price';
  const num = Number(numericValue);
  if (num >= 10000000) return `₹ ${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹ ${(num / 100000).toFixed(2)} Lac`;
  return `₹ ${num.toLocaleString('en-IN')}`;
};

export const mapDealToProperty = (rawDeal) => {
  const deal = sanitizePublicListing(rawDeal);
  if (!deal) return null;

  const rawImagesList = [];
  if (deal.websiteMetadata?.featuredImage) {
    rawImagesList.push(deal.websiteMetadata.featuredImage);
  }

  const imageSources = [
    deal.propertyImages,
    deal.imagesDetail,
    deal.images,
    deal.inventoryImages,
    deal.inventoryId?.inventoryImages,
  ];
  for (const src of imageSources) {
    if (Array.isArray(src) && src.length > 0) {
      src.forEach((img) => {
        if (img) rawImagesList.push(typeof img === 'object' ? img?.url : img);
      });
      break;
    }
  }

  const intent = resolveLookupText(deal.intent, 'Sell');
  const isRentalIntent = /^(rent|lease)$/i.test(String(intent || '')) || Boolean(deal.rentalTrust);
  const floorLabel = (isRentalIntent || deal.rentalScope === 'FLOOR_WISE') && deal.floor ? String(deal.floor).trim() : '';

  const allBuiltupRows = deal.builtupDetails || deal.inventoryId?.builtupDetails || [];
  const scopedBuiltupRows = (floorLabel && Array.isArray(allBuiltupRows))
    ? allBuiltupRows.filter((row) => row && String(row.floor || '').trim().toLowerCase() === floorLabel.toLowerCase())
    : allBuiltupRows;
  const rawBuiltupDetails = (floorLabel && scopedBuiltupRows.length > 0) ? scopedBuiltupRows : (floorLabel ? [] : allBuiltupRows);
  if (Array.isArray(rawBuiltupDetails)) {
    rawBuiltupDetails.forEach((row) => {
      if (row && row.imageUrl) rawImagesList.push(row.imageUrl);
    });
  }

  const resolvedImages = [];
  const seenImages = new Set();
  rawImagesList.forEach((img) => {
    if (!img) return;
    const fixed = fixDriveUrl(img);
    if (fixed && !seenImages.has(fixed)) {
      seenImages.add(fixed);
      resolvedImages.push(fixed);
    }
  });

  const rawVideosList = [];
  const videoSources = [
    deal.propertyVideos,
    deal.videosDetail,
    deal.videos,
    deal.inventoryVideos,
    deal.inventoryId?.inventoryVideos,
  ];
  for (const src of videoSources) {
    if (Array.isArray(src) && src.length > 0) {
      src.forEach((vid) => {
        if (vid) rawVideosList.push(typeof vid === 'object' ? vid?.url : vid);
      });
      break;
    }
  }
  if (Array.isArray(rawBuiltupDetails)) {
    rawBuiltupDetails.forEach((row) => {
      if (row && row.videoUrl) rawVideosList.push(row.videoUrl);
    });
  }

  const resolvedVideos = [];
  const seenVideos = new Set();
  rawVideosList.forEach((vid) => {
    if (!vid) return;
    const fixed = fixDriveUrl(vid);
    if (fixed && !seenVideos.has(fixed)) {
      seenVideos.add(fixed);
      resolvedVideos.push(fixed);
    }
  });

  const getMediaDescription = (url) => {
    if (deal.websiteMetadata?.featuredImage && fixDriveUrl(deal.websiteMetadata.featuredImage) === url) {
      return 'Featured Property Image';
    }
    if (Array.isArray(rawBuiltupDetails)) {
      const matchedRow = rawBuiltupDetails.find((row) => row.imageUrl && fixDriveUrl(row.imageUrl) === url);
      if (matchedRow) {
        return `${matchedRow.floor || 'Floor'}${matchedRow.cluster ? ` - ${matchedRow.cluster}` : ''}`;
      }
    }
    return 'Property Image';
  };

  const getVideoDescription = (url) => {
    if (Array.isArray(rawBuiltupDetails)) {
      const matchedRow = rawBuiltupDetails.find((row) => row.videoUrl && fixDriveUrl(row.videoUrl) === url);
      if (matchedRow) {
        return `Walkthrough: ${matchedRow.floor || 'Floor'}${matchedRow.cluster ? ` - ${matchedRow.cluster}` : ''}`;
      }
    }
    return 'Property Video';
  };

  const media = [
    ...resolvedImages.map((url) => ({ type: 'image', url, description: getMediaDescription(url) })),
    ...resolvedVideos.map((url) => ({ type: 'video', url, description: getVideoDescription(url) })),
  ];

  const category = resolveLookupText(deal.category);
  const subCat = resolveLookupText(deal.subCategory);
  const propertyType = resolveLookupText(deal.propertyType, 'Residential');
  const sizeLabel = resolveLookupText(deal.sizeLabel) || resolveLookupText(deal.unitSpecification?.sizeLabel);
  const availableString = `Available For ${intent}`.trim();

  const cleanProjectName = resolveLookupText(deal.projectName);
  const rawBlock = resolveLookupText(deal.block);
  const blockString = rawBlock && rawBlock !== 'N/A' ? rawBlock : '';

  const floorsMap = {};
  if (Array.isArray(rawBuiltupDetails)) {
    rawBuiltupDetails.forEach((row) => {
      const floorName = row.floor || 'Standard Floor';
      if (!floorsMap[floorName]) floorsMap[floorName] = [];
      floorsMap[floorName].push({
        name: row.cluster || 'Room/Area',
        length: row.length || '0',
        breadth: row.width || '0',
        area: row.totalArea || String(parseFloat(row.length) * parseFloat(row.width) || '0'),
        imageUrl: row.imageUrl ? fixDriveUrl(row.imageUrl) : '',
        videoUrl: row.videoUrl ? fixDriveUrl(row.videoUrl) : '',
      });
    });
  }

  const formattedFloors = Object.keys(floorsMap).map((floorName) => ({
    name: floorName,
    clusters: floorsMap[floorName],
  }));

  let builtupType = resolveLookupText(deal.builtupType) || resolveLookupText(deal.inventoryId?.builtupType, 'Standard Layout');
  if (builtupType === '69cfec103dc8a3ece367942d') builtupType = 'Vacant';

  const rawFurnishedItems = deal.furnishedItems || deal.inventoryId?.furnishedItems;
  const occupationRaw = deal.occupationDate || deal.inventoryId?.occupationDate;
  const furnishingObj = {
    furnishing: resolveLookupText(deal.furnishType) || resolveLookupText(deal.propertyDetails?.furnishing) || resolveLookupText(deal.inventoryId?.furnishType, 'Unfurnished'),
    furnishingDetails:
      typeof rawFurnishedItems === 'string' && rawFurnishedItems
        ? rawFurnishedItems.split(',').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(rawFurnishedItems)
          ? rawFurnishedItems
          : [],
    occupationDate: occupationRaw ? new Date(occupationRaw).toLocaleDateString('en-GB') : 'TBD',
    age: deal.ageOfConstruction || deal.inventoryId?.ageOfConstruction || 'New',
  };

  const rawDesc =
    deal.websiteMetadata?.description &&
    deal.websiteMetadata.description !== 'Check out this new property listing at Bharat Properties.' &&
    deal.websiteMetadata.description !== 'Check out this updated property listing at Bharat Properties.'
      ? deal.websiteMetadata.description
      : deal.description || deal.websiteMetadata?.description || '';

  const parsedLat = parseFloat(deal.latitude);
  const parsedLng = parseFloat(deal.longitude);
  const coords =
    Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && (parsedLat !== 0 || parsedLng !== 0)
      ? { lat: parsedLat, lng: parsedLng }
      : null;

  const unitNo = deal.unitNo || deal.inventoryId?.unitNo || '';
  const statusStr = resolveLookupText(deal.status, 'Available');
  const rawRentOrPrice = deal.rentalTrust?.monthlyRent || deal.price || deal.quotePrice || 0;
  const displayPrice =
    isRentalIntent && Number(rawRentOrPrice || 0) > 0
      ? `${formatPrice(rawRentOrPrice)} / mo`
      : formatPrice(deal.price || deal.quotePrice);

  return {
    id: deal._id || deal.id,
    slug: deal.websiteMetadata?.slug || deal._id || deal.id,
    isPublished: deal.isPublished !== false,
    title:
      deal.websiteMetadata?.title ||
      (deal.propertyDetails?.bhk ? `${deal.propertyDetails.bhk} BHK ` : '') +
        (floorLabel ? `${floorLabel} ` : '') +
        (blockString || propertyType || 'Property') +
        (cleanProjectName ? ` at ${cleanProjectName}` : ''),
    unitName: deal.websiteMetadata?.title || [blockString || cleanProjectName || 'Property', floorLabel].filter(Boolean).join(' · '),
    projectName: cleanProjectName,
    floor: floorLabel || undefined,
    rentalScope: deal.rentalScope || undefined,
    floorBuiltupSummary: deal.floorBuiltupSummary || undefined,
    price: displayPrice,
    isRental: isRentalIntent,
    rentalTrust: deal.rentalTrust || null,
    location: {
      city: resolveLookupText(deal.locationDetails?.city) || resolveLookupText(deal.location) || resolveLookupText(deal.address?.city, 'Unknown'),
      display: cleanProjectName || blockString || 'Property',
      address: resolveLookupText(deal.address?.address) || resolveLookupText(deal.locationDetails?.city) || resolveLookupText(deal.location),
      street: resolveLookupText(deal.address?.street),
      locality: resolveLookupText(deal.locationDetails?.locality) || resolveLookupText(deal.address?.locality),
      state: resolveLookupText(deal.locationDetails?.state) || resolveLookupText(deal.address?.state, 'Haryana'),
      country: resolveLookupText(deal.address?.country, 'India'),
      zip: deal.address?.zip || '',
    },
    beds: String(deal.propertyDetails?.bhk || '0'),
    baths: String(deal.propertyDetails?.bathrooms || '0'),
    sqft: sizeLabel || flattenMeasurement(deal.size, deal.sizeUnit || 'Sq.Ft') || 'Area on Request',
    block: blockString,
    image: deal.websiteMetadata?.featuredImage ? fixDriveUrl(deal.websiteMetadata.featuredImage) : resolvedImages[0] || null,
    images: resolvedImages,
    media,
    status: statusStr,
    type: propertyType,
    propertyType,
    category: category || 'Residential',
    subCategory: subCat,
    sizeLabel: sizeLabel || flattenMeasurement(deal.size, deal.sizeUnit || 'Sq.Ft') || 'Area on Request',
    unitType: resolveLookupText(deal.unitType) || resolveLookupText(deal.inventoryId?.unitType, 'Ordinary'),
    width: resolveLookupText(deal.width) || resolveLookupText(deal.inventoryId?.width) || resolveLookupText(deal.inventoryId?.frontage),
    length: resolveLookupText(deal.length) || resolveLookupText(deal.inventoryId?.length) || resolveLookupText(deal.inventoryId?.depth),
    intent,
    availableString,
    description: rawDesc,
    builtupDetails: {
      type: builtupType,
      area: String(deal.size || '0'),
      unit: deal.sizeUnit || 'Sq.Ft',
      floors: formattedFloors,
    },
    construction: furnishingObj,
    coords,
    technical: {
      floorNumber: floorLabel || deal.propertyDetails?.floorNumber || 'N/A',
      totalFloors: deal.propertyDetails?.totalFloors || 'N/A',
      facing: resolveLookupText(deal.propertyDetails?.facing, 'N/A'),
      direction: resolveLookupText(deal.propertyDetails?.direction, 'N/A'),
      roadWidth: resolveLookupText(deal.propertyDetails?.roadWidth, 'N/A'),
      age: deal.propertyDetails?.ageOfProperty || 'New',
      registration: deal.priceDetails?.registrationCharges || 'Extra',
      maintenance: deal.priceDetails?.maintenanceCharges || 'N/A',
    },
    unitNo: unitNo || 'N/A',
    ownership: resolveLookupText(deal.propertyDetails?.ownership, 'Freehold'),
    stage: statusStr,
    rawPrice: Number(deal.price || deal.quotePrice || 0) || 0,
    collectorRate: deal.collectorRate || null,
    collectorRateUnit: deal.collectorRate ? deal.collectorRateUnit || 'Sq Yard' : null,
    collectorValue: deal.collectorValue || null,
    pricingNature: deal.pricingNature || { negotiable: false, fixed: false },
    seo: {
      title: deal.websiteMetadata?.metaTitle,
      description: deal.websiteMetadata?.metaDescription,
      tags: deal.websiteMetadata?.tags || [],
    },
    updatedAt: deal.updatedAt || deal.publishedAt || deal.createdAt || null,
  };
};

export const mapProjectToWebProject = (rawProject) => {
  const project = sanitizePublicProject(rawProject);
  if (!project) return null;

  const projectImages = (project.projectImages || [])
    .map((img) => ({
      url: fixDriveUrl(typeof img === 'object' ? img.url || img.path : img),
      category: typeof img === 'object' ? img.category || 'Other' : 'Other',
      title: typeof img === 'object' ? img.title || '' : '',
    }))
    .filter((img) => img.url);

  const amenityMap = project.amenities || {};
  const enabledAmenities = Object.keys(amenityMap).filter(
    (key) => amenityMap[key] === true || amenityMap[key] === 'true'
  );

  const categorizedAmenities = {
    basic: enabledAmenities.filter((a) =>
      ['Swimming Pool', 'Gymnasium', 'Club House', 'Power Supply', 'Power Backup', 'Water Supply', 'Lift'].includes(a)
    ),
    security: enabledAmenities.filter((a) =>
      ['24x7 Security', 'Fire Fighting System', 'Intercom', 'CCTV', 'Gated Community'].includes(a)
    ),
    others: enabledAmenities.filter(
      (a) =>
        ![
          'Swimming Pool',
          'Gymnasium',
          'Club House',
          'Power Supply',
          'Power Backup',
          'Water Supply',
          'Lift',
          '24x7 Security',
          'Fire Fighting System',
          'Intercom',
          'CCTV',
          'Gated Community',
        ].includes(a)
    ),
  };

  const featuredImage =
    fixDriveUrl(project.websiteMetadata?.featuredImage) ||
    projectImages.find((img) => img.category === 'Main' || img.category === 'main')?.url ||
    (projectImages[0] ? projectImages[0].url : null);

  return {
    id: project._id || project.id,
    slug: project.websiteMetadata?.slug || project._id || project.id,
    isPublished: project.isPublished !== false,
    name: project.name,
    developer: { name: project.developerName || 'Bharat Properties' },
    images: projectImages,
    image: featuredImage,
    featuredImage,
    status: resolveLookupText(project.status, 'Active'),
    location: resolveLookupText(project.address?.city) || resolveLookupText(project.locationSearch, 'Unknown'),
    landArea: flattenMeasurement(project.landArea, project.landAreaUnit || 'Acres'),
    totalBlocks: project.totalBlocks || 0,
    totalFloors: project.totalFloors || 0,
    totalUnits: project.totalUnits || 0,
    launchDate: project.launchDate,
    launchedOn: project.launchDate,
    expectedCompletion: project.expectedCompletionDate,
    category: Array.isArray(project.category)
      ? project.category.map((c) => resolveLookupText(c)).filter(Boolean).join(', ')
      : resolveLookupText(project.category, 'Real Estate'),
    subCategory: Array.isArray(project.subCategory)
      ? project.subCategory.map((s) => resolveLookupText(s)).filter(Boolean)
      : [],
    parkingType: Array.isArray(project.parkingType)
      ? project.parkingType.map((p) => resolveLookupText(p)).filter(Boolean)
      : resolveLookupText(project.parkingType)
        ? [resolveLookupText(project.parkingType)]
        : [],
    unitSizes:
      project.pricing?.unitPrices?.map((u) => ({
        label: `${resolveLookupText(u.subCategory)} - ${flattenMeasurement(u.size)}`.replace(/^ - /, ''),
        price: formatPrice(u.price),
      })) || [],
    description: project.websiteMetadata?.description || project.description,
    overview: project.websiteMetadata?.description || project.description,
    rera: project.reraNumber,
    reraNumber: project.reraNumber,
    possession: project.possessionDate,
    amenities: categorizedAmenities,
    blocks: project.blocks || [],
    brochure: project.brochure,
    floorPlans: project.floorPlans || [],
    approvedBanks: project.approvedBanks || [],
    deals: (project.associatedDeals || []).map(mapDealToProperty).filter(Boolean),
    address: {
      city: resolveLookupText(project.address?.city),
      locality: resolveLookupText(project.address?.locality),
      state: resolveLookupText(project.address?.state),
      country: resolveLookupText(project.address?.country, 'India'),
      street: resolveLookupText(project.address?.street),
      zip: project.address?.zip || project.address?.pincode || '',
    },
    seo: {
      title: project.websiteMetadata?.metaTitle,
      description: project.websiteMetadata?.metaDescription,
      tags: project.websiteMetadata?.tags || [],
    },
    updatedAt: project.updatedAt || project.publishedAt || project.createdAt || null,
  };
};

export const fetchListings = async (filters = {}) => {
  try {
    const {
      limit,
      type,
      city,
      status,
      intent,
      project,
      block,
      furnishing,
      tenantPreference,
      minRent,
      maxRent,
    } = filters || {};
    const params = new URLSearchParams();
    params.set('limit', String(limit ?? (isServer ? 500 : 200)));
    for (const [k, v] of Object.entries({ type, city, status, intent, project, block, furnishing, tenantPreference, minRent, maxRent })) {
      if (v !== undefined && v !== null && String(v).trim() !== '' && v !== 'All') {
        params.set(k, String(v).trim());
      }
    }
    const response = await getWithRetry(`/listings?${params.toString()}`);
    const deals = response.data?.data || [];
    return deals.map(mapDealToProperty).filter(Boolean);
  } catch (error) {
    console.error('Error fetching listings from CRM:', error?.message || 'unknown');
    return [];
  }
};

export const fetchProjects = async () => {
  try {
    const response = await getWithRetry('/projects');
    const projects = response.data?.data || [];
    return projects.map(mapProjectToWebProject).filter(Boolean);
  } catch (error) {
    console.error('Error fetching projects from CRM:', error?.message || 'unknown');
    return [];
  }
};

export const fetchProjectBySlug = async (slug) => {
  if (!slug || typeof slug !== 'string') return null;
  try {
    const response = await getWithRetry(`/projects/${encodeURIComponent(slug)}`);
    return response.data?.data ? mapProjectToWebProject(response.data.data) : null;
  } catch (error) {
    const status = error?.response?.status;
    if (status && status >= 400 && status < 500) return null;
    console.error(`Error fetching project ${slug}:`, error?.message || 'unknown');
    throw new Error(`CRM request failed for project ${slug}`);
  }
};

export const fetchListingBySlug = async (slug) => {
  if (!slug || typeof slug !== 'string') return null;
  try {
    const response = await getWithRetry(`/listings/${encodeURIComponent(slug)}`);
    return response.data?.data ? mapDealToProperty(response.data.data) : null;
  } catch (error) {
    const status = error?.response?.status;
    if (status && status >= 400 && status < 500) return null;
    console.error(`Error fetching listing ${slug}:`, error?.message || 'unknown');
    throw new Error(`CRM request failed for listing ${slug}`);
  }
};

export const submitListing = async (formData) => {
  try {
    const response = await crmApi.post('/submit-property', formData);
    return response.data;
  } catch (error) {
    console.error('Error submitting property to CRM:', error?.message || 'unknown');
    throw error;
  }
};

export const submitLead = async (formData) => {
  try {
    const response = await crmApi.post('/submit-lead', formData);
    return response.data;
  } catch (error) {
    console.error('Error submitting lead to CRM:', error?.message || 'unknown');
    throw error;
  }
};

export const fetchFeaturedDeals = async (type = 'latest', city = '') => {
  const cacheKey = `${type}:${city}`;
  const now = Date.now();
  const cached = cache.featuredDeals.get(cacheKey);
  if (cached && cached.expiry > now) {
    return cached.data;
  }

  try {
    let url = `/listings?type=${encodeURIComponent(type)}&limit=8`;
    if (city) url += `&city=${encodeURIComponent(city)}`;

    const response = await getWithRetry(url);
    const deals = response.data?.data || [];
    const result = deals.map(mapDealToProperty).filter(Boolean);
    cache.featuredDeals.set(cacheKey, { data: result, expiry: now + CACHE_TTL_MS });
    return result;
  } catch (error) {
    console.error('Error fetching featured deals:', error?.message || 'unknown');
    return [];
  }
};

export const fetchFeaturedProjects = async (status = '', city = '') => {
  const cacheKey = `${status}:${city}`;
  const now = Date.now();
  const cached = cache.featuredProjects.get(cacheKey);
  if (cached && cached.expiry > now) {
    return cached.data;
  }

  try {
    let url = '/projects?limit=8';
    if (status && status !== 'All') url += `&status=${encodeURIComponent(status)}`;
    if (city) url += `&city=${encodeURIComponent(city)}`;
    const response = await getWithRetry(url);
    const projects = response.data?.data || [];
    const result = projects
      .map((raw) => sanitizePublicProject(raw))
      .filter(Boolean)
      .map((p) => ({
        id: p._id || p.id,
        slug: p.websiteMetadata?.slug || p._id || p.id,
        name: p.name,
        developer: p.developerName || 'Bharat Properties',
        category: Array.isArray(p.category)
          ? p.category.map((c) => resolveLookupText(c)).filter(Boolean).join(', ')
          : resolveLookupText(p.category),
        location: resolveLookupText(p.address?.city) || resolveLookupText(p.locationSearch, 'Unknown'),
        status: resolveLookupText(p.status, 'Active'),
        image:
          fixDriveUrl(
            p.websiteMetadata?.featuredImage ||
              p.projectImages?.find((img) => img.category === 'Main' || img.category === 'main')?.url ||
              p.projectImages?.find((img) => img.category === 'Main' || img.category === 'main')?.path ||
              p.projectImages?.[0]?.url ||
              p.projectImages?.[0]?.path
          ) || null,
        price: p.pricing?.basePrice?.amount
          ? `${p.pricing.basePrice.amount} ${p.pricing.basePrice.unit || ''}`.trim()
          : 'Contact for Price',
      }));
    cache.featuredProjects.set(cacheKey, { data: result, expiry: now + CACHE_TTL_MS });
    return result;
  } catch (error) {
    console.error('Error fetching featured projects:', error?.message || 'unknown');
    return [];
  }
};

export const fetchPublicSettings = async () => {
  try {
    const response = await crmApi.get('/public-settings');
    return sanitizePublicSettingsPayload(response.data?.data);
  } catch (error) {
    console.error('Error fetching public settings:', error?.message || 'unknown');
    return { relations: [], activityMasterFields: { callPurposes: [], meetingPurposes: [], siteVisitTypes: [] } };
  }
};

export const fetchAvailableUnits = async (project, block) => {
  try {
    const response = await crmApi.get('/available-units', {
      params: { project, block },
    });
    return Array.isArray(response.data?.data) ? response.data.data : [];
  } catch (error) {
    console.error('Error fetching available units:', error?.message || 'unknown');
    return [];
  }
};

export const fetchGoogleReviews = async () => {
  try {
    const response = await crmApi.get('/google-reviews');
    return sanitizePublicReviewsPayload(response.data?.data);
  } catch (error) {
    console.error('Error fetching Google reviews:', error?.message || 'unknown');
    return { reviews: [], rating: 0, totalReviews: 0 };
  }
};

export default {
  fetchListings,
  fetchFeaturedDeals,
  fetchFeaturedProjects,
  fetchProjects,
  fetchListingBySlug,
  fetchProjectBySlug,
  submitListing,
  submitLead,
  fetchPublicSettings,
  fetchAvailableUnits,
  fetchGoogleReviews,
};
