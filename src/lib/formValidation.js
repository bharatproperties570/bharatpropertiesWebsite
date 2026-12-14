export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^\d{1,2}:\d{2}$/;

export function normalizeIndianPhone(rawPhone) {
  if (!rawPhone) return null;
  const digits = String(rawPhone).replace(/\D/g, '');

  let normalized = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    normalized = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    normalized = digits.slice(1);
  }

  if (normalized.length === 10 && INDIAN_MOBILE_REGEX.test(normalized)) {
    return normalized;
  }
  return null;
}

export function sanitizeText(value, maxLength = 500) {
  if (value === null || value === undefined) return '';
  const text = String(value)
    .replace(/<[^>]*>/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
  return text.slice(0, maxLength);
}

export function validateHoneypotAndTiming(body = {}) {
  const honeypot = body._gotcha ?? body.honeypot ?? body.faxNumber ?? '';
  if (honeypot && String(honeypot).trim().length > 0) {
    return { isSpam: true, error: 'Spam detected.' };
  }

  const renderedAt = body._renderedAt ?? body.formRenderTime;
  if (renderedAt !== undefined && renderedAt !== null) {
    const elapsed = Date.now() - Number(renderedAt);
    if (!Number.isNaN(elapsed) && elapsed >= 0 && elapsed < 800) {
      return { isSpam: true, error: 'Form submitted too quickly. Please try again.' };
    }
  }

  return { isSpam: false };
}

export function validateLeadPayload(body = {}) {
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  const rawName = body.name || body.fullName || '';
  const sanitizedName = sanitizeText(rawName, 80);
  if (!sanitizedName || sanitizedName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  }

  const rawMobile = String(body.mobile || body.phone || '').trim();
  const countryCode = sanitizeText(body.countryCode || '+91', 8);
  const digitsOnly = rawMobile.replace(/\D/g, '');
  const hasExplicitIntlPrefix = rawMobile.startsWith('+') && !rawMobile.startsWith('+91');
  const normalizedIndian = hasExplicitIntlPrefix ? null : normalizeIndianPhone(rawMobile);
  let cleanPhone = normalizedIndian;
  if (!cleanPhone && digitsOnly.length >= 7 && digitsOnly.length <= 15) {
    if (hasExplicitIntlPrefix) {
      cleanPhone = `+${digitsOnly}`;
    } else if (countryCode !== '+91') {
      cleanPhone = `${countryCode}${digitsOnly}`;
    }
  }
  if (!cleanPhone) {
    errors.push('Please provide a valid mobile number.');
  }

  let sanitizedEmail = '';
  if (body.email) {
    sanitizedEmail = sanitizeText(body.email, 120).toLowerCase();
    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      errors.push('Please provide a valid email address.');
    }
  }

  const allowedActivities = new Set(['Call', 'Meeting', 'Site Visit', 'Note', 'General', 'Requirement', 'Phone Consultation']);
  const validActivity = allowedActivities.has(body.activityType) ? body.activityType : 'General';

  const sanitizedRemarks = sanitizeText(body.remarks || body.message || '', 1000);
  const sanitizedProject = sanitizeText(body.projectName || body.project || '', 120);
  const sanitizedCity = sanitizeText(body.city || '', 60);
  const sanitizedReason = sanitizeText(body.reason || '', 120);

  if (errors.length > 0) {
    return { isValid: false, errors, data: null };
  }

  return {
    isValid: true,
    errors: [],
    data: {
      name: sanitizedName,
      fullName: sanitizedName,
      mobile: cleanPhone,
      phone: cleanPhone,
      email: sanitizedEmail,
      activityType: validActivity,
      reason: sanitizedReason,
      remarks: sanitizedRemarks,
      projectName: sanitizedProject,
      city: sanitizedCity,
      block: sanitizeText(body.block || '', 60),
      unitNumber: sanitizeText(body.unitNumber || '', 40),
      locationType: sanitizeText(body.locationType || '', 60),
      locationAddress: sanitizeText(body.locationAddress || '', 200),
      dueDate: body.dueDate && DATE_REGEX.test(String(body.dueDate)) ? String(body.dueDate) : undefined,
      dueTime: body.dueTime && TIME_REGEX.test(String(body.dueTime)) ? String(body.dueTime) : undefined,
      ...(body.intent ? { intent: sanitizeText(body.intent, 40) } : {}),
      ...(body.requirement ? { requirement: sanitizeText(body.requirement, 40) } : {}),
      ...(body.tenantType ? { tenantType: sanitizeText(body.tenantType, 60) } : {}),
      ...(body.preferredRentMin !== undefined && Number.isFinite(Number(body.preferredRentMin)) ? { preferredRentMin: Number(body.preferredRentMin) } : {}),
      ...(body.preferredRentMax !== undefined && Number.isFinite(Number(body.preferredRentMax)) ? { preferredRentMax: Number(body.preferredRentMax) } : {}),
      ...(body.leaseDurationMonths !== undefined && Number.isFinite(Number(body.leaseDurationMonths)) ? { leaseDurationMonths: Number(body.leaseDurationMonths) } : {}),
      ...(body.moveInDate && DATE_REGEX.test(String(body.moveInDate)) ? { moveInDate: String(body.moveInDate) } : {}),
      ...(body.hasPets !== undefined ? { hasPets: Boolean(body.hasPets) } : {}),
      ...(body.vegetarianOnly !== undefined ? { vegetarianOnly: Boolean(body.vegetarianOnly) } : {}),
      ...(body.parkingRequired !== undefined ? { parkingRequired: Boolean(body.parkingRequired) } : {}),
    },
  };
}

