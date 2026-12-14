export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^\d{1,2}:\d{2}$/;

const REPEATED_DIGITS_RE = /^(\d)\1{6,}$/;

export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr.trim())) return false;
  const [y, m, d] = dateStr.trim().split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return parsed.getUTCFullYear() === y && parsed.getUTCMonth() === m - 1 && parsed.getUTCDate() === d;
}

export function isValidTimeString(timeStr) {
  if (typeof timeStr !== 'string' || !TIME_REGEX.test(timeStr.trim())) return false;
  const [h, m] = timeStr.trim().split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function parseStrictBoolean(val, fieldName, errors) {
  if (val === undefined || val === null) return undefined;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') {
    if (val === 1) return true;
    if (val === 0) return false;
  }
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  errors.push(`Invalid boolean value for ${fieldName}.`);
  return undefined;
}

export function parseOptionalNonNegativeNumber(val, fieldName, errors) {
  if (val === undefined || val === null || val === '') return undefined;
  if (typeof val === 'boolean' || typeof val === 'object') {
    errors.push(`Invalid numeric value for ${fieldName}.`);
    return undefined;
  }
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) {
    errors.push(`Invalid numeric value for ${fieldName}.`);
    return undefined;
  }
  return num;
}

export function normalizeIndianPhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== 'string') return null;
  if (/[a-zA-Z]/.test(rawPhone)) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits || REPEATED_DIGITS_RE.test(digits)) return null;

  let normalized = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    normalized = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    normalized = digits.slice(1);
  }

  if (normalized.length === 10 && INDIAN_MOBILE_REGEX.test(normalized) && !REPEATED_DIGITS_RE.test(normalized)) {
    return normalized;
  }
  return null;
}

