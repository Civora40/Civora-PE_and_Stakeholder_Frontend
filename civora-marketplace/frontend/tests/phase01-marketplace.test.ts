import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  INITIAL_ADDRESSES,
  INITIAL_BRANDS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RFQS,
  INITIAL_VENDORS,
  calculateStraightLineKm,
  formatNgn,
} from '../lib/mock-data/fixtures';
import { FixtureMarketplaceAdapter, isPreviewMockAllowed } from '../lib/api/adapter';
import { buildLoginRedirectHref, sanitizeRedirectPath } from '../lib/auth/redirects';

test('1. Adapter Production Guard: permits fixtures in dev/preview and loads full dataset', async () => {
  assert.equal(isPreviewMockAllowed(), true);
  const adapter = new FixtureMarketplaceAdapter();
  const data = await adapter.loadInitialData();
  assert.ok(data.addresses.length >= 3);
  assert.ok(data.products.length >= 6);
  assert.ok(data.vendors.length >= 4);
  assert.ok(data.rfqs.length >= 3);
  assert.ok(data.orders.length >= 2);
});

test('2. Surulere / Ikeja Proximity & Split-Sourcing Fixture Scenario (R04, R09)', () => {
  const surulere = INITIAL_ADDRESSES.find((a) => a.id === 'addr-surulere')!;
  const vendorA = INITIAL_VENDORS.find((v) => v.id === 'vnd-lagos-core')!;
  const vendorB = INITIAL_VENDORS.find((v) => v.id === 'vnd-ikeja-prime')!;

  const distA = calculateStraightLineKm(surulere.lat, surulere.lng, vendorA.lat, vendorA.lng);
  const distB = calculateStraightLineKm(surulere.lat, surulere.lng, vendorB.lat, vendorB.lng);

  assert.ok(distA < 5, `Vendor A should be within 5 km of Surulere (got ${distA} km)`);
  assert.ok(distB > 5 && distB < 25, `Vendor B should be between 5–25 km of Surulere (got ${distB} km)`);

  const offerA = INITIAL_OFFERS.find((o) => o.vendorId === vendorA.id && o.variantId === 'var-c3x-50')!;
  const offerB = INITIAL_OFFERS.find((o) => o.vendorId === vendorB.id && o.variantId === 'var-c3x-50')!;
  assert.equal(offerA.availableQty, 100);
  assert.equal(offerB.availableQty, 150);
  assert.ok(offerA.availableQty < 200 && offerA.availableQty + offerB.availableQty >= 200);
});

test('3. Custom 2 kg Waterproofing & Unrated Vendor Fixtures Present (R06, R13)', () => {
  const wp = INITIAL_PRODUCTS.find((p) => p.id === 'prod-waterproof-2kg');
  assert.ok(wp);
  assert.ok(wp.variants.some((v) => v.unitWeightKg === 2 && v.isCustom));

  const unratedVendor = INITIAL_VENDORS.find((v) => v.metrics.qualityRating === null);
  assert.ok(unratedVendor, 'Fixture must include an unrated vendor state');
  assert.equal(unratedVendor.metrics.completedOrders, 0);
});

test('4. RFQ Lifecycle Permissions & Quote Required Formatting (R10, R12)', () => {
  const draft = INITIAL_RFQS.find((r) => r.status === 'draft')!;
  assert.equal(draft.permissions.canEdit, true);
  assert.equal(draft.permissions.canDelete, true);

  const quoted = INITIAL_RFQS.find((r) => r.status === 'quoted')!;
  assert.equal(quoted.permissions.canEdit, false);
  assert.ok(quoted.quotes.length >= 2);

  assert.equal(formatNgn(null), 'Quote required');
  assert.equal(formatNgn(9200), '₦9,200');
});

test('5. Brand & Order Review Eligibility Contracts (R07, R13)', () => {
  assert.ok(INITIAL_BRANDS.some((b) => b.id === 'brand-dangote'));
  assert.ok(INITIAL_ORDERS.some((o) => o.currentStage === 'partial_delivery'));
  assert.ok(INITIAL_ORDERS.some((o) => o.currentStage === 'delivered' && o.eligibleForReview));
});

