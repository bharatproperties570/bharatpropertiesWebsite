/**
 * Strict Public Data Allowlist & Sanitizer for CRM Responses.
 *
 * Security boundary: Never assume data is public merely because the upstream
 * CRM returned it. Every listing, project, unit, review, and settings payload
 * is filtered through an explicit field allowlist before entering API proxy
 * responses, RSC props, or client state.
 *
 * Explicitly EXCLUDED at all layers:
 * - Owner PII (owner, ownerName, ownerPhone, owners, associatedContact, partyStructure)
 * - Internal broker/staff data (assignedTo, createdBy, updatedBy, internalRM, commission)
 * - Internal notes & negotiation details (remarks, internalNotes, negotiationNotes, flexiblePercentage)
 * - Private/KYC documents (documents, kyc)
 * - Lead & activity pipeline data (leadId, dealScore, siteVisitCount, visits, stageHistory, auditLog)
 */

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const CONFIDENTIAL_RE = /^confidential$/i;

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
  if (typeof val === 'string' || typeof val === 'number') {
    const trimmed = String(val).trim();
    if (!trimmed || CONFIDENTIAL_RE.test(trimmed)) return undefined;
    return typeof val === 'number' ? val : trimmed;
  }
  if (typeof val === 'object') {
    const text = val.lookup_value || val.name || val.label || val.title;
    const trimmed = text ? String(text).trim() : '';
    return trimmed && !CONFIDENTIAL_RE.test(trimmed) ? trimmed : undefined;
  }
  return undefined;
};

const sanitizeMediaEntry = (entry) => {
  if (!entry) return null;
  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof entry === 'object') {
    const url = typeof entry.url === 'string' ? entry.url.trim() : (typeof entry.path === 'string' ? entry.path.trim() : '');
    if (!url) return null;
    const result = { url };
    if (typeof entry.category === 'string') result.category = entry.category;
    if (typeof entry.title === 'string') result.title = entry.title;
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
    .filter((row) => row && typeof row === 'object')
    .map((row) => ({
      floor: typeof row.floor === 'string' ? row.floor : undefined,
      cluster: typeof row.cluster === 'string' ? row.cluster : undefined,
      length: row.length !== undefined ? String(row.length) : undefined,
      width: row.width !== undefined ? String(row.width) : undefined,
      totalArea: row.totalArea !== undefined ? String(row.totalArea) : undefined,
      imageUrl: typeof row.imageUrl === 'string' ? row.imageUrl : undefined,
      videoUrl: typeof row.videoUrl === 'string' ? row.videoUrl : undefined,
    }));
};

const sanitizeAddress = (addr, shareLocation = true) => {
  if (!addr || typeof addr !== 'object') return undefined;
  const hidden = shareLocation === false;
  return {
    address: hidden ? undefined : pickLookupValue(addr.address),
    street: hidden ? undefined : pickLookupValue(addr.street),
    landmark: hidden ? undefined : pickLookupValue(addr.landmark),
    area: hidden ? undefined : pickLookupValue(addr.area),
    locality: pickLookupValue(addr.locality),
    city: pickLookupValue(addr.city),
    state: pickLookupValue(addr.state),
    country: pickLookupValue(addr.country),
    zip: typeof addr.zip === 'string' ? addr.zip : undefined,
  };
};

