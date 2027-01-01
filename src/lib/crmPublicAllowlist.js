/**
 * Strict Public Data Allowlist & Sanitizer for CRM Responses.
 *
 * Security boundary: Never assume data is public merely because the upstream
 * CRM returned it. Every listing, project, unit, review, and settings payload
 * is filtered through positive field allowlists before entering API proxy
 * responses, RSC props, or client state.
 */

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const CONFIDENTIAL_RE = /^confidential$/i;

export function isRawObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_RE.test(value.trim());
}

export function sanitizeSafeUrl(url) {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeScalar(val) {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : undefined;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || OBJECT_ID_RE.test(trimmed) || CONFIDENTIAL_RE.test(trimmed)) return undefined;
    return trimmed;
  }
  return undefined;
}

export function resolveLookupText(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  let str = '';
  if (typeof val === 'object') {
    str = String(val.lookup_value || val.name || val.label || val.title || '');
  } else {
    str = String(val);
  }
  str = str.trim();
  if (!str || OBJECT_ID_RE.test(str) || CONFIDENTIAL_RE.test(str)) return fallback;
  return str;
}

const pickLookupValue = (val) => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || OBJECT_ID_RE.test(trimmed) || CONFIDENTIAL_RE.test(trimmed)) return undefined;
    return trimmed;
  }
  if (typeof val === 'object') {
    const text = val.lookup_value || val.name || val.label || val.title;
    if (text === null || text === undefined) return undefined;
    const trimmed = String(text).trim();
    if (!trimmed || OBJECT_ID_RE.test(trimmed) || CONFIDENTIAL_RE.test(trimmed)) return undefined;
    return trimmed;
  }
  return undefined;
};

const sanitizeMeasurement = (val) => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
  if (typeof val === 'string') return sanitizeScalar(val);
  if (typeof val === 'object' && !Array.isArray(val)) {
    const value = sanitizeScalar(val.value);
    const unit = sanitizeScalar(val.unit);
    if (value === undefined && unit === undefined) return undefined;
    return {
      ...(value !== undefined ? { value } : {}),
      ...(unit !== undefined ? { unit } : {}),
    };
  }
  return undefined;
};

const sanitizeStringList = (list, maxItems = 50) => {
  if (!Array.isArray(list)) return undefined;
  return list
    .map((item) => sanitizeScalar(item))
    .filter((item) => typeof item === 'string')
    .slice(0, maxItems);
};

const sanitizeMediaEntry = (entry) => {
  if (!entry) return null;
  if (typeof entry === 'string') {
    return sanitizeSafeUrl(entry) || null;
  }
  if (typeof entry === 'object' && !Array.isArray(entry)) {
    const url = sanitizeSafeUrl(entry.url) || sanitizeSafeUrl(entry.path);
    if (!url) return null;
    const result = { url };
    const category = sanitizeScalar(entry.category);
    const title = sanitizeScalar(entry.title);
    if (category) result.category = String(category);
    if (title) result.title = String(title);
    return result;
  }
  return null;
};

const sanitizeMediaList = (list) => {
  if (!Array.isArray(list)) return undefined;
  return list.map(sanitizeMediaEntry).filter(Boolean);
};

const sanitizeBuiltupRows = (rows) => {
  if (!Array.isArray(rows)) return undefined;
  return rows
    .filter((row) => row && typeof row === 'object' && !Array.isArray(row))
    .map((row) => {
      const lengthVal = sanitizeScalar(row.length);
      const widthVal = sanitizeScalar(row.width);
      const areaVal = sanitizeScalar(row.totalArea);
      const imageUrl = sanitizeSafeUrl(row.imageUrl);
      const videoUrl = sanitizeSafeUrl(row.videoUrl);
      return {
        floor: sanitizeScalar(row.floor) !== undefined ? String(sanitizeScalar(row.floor)) : undefined,
        cluster: sanitizeScalar(row.cluster) !== undefined ? String(sanitizeScalar(row.cluster)) : undefined,
        length: lengthVal !== undefined ? String(lengthVal) : undefined,
        width: widthVal !== undefined ? String(widthVal) : undefined,
        totalArea: areaVal !== undefined ? String(areaVal) : undefined,
        imageUrl,
        videoUrl,
      };
    });
};

