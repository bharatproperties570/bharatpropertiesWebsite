# Owner Verification Checklist — Bharat Properties Website

The following facts could not be safely verified from repository records alone and were intentionally excluded, omitted from schema/public claims, or left configurable via environment variables pending business-owner confirmation:

## 1. Branch & Local Business Facts
- **Mohali Postal Code:** `PR 7, Airport Road, Sector 82 Industrial Area, Mohali, Punjab` has been kept **without** a postal code (`postalCode: ''`). Supply the exact verified PIN code (do not assume without verification from official branch registration / India Post record).
- **Mohali Secondary Phone Number:** `SEO_TODO.md` previously referenced `+91-9996000570` as an unverified alternate Mohali phone. The website consistently uses the approved Mohali branch phone **+91-9991000570** and Kurukshetra HQ phone **+91-9991333570**. Confirm if any additional number should be published.
- **Verified Office Coordinates & Google Place IDs:**
  - Kurukshetra HQ uses `{ lat: 29.9608111, lng: 76.8934231 }` and `placeId: ChIJKzFpydBGDjkRbTCco1_G2I4`. Confirm directly from your Google Business Profile.
  - Mohali Branch uses `{ lat: 30.6327022, lng: 76.7663162 }` and currently has no `placeId`. Supply the Mohali Google Business Profile Place ID if available.
- **Consultation / Visiting Hours:** Explicit `openingHoursSpecification` was omitted from LocalBusiness/RealEstateAgent JSON-LD schema until official weekday/weekend hours for both Kurukshetra and Mohali branches are confirmed.

## 2. Regulatory & Legal Credentials
- **RERA Registration Numbers:** `src/lib/rera.js` reads exclusively from `NEXT_PUBLIC_RERA_NUMBER_HARYANA`, `NEXT_PUBLIC_RERA_NUMBER_PUNJAB`, and/or `NEXT_PUBLIC_RERA_NUMBER`. No hardcoded RERA IDs exist. Set verified HRERA / Punjab RERA agent registration numbers in Vercel environment variables before displaying badges/credentials.
- **Agency Establishment Year ("Since 2001"):** Unverified `"Expert Consultant Since 2001"` / `"20 years"` claims were removed from public pages. Supply official firm incorporation / registration documentation if a founding year badge should be published.
- **Official Mailboxes:** `PrivacyPolicy.jsx` and `TermsConditions.jsx` were unified on `info@bharatproperties.co`. Confirm whether `privacy@bharatproperties.co` and `legal@bharatproperties.co` have active monitored mailboxes before enabling them separately.
- **Stamp Duty & Cost Breakdown:** `PropertyCostSheet.jsx` shows illustrative buyer estimates and explicitly notes local sub-registrar verification is required. Custom state-specific Haryana vs Punjab female/joint/male stamp-duty rules or brokerage disclosure terms can be added once approved by the owner.

## 3. Marketing, Media & Regional Expansion
- **Suspended Non-Priority Cities:** Thin placeholder city pages outside the 7 priority markets (`Delhi`, `Gurgaon`, `Noida`, `Faridabad`, `Sonepat`, `Karnal`, `Panipat`, `Hisar`, `Rohtak`, `Rewari`) were excluded via the `ALLOWED_CITIES` allowlist and removed from sitemap/navigation. Only add a new city once verified active inventory and genuine local market research exist.
- **Zirakpur & New Chandigarh Custom Photography:** Dedicated local images exist under `public/images/` for Kurukshetra, Mohali, Chandigarh, Panchkula, and Kharar. Zirakpur and New Chandigarh currently reference approved Unsplash URLs; consider supplying dedicated local Bharat Properties photography for those two cities.
- **Social Profiles:** Verify if active official X (Twitter) or YouTube channel URLs exist (`NEXT_PUBLIC_TWITTER_URL`, `NEXT_PUBLIC_YOUTUBE_URL`). Facebook, Instagram, and LinkedIn defaults are enabled.

## 4. Production Environment Variables (Vercel)
Ensure these variables are populated in your Vercel project settings (never committed to Git):
- `CRM_API_BASE_URL` (server-side upstream URL, e.g. `https://api.bharatproperties.co/api/public`)
- `CRM_API_KEY` (server-side only — never use `NEXT_PUBLIC_`)
- `NEXT_PUBLIC_SITE_URL` (`https://www.bharatproperties.co`)
- `GEMINI_API_KEY` (server-side AI chat webhook key — rotated if an older key was previously exposed in git history)
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (HTTP-referrer restricted key for Google Maps Store Locator & Map View)
- `NEXT_PUBLIC_GA_ID` (optional Google Analytics 4 measurement ID `G-...`)
- `NEXT_PUBLIC_GSC_VERIFICATION` (optional Google Search Console meta verification token)
- `NEXT_PUBLIC_RERA_NUMBER_HARYANA` / `NEXT_PUBLIC_RERA_NUMBER_PUNJAB` (verified agent RERA IDs)