export function sanitizePublicListing(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.isPublished === false) return null;

  const meta = raw.websiteMetadata && typeof raw.websiteMetadata === 'object' ? raw.websiteMetadata : null;
  const shareLocation = meta?.shareLocation !== false;
  const shareUnitNumber = meta?.shareUnitNumber !== false;

  const invSource =
    (raw.inventoryId && typeof raw.inventoryId === 'object' ? raw.inventoryId : null) ||
    (raw.inventoryInfo && typeof raw.inventoryInfo === 'object' ? raw.inventoryInfo : null);

  const sanitizedWebsiteMetadata = meta
    ? {
        slug: typeof meta.slug === 'string' ? meta.slug.trim() : undefined,
        title: typeof meta.title === 'string' ? meta.title.trim() : undefined,
        description: typeof meta.description === 'string' ? meta.description.trim() : undefined,
        featuredImage: typeof meta.featuredImage === 'string' ? meta.featuredImage.trim() : undefined,
        metaTitle: typeof meta.metaTitle === 'string' ? meta.metaTitle.trim() : undefined,
        metaDescription: typeof meta.metaDescription === 'string' ? meta.metaDescription.trim() : undefined,
        tags: Array.isArray(meta.tags) ? meta.tags.filter((t) => typeof t === 'string').slice(0, 20) : undefined,
        images: sanitizeMediaList(meta.images),
        videos: sanitizeMediaList(meta.videos),
        shareLocation,
        shareUnitNumber,
      }
    : undefined;

  const sanitizedInventory = invSource
    ? {
        inventoryImages: sanitizeMediaList(invSource.inventoryImages),
        inventoryVideos: sanitizeMediaList(invSource.inventoryVideos),
        builtupDetails: sanitizeBuiltupRows(invSource.builtupDetails),
        builtupType: pickLookupValue(invSource.builtupType),
        furnishType: pickLookupValue(invSource.furnishType),
        furnishedItems: invSource.furnishedItems,
        occupationDate: invSource.occupationDate,
        ageOfConstruction: invSource.ageOfConstruction,
        unitType: pickLookupValue(invSource.unitType),
        width: invSource.width,
        length: invSource.length,
        frontage: invSource.frontage,
        depth: invSource.depth,
        unitNo: shareUnitNumber ? invSource.unitNo || invSource.unitNumber : undefined,
      }
    : undefined;

  const unitSpec =
    raw.unitSpecification && typeof raw.unitSpecification === 'object'
      ? {
          sizeLabel: pickLookupValue(raw.unitSpecification.sizeLabel),
          facing: pickLookupValue(raw.unitSpecification.facing),
          direction: pickLookupValue(raw.unitSpecification.direction),
          roadWidth: pickLookupValue(raw.unitSpecification.roadWidth),
          ownership: pickLookupValue(raw.unitSpecification.ownership),
          length: raw.unitSpecification.length,
          width: raw.unitSpecification.width,
          totalSaleableArea: raw.unitSpecification.totalSaleableArea,
          builtUpArea: raw.unitSpecification.builtUpArea,
          carpetArea: raw.unitSpecification.carpetArea,
        }
      : undefined;

  const propDetails =
    raw.propertyDetails && typeof raw.propertyDetails === 'object'
      ? {
          bhk: raw.propertyDetails.bhk,
          bathrooms: raw.propertyDetails.bathrooms,
          floorNumber: raw.propertyDetails.floorNumber,
          totalFloors: raw.propertyDetails.totalFloors,
          facing: pickLookupValue(raw.propertyDetails.facing),
          direction: pickLookupValue(raw.propertyDetails.direction),
          roadWidth: pickLookupValue(raw.propertyDetails.roadWidth),
          ageOfProperty: raw.propertyDetails.ageOfProperty,
          ownership: pickLookupValue(raw.propertyDetails.ownership),
          furnishing: pickLookupValue(raw.propertyDetails.furnishing),
        }
      : undefined;

  const locDetails =
    raw.locationDetails && typeof raw.locationDetails === 'object'
      ? {
          city: pickLookupValue(raw.locationDetails.city),
          locality: pickLookupValue(raw.locationDetails.locality),
          state: pickLookupValue(raw.locationDetails.state),
        }
      : undefined;

  const priceDetails =
    raw.priceDetails && typeof raw.priceDetails === 'object'
      ? {
          registrationCharges: raw.priceDetails.registrationCharges,
          maintenanceCharges: raw.priceDetails.maintenanceCharges,
        }
      : undefined;

  return {
    _id: raw._id ? String(raw._id) : undefined,
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    isPublished: raw.isPublished !== false,
    websiteMetadata: sanitizedWebsiteMetadata,
    projectName: pickLookupValue(raw.projectName),
    block: shareLocation ? pickLookupValue(raw.block) : undefined,
    unitNo: shareUnitNumber ? (raw.unitNo || raw.unitNumber) : undefined,
    unitType: pickLookupValue(raw.unitType),
    propertyType: pickLookupValue(raw.propertyType),
    category: pickLookupValue(raw.category),
    subCategory: pickLookupValue(raw.subCategory || raw.subCategoryName),
    intent: pickLookupValue(raw.intent),
    size: raw.size,
    sizeUnit: raw.sizeUnit,
    sizeLabel: pickLookupValue(raw.sizeLabel),
    width: raw.width,
    length: raw.length,
    builtupType: pickLookupValue(raw.builtupType),
    price: raw.price,
    quotePrice: raw.quotePrice,
    priceDetails,
    pricingNature: raw.pricingNature && typeof raw.pricingNature === 'object'
      ? { negotiable: Boolean(raw.pricingNature.negotiable), fixed: Boolean(raw.pricingNature.fixed) }
      : undefined,
    collectorRate: typeof raw.collectorRate === 'number' && raw.collectorRate > 0 ? raw.collectorRate : undefined,
    collectorRateUnit: typeof raw.collectorRateUnit === 'string' ? raw.collectorRateUnit : undefined,
    collectorValue: typeof raw.collectorValue === 'number' && raw.collectorValue > 0 ? raw.collectorValue : undefined,
    status: pickLookupValue(raw.status),
    location: pickLookupValue(raw.location),
    locationDetails: locDetails,
    address: sanitizeAddress(raw.address, shareLocation),
    latitude: shareLocation ? raw.latitude : null,
    longitude: shareLocation ? raw.longitude : null,
    propertyDetails: propDetails,
    unitSpecification: unitSpec,
    builtupDetails: sanitizeBuiltupRows(raw.builtupDetails),
    furnishType: pickLookupValue(raw.furnishType),
    furnishedItems: raw.furnishedItems,
    occupationDate: raw.occupationDate,
    ageOfConstruction: raw.ageOfConstruction,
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
      raw.rentalTrust && typeof raw.rentalTrust === 'object'
        ? {
            hasActiveMandate: Boolean(raw.rentalTrust.hasActiveMandate),
            mandateStatus: typeof raw.rentalTrust.mandateStatus === 'string' ? raw.rentalTrust.mandateStatus : null,
            physicalInspectionPassed: Boolean(raw.rentalTrust.physicalInspectionPassed),
            legalOwnershipVerified: Boolean(raw.rentalTrust.legalOwnershipVerified),
            liveHeartbeatHealthy: Boolean(raw.rentalTrust.liveHeartbeatHealthy),
            monthlyRent: raw.rentalTrust.monthlyRent ?? null,
            securityDeposit: raw.rentalTrust.securityDeposit ?? null,
            maintenanceCharges: raw.rentalTrust.maintenanceCharges ?? 0,
            preferredTenantType: typeof raw.rentalTrust.preferredTenantType === 'string' ? raw.rentalTrust.preferredTenantType : 'Any',
            availableFrom: raw.rentalTrust.availableFrom ?? null,
            furnishingStatus: pickLookupValue(raw.rentalTrust.furnishingStatus) || null,
          }
        : undefined,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    createdAt: raw.createdAt,
  };
}

