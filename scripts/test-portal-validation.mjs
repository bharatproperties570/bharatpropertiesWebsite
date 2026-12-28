import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLeadPayload, validatePropertyPayload } from '../src/lib/formValidation.js';
import { mapDealToProperty } from '../src/services/crmService.js';

test('Rental lead & property form validation preserve rental preferences and pricing terms', () => {
  const leadCheck = validateLeadPayload({
    name: 'Neha Sharma',
    mobile: '9822223333',
    intent: 'Rent',
    preferredRentMax: '35000',
    tenantType: 'Family',
    moveInDate: '2026-12-15'
  });
  assert.equal(leadCheck.isValid, true);
  assert.equal(leadCheck.data.intent, 'Rent');
  assert.equal(leadCheck.data.preferredRentMax, 35000);
  assert.equal(leadCheck.data.tenantType, 'Family');

  const propCheck = validatePropertyPayload({
    fullName: 'Arjun Malhotra',
    phone: '9811112222',
    intent: 'Rent',
    monthlyRent: 32000,
    securityDeposit: 64000,
    furnishingStatus: 'Semi-Furnished',
    preferredTenantType: 'Family'
  });
  assert.equal(propCheck.isValid, true);
  assert.equal(propCheck.data.monthlyRent, 32000);
  assert.equal(propCheck.data.securityDeposit, 64000);
  assert.equal(propCheck.data.preferredTenantType, 'Family');
});

test('mapDealToProperty surfaces Verified Rental trust badges and /mo pricing cleanly', () => {
  const mapped = mapDealToProperty({
    _id: '6b0aee57f4b2953f8abad5e9',
    intent: 'Rent',
    price: 32000,
    projectName: 'Sector 13 Kothi',
    rentalTrust: {
      hasActiveMandate: true,
      physicalInspectionPassed: true,
      liveHeartbeatHealthy: true,
      securityDeposit: 64000,
      preferredTenantType: 'Family',
      monthlyRent: 32000
    }
  });
  assert.equal(mapped.isRental, true);
  assert.match(mapped.price, /32,000.*\/ mo/);
  assert.equal(mapped.rentalTrust.physicalInspectionPassed, true);
  assert.equal(mapped.rentalTrust.hasActiveMandate, true);
});
