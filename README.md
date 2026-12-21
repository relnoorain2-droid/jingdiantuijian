# 景點推薦 · jingdiantuijian.com

Traditional Chinese travel guides for Taiwan and Hong Kong readers. This repository contains the editorial content, artwork, website and Cloudflare Worker for [景點推薦](https://jingdiantuijian.com).

## Publishing

The production branch is `main`. Cloudflare Pages uses the GitHub integration, repository root, `npm run build` and `dist` output directory. The build bundles the API as a Pages module worker and limits function invocations to `/api/*` and `/book/*`. The HTML, sitemap, robots file, images and content-hashed JavaScript, CSS and font files are served as static assets. Only the API uses the Worker for a matching public route. Cloudflare D1 provides the `DB` binding. Apply schema changes separately before releasing code that depends on them. Run `npx wrangler d1 migrations apply DB --remote` from an authorized session for the correct account. Initial table creation is idempotent.

## Local checks

Use Node 22.13+ or 24. From the repository root run

```sh
npm ci
npm run build
npm run db:local
npm run dev -- --port 8595
```

In a second terminal run `npm run check -- 8595`. Use `--isolated-forms` only with an isolated local database on port 8595. The verifier checks the public routes, structured data, images, sitemap, branding, downloadable itineraries and all partner redirects without opening bookings.

## Content

- Update the itineraries in `lib/seed.json`. Keep slugs and product IDs stable. The seven-day Japan trip reuses six listings from the individual routes through `lib/catalog.ts`. Metadata and page data are assembled in `app/render.ts`, and `scripts/render.tsx` writes static pages at build time.
- Each activity has a stable `path`, a short action label in `cta` and an itinerary link in `inline`. Choose a distinct path per guide. Retain the ID and the path when changing partners. The Worker resolves `/book/<guide>/<path>` against the guide's products and placements. Legacy `/api/go` addresses still work.
- Match each route stop to its local place name in `mapQueries`. Day links start at `#day-1`. The old numbered fragments still resolve. Downloads are generated at `/itineraries/<guide>.csv` from the same data as `/api/plan`.
- The header and footer share `public/brand/logo.svg`. The icon set and individual 1200 × 630 social cards live alongside it. Supply one matching card per new guide, plus small and full WebP versions of each photo. Keep the actual source and credit in `lib/credits.json`. The photographs are credited on the About page. Noto Serif TC is distributed with its license in `public/OFL.txt`.
- Product configuration lives in `lib/partners.json`. Use `node scripts/partner-link.mjs list` to check the product IDs. Use `node scripts/partner-link.mjs set PRODUCT_ID "APPROVED_HTTPS_URL" "Travelpayouts" SUB_ID` for a matching partner URL, or `node scripts/partner-link.mjs clear PRODUCT_ID` to restore the provider address. Review the stored link history before publishing changes. Keep all secrets and personal information out of this repository.
- The same file stores accommodation by guide and eSIMs by country under `placements`. Keep the original URL, provider, Sub ID, caption and issued URL together. Use each product’s own link as supplied in the Jingdiantuijian project. Direct links stay in place when there is no corresponding approved link. Share article URLs with readers. Keep paid search traffic away from Klook promotions.
- To check partner disclosures and redirect destinations on the deployed site, run `node scripts/verify-partners.mjs https://jingdiantuijian.com`. Checks use HEAD with redirects disabled. They do not contact booking platforms or log a click.
- The contact form is at `/collaborate`. Enquiries and newsletter opt-ins are stored in the D1 mail table. Only authorized database access can read them. A HEAD request to `/api/mail` returns 204 when the database and table are available. It fetches no rows and sends no mail. Optional enquiry notifications use server-side `CONTACT_FROM`, `CONTACT_TO` and `RESEND_API_KEY` settings. Newsletter delivery is separate. Verify consent and the sender before mailing.
- Partner placement changes, sponsorship renewals and expirations require a rebuild. Confirm every paid link and its disclosure. AdSense is disabled by default.