export function sanitizePublicProject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.isPublished === false) return null;

  const meta = raw.websiteMetadata && typeof raw.websiteMetadata === 'object' ? raw.websiteMetadata : null;

  const sanitizedBlocks = Array.isArray(raw.blocks)
    ? raw.blocks
        .filter((b) => b && typeof b === 'object')
        .map((b) => ({
          name: b.name,
          category: pickLookupValue(b.category),
          subCategory: pickLookupValue(b.subCategory),
          landArea: b.landArea,
          totalBlocks: b.totalBlocks,
          totalFloors: b.totalFloors,
          totalUnits: b.totalUnits,
          status: pickLookupValue(b.status),
          launchedOn: b.launchedOn,
          expectedCompletion: b.expectedCompletion,
          possession: b.possession,
          parkingType: pickLookupValue(b.parkingType),
          reraNumber: b.reraNumber,
        }))
    : undefined;

  const sanitizedPricing =
    raw.pricing && typeof raw.pricing === 'object'
      ? {
          basePrice: raw.pricing.basePrice,
          unitPrices: Array.isArray(raw.pricing.unitPrices)
            ? raw.pricing.unitPrices.map((u) => ({
                subCategory: pickLookupValue(u?.subCategory),
                size: u?.size,
                price: u?.price,
              }))
            : undefined,
        }
      : undefined;

  return {
    _id: raw._id ? String(raw._id) : undefined,
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    isPublished: raw.isPublished !== false,
    name: typeof raw.name === 'string' ? raw.name.trim() : undefined,
    developerName: typeof raw.developerName === 'string' ? raw.developerName.trim() : undefined,
    description: typeof raw.description === 'string' ? raw.description : undefined,
    category: Array.isArray(raw.category) ? raw.category.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.category),
    subCategory: Array.isArray(raw.subCategory) ? raw.subCategory.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.subCategory),
    parkingType: Array.isArray(raw.parkingType) ? raw.parkingType.map(pickLookupValue).filter(Boolean) : pickLookupValue(raw.parkingType),
    reraNumber: raw.reraNumber ? String(raw.reraNumber) : undefined,
    landArea: raw.landArea,
    landAreaUnit: raw.landAreaUnit,
    totalBlocks: raw.totalBlocks,
    totalFloors: raw.totalFloors,
    totalUnits: raw.totalUnits,
    status: pickLookupValue(raw.status),
    launchDate: raw.launchDate,
    expectedCompletionDate: raw.expectedCompletionDate,
    possessionDate: raw.possessionDate,
    locationSearch: typeof raw.locationSearch === 'string' ? raw.locationSearch : undefined,
    address: sanitizeAddress(raw.address, true),
    websiteMetadata: meta
      ? {
          slug: typeof meta.slug === 'string' ? meta.slug.trim() : undefined,
          title: typeof meta.title === 'string' ? meta.title.trim() : undefined,
          description: typeof meta.description === 'string' ? meta.description.trim() : undefined,
          featuredImage: typeof meta.featuredImage === 'string' ? meta.featuredImage.trim() : undefined,
          metaTitle: typeof meta.metaTitle === 'string' ? meta.metaTitle.trim() : undefined,
          metaDescription: typeof meta.metaDescription === 'string' ? meta.metaDescription.trim() : undefined,
          tags: Array.isArray(meta.tags) ? meta.tags.filter((t) => typeof t === 'string').slice(0, 20) : undefined,
        }
      : undefined,
    projectImages: sanitizeMediaList(raw.projectImages),
    projectVideos: sanitizeMediaList(raw.projectVideos),
    amenities: raw.amenities && typeof raw.amenities === 'object' ? raw.amenities : undefined,
    blocks: sanitizedBlocks,
    pricing: sanitizedPricing,
    brochure: typeof raw.brochure === 'string' ? raw.brochure : undefined,
    floorPlans: sanitizeMediaList(raw.floorPlans),
    approvedBanks: Array.isArray(raw.approvedBanks) ? raw.approvedBanks.filter((b) => typeof b === 'string') : undefined,
    associatedDeals: Array.isArray(raw.associatedDeals)
      ? raw.associatedDeals.map(sanitizePublicListing).filter(Boolean)
      : undefined,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    createdAt: raw.createdAt,
  };
}

