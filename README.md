# 景點推薦 · jingdiantuijian.com

[景點推薦](https://jingdiantuijian.com/) 整理日本、歐洲與紐西蘭的自由行路線。每篇都附上每日地圖和可在頁面上查看的行程表，沿途的車站、步行路段和需要預約的活動可以分開查。

## 出發前先看哪一篇？

- **還在選地點**　從[兩天到七天的行程表](https://jingdiantuijian.com/guides)挑一條路線。用天數篩選，再把適合同行者的景點留下來。
- **打算搭火車進山**　看[瑞士五日鐵道行程](https://jingdiantuijian.com/guide/swiss-alps)，把走山谷和搭纜車的日子留到看過天氣再決定。
- **從河口湖換車去京都**　帶上[三島轉車筆記](resources/mishima-transfer.md)，填好巴士下車站、下一班新幹線和車票的改票條件。
- **已有大致的路線**　在[遊船、導覽與門票](https://jingdiantuijian.com/experiences)查活動時間，再回到當天的地圖，看看會不會繞路。

## Repository

This repository contains the Traditional Chinese travel guides, illustrations, website and Cloudflare Worker.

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

In a second terminal run `npm run check -- 8595`. Use `--isolated-forms` only with an isolated local database on port 8595. The verifier checks the public routes, structured data, images, sitemap, branding, on-page schedules, former spreadsheet links and all partner redirects without opening bookings.

Run `node scripts/verify-views.mjs 8595` against an isolated preview. It adds ten local views and checks lifecycle events, concurrency and failures. The production footer shows the cumulative page views for the entire site on the homepage. A view is recorded after loading, on an early departure or when the browser restores a previous page. The button reads the latest total without incrementing it. The counter uses no cookies or per-reader records. Pages previews are excluded. The first same-origin view can initialize the single-row table from `migrations/0002_page_views.sql` if the Git deployment arrives first. Applying the migration later preserves the total. For a read-only check use `GET /api/views`.

## Content

- Write each guide’s short search title in `searchTitle` and its page description in `summary`. Keep the full headline in `title`. The other page titles and descriptions are in `app/render.ts`. Update the applicable date in `app/sitemap.xml/route.ts` after substantive changes to a directory or information page. Only interface text should carry `data-nosnippet`.
- The builder sends a compact card list and only the current article to the browser. The versioned full-text index loads when a reader searches. After publishing, run `node scripts/verify-search.mjs` to compare the live titles, descriptions, canonicals, structured data and search file against your build.
- Update the itineraries in `lib/seed.json`. Keep slugs and product IDs stable. The seven-day Japan trip reuses six listings from the individual routes through `lib/catalog.ts`. Metadata and page data are assembled in `app/render.ts`, and `scripts/render.tsx` writes static pages at build time.
- Each activity has a stable `path`, a short action label in `cta` and a retained note in `inline`. The homepage and activity directory lead to the relevant section of the guide. Use `routeChoices` in `app/public.tsx` for one opening recommendation and a small number of day-specific tips. Keep each product link in a single location on the page and label each commercial link. The booking index should point back to those recommendations with internal links. Choose a distinct path per guide. Retain the ID and the path when changing partners. The Worker resolves `/book/<guide>/<path>` against the guide's products and placements. Legacy `/api/go` addresses still work.
- Match each route stop to its local place name in `mapQueries`. Day links start at `#day-1`. The old numbered fragments still resolve. The on-page plan starts at `#schedule`. Previous `/itineraries/<guide>.csv` and `/api/plan` addresses now open this section, and the former transfer worksheet opens `#mishima`.
- The header and footer share `public/brand/logo.svg`. The icon set and individual 1200 × 630 social cards live alongside it. Supply one matching card per new guide, plus small and full WebP versions of each photo. Keep the actual source and credit in `lib/credits.json`. The photographs are credited on the About page. Noto Serif TC is distributed with its license in `public/OFL.txt`.
- Keep the search icon at `/brand/icon-192.png`. The default search photo for a guide is its cover. Set captions and any page-specific picks in `lib/preview.ts`. Choose an existing photograph that appears on that page. The build produces 16:9, 4:3 and square JPEGs for search and Open Graph. Check framing in `dist/photos` and adjust the crop positions in `scripts/preview-photos.ts` if needed. The on-page images stay in WebP. The branded cards are used for Twitter.
- Product configuration lives in `lib/partners.json`. Use `node scripts/partner-link.mjs list` to check the product IDs. Use `node scripts/partner-link.mjs set PRODUCT_ID "APPROVED_HTTPS_URL" "Travelpayouts" SUB_ID` for a matching partner URL, or `node scripts/partner-link.mjs clear PRODUCT_ID` to turn off the booking button and return old booking URLs to the guide. Review the stored link history before publishing changes. Keep all secrets and personal information out of this repository.
- The same file stores accommodation by guide and eSIMs by country under `placements`. Keep the original URL, provider, Sub ID, caption and issued URL together. Use each product’s own link as supplied in the Jingdiantuijian project. Klook and Airalo use matching Travelpayouts links issued to this project. Keep other offers off the booking directory until the owner confirms approval. Never send booking traffic to an untracked product URL. The approved provider checks live in `lib/approved.ts`. Share article URLs with readers. Keep paid search traffic away from Klook promotions.
- GetYourGuide activities use the owner's direct account. Keep both network and provider set to `GetYourGuide`. Save the exact activity page in `original` and the complete partner URL in `affiliate`. Give each activity one `jdtj_` campaign and keep it identical to `subId`. The public guide shows the provider and cooperation label. The anchor contains the approved URL with its tracking parameters. Run `node scripts/verify-partners.mjs http://127.0.0.1:8595` against a local preview to check the activity, campaign and public partner ID. Test live redirects with HEAD and automatic following disabled.
- Use `bookingLink` for a paid placement. Each rendered link must point straight to the issued partner URL in the current tab. The build compares the HTML to the register before publishing. Keep `/book/` and `/api/go` for existing bookmarks only. The optional click report uses a separate same-origin POST to `/api/click`. Use `--isolated-clicks` with a local test database to exercise a report. A declined beacon never cancels the navigation.
- Normal navigation starts immediately. The railway scene appears only if the original page is still open after 350 ms. It clears on return, dismissal or timeout. Keep reduced motion, in-page jumps and modifier clicks working. Never preload affiliate URLs or add a waiting page.
- To check partner disclosures and redirect destinations on the deployed site, run `node scripts/verify-partners.mjs https://jingdiantuijian.com`. Checks use HEAD with redirects disabled. They do not contact booking platforms or log a click.
- The contact form is at `/collaborate`. Enquiries and newsletter opt-ins are stored in the D1 mail table. Only authorized database access can read them. A HEAD request to `/api/mail` returns 204 when the database and table are available. It fetches no rows and sends no mail. Optional enquiry notifications use server-side `CONTACT_FROM`, `CONTACT_TO` and `RESEND_API_KEY` settings. Newsletter delivery is separate. Verify consent and the sender before mailing.
- Partner placement changes, sponsorship renewals and expirations require a rebuild. Confirm every paid link and its disclosure. AdSense is disabled by default.
