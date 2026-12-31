# StoneFlow marketing website

The public marketing site is https://stoneflow.pureknight.co.uk/. Existing users sign in at https://stoneflowapp.pureknight.co.uk/.

## Pre-release site

The homepage, features, drawings, pricing, contact and email setup pages are public. Keep `email-guide.mjs` in step with the email guide in StoneFlow Help. Pricing and AI allowances are read from StoneFlow's catalogue. Book a demo is the main action. Start a free trial appears beside it, and on each plan, when live signup is open. The pricing links carry through the plan and billing frequency. The contact form posts to `/api/public/enquiry` on the Production app; branch previews post to Development.

The public site reads the Production app's pricing endpoint. Per-deployment Cloudflare Pages previews read the Development endpoint and keep the trial link hidden. Both use the published monthly and annual GBP amounts, excluding VAT. The feature comparison in `content.mjs` describes the plan packaging. Deploy and publish the shared live catalogue in the StoneFlow app before publishing this frontend.

The product images were captured from the StoneFlow application at app revision `1cacc5b3`, using an isolated workspace with fictional companies and records. The quotation PDF is from that same example workspace. To retake them, run `node scripts/help-screenshots.mjs --website <path to this repository>/dist/assets` in the app repository, then run the build. It adds a version to each file's address so browsers fetch the new one. Files named inside `style.css` (fonts, the pricing background and the contact background) have no version: give a replacement a new file name. Do not add customer records, private attachments or secrets to this public repository.

The Drawings page is `drawings.mjs`, with `dist/drawings.css` and `dist/drawings.js`. Its pictures, demo video and slider sheets were captured on 30 December 2026 from the app's `develop` branch at `e6ae4de5`, using the made-up Millbrook Cast Stone. The slider plays back saved sheets, so no drawing engine code is in this public repository. On 31 December 2026 the builder sheets (`drawings-sheet-*`), sheet styles and newer item pictures were taken from `bd30f364`, and the demo video, quotation and approval screenshots, stepped walls, winding steps, pointed arch and latest item pictures from `ce15a406`. If the drawings change, give `drawings-cill-v1.json` a new number, because browsers keep it for 30 days.

## Build and deploy

Run `npm run build` with Node 22 or newer. The dependency-free `build.mjs` generates the homepage, features, drawings, pricing, contact, email setup, sitemap, robots and 404 in `dist/`. Static styles, scripts and images are tracked in `dist/`. Cloudflare Pages deploys `main` automatically and creates previews for other branches.

Check the six pages, the mobile menu, screenshot viewer, annual selector, demo form and app signup hold. Before paid launch, confirm packaging and pricing against app entitlements and verify live billing and tax end to end.

## Marketing hostname and email

`stoneflow.pureknight.co.uk` also receives enquiry mail. The Cloudflare Worker `stoneflow-marketing-router` forwards web requests to the production Pages build at `stoneflow-website.pages.dev`. The Worker source is `cloudflare/marketing-proxy.js`. Publishing the marketing site uses the Pages build. Keep the existing route, proxied A records and MX records in place.
