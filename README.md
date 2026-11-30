# StoneFlow marketing website

The public marketing site is https://stoneflow.pureknight.co.uk/. Existing users sign in at https://stoneflowapp.pureknight.co.uk/.

## Pre-release site

The homepage, pricing and contact pages are public. All plan calls to action lead to the demo enquiry page. Old `intent=trial` and `intent=purchase` contact links also open the demo form. The form prepares an email to `info@pureknight.co.uk` and provides a copy fallback. The visitor sends it from their own email app.

The indicative UK prices are £99, £199 and £399 per company workspace per month, excluding VAT. Annual upfront pricing uses ten monthly payments. Professional and Business include AI usage worth 10% of the monthly fee; AI credit packs are £10, £25 and £50, priced at 1.5× AI cost. The plans and the full feature list by plan in `content.mjs` describe the proposed launch packaging; the app does not yet enforce that split (see `docs/REVIEW-2026-11-30.md`). Application entitlements and billing are managed in the separate StoneFlow app. Public checkout and trial signup are held at the app until launch approval.

The current workflow screenshots were captured from the StoneFlow interface with fictional companies and records. Do not add customer records, private attachments or secrets to this public repository.

## Build and deploy

Run `npm run build` with Node 22 or newer. Page content, plans and the feature list are in `content.mjs`; the contact page is in `build.mjs`. The dependency-free build generates the homepage, pricing, contact, sitemap, robots and 404 in `dist/`. Static styles, scripts and images are tracked in `dist/`. Cloudflare Pages deploys `main` automatically and creates previews for other branches.

Check the three pages, the mobile menu, screenshot viewer, annual selector, demo form and app signup hold.

## Sales brochure and screenshots

`sales/brochure.html` is the source of the 6-page A4 brochure `sales/StoneFlow-brochure.pdf`. It reuses the site's fonts and the screenshots in `dist/assets/`. Regenerate the PDF with `npm run brochure`, which prints the page with a local Chrome or Edge (set `CHROME_PATH` if neither is found). Keep its feature lists and prices in step with `content.mjs`.

`node tools/capture.mjs shot <url> <file.png> [width] [mobile]` takes full-page screenshots, for example `390 mobile` for a phone. Before-and-after captures for the November 2026 revamp are in `docs/screenshots/`. Before paid launch, confirm packaging and pricing against app entitlements and verify live billing and tax end to end.

## Marketing hostname and email

`stoneflow.pureknight.co.uk` also receives enquiry mail. The Cloudflare Worker `stoneflow-marketing-router` forwards web requests to the production Pages build at `stoneflow-website.pages.dev`. The Worker source is `cloudflare/marketing-proxy.js`. Publishing the marketing site uses the Pages build. Keep the existing route, proxied A records and MX records in place.