const sanitizeAddress = (addr, { shareLocation = true, isProject = false } = {}) => {
  if (!addr || typeof addr !== 'object' || Array.isArray(addr)) return undefined;
  const hidden = !isProject && shareLocation === false;
  const pincode = sanitizeScalar(addr.pincode);
  const zip = sanitizeScalar(addr.zip);

  return {
    hNo: hidden ? undefined : pickLookupValue(addr.hNo),
    address: hidden ? undefined : pickLookupValue(addr.address),
    street: hidden ? undefined : pickLookupValue(addr.street),
    landmark: hidden ? undefined : pickLookupValue(addr.landmark),
    area: hidden ? undefined : pickLookupValue(addr.area),
    location: hidden ? undefined : pickLookupValue(addr.location),
    tehsil: hidden ? undefined : pickLookupValue(addr.tehsil),
    postOffice: hidden ? undefined : pickLookupValue(addr.postOffice),
    locality: pickLookupValue(addr.locality),
    city: pickLookupValue(addr.city),
    state: pickLookupValue(addr.state),
    country: pickLookupValue(addr.country),
    pincode: hidden ? undefined : (pincode !== undefined ? String(pincode) : undefined),
    zip: hidden ? undefined : (zip !== undefined ? String(zip) : (pincode !== undefined ? String(pincode) : undefined)),
  };
};

const sanitizeLocationDetails = (locDetails) => {
  if (!locDetails || typeof locDetails !== 'object' || Array.isArray(locDetails)) return undefined;
  return {
    city: pickLookupValue(locDetails.city),
    locality: pickLookupValue(locDetails.locality),
    state: pickLookupValue(locDetails.state),
    country: pickLookupValue(locDetails.country),
  };
};

const sanitizeUnitNumber = (val, shareUnitNumber) => {
  if (shareUnitNumber === false) return undefined;
  const scalar = sanitizeScalar(val);
  return scalar !== undefined ? String(scalar) : undefined;
};

