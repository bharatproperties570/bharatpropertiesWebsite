# CRM Backend Public API Contract & Integration Reference

**Scope Note:** Per project rules, no files were modified in the private `Bharat-Properties-CRM` repository. Defensive positive field allowlists, query/size bounds, validation guards, and response sanitization are enforced in the public Next.js website (`src/lib/crmPublicAllowlist.js`, `src/lib/proxyUtils.js`, `src/lib/formValidation.js`, `src/pages/api/public/[...slug].js`, and `src/services/crmService.js`).

---

## 1. Existing Verified CRM Public Backend Behavior

Verified directly against `Bharat-Properties-CRM` (`backend/routes/public.routes.js`, `backend/controllers/public.controller.js`, and Mongoose schemas `Project.js`, `Deal.js`, `Inventory.js`, `Lead.js`):

- **Endpoints & Methods (`backend/routes/public.routes.js`):**
  - `GET /api/public/listings` (`getListings`)
  - `GET /api/public/listings/:slug` (`getListingBySlug`)
  - `GET /api/public/projects` (`getProjects`)
  - `GET /api/public/projects/:slug` (`getProjectBySlug`)
  - `GET /api/public/available-units` (`getAvailableUnits`)
  - `GET /api/public/google-reviews` (`getGoogleReviews`)
  - `GET /api/public/public-settings` (`getPublicSettings`)
  - `POST /api/public/submit-property` (`submitPropertyForm`)
  - `POST /api/public/submit-lead` (`submitLeadForm`)
  - `POST /api/public/wa-site-visit` (`submitWaSiteVisit`)
- **Listing Behavior (`getListings` & `getListingBySlug`):**
  - `getListings` defaults to `limit = 10` and applies `$limit: parseInt(limit)` with **no** `page`, `skip`, or cursor pagination and no `total` count field in the payload. Passing `limit=500` works up to 500 items, after which coverage is bounded by the cap.
  - Both handlers filter `{ isPublished: true }` and replace `address.hNo/street/landmark/area` and `unitNo/unitNumber` with `'Confidential'` (and null out `latitude`/`longitude`) when `websiteMetadata.shareLocation === false` or `shareUnitNumber === false`.
  - Both handlers use negative `$project` blacklists instead of positive allowlists: `getListings` omits `inventoryInfo: 0` in its final `$project`, and both leave fields like `dealScore`, `remarks`, `documents`, and `siteVisitCount` upstream (currently stripped downstream by `crmPublicAllowlist.js` on the website).
- **Project Behavior (`getProjects` & `getProjectBySlug`):**
  - `Project.js` stores `address.pincode` (not `address.zip`), `approvedBank: String`, `projectDocuments`, `masterPlan`, `owner`, `assign`, `teams`, `team`, `visibleTo`, and does **not** define `websiteMetadata.shareLocation` or `shareUnitNumber`.
  - `getProjects` selects a public subset of `Project` fields (`name`, `developerName`, `description`, `category`, `subCategory`, `reraNumber`, `landArea`, `totalUnits`, `status`, `address`, `websiteMetadata`, `projectImages`, `projectVideos`, dates, `blocks`, `amenities`, `pricing`), omitting `updatedAt`.
  - `getProjectBySlug` uses `.select('-owner -assign -team -visibleTo')` (leaving `projectDocuments` / `masterPlan` / internal pricing plans upstream unless sanitized) and fetches `associatedDeals` with `.select('... documents ...')` (stripped downstream by `crmPublicAllowlist.js`).
- **Write Intake Contracts:**
  - `submitPropertyForm` (`POST /submit-property`) reads `contact.{name, mobile, email, city}`, `projectName`, `block`, `unitNo`, `intent`, `expectedPrice`, `totalArea`, `areaUnit`, `role`, `remarks`, `propertyType`, and optional rental fields, creating an unverified/unpublished Deal (`isPublished: false`).
  - `submitLeadForm` (`POST /submit-lead`) reads `name`, `mobile`, `email`, `city`, `activityType`, `reason`, `remarks`, `projectName`, `block`, `unitNumber`, `locationType`, `locationAddress`, `dueDate`, `dueTime`, and optional rental preference fields.
  - `submitWaSiteVisit` (`POST /wa-site-visit`) validates an HS256 JWT `token` (`leadId`, `properties`, `hideLocation`), `date`, `time`, and `remarks`.

---

## 2. Recommended Future Backend Improvements (Outside This Website PR)

The following source-level enhancements are recommended in `Bharat-Properties-CRM` as defence-in-depth when backend work is scheduled:

1. **Positive Public Field Allowlists in `$project` / `.select()`:**
   - Replace blacklists in `getListings`, `getListingBySlug`, and `getProjectBySlug` with explicit positive projections.
   - Exclude `inventoryInfo` in `getListings`, exclude `documents`, `dealScore`, `remarks`, `siteVisitCount`, `visits`, `negotiationRounds`, `commission`, `internalRM`, `stageHistory` across all public endpoints, and remove `documents` from `getProjectBySlug`'s `associatedDeals` query.
   - Exclude `projectDocuments`, `masterPlan`, `developerId`, `tenantId`, and internal `pricing.masterCharges`/`paymentPlans` from `getProjectBySlug`.
2. **Lifecycle Filtering & Timestamps:**
   - Explicitly exclude `{ isPrivate: true }` and `{ isArchived: true }` alongside `{ isPublished: true }`.
   - Select `updatedAt` in `getProjects` so the website sitemap can emit verified project modification timestamps.
3. **Paginated Listing Retrieval / Sitemap Index:**
   - Support bounded `page` / `cursor` pagination (with `total` count or `hasMore`) on `GET /api/public/listings`, or provide a lightweight `GET /api/public/sitemap-index` returning only `{ slug, status, updatedAt }` for published records so large inventories cannot truncate at `limit=500`.
4. **Lookup Resolution Consistency:**
   - Resolve all Lookup ObjectIds (`unitSpecification`, `propertyDetails`, `address`, `category`, `subCategory`, `status`) to human-readable text upstream.
5. **Write Endpoint Rate Limiting & Origin Policy:**
   - Apply per-IP rate limiting and strict production CORS origin allowlisting directly on `public.routes.js`.