test('6. Filesystem Route Verification: all Phase 01 buyer, vendor, and admin routes exist', () => {
  const root = path.resolve(__dirname, '..');
  const requiredRoutes = [
    'app/(landing_page)/page.tsx',
    'app/(landing_page)/shop/page.tsx',
    'app/(landing_page)/equipment-services/page.tsx',
    'app/(landing_page)/vendors/page.tsx',
    'app/(landing_page)/how-it-works/page.tsx',
    'app/(landing_page)/contact/page.tsx',
    'app/(auth)/login/page.tsx',
    'app/(auth)/register/page.tsx',
    'app/(auth)/kyc/profile/page.tsx',
    'app/(auth)/kyc/verify/page.tsx',
    'app/(auth)/kyc/pending/page.tsx',
    'app/(auth)/kyc/status/page.tsx',
    'app/(landing_page)/products/[id]/page.tsx',
    'app/(landing_page)/brands/page.tsx',
    'app/(landing_page)/brands/[id]/page.tsx',
    'app/(landing_page)/vendors/[id]/page.tsx',
    'app/(buyer)/buyer/page.tsx',
    'app/(buyer)/buyer/addresses/page.tsx',
    'app/(buyer)/buyer/vendors/page.tsx',
    'app/(buyer)/buyer/rfqs/page.tsx',
    'app/(buyer)/buyer/rfqs/new/page.tsx',
    'app/(buyer)/buyer/rfqs/[id]/page.tsx',
    'app/(buyer)/buyer/quotes/page.tsx',
    'app/(buyer)/buyer/orders/page.tsx',
    'app/(buyer)/buyer/orders/[id]/page.tsx',
    'app/(buyer)/buyer/tracking/page.tsx',
    'app/(buyer)/buyer/reviews/page.tsx',
    'app/(buyer)/buyer/notifications/page.tsx',
    'app/(buyer)/buyer/settings/page.tsx',
    'app/(vendor)/vendor/page.tsx',
    'app/(vendor)/vendor/inventory/page.tsx',
    'app/(vendor)/vendor/rfqs/page.tsx',
    'app/(vendor)/vendor/quotes/page.tsx',
    'app/(vendor)/vendor/orders/page.tsx',
    'app/(vendor)/vendor/products/page.tsx',
    'app/(vendor)/vendor/storefront/page.tsx',
    'app/(vendor)/vendor/locations/page.tsx',
    'app/(vendor)/vendor/performance/page.tsx',
    'app/(vendor)/vendor/notifications/page.tsx',
    'app/(vendor)/vendor/settings/page.tsx',
    'app/admin/page.tsx',
    'app/admin/login/page.tsx',
    'app/admin/buyers/page.tsx',
    'app/admin/vendors/page.tsx',
    'app/admin/catalogue/page.tsx',
    'app/admin/operations/page.tsx',
    'app/admin/audit/page.tsx',
    'app/admin/settings/page.tsx',
    'components/dashboard/DashboardShell.tsx',
    'components/dashboard/DashboardPrimitives.tsx',
    'app/api/health/route.ts',
  ];

  for (const rel of requiredRoutes) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing route file: ${rel}`);
  }
});

test('7. Auth Redirect Guard: blocks open redirects and preserves safe buyer/vendor targets', () => {
  assert.equal(sanitizeRedirectPath('/buyer/rfqs/new?qty=200', '/buyer/rfqs'), '/buyer/rfqs/new?qty=200');
  assert.equal(sanitizeRedirectPath('https://evil.example/phish', '/buyer/rfqs'), '/buyer/rfqs');
  assert.equal(sanitizeRedirectPath('//evil.example', '/buyer/rfqs'), '/buyer/rfqs');
  assert.equal(sanitizeRedirectPath('/login', '/buyer/rfqs'), '/buyer/rfqs');

  const href = buildLoginRedirectHref('/buyer/rfqs/new', 'buyer');
  assert.equal(href, '/login?redirect=%2Fbuyer%2Frfqs%2Fnew&role=buyer');
});