export function sanitizePublicListing(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.isPublished === false || raw.isPrivate === true || raw.isArchived === true) return null;

  const meta =
    raw.websiteMetadata && typeof raw.websiteMetadata === 'object' && !Array.isArray(raw.websiteMetadata)
      ? raw.websiteMetadata
      : null;
  const shareLocation = meta?.shareLocation !== false;
  const shareUnitNumber = meta?.shareUnitNumber !== false;

  const invSource =
    (raw.inventoryId && typeof raw.inventoryId === 'object' && !Array.isArray(raw.inventoryId) ? raw.inventoryId : null) ||
    (raw.inventoryInfo && typeof raw.inventoryInfo === 'object' && !Array.isArray(raw.inventoryInfo) ? raw.inventoryInfo : null);

  const sanitizedWebsiteMetadata = meta
    ? {
        slug: sanitizeScalar(meta.slug) !== undefined ? String(sanitizeScalar(meta.slug)) : undefined,
        title: sanitizeScalar(meta.title) !== undefined ? String(sanitizeScalar(meta.title)) : undefined,
        description: sanitizeScalar(meta.description) !== undefined ? String(sanitizeScalar(meta.description)) : undefined,
        featuredImage: sanitizeSafeUrl(meta.featuredImage),
        metaTitle: sanitizeScalar(meta.metaTitle) !== undefined ? String(sanitizeScalar(meta.metaTitle)) : undefined,
        metaDescription: sanitizeScalar(meta.metaDescription) !== undefined ? String(sanitizeScalar(meta.metaDescription)) : undefined,
        tags: sanitizeStringList(meta.tags, 20),
        images: sanitizeMediaList(meta.images),
        videos: sanitizeMediaList(meta.videos),
        shareLocation,
        shareUnitNumber,
      }
    : undefined;

  const intentStr = Array.isArray(raw.intent)
    ? raw.intent.map(pickLookupValue).filter(Boolean).join(', ')
    : pickLookupValue(raw.intent);
  const floorStr = sanitizeScalar(raw.floor) !== undefined ? String(sanitizeScalar(raw.floor)).trim() : undefined;
  const rentalScopeStr = sanitizeScalar(raw.rentalScope) !== undefined ? String(sanitizeScalar(raw.rentalScope)).trim() : undefined;
  const isFloorScoped = Boolean(
    rentalScopeStr === 'FLOOR_WISE' ||
    (floorStr && /^(rent|lease)$/i.test(String(intentStr || '')) && !/^whole/i.test(floorStr))
  );
  const filterBuiltupRowsByFloor = (rows) => {
    const cleanRows = sanitizeBuiltupRows(rows);
    if (!isFloorScoped || !floorStr || !Array.isArray(cleanRows)) return cleanRows;
    return cleanRows.filter((row) => row && String(row.floor || '').trim().toLowerCase() === floorStr.toLowerCase());
  };

  const sanitizedInventory = invSource
    ? {
        inventoryImages: sanitizeMediaList(invSource.inventoryImages),
        inventoryVideos: sanitizeMediaList(invSource.inventoryVideos),
        builtupDetails: filterBuiltupRowsByFloor(invSource.builtupDetails),
        builtupType: pickLookupValue(invSource.builtupType),
        furnishType: pickLookupValue(invSource.furnishType),
        furnishedItems: Array.isArray(invSource.furnishedItems)
          ? sanitizeStringList(invSource.furnishedItems, 50)
          : sanitizeScalar(invSource.furnishedItems),
        occupationDate: sanitizeScalar(invSource.occupationDate),
        ageOfConstruction: sanitizeScalar(invSource.ageOfConstruction),
        unitType: pickLookupValue(invSource.unitType),
        width: sanitizeScalar(invSource.width),
        length: sanitizeScalar(invSource.length),
        frontage: sanitizeScalar(invSource.frontage),
        depth: sanitizeScalar(invSource.depth),
        unitNo: sanitizeUnitNumber(invSource.unitNo || invSource.unitNumber, shareUnitNumber),
      }
    : undefined;

  const unitSpec =
    raw.unitSpecification && typeof raw.unitSpecification === 'object' && !Array.isArray(raw.unitSpecification)
      ? {
          sizeLabel: pickLookupValue(raw.unitSpecification.sizeLabel),
          facing: pickLookupValue(raw.unitSpecification.facing),
          direction: pickLookupValue(raw.unitSpecification.direction),
          roadWidth: pickLookupValue(raw.unitSpecification.roadWidth),
          ownership: pickLookupValue(raw.unitSpecification.ownership),
          length: sanitizeScalar(raw.unitSpecification.length),
          width: sanitizeScalar(raw.unitSpecification.width),
          totalSaleableArea: sanitizeMeasurement(raw.unitSpecification.totalSaleableArea),
          builtUpArea: sanitizeMeasurement(raw.unitSpecification.builtUpArea),
          carpetArea: sanitizeMeasurement(raw.unitSpecification.carpetArea),
        }
      : undefined;

  const propDetails =
    raw.propertyDetails && typeof raw.propertyDetails === 'object' && !Array.isArray(raw.propertyDetails)
      ? {
          bhk: sanitizeScalar(raw.propertyDetails.bhk),
          bathrooms: sanitizeScalar(raw.propertyDetails.bathrooms),
          floorNumber: sanitizeScalar(raw.propertyDetails.floorNumber),
          totalFloors: sanitizeScalar(raw.propertyDetails.totalFloors),
          facing: pickLookupValue(raw.propertyDetails.facing),
          direction: pickLookupValue(raw.propertyDetails.direction),
          roadWidth: pickLookupValue(raw.propertyDetails.roadWidth),
          ageOfProperty: sanitizeScalar(raw.propertyDetails.ageOfProperty),
          ownership: pickLookupValue(raw.propertyDetails.ownership),
          furnishing: pickLookupValue(raw.propertyDetails.furnishing),
        }
      : undefined;

  const priceDetails =
    raw.priceDetails && typeof raw.priceDetails === 'object' && !Array.isArray(raw.priceDetails)
      ? {
          registrationCharges: sanitizeScalar(raw.priceDetails.registrationCharges),
          maintenanceCharges: sanitizeScalar(raw.priceDetails.maintenanceCharges),
        }
      : undefined;

  return {
    _id: raw._id ? String(raw._id) : undefined,
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    isPublished: raw.isPublished !== false,
    websiteMetadata: sanitizedWebsiteMetadata,
    projectName: pickLookupValue(raw.projectName),
    block: shareLocation ? pickLookupValue(raw.block) : undefined,
    unitNo: sanitizeUnitNumber(raw.unitNo || raw.unitNumber, shareUnitNumber),
    floor: floorStr,
    rentalScope: rentalScopeStr,
    floorBuiltupSummary:
      raw.floorBuiltupSummary && typeof raw.floorBuiltupSummary === 'object' && !Array.isArray(raw.floorBuiltupSummary)
        ? {
            floor: sanitizeScalar(raw.floorBuiltupSummary.floor) !== undefined ? String(sanitizeScalar(raw.floorBuiltupSummary.floor)) : undefined,
            totalArea: sanitizeScalar(raw.floorBuiltupSummary.totalArea),
            areaUnit: sanitizeScalar(raw.floorBuiltupSummary.areaUnit) !== undefined ? String(sanitizeScalar(raw.floorBuiltupSummary.areaUnit)) : undefined,
            rowCount: sanitizeScalar(raw.floorBuiltupSummary.rowCount),
            clusters: sanitizeStringList(raw.floorBuiltupSummary.clusters, 20),
          }
        : undefined,
    unitType: pickLookupValue(raw.unitType),
    propertyType: pickLookupValue(raw.propertyType),
    category: pickLookupValue(raw.category),
    subCategory: pickLookupValue(raw.subCategory || raw.subCategoryName),
    intent: Array.isArray(raw.intent)
      ? raw.intent.map(pickLookupValue).filter(Boolean).join(', ') || undefined
      : pickLookupValue(raw.intent),
    size: sanitizeMeasurement(raw.size),
    sizeUnit: sanitizeScalar(raw.sizeUnit),
    sizeLabel: pickLookupValue(raw.sizeLabel),
    width: sanitizeScalar(raw.width),
    length: sanitizeScalar(raw.length),
    builtupType: pickLookupValue(raw.builtupType),
    price: sanitizeMeasurement(raw.price),
    quotePrice: sanitizeMeasurement(raw.quotePrice),
    priceDetails,
    pricingNature:
      raw.pricingNature && typeof raw.pricingNature === 'object' && !Array.isArray(raw.pricingNature)
        ? {
            negotiable: raw.pricingNature.negotiable === true,
            fixed: raw.pricingNature.fixed === true,
          }
        : undefined,
    collectorRate: typeof raw.collectorRate === 'number' && raw.collectorRate > 0 ? raw.collectorRate : undefined,
    collectorRateUnit: sanitizeScalar(raw.collectorRateUnit),
    collectorValue: typeof raw.collectorValue === 'number' && raw.collectorValue > 0 ? raw.collectorValue : undefined,
    status: pickLookupValue(raw.status),
    location: pickLookupValue(raw.location),
    locationDetails: sanitizeLocationDetails(raw.locationDetails),
    address: sanitizeAddress(raw.address, { shareLocation, isProject: false }),
    latitude: shareLocation ? sanitizeScalar(raw.latitude) ?? null : null,
    longitude: shareLocation ? sanitizeScalar(raw.longitude) ?? null : null,
    propertyDetails: propDetails,
    unitSpecification: unitSpec,
    builtupDetails: filterBuiltupRowsByFloor(raw.builtupDetails),
    furnishType: pickLookupValue(raw.furnishType),
    furnishedItems: Array.isArray(raw.furnishedItems)
      ? sanitizeStringList(raw.furnishedItems, 50)
      : sanitizeScalar(raw.furnishedItems),
    occupationDate: sanitizeScalar(raw.occupationDate),
    ageOfConstruction: sanitizeScalar(raw.ageOfConstruction),
    description: typeof raw.description === 'string' ? raw.description : undefined,
    propertyImages: sanitizeMediaList(raw.propertyImages),
    imagesDetail: sanitizeMediaList(raw.imagesDetail),
    images: sanitizeMediaList(raw.images),
    inventoryImages: sanitizeMediaList(raw.inventoryImages),
    propertyVideos: sanitizeMediaList(raw.propertyVideos),
    videosDetail: sanitizeMediaList(raw.videosDetail),
    videos: sanitizeMediaList(raw.videos),
    inventoryVideos: sanitizeMediaList(raw.inventoryVideos),
    inventoryId: sanitizedInventory,
    rentalTrust:
      raw.rentalTrust && typeof raw.rentalTrust === 'object' && !Array.isArray(raw.rentalTrust)
        ? {
            hasActiveMandate: raw.rentalTrust.hasActiveMandate === true,
            mandateStatus: pickLookupValue(raw.rentalTrust.mandateStatus) || null,
            physicalInspectionPassed: raw.rentalTrust.physicalInspectionPassed === true,
            legalOwnershipVerified: raw.rentalTrust.legalOwnershipVerified === true,
            liveHeartbeatHealthy: raw.rentalTrust.liveHeartbeatHealthy === true,
            monthlyRent: sanitizeScalar(raw.rentalTrust.monthlyRent) ?? null,
            securityDeposit: sanitizeScalar(raw.rentalTrust.securityDeposit) ?? null,
            maintenanceCharges: sanitizeScalar(raw.rentalTrust.maintenanceCharges) ?? 0,
            preferredTenantType: pickLookupValue(raw.rentalTrust.preferredTenantType) || 'Any',
            availableFrom: sanitizeScalar(raw.rentalTrust.availableFrom) ?? null,
            furnishingStatus: pickLookupValue(raw.rentalTrust.furnishingStatus) || null,
            floor: sanitizeScalar(raw.rentalTrust.floor) ? String(sanitizeScalar(raw.rentalTrust.floor)) : null,
            rentalScope: sanitizeScalar(raw.rentalTrust.rentalScope) ? String(sanitizeScalar(raw.rentalTrust.rentalScope)) : null,
          }
        : undefined,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    createdAt: raw.createdAt,
  };
}