export function sanitizePublicAvailableUnit(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id ? String(raw.id) : (raw._id ? String(raw._id) : undefined),
    unitNo: raw.unitNo || raw.unitNumber || undefined,
    size: raw.size,
    price: raw.price,
    status: pickLookupValue(raw.status),
  };
}

export function sanitizePublicReviewsPayload(data) {
  if (!data || typeof data !== 'object') {
    return { rating: 0, totalReviews: 0, reviews: [] };
  }
  const reviews = Array.isArray(data.reviews)
    ? data.reviews
        .filter((r) => r && typeof r === 'object' && r.review)
        .map((r) => ({
          id: r.id ? String(r.id) : undefined,
          name: typeof r.name === 'string' ? r.name : 'Verified Client',
          photo: typeof r.photo === 'string' ? r.photo : undefined,
          rating: typeof r.rating === 'number' ? r.rating : 5,
          review: String(r.review),
          platform: typeof r.platform === 'string' ? r.platform : 'google',
          date: r.date,
          verified: Boolean(r.verified),
          relativeTime: typeof r.relativeTime === 'string' ? r.relativeTime : undefined,
        }))
    : [];

  return {
    rating: typeof data.rating === 'number' && reviews.length > 0 ? data.rating : 0,
    totalReviews: typeof data.totalReviews === 'number' && reviews.length > 0 ? data.totalReviews : reviews.length,
    reviews,
  };
}

