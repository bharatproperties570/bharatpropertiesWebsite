# CRM Backend Public API Contract Requirements

**Scope Note:** Per project rules, no files were modified in the private `Bharat-Properties-CRM` repository. Defensive field allowlists, query sanitization, timeout guards, and response redaction have been implemented in the public Next.js website layer (`src/lib/crmPublicAllowlist.js`, `src/lib/proxyUtils.js`, `src/pages/api/public/[...slug].js`, and `src/services/crmService.js`).

To achieve defence-in-depth at the source, the following upstream updates are recommended in `Bharat-Properties-CRM` (`backend/routes/public.routes.js` and `backend/controllers/public.controller.js`).

---

## 1. Replace Field Blacklists with Explicit Public Allowlists

### Current Risk
- `getListings` omits explicit exclusion of `inventoryInfo` in `$project`, which can forward nested owner, contact, or internal inventory metadata.
- `getListingBySlug` and `getProjectBySlug` rely on negative projections / blacklists rather than positive field allowlists. New CRM schema fields added later (such as `internalNotes`, `negotiationNotes`, `dealScore`, `documents`, `siteVisitCount`, `visits`, `stageHistory`, `auditLog`, `commission`, `assignedTo`, `createdBy`, `updatedBy`, `associatedContact`, `owners`, `owner`, `ownerPhone`, `flexiblePercentage`) risk accidental exposure.

### Required Upstream Change
Switch `$project` stages in `getListings`, `getListingBySlug`, `getProjects`, `getProjectBySlug`, and `getAvailableUnits` to an **explicit positive projection allowlist** containing only website-approved public fields:
- Listing identity & publication flags: `_id`, `slug`, `isPublished`, `status`, `category`, `subCategory`, `propertyType`, `unitType`, `intent`, `availableFor`, `unitNo` (only when `websiteMetadata.shareUnitNumber !== false`), `price`, `quotePrice`, `priceDetails`, `pricingNature`, `collectorRate`, `collectorRateUnit`, `collectorValue`, `size`, `sizeUnit`, `updatedAt`, `createdAt`.
- Public location & specs: `location`, `locationDetails`, `address` (redact street/landmark/exact address server-side when `websiteMetadata.shareLocation === false`), `propertyDetails`, `unitSpecification`, `builtupDetails` (resolved text values, never internal CRM contact refs), `coords` (coarse sector/city coordinates when `shareLocation === false`).
- Public media & website metadata: `websiteMetadata`, `propertyImages`, `propertyVideos`, `images`, `videos`, `projectName`, `projectId`.
- Project allowlist: `_id`, `name`, `slug`, `isPublished`, `status`, `category`, `developerName`, `reraNumber`, `approvals`, `pricing`, `address`, `locationSearch`, `overview`, `description`, `blocks`, `unitSizes`, `floorPlans`, `amenities`, `projectImages`, `websiteMetadata`, `updatedAt`.

---

## 2. Enforce Unpublished, Private & Lifecycle Filtering Server-Side

- Reject requests in `getListingBySlug` and `getProjectBySlug` with HTTP `404` whenever `isPublished !== true`, `isPrivate === true`, `isArchived === true`, or visibility flags indicate draft/internal-only state.
- Ensure `getListings` and `getProjects` list endpoints strictly filter `{ isPublished: true, isArchived: { $ne: true }, isPrivate: { $ne: true } }`.
- Include a clean `updatedAt` ISO timestamp in public responses so website sitemaps can emit accurate `lastModified` values.

---

## 3. Standardize Pagination & Bulk Sitemap Retrieval

- **Current Behaviour:** `getListings` defaults to `limit = 10` and ignores `all=1`; the website now sends explicit `limit=500` server-side for sitemap generation.
- **Required Upstream Change:** Document and enforce bounded pagination on `/api/public/listings` and `/api/public/projects` (e.g., default `limit=20`, maximum capped at `500`, supporting cursor or `page` pagination with `{ total, page, limit }` metadata), plus a lightweight `/api/public/sitemap-index` endpoint returning only `{ slug, status, updatedAt }` for published indexable items.

---

## 4. Lookup Population Consistency

- Ensure Lookup ObjectIds inside `unitSpecification`, `propertyDetails`, `address`, `category`, `subCategory`, and `status` are resolved/populated to string display values upstream so raw 24-character MongoDB ObjectIds never surface in public UI or SEO schema.

---

## 5. Endpoint Hardening on Public Write Routes

- Apply server-side IP rate limiting and origin verification on:
  - `POST /api/public/submit-lead`
  - `POST /api/public/submit-listing`
  - `POST /api/public/wa-site-visit`
- Ensure `submit-listing` only stages user submissions into a unapproved/moderation queue (`isPublished: false`) and never auto-publishes unverified external submissions.
- Restrict CRM CORS headers for public website routes to `https://www.bharatproperties.co` (and local dev when `NODE_ENV !== 'production'`).