export function validatePropertyPayload(body = {}) {
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  const rawName = body.fullName || body.name || body.contact?.name || '';
  const sanitizedName = sanitizeText(rawName, 80);
  if (!sanitizedName || sanitizedName.length < 2) {
    errors.push('Owner or contact name must be at least 2 characters long.');
  }

  const rawMobile = body.phone || body.mobile || body.contact?.mobile || '';
  const normalizedPhone = normalizeIndianPhone(rawMobile);
  const digitsOnly = String(rawMobile).replace(/\D/g, '');
  const cleanPhone = normalizedPhone || (digitsOnly.length >= 7 && digitsOnly.length <= 15 ? digitsOnly : null);
  if (!cleanPhone) {
    errors.push('Please provide a valid mobile number.');
  }

  let sanitizedEmail = '';
  const rawEmail = body.email || body.contact?.email;
  if (rawEmail) {
    sanitizedEmail = sanitizeText(rawEmail, 120).toLowerCase();
    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      errors.push('Please provide a valid email address.');
    }
  }

  const allowedIntents = new Set(['Sell', 'Rent', 'Lease', 'Sale', 'Buy']);
  const rawIntent = String(body.intent || body.availableFor || 'Sell').trim();
  const validIntent = allowedIntents.has(rawIntent) ? rawIntent : 'Sell';

  if (errors.length > 0) {
    return { isValid: false, errors, data: null };
  }

  const cleanContactCity = sanitizeText(body.contact?.city || body.city || '', 60);
  const cleanCountryCode = sanitizeText(body.contact?.countryCode || '+91', 8);

  return {
    isValid: true,
    errors: [],
    data: {
      projectName: sanitizeText(body.projectName || body.project || '', 120),
      project: sanitizeText(body.project || body.projectName || '', 120),
      block: sanitizeText(body.block || '', 60),
      unitNo: sanitizeText(body.unitNo || '', 40),
      intent: validIntent,
      availableFor: validIntent,
      propertyType: sanitizeText(body.propertyType || 'Residential', 60),
      expectedPrice: sanitizeText(body.expectedPrice ?? '', 30),
      totalArea: sanitizeText(body.totalArea ?? '', 30),
      areaUnit: sanitizeText(body.areaUnit || 'Sq Yard', 24),
      role: body.role === 'Associate' ? 'Associate' : 'Owner',
      associateWith: body.associateWith === 'Associate' ? 'Associate' : 'Owner',
      relationship: sanitizeText(body.relationship || '', 60),
      remarks: sanitizeText(body.remarks || body.description || '', 1500),
      description: sanitizeText(body.description || body.remarks || '', 1500),
      ...(body.monthlyRent !== undefined && Number.isFinite(Number(body.monthlyRent)) ? { monthlyRent: Number(body.monthlyRent) } : {}),
      ...(body.expectedRent !== undefined && Number.isFinite(Number(body.expectedRent)) ? { expectedRent: Number(body.expectedRent) } : {}),
      ...(body.securityDeposit !== undefined && Number.isFinite(Number(body.securityDeposit)) ? { securityDeposit: Number(body.securityDeposit) } : {}),
      ...(body.maintenanceCharges !== undefined && Number.isFinite(Number(body.maintenanceCharges)) ? { maintenanceCharges: Number(body.maintenanceCharges) } : {}),
      ...(body.preferredTenantType ? { preferredTenantType: sanitizeText(body.preferredTenantType, 60) } : {}),
      ...(body.availableFrom && DATE_REGEX.test(String(body.availableFrom)) ? { availableFrom: String(body.availableFrom) } : {}),
      ...(body.furnishingStatus ? { furnishingStatus: sanitizeText(body.furnishingStatus, 60) } : {}),
      ...(body.mandateType ? { mandateType: sanitizeText(body.mandateType, 40) } : {}),
      ...(body.petAllowed !== undefined ? { petAllowed: Boolean(body.petAllowed) } : {}),
      ...(body.parkingIncluded !== undefined ? { parkingIncluded: Boolean(body.parkingIncluded) } : {}),
      fullName: sanitizedName,
      phone: cleanPhone,
      email: sanitizedEmail,
      contact: {
        name: sanitizedName,
        countryCode: cleanCountryCode,
        mobile: cleanPhone,
        email: sanitizedEmail,
        city: cleanContactCity,
      },
    },
  };
}

export function validateWaSiteVisitPayload(body = {}) {
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  const token = sanitizeText(body.token, 1500);
  if (!token) {
    errors.push('Missing or invalid booking token.');
  }

  const date = sanitizeText(body.date, 20);
  if (!date || !DATE_REGEX.test(date)) {
    errors.push('Please select a valid visit date (YYYY-MM-DD).');
  }

  const time = sanitizeText(body.time, 10);
  if (!time || !TIME_REGEX.test(time)) {
    errors.push('Please select a valid visit time (HH:MM).');
  }

  const remarks = sanitizeText(body.remarks || '', 1000);

  if (errors.length > 0) {
    return { isValid: false, errors, data: null };
  }

  return {
    isValid: true,
    errors: [],
    data: { token, date, time, remarks },
  };
}