function validatePhoneValue(rawMobileInput, rawCountryCode, errors) {
  const rawMobile = typeof rawMobileInput === 'string' || typeof rawMobileInput === 'number'
    ? String(rawMobileInput).trim()
    : '';
  const countryCode = sanitizeText(rawCountryCode || '+91', 8) || '+91';

  if (!rawMobile || /[a-zA-Z]/.test(rawMobile)) {
    errors.push('Please provide a valid mobile number.');
    return null;
  }

  const digitsOnly = rawMobile.replace(/\D/g, '');
  if (!digitsOnly || REPEATED_DIGITS_RE.test(digitsOnly)) {
    errors.push('Please provide a valid mobile number.');
    return null;
  }

  const hasExplicitIntlPrefix = rawMobile.startsWith('+') && !rawMobile.startsWith('+91');
  if (hasExplicitIntlPrefix) {
    if (digitsOnly.length >= 7 && digitsOnly.length <= 15) {
      return `+${digitsOnly}`;
    }
    errors.push('Please provide a valid mobile number.');
    return null;
  }

  if (countryCode !== '+91' && !rawMobile.startsWith('+91')) {
    if (digitsOnly.length >= 7 && digitsOnly.length <= 15) {
      return `${countryCode}${digitsOnly}`;
    }
    errors.push('Please provide a valid mobile number.');
    return null;
  }

  const normalizedIndian = normalizeIndianPhone(rawMobile);
  if (normalizedIndian) {
    return normalizedIndian;
  }

  errors.push('Please provide a valid mobile number.');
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

function validateMaxLength(rawValue, fieldLabel, maxLength, errors) {
  if (rawValue === undefined || rawValue === null) return;
  if (typeof rawValue !== 'string' && typeof rawValue !== 'number') {
    errors.push(`Invalid text format for ${fieldLabel}.`);
    return;
  }
  const str = String(rawValue).trim();
  if (str.length > maxLength) {
    errors.push(`${fieldLabel} exceeds maximum length of ${maxLength} characters.`);
  }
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
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { isValid: false, errors: ['Invalid request body.'], data: null };
  }
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  const rawName = body.name ?? body.fullName ?? '';
  validateMaxLength(rawName, 'Full name', 80, errors);
  const sanitizedName = sanitizeText(rawName, 80);
  if (!sanitizedName || sanitizedName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  }

  const cleanPhone = validatePhoneValue(body.mobile ?? body.phone, body.countryCode, errors);

  let sanitizedEmail = '';
  if (body.email !== undefined && body.email !== null && String(body.email).trim() !== '') {
    validateMaxLength(body.email, 'Email', 120, errors);
    sanitizedEmail = sanitizeText(body.email, 120).toLowerCase();
    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      errors.push('Please provide a valid email address.');
    }
  }

  const rawRemarks = body.remarks ?? body.message ?? '';
  validateMaxLength(rawRemarks, 'Message', 1500, errors);
  const sanitizedRemarks = sanitizeText(rawRemarks, 1500);

  const rawProject = body.projectName ?? body.project ?? '';
  validateMaxLength(rawProject, 'Project name', 120, errors);
  const sanitizedProject = sanitizeText(rawProject, 120);

  validateMaxLength(body.city, 'City', 60, errors);
  validateMaxLength(body.reason, 'Reason', 120, errors);
  validateMaxLength(body.block, 'Block', 60, errors);
  validateMaxLength(body.unitNumber, 'Unit number', 40, errors);
  validateMaxLength(body.locationType, 'Location type', 60, errors);
  validateMaxLength(body.locationAddress, 'Location address', 200, errors);
  validateMaxLength(body.intent, 'Intent', 40, errors);
  validateMaxLength(body.requirement, 'Requirement', 40, errors);
  validateMaxLength(body.tenantType, 'Tenant type', 60, errors);

  const allowedActivities = new Set(['Call', 'Meeting', 'Site Visit', 'Note', 'General', 'Requirement', 'Phone Consultation']);
  const validActivity = allowedActivities.has(body.activityType) ? body.activityType : 'General';

  let dueDate;
  if (body.dueDate !== undefined && body.dueDate !== null && String(body.dueDate).trim() !== '') {
    const trimmed = String(body.dueDate).trim();
    if (!isValidCalendarDate(trimmed)) {
      errors.push('Please provide a valid date (YYYY-MM-DD).');
    } else {
      dueDate = trimmed;
    }
  }

  let dueTime;
  if (body.dueTime !== undefined && body.dueTime !== null && String(body.dueTime).trim() !== '') {
    const trimmed = String(body.dueTime).trim();
    if (!isValidTimeString(trimmed)) {
      errors.push('Please provide a valid time (HH:MM).');
    } else {
      dueTime = trimmed;
    }
  }

  let moveInDate;
  if (body.moveInDate !== undefined && body.moveInDate !== null && String(body.moveInDate).trim() !== '') {
    const trimmed = String(body.moveInDate).trim();
    if (!isValidCalendarDate(trimmed)) {
      errors.push('Please provide a valid move-in date (YYYY-MM-DD).');
    } else {
      moveInDate = trimmed;
    }
  }

  const preferredRentMin = parseOptionalNonNegativeNumber(body.preferredRentMin, 'preferredRentMin', errors);
  const preferredRentMax = parseOptionalNonNegativeNumber(body.preferredRentMax, 'preferredRentMax', errors);
  const leaseDurationMonths = parseOptionalNonNegativeNumber(body.leaseDurationMonths, 'leaseDurationMonths', errors);
  const hasPets = parseStrictBoolean(body.hasPets, 'hasPets', errors);
  const vegetarianOnly = parseStrictBoolean(body.vegetarianOnly, 'vegetarianOnly', errors);
  const parkingRequired = parseStrictBoolean(body.parkingRequired, 'parkingRequired', errors);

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
      reason: sanitizeText(body.reason || '', 120),
      remarks: sanitizedRemarks,
      projectName: sanitizedProject,
      city: sanitizeText(body.city || '', 60),
      block: sanitizeText(body.block || '', 60),
      unitNumber: sanitizeText(body.unitNumber || '', 40),
      locationType: sanitizeText(body.locationType || '', 60),
      locationAddress: sanitizeText(body.locationAddress || '', 200),
      ...(dueDate !== undefined ? { dueDate } : {}),
      ...(dueTime !== undefined ? { dueTime } : {}),
      ...(body.intent ? { intent: sanitizeText(body.intent, 40) } : {}),
      ...(body.requirement ? { requirement: sanitizeText(body.requirement, 40) } : {}),
      ...(body.tenantType ? { tenantType: sanitizeText(body.tenantType, 60) } : {}),
      ...(preferredRentMin !== undefined ? { preferredRentMin } : {}),
      ...(preferredRentMax !== undefined ? { preferredRentMax } : {}),
      ...(leaseDurationMonths !== undefined ? { leaseDurationMonths } : {}),
      ...(moveInDate !== undefined ? { moveInDate } : {}),
      ...(hasPets !== undefined ? { hasPets } : {}),
      ...(vegetarianOnly !== undefined ? { vegetarianOnly } : {}),
      ...(parkingRequired !== undefined ? { parkingRequired } : {}),
    },
  };
}

