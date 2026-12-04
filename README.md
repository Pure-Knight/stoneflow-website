# StoneFlow marketing website

The public marketing site is https://stoneflow.pureknight.co.uk/. Existing users sign in at https://stoneflowapp.pureknight.co.uk/.

## Pre-release site

The homepage, pricing and contact pages are public. The pricing page’s primary Start a trial button goes to the StoneFlow app’s signup page. Book a demo remains available, including on each plan card. Old `intent=trial` and `intent=purchase` contact links also open the demo form. The form prepares an email to `info@pureknight.co.uk` and provides a copy fallback. The visitor sends it from their own email app.

The UK prices are £99, £199 and £449 per company workspace per month, excluding VAT (Business £4,490 a year upfront). Annual upfront pricing uses ten monthly payments. The plans and feature comparison in `content.mjs` match the packaging the app enforces (SF-PLAT-02, approved 4 December 2026). Founding-client terms are not published until Dominic confirms them. Application entitlements and billing are managed in the separate StoneFlow app. Coordinate publication of the pricing page with launch approval and verification that the app’s public trial signup is open.

The workflow images were captured from the redesigned StoneFlow application at app revision `19c0f9d`, using an isolated workspace with fictional companies and records. The quotation PDF is from that same example workflow. Do not add customer records, private attachments or secrets to this public repository.

## Build and deploy

Run `npm run build` with Node 22 or newer. The dependency-free `build.mjs` generates the homepage, pricing, contact, sitemap, robots and 404 in `dist/`. Static styles, scripts and images are tracked in `dist/`. Cloudflare Pages deploys `main` automatically and creates previews for other branches.

Check the three pages, the mobile menu, screenshot viewer, annual selector, demo form and app signup hold. Before paid launch, confirm packaging and pricing against app entitlements and verify live billing and tax end to end.

## Marketing hostname and email

`stoneflow.pureknight.co.uk` also receives enquiry mail. The Cloudflare Worker `stoneflow-marketing-router` forwards web requests to the production Pages build at `stoneflow-website.pages.dev`. The Worker source is `cloudflare/marketing-proxy.js`. Publishing the marketing site uses the Pages build. Keep the existing route, proxied A records and MX records in place.