function sanitizeAmenities(rawAmenities) {
  if (!rawAmenities || typeof rawAmenities !== 'object' || Array.isArray(rawAmenities)) return undefined;
  const clean = {};
  for (const [key, value] of Object.entries(rawAmenities)) {
    if (typeof key !== 'string' || !key.trim()) continue;
    if (value === true || value === 'true') clean[key] = true;
    else if (value === false || value === 'false') clean[key] = false;
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

export function sanitizePublicProject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.isPublished === false || raw.isPrivate === true || raw.isArchived === true) return null;

  const meta =
    raw.websiteMetadata && typeof raw.websiteMetadata === 'object' && !Array.isArray(raw.websiteMetadata)
      ? raw.websiteMetadata
      : null;

  const sanitizedBlocks = Array.isArray(raw.blocks)
    ? raw.blocks
        .filter((b) => b && typeof b === 'object' && !Array.isArray(b))
        .map((b) => ({
          name: sanitizeScalar(b.name) !== undefined ? String(sanitizeScalar(b.name)) : undefined,
          category: pickLookupValue(b.category),
          subCategory: pickLookupValue(b.subCategory),
          landArea: sanitizeScalar(b.landArea),
          landAreaUnit: sanitizeScalar(b.landAreaUnit),
          floors: sanitizeScalar(b.floors),
          units: sanitizeScalar(b.units),
          totalBlocks: sanitizeScalar(b.totalBlocks),
          totalFloors: sanitizeScalar(b.totalFloors ?? b.floors),
          totalUnits: sanitizeScalar(b.totalUnits ?? b.units),
          status: pickLookupValue(b.status),
          launchedOn: sanitizeScalar(b.launchedOn ?? b.launchDate),
          expectedCompletion: sanitizeScalar(b.expectedCompletion ?? b.expectedCompletionDate),
          possession: sanitizeScalar(b.possession ?? b.possessionDate),
          parkingType: pickLookupValue(b.parkingType),
          reraNumber: sanitizeScalar(b.reraNumber),
        }))
    : undefined;

  const sanitizedPricing =
    raw.pricing && typeof raw.pricing === 'object' && !Array.isArray(raw.pricing)
      ? {
          pricingType: sanitizeScalar(raw.pricing.pricingType),
          basePrice:
            raw.pricing.basePrice && typeof raw.pricing.basePrice === 'object' && !Array.isArray(raw.pricing.basePrice)
              ? {
                  amount: sanitizeScalar(raw.pricing.basePrice.amount),
                  unit: sanitizeScalar(raw.pricing.basePrice.unit),
                }
              : undefined,
          unitPrices: Array.isArray(raw.pricing.unitPrices)
            ? raw.pricing.unitPrices
                .filter((u) => u && typeof u === 'object' && !Array.isArray(u))
                .map((u) => ({
                  block: sanitizeScalar(u.block),
                  subCategory: pickLookupValue(u.subCategory),
                  areaType: sanitizeScalar(u.areaType),
                  size: sanitizeScalar(u.size),
                  price: sanitizeScalar(u.price),
                }))
            : undefined,
        }
      : undefined;

  const approvedBanks = Array.isArray(raw.approvedBanks)
    ? sanitizeStringList(raw.approvedBanks, 30)
    : sanitizeScalar(raw.approvedBank)
      ? String(sanitizeScalar(raw.approvedBank))
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

  return {
    _id: raw._id ? String(raw._id) : undefined,
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    isPublished: raw.isPublished !== false,
    name: sanitizeScalar(raw.name) !== undefined ? String(sanitizeScalar(raw.name)) : undefined,
    developerName: sanitizeScalar(raw.developerName) !== undefined ? String(sanitizeScalar(raw.developerName)) : undefined,
    isJointVenture: raw.isJointVenture === true ? true : undefined,
    secondaryDeveloper: sanitizeScalar(raw.secondaryDeveloper),
    description: typeof raw.description === 'string' ? raw.description : undefined,
    category: Array.isArray(raw.category) ? raw.category.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.category),
    subCategory: Array.isArray(raw.subCategory) ? raw.subCategory.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.subCategory),
    parkingType: Array.isArray(raw.parkingType) ? raw.parkingType.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.parkingType),
    unitType: Array.isArray(raw.unitType) ? raw.unitType.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.unitType),
    reraNumber: sanitizeScalar(raw.reraNumber) !== undefined ? String(sanitizeScalar(raw.reraNumber)) : undefined,
    landArea: sanitizeScalar(raw.landArea),
    landAreaUnit: sanitizeScalar(raw.landAreaUnit),
    totalBlocks: sanitizeScalar(raw.totalBlocks),
    totalFloors: sanitizeScalar(raw.totalFloors),
    totalUnits: sanitizeScalar(raw.totalUnits),
    status: pickLookupValue(raw.status),
    launchDate: raw.launchDate,
    expectedCompletionDate: raw.expectedCompletionDate,
    possessionDate: raw.possessionDate,
    locationSearch: sanitizeScalar(raw.locationSearch),
    address: sanitizeAddress(raw.address, { shareLocation: true, isProject: true }),
    websiteMetadata: meta
      ? {
          slug: sanitizeScalar(meta.slug) !== undefined ? String(sanitizeScalar(meta.slug)) : undefined,
          title: sanitizeScalar(meta.title) !== undefined ? String(sanitizeScalar(meta.title)) : undefined,
          description: sanitizeScalar(meta.description) !== undefined ? String(sanitizeScalar(meta.description)) : undefined,
          featuredImage: sanitizeSafeUrl(meta.featuredImage),
          metaTitle: sanitizeScalar(meta.metaTitle) !== undefined ? String(sanitizeScalar(meta.metaTitle)) : undefined,
          metaDescription: sanitizeScalar(meta.metaDescription) !== undefined ? String(sanitizeScalar(meta.metaDescription)) : undefined,
          tags: sanitizeStringList(meta.tags, 20),
        }
      : undefined,
    projectImages: sanitizeMediaList(raw.projectImages),
    projectVideos: sanitizeMediaList(raw.projectVideos),
    amenities: sanitizeAmenities(raw.amenities),
    blocks: sanitizedBlocks,
    pricing: sanitizedPricing,
    brochure: sanitizeSafeUrl(raw.brochure),
    floorPlans: sanitizeMediaList(raw.floorPlans),
    approvedBanks,
    associatedDeals: Array.isArray(raw.associatedDeals)
      ? raw.associatedDeals.map(sanitizePublicListing).filter(Boolean)
      : undefined,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    createdAt: raw.createdAt,
  };
}