export function sanitizePublicSettingsPayload(data) {
  if (!data || typeof data !== 'object') {
    return { relations: [], activityMasterFields: { callPurposes: [], meetingPurposes: [], siteVisitTypes: [] } };
  }
  const relations = Array.isArray(data.relations)
    ? data.relations.map((r) => ({ id: r?.id || r?._id || r?.name, name: r?.name || r?.label || String(r || '') })).filter((r) => r.name)
    : [];
  const amf = data.activityMasterFields && typeof data.activityMasterFields === 'object' ? data.activityMasterFields : {};
  return {
    relations,
    activityMasterFields: {
      callPurposes: Array.isArray(amf.callPurposes) ? amf.callPurposes.filter((x) => typeof x === 'string') : [],
      meetingPurposes: Array.isArray(amf.meetingPurposes) ? amf.meetingPurposes.filter((x) => typeof x === 'string') : [],
      siteVisitTypes: Array.isArray(amf.siteVisitTypes) ? amf.siteVisitTypes.filter((x) => typeof x === 'string') : [],
    },
  };
}

export function sanitizeProxyResponse(endpoint, payload) {
  if (!payload || typeof payload !== 'object') return payload;

  if (endpoint === 'listings') {
    const list = Array.isArray(payload.data)
      ? payload.data.map(sanitizePublicListing).filter(Boolean)
      : (payload.data ? sanitizePublicListing(payload.data) : null);
    return {
      success: Boolean(payload.success ?? true),
      ...(Array.isArray(list) ? { count: list.length } : {}),
      data: list,
    };
  }

  if (endpoint === 'projects') {
    const list = Array.isArray(payload.data)
      ? payload.data.map(sanitizePublicProject).filter(Boolean)
      : (payload.data ? sanitizePublicProject(payload.data) : null);
    return {
      success: Boolean(payload.success ?? true),
      ...(Array.isArray(list) ? { count: list.length } : {}),
      data: list,
    };
  }

  if (endpoint === 'available-units') {
    const units = Array.isArray(payload.data) ? payload.data.map(sanitizePublicAvailableUnit).filter(Boolean) : [];
    return { success: Boolean(payload.success ?? true), count: units.length, data: units };
  }

  if (endpoint === 'google-reviews') {
    return { success: Boolean(payload.success ?? true), data: sanitizePublicReviewsPayload(payload.data) };
  }

  if (endpoint === 'public-settings') {
    return { success: Boolean(payload.success ?? true), data: sanitizePublicSettingsPayload(payload.data) };
  }

  // POST responses (submit-lead, submit-property, wa-site-visit): return minimal acknowledgement only
  return {
    success: Boolean(payload.success ?? true),
    message: typeof payload.message === 'string' ? payload.message : 'Request processed.',
  };
}