export function validatePropertyPayload(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { isValid: false, errors: ['Invalid request body.'], data: null };
  }
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  const rawName = body.contact?.name ?? body.fullName ?? body.name ?? '';
  validateMaxLength(rawName, 'Contact name', 80, errors);
  const sanitizedName = sanitizeText(rawName, 80);
  if (!sanitizedName || sanitizedName.length < 2) {
    errors.push('Owner or contact name must be at least 2 characters long.');
  }

  const cleanPhone = validatePhoneValue(
    body.contact?.mobile ?? body.mobile ?? body.phone,
    body.contact?.countryCode ?? body.countryCode,
    errors
  );

  let sanitizedEmail = '';
  const rawEmail = body.contact?.email ?? body.email;
  if (rawEmail !== undefined && rawEmail !== null && String(rawEmail).trim() !== '') {
    validateMaxLength(rawEmail, 'Email', 120, errors);
    sanitizedEmail = sanitizeText(rawEmail, 120).toLowerCase();
    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      errors.push('Please provide a valid email address.');
    }
  }

  validateMaxLength(body.projectName ?? body.project, 'Project name', 120, errors);
  validateMaxLength(body.block, 'Block', 60, errors);
  validateMaxLength(body.unitNo, 'Unit number', 40, errors);
  validateMaxLength(body.relationship, 'Relationship', 60, errors);
  validateMaxLength(body.propertyType, 'Property type', 60, errors);
  validateMaxLength(body.remarks ?? body.description, 'Remarks', 1500, errors);
  validateMaxLength(body.contact?.city ?? body.city, 'City', 60, errors);

  const allowedIntents = new Set(['Sell', 'Rent', 'Lease', 'Sale', 'Buy']);
  const rawIntent = String(body.intent || body.availableFor || 'Sell').trim();
  const validIntent = allowedIntents.has(rawIntent) ? rawIntent : 'Sell';

  let availableFrom;
  if (body.availableFrom !== undefined && body.availableFrom !== null && String(body.availableFrom).trim() !== '') {
    const trimmed = String(body.availableFrom).trim();
    if (!isValidCalendarDate(trimmed)) {
      errors.push('Please provide a valid availableFrom date (YYYY-MM-DD).');
    } else {
      availableFrom = trimmed;
    }
  }

  const monthlyRent = parseOptionalNonNegativeNumber(body.monthlyRent, 'monthlyRent', errors);
  const expectedRent = parseOptionalNonNegativeNumber(body.expectedRent, 'expectedRent', errors);
  const securityDeposit = parseOptionalNonNegativeNumber(body.securityDeposit, 'securityDeposit', errors);
  const maintenanceCharges = parseOptionalNonNegativeNumber(body.maintenanceCharges, 'maintenanceCharges', errors);
  const petAllowed = parseStrictBoolean(body.petAllowed, 'petAllowed', errors);
  const parkingIncluded = parseStrictBoolean(body.parkingIncluded, 'parkingIncluded', errors);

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
      ...(monthlyRent !== undefined ? { monthlyRent } : {}),
      ...(expectedRent !== undefined ? { expectedRent } : {}),
      ...(securityDeposit !== undefined ? { securityDeposit } : {}),
      ...(maintenanceCharges !== undefined ? { maintenanceCharges } : {}),
      ...(body.preferredTenantType ? { preferredTenantType: sanitizeText(body.preferredTenantType, 60) } : {}),
      ...(availableFrom !== undefined ? { availableFrom } : {}),
      ...(body.furnishingStatus ? { furnishingStatus: sanitizeText(body.furnishingStatus, 60) } : {}),
      ...(body.mandateType ? { mandateType: sanitizeText(body.mandateType, 40) } : {}),
      ...(petAllowed !== undefined ? { petAllowed } : {}),
      ...(parkingIncluded !== undefined ? { parkingIncluded } : {}),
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
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { isValid: false, errors: ['Invalid request body.'], data: null };
  }
  const errors = [];

  const spamCheck = validateHoneypotAndTiming(body);
  if (spamCheck.isSpam) {
    return { isValid: false, errors: [spamCheck.error], data: null };
  }

  validateMaxLength(body.token, 'Token', 2000, errors);
  const token = sanitizeText(body.token, 2000);
  if (!token) {
    errors.push('Missing or invalid booking token.');
  }

  const date = sanitizeText(body.date, 20);
  if (!date || !isValidCalendarDate(date)) {
    errors.push('Please select a valid visit date (YYYY-MM-DD).');
  }

  const time = sanitizeText(body.time, 10);
  if (!time || !isValidTimeString(time)) {
    errors.push('Please select a valid visit time (HH:MM).');
  }

  validateMaxLength(body.remarks, 'Message', 1000, errors);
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