export function sanitizePublicAvailableUnit(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  return {
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    unitNo: sanitizeScalar(raw.unitNo || raw.unitNumber),
    floor: sanitizeScalar(raw.floor) !== undefined ? String(sanitizeScalar(raw.floor)) : undefined,
    size: sanitizeMeasurement(raw.size),
    price: sanitizeMeasurement(raw.price),
    status: pickLookupValue(raw.status),
  };
}

export function sanitizePublicReviewsPayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { rating: 0, totalReviews: 0, reviews: [] };
  }
  const reviews = Array.isArray(data.reviews)
    ? data.reviews
        .filter((r) => r && typeof r === 'object' && !Array.isArray(r) && typeof r.review === 'string' && r.review.trim())
        .map((r) => ({
          id: r.id ? String(r.id) : undefined,
          name: sanitizeScalar(r.name) !== undefined ? String(sanitizeScalar(r.name)) : 'Verified Client',
          photo: sanitizeSafeUrl(r.photo),
          rating: typeof r.rating === 'number' && Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5 ? r.rating : 0,
          review: String(r.review),
          platform: sanitizeScalar(r.platform) !== undefined ? String(sanitizeScalar(r.platform)) : 'google',
          date: r.date,
          verified: r.verified === true,
          relativeTime: sanitizeScalar(r.relativeTime),
        }))
    : [];

  return {
    rating: typeof data.rating === 'number' && Number.isFinite(data.rating) && reviews.length > 0 ? data.rating : 0,
    totalReviews:
      typeof data.totalReviews === 'number' && Number.isFinite(data.totalReviews) && reviews.length > 0
        ? data.totalReviews
        : reviews.length,
    reviews,
  };
}

export function sanitizePublicSettingsPayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { relations: [], activityMasterFields: { callPurposes: [], meetingPurposes: [], siteVisitTypes: [] } };
  }
  const relations = Array.isArray(data.relations)
    ? data.relations
        .map((r) => ({
          id: r?.id || r?._id || sanitizeScalar(r?.name),
          name: sanitizeScalar(r?.name || r?.label || (typeof r === 'string' ? r : '')),
        }))
        .filter((r) => typeof r.name === 'string' && r.name.length > 0)
    : [];
  const amf =
    data.activityMasterFields && typeof data.activityMasterFields === 'object' && !Array.isArray(data.activityMasterFields)
      ? data.activityMasterFields
      : {};
  return {
    relations,
    activityMasterFields: {
      callPurposes: sanitizeStringList(amf.callPurposes, 50) || [],
      meetingPurposes: sanitizeStringList(amf.meetingPurposes, 50) || [],
      siteVisitTypes: sanitizeStringList(amf.siteVisitTypes, 50) || [],
    },
  };
}

export function sanitizeProxyResponse(endpoint, payload) {
  if (!payload || typeof payload !== 'object') return payload;
  const normalizedEndpoint = String(endpoint || '').replace(/^\/+/, '').split('/')[0];

  if (normalizedEndpoint === 'listings') {
    const list = Array.isArray(payload.data)
      ? payload.data.map(sanitizePublicListing).filter(Boolean)
      : (payload.data ? sanitizePublicListing(payload.data) : null);
    return {
      success: Boolean(payload.success ?? true),
      ...(Array.isArray(list) ? { count: list.length } : {}),
      data: list,
    };
  }

  if (normalizedEndpoint === 'projects') {
    const list = Array.isArray(payload.data)
      ? payload.data.map(sanitizePublicProject).filter(Boolean)
      : (payload.data ? sanitizePublicProject(payload.data) : null);
    return {
      success: Boolean(payload.success ?? true),
      ...(Array.isArray(list) ? { count: list.length } : {}),
      data: list,
    };
  }

  if (normalizedEndpoint === 'available-units') {
    const units = Array.isArray(payload.data) ? payload.data.map(sanitizePublicAvailableUnit).filter(Boolean) : [];
    return { success: Boolean(payload.success ?? true), count: units.length, data: units };
  }

  if (normalizedEndpoint === 'google-reviews') {
    return { success: Boolean(payload.success ?? true), data: sanitizePublicReviewsPayload(payload.data) };
  }

  if (normalizedEndpoint === 'public-settings') {
    return { success: Boolean(payload.success ?? true), data: sanitizePublicSettingsPayload(payload.data) };
  }

  // POST responses (submit-lead, submit-property, wa-site-visit): return minimal acknowledgement only
  return {
    success: Boolean(payload.success ?? true),
    message: typeof payload.message === 'string' ? payload.message : 'Request processed.',
  };
}
