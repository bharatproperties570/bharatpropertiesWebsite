import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizePublicListing } from '../src/lib/crmPublicAllowlist.js';
import { mapDealToProperty } from '../src/services/crmService.js';

test('Public website allowlist and mapDealToProperty strictly isolate floor builtup details & media', () => {
  const rawFloorDeal = {
    _id: '6b0aee57f4b2953f8abad999',
    intent: 'Rent',
    projectName: 'Sector 8 Kothi',
    unitNo: '101',
    floor: 'First Floor',
    rentalScope: 'FLOOR_WISE',
    price: 32000,
    floorBuiltupSummary: {
      floor: 'First Floor',
      totalArea: 875,
      areaUnit: 'Sq.Ft.',
      rowCount: 1,
      clusters: ['3BHK Living']
    },
    builtupDetails: [
      {
        floor: 'Ground Floor',
        cluster: 'Shopfront',
        length: 40,
        width: 25,
        totalArea: 1000,
        imageUrl: 'https://cdn.example.com/gf-only.jpg'
      },
      {
        floor: 'First Floor',
        cluster: '3BHK Living',
        length: 35,
        width: 25,
        totalArea: 875,
        imageUrl: 'https://cdn.example.com/ff-only.jpg',
        videoUrl: 'https://cdn.example.com/ff-tour.mp4'
      }
    ],
    rentalTrust: {
      hasActiveMandate: true,
      floor: 'First Floor',
      rentalScope: 'FLOOR_WISE',
      monthlyRent: 32000,
      securityDeposit: 64000
    }
  };

  const sanitized = sanitizePublicListing(rawFloorDeal);
  assert.equal(sanitized.floor, 'First Floor');
  assert.equal(sanitized.rentalScope, 'FLOOR_WISE');
  assert.equal(sanitized.builtupDetails.length, 1);
  assert.equal(sanitized.builtupDetails[0].floor, 'First Floor');
  assert.equal(sanitized.rentalTrust.floor, 'First Floor');

  const mapped = mapDealToProperty(rawFloorDeal);
  assert.equal(mapped.floor, 'First Floor');
  assert.match(mapped.title, /First Floor/);
  assert.equal(mapped.technical.floorNumber, 'First Floor');
  assert.deepEqual(mapped.images, ['https://cdn.example.com/ff-only.jpg']);
  assert.equal(mapped.builtupDetails.floors.length, 1);
  assert.equal(mapped.builtupDetails.floors[0].name, 'First Floor');
});
