// Site content and page templates. build.mjs adds the contact page and writes dist/.
import {mkdir, writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {drawingPrices} from './drawing-prices.mjs';

export const origin = 'https://stoneflow.pureknight.co.uk';
export const app = 'https://stoneflowapp.pureknight.co.uk/';
export const appHelp = `${app}?page=help`;
export const supportContact = '/contact/#support';
export const emailSetup = '/email-setup/';
export const supportEmail = 'mailto:support@pureknight.co.uk?subject=StoneFlow%20support';
export const demo = '/contact/?intent=demo';
export const pilot = '/contact/?intent=pilot';
export const arrow = '<span aria-hidden="true">↗</span>';

// Billing amounts and AI allowances are loaded from StoneFlow’s published Stripe catalogue.
export const plans = [
  {id:'starter', name:'Starter', desc:'For teams quoting bespoke pieces and repeat products.', limits:['250', '500', '2 GB'],
    summary:['Product library, material rates and mould charges', 'Branded quotes, optional extras and online acceptance', 'Projects, sample requests, email and tasks', 'Sales orders with acknowledgements', 'AI reads enquiries, drawings and scans, with a second check', 'Two-factor sign-in, roles and activity log']},
  {id:'professional', name:'Professional', desc:'For estimators handling repeat enquiries, drawings and larger sites.', limits:['1,000', '2,500', '10 GB'],
    summary:['Everything in Starter', 'Multi-plot quotations with a PDF for each plot', 'Customer PO check and order revisions', 'Scheduled quotation follow-ups']},
  {id:'business', name:'Business', desc:'For teams managing production, stock, deliveries and accounts.', limits:['5,000', '10,000', '50 GB'],
    summary:['Everything in Professional', 'Call-offs, works orders, production planning, QC and stock', 'QR labels, pallet scanning, delivery runs and couriers', 'Invoicing, statements, reminders and retentions', 'Online invoice payments and cash-flow forecast']},
];

// Full feature list by area. Columns: Starter, Professional, Business.
const Y = 'y', N = 'n';
export const groups = [
  {id:'estimating', title:'Estimating and AI import', rows:[
    ['Product library with materials, colours, dimensions, volume and weight', Y, Y, Y],
    ['Bespoke pieces with individual dimensions, materials and prices', Y, Y, Y],
    ['Bulk catalogue import from a spreadsheet with a review step', Y, Y, Y],
    ['Material rates, mould charges, markup, trade discount and price rounding', Y, Y, Y],
    ['Weight-based sundries and technical warnings such as slenderness', Y, Y, Y],
    ['Quantity calculator that works out a line from other lines on the quote', Y, Y, Y],
    ['Fixings such as cramps and dowels priced per item on their own lines', Y, Y, Y],
    ['Paste from Excel or import Excel and CSV schedules', Y, Y, Y],
    ['Drag products, templates and house-type schedules onto a quotation', Y, Y, Y],
    ['Reusable house-type templates from Excel or CSV, with saved or current rates', Y, Y, Y],
    ['Metric or imperial units, currency and tax wording per workspace', Y, Y, Y],
    ['Keep your own enquiries address and forward it to StoneFlow', Y, Y, Y],
    ['AI reads emails, PDFs (including scans), photos, Word and Excel', Y, Y, Y],
    ['Drawing packs sent as ZIP, TAR or GZIP attachments', Y, Y, Y],
    ['Independent AI second check, with the values to check first highlighted', Y, Y, Y],
    ['Every imported line keeps its source file, page and evidence for review', Y, Y, Y],
    ['House-type drawing take-off and drawing opening marks', Y, Y, Y],
    ['Measure lengths on PDFs and images using a known dimension', Y, Y, Y],
    ['Import Dictionary for your masonry shorthand, workspace-wide or per customer', Y, Y, Y],
    ['Customer amendments compared with the earlier quotation', Y, Y, Y],
  ]},
  {id:'quotations', title:'Quotations and customer acceptance', rows:[
    ['Branded quotation PDFs with component groups, terms and VAT', Y, Y, Y],
    ['Customer notes, such as exclusions and assumptions, below the items', Y, Y, Y],
    ['White-label copies with a reseller markup for customers who sell on', Y, Y, Y],
    ['Review before issue, frozen revisions and comparison with the last issue', Y, Y, Y],
    ['Online quotation page: download, ask a question, request changes or decline', Y, Y, Y],
    ['Online acceptance with purchase order and terms acknowledgement', Y, Y, Y],
    ['Customers can select priced extras online and receive a branded acceptance receipt', Y, Y, Y],
    ['Follow-up dates and a chase list for issued quotations', Y, Y, Y],
    ['Scheduled quotation follow-ups', N, Y, Y],
    ['Send from your own email domain, with replies going to the person who sent it', Y, Y, Y],
    ['Multi-plot, sectional and house-type quotations with combined PDF, Excel and individual plot PDFs', N, Y, Y],
  ]},
  {id:'projects', title:'Projects and correspondence', rows:[
    ['Projects with sites, customers, contacts, branches, notes, calls and files', Y, Y, Y],
    ['Import projects from a spreadsheet, mark jobs lost or complete and archive automatically', Y, Y, Y],
    ['Sample requests with photos, mix notes and approved colours for draft quotes', Y, Y, Y],
    ['Move quotations between projects and search by the old reference', Y, Y, Y],
    ['Several buyer quotations on one project, with competing tenders grouped', Y, Y, Y],
    ['Project email address: replies and attachments filed on the project', Y, Y, Y],
    ['Tasks and milestones with dependencies, staff alerts and a morning digest', Y, Y, Y],
    ['Private calendar feed for Outlook, Google Calendar and Apple Calendar', Y, Y, Y],
    ['Project team, commission rates and specified-supplier tracking', Y, Y, Y],
    ['Windows Project Filing with separate folders by number series and offline alerts (pilot)', N, N, Y],
  ]},
  {id:'orders', title:'Orders, PO check and call-offs', rows:[
    ['Convert an accepted quotation to a sales order, with acknowledgement PDF and email', Y, Y, Y],
    ['Customer PO checked against the issued quotation, with a decision per difference', N, Y, Y],
    ['Call-offs by plot, section or quantity, with holds and balance close-out', N, N, Y],
    ['Apply a revised quotation to an open order without losing progress', N, Y, Y],
    ['Catalogue drawings and revisions on repeat products', Y, Y, Y],
    ['Drawings linked to order lines, with a printable register and drawing transmittals', N, N, Y],
  ]},
  {id:'production', title:'Production planning, QC and stock', optional:true, rows:[
    ['Drag-and-drop planner that shows what would move or run late before you save', N, N, Y],
    ['Capacity planning by material volume, mould making, curing and closure days', N, N, Y],
    ['Works orders, frozen production packs and lead-time warnings', N, N, Y],
    ['Production queue for samples waiting to be made', N, N, Y],
    ['Drawing revision alerts and a list of changes on reprinted works orders', N, N, Y],
    ['Record production, or scan pieces as made by QR code', N, N, Y],
    ['Drawing-approval gate before manufacture, with revision history', N, N, Y],
    ['QC inspections with checklists, quarantine and curing release', N, N, Y],
    ['Casting batches with mix, pigment and supplier lots, traced to customers', N, N, Y],
    ['Finished stock by yard location, with reservations to orders', N, N, Y],
  ]},
  {id:'despatch', title:'Labels, pick-and-pack and despatch', optional:true, rows:[
    ['Per-piece QR labels on roll or sheet stock, with reprint reasons', N, N, Y],
    ['Scan pieces onto pallets and pallets onto the load', N, N, Y],
    ['Delivery runs with driver, vehicle, stops and run sheets', N, N, Y],
    ['Delivery booking windows, load limits and failed delivery tracking', N, N, Y],
    ['Email delivery bookings to site contacts with a calendar invitation', N, N, Y],
    ['Courier and consignment details, tracking numbers and proof of delivery for invoicing', N, N, Y],
    ['Returnable packaging and customer returns', N, N, Y],
    ['Delivery signing links with photos, signatures and reports of damage or missing pieces', N, N, Y],
    ['Plot readiness, complete-plot despatch, shortages and replacements', N, N, Y],
  ]},
  {id:'invoicing', title:'Invoicing, accounts and payments', rows:[
    ['Delivery invoices, credit notes and recorded refunds', N, N, Y],
    ['Invoice drafts include quoted delivery and other charges', N, N, Y],
    ['Deposits, pro-formas and staged billing', N, N, Y],
    ['Customer terms, credit limits, account stops, receipts and allocations', N, N, Y],
    ['Statements, automatic overdue reminders and monthly statement emails', N, N, Y],
    ['Retention balances, release invoices, valuations and applications for payment', N, N, Y],
    ['Online card and bank payments through your own Stripe account', N, N, Y],
    ['Accounting import files and Bibby factoring CSVs', N, N, Y],
  ]},
  {id:'reports', title:'Reports and cash flow', rows:[
    ['Quotation pipeline, counting competing tenders once', Y, Y, Y],
    ['Filtered registers and CSV exports', Y, Y, Y],
    ['Sales, production and delivery reports with branded PDFs', N, N, Y],
    ['Aged debt and retention reports', N, N, Y],
    ['13-week or 12-month cash-flow forecast', N, N, Y],
  ]},
  {id:'support', title:'Support', rows:[
    ['In-app help and support requests with Pure Knight', Y, Y, Y],
  ]},
  {id:'security', title:'Security, backups and permissions', rows:[
    ['Sign-in with a passkey or authenticator, with recovery codes and remembered devices', Y, Y, Y],
    ['Role permissions, with Accounts, Production and Despatch presets', Y, Y, Y],
    ['Activity log with filters and CSV download', Y, Y, Y],
    ['Your records kept separate from every other company', Y, Y, Y],
    ['Workspace data export for administrators', Y, Y, Y],
  ]},
];

const brand = (mark = 'stoneflow-mark') => `<a class="brand" href="/" aria-label="StoneFlow home"><img src="/assets/${mark}.svg" width="40" height="40" alt=""><span>StoneFlow<small>BY PURE KNIGHT</small></span></a>`;
export const button = (label, href = demo, classes = '', aria = '') => `<a class="button ${classes}" href="${href}"${aria ? ` aria-label="${aria}"` : ''}>${label} ${arrow}</a>`;
const trialButton = (label = 'Talk to us', classes = '', plan = '') => `<a class="button ${classes}" data-trial-cta${plan ? ` data-trial-plan="${plan}"` : ''} href="/contact/${plan ? '?intent=trial&amp;plan='+plan+'#enquiry-form' : ''}"><span class="button-label">${label}</span> ${arrow}</a>`;
const demoButton = (label = 'Book a demo', classes = '') => `<a class="button ${classes}" href="${demo}">${label} ${arrow}</a>`;
const trialLink = '<a class="text-link" data-trial-cta data-trial-open hidden href="/contact/"><span class="button-label">Start a free trial</span></a>';
const trialNote = '<p class="trial-note" data-trial-open hidden>14-day free trial for eligible companies. Your paid plan starts automatically unless you cancel before the trial ends.</p>';
const nav = (id, label, href, current) => `<a href="${href}"${id === current ? ' aria-current="page"' : ''}>${label}</a>`;
const header = current => `<a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap nav">${brand()}<button class="menu-toggle" aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">☰</span></button><nav id="navigation" aria-label="Main navigation">${nav('features', 'Features', '/features/', current)}${nav('drawings', 'Drawings', '/drawings/', current)}${nav('pricing', 'Pricing', '/pricing/', current)}<a href="/#pilot">Founding clients</a>${nav('contact', 'Contact', '/contact/', current)}<span class="nav-divider"></span><a href="${app}" class="login">Log in ${arrow}</a>${demoButton('Book a demo', 'small')}</nav></div></header>`;
const footer = (showAnalytics) => `<footer><div class="wrap footer-top">${brand('stoneflow-mark-on-dark')}<p>Quoting, production and invoicing for cast and natural stone.</p><div><a href="/features/">Features</a><a href="/drawings/">Drawings</a><a href="/pricing/">Pricing</a><a href="/#pilot">Founding clients</a><a href="/contact/">Contact</a><a href="${supportContact}">Support</a><a href="${emailSetup}">Email setup</a><a href="${app}?page=changelog">What’s new</a><a href="${app}">App login ↗</a></div></div><div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} Pure Knight Limited</span><a href="https://pureknight.co.uk/">A Pure Knight product ↗</a><a href="/contact/#privacy">Privacy &amp; enquiries</a>${showAnalytics ? '<button type="button" class="analytics-settings" data-analytics-settings>Cookie settings</button>' : ''}</div><div class="wrap company-details">Pure Knight Ltd. Registered in England and Wales, company number 13479386. Registered office: 36 Park Road, Barnoldswick, BB18 5BQ. Phone: <a href="tel:+441282901909">01282 901 909</a>.</div></footer>`;
const analyticsChoice = `<section class="analytics-choice" aria-labelledby="analytics-choice-title" data-analytics-choice hidden><div><h2 id="analytics-choice-title" tabindex="-1">Analytics cookies</h2><p>Help us understand how people use StoneFlow’s website. <a href="/contact/#analytics">About analytics cookies</a></p></div><div class="analytics-actions"><button type="button" data-analytics-consent="denied">Decline analytics</button><button type="button" data-analytics-consent="granted">Allow analytics</button></div></section>`;
const dialog = `<dialog class="image-dialog" id="image-dialog" aria-label="Enlarged screenshot"><button class="dialog-close">Close ×</button><img alt=""><p>StoneFlow with example records.</p></dialog>`;
const jsonLd = (id, title, description, path) => JSON.stringify({'@context':'https://schema.org', '@graph':[
  {'@type':'Organization', '@id':`${origin}/#org`, name:'Pure Knight Limited', url:'https://pureknight.co.uk/', telephone:'+44 1282 901909'},
  {'@type':'WebSite', '@id':`${origin}/#website`, name:'StoneFlow', url:`${origin}/`, inLanguage:'en-GB', publisher:{'@id':`${origin}/#org`}},
  {'@type':id === 'contact' ? 'ContactPage' : 'WebPage', '@id':`${origin}${path}#webpage`, url:`${origin}${path}`, name:`${title} | StoneFlow`, description, isPartOf:{'@id':`${origin}/#website`}, inLanguage:'en-GB',
    ...(id === 'home' ? {mainEntity:{'@id':`${origin}/#software`}} : {breadcrumb:{'@type':'BreadcrumbList', itemListElement:[{'@type':'ListItem', position:1, name:'StoneFlow', item:`${origin}/`}, {'@type':'ListItem', position:2, name:title, item:`${origin}${path}`}]}})},
  ...(id === 'home' ? [{'@type':'SoftwareApplication', '@id':`${origin}/#software`, name:'StoneFlow', applicationCategory:'BusinessApplication', operatingSystem:'Web browser', url:`${origin}/`, publisher:{'@id':`${origin}/#org`},
    description:'Estimating and job management software for cast stone, glassfibre reinforced concrete (GRC) and natural stone manufacturers.'}] : []),
]});

// Addresses carry a hash of the file, so browsers can keep each file until it changes.
// Fonts and the pricing background are left alone because style.css names them too.
const versions = new Map();
const version = path => {
  if (!versions.has(path)) {
    const file = readFileSync('dist' + path);
    const body = /\.(?:css|js|svg)$/.test(path) ? file.toString('utf8').replaceAll('\r\n', '\n') : file;
    versions.set(path, createHash('sha256').update(body).digest('hex').slice(0, 10));
  }
  return `${path}?v=${versions.get(path)}`;
};
const versioned = html => html.replace(/(?<=["\s]|https:\/\/stoneflow\.pureknight\.co\.uk)(\/(?:assets\/(?!pricing-architecture)[\w-]+\.(?:webp|png|jpg|svg|mp4)|(?:style|analytics|drawings)\.css|(?:site|analytics|drawings)\.js))(?:\?v=[\w-]+)?(?=["\s])/g, (match, path) => version(path));

function page(id, title, description, path, content) {
  return versioned(`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | StoneFlow</title><meta name="description" content="${description}"><meta name="robots" content="${id === 'error' ? 'noindex' : 'index,follow'}"><link rel="canonical" href="${origin}${path}">
<meta name="theme-color" content="#f4f6f7"><meta property="og:type" content="website"><meta property="og:site_name" content="StoneFlow"><meta property="og:locale" content="en_GB"><meta property="og:title" content="${title} | StoneFlow"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/assets/og-image.jpg?v=stone-202612"><meta name="twitter:card" content="summary_large_image">
${id === 'pricing' ? `<link rel="preload" as="image" href="/assets/pricing-architecture-640.webp" media="(width <= 640px)"><link rel="preload" as="image" href="/assets/pricing-architecture-1024.webp" media="(width > 640px)">` : ''}
<link rel="icon" href="/assets/stoneflow-mark.svg"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="stylesheet" href="/style.css"><script defer src="/site.js"></script>${id === 'drawings' ? '<link rel="stylesheet" href="/drawings.css"><script defer src="/drawings.js"></script>' : ''}${id !== 'error' ? '<link rel="stylesheet" href="/analytics.css"><script defer src="/analytics.js"></script>' : ''}${id !== 'error' ? `<script type="application/ld+json">${jsonLd(id, title, description, path)}</script>` : ''}</head>
<body>${header(id)}<main id="main">${content}</main>${footer(id !== 'error')}${id !== 'error' ? analyticsChoice : ''}${['home', 'features', 'drawings'].includes(id) ? dialog : ''}</body></html>`);
}

export const shot = (name, label, alt, width = 1440, height = 900, eager = false) => `<button class="screenshot-button" type="button" data-image="/assets/${name}.webp?v=app-20261215" aria-label="Enlarge ${label} screenshot"><img src="/assets/${name}-768.webp?v=app-20261215" srcset="/assets/${name}-768.webp?v=app-20261215 768w, /assets/${name}.webp?v=app-20261215 ${width}w" sizes="(max-width: 680px) calc(100vw - 48px), 620px" width="${width}" height="${height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></button>`;
export const tick = list => `<ul class="ticks">${list.map(item => `<li>${item}</li>`).join('')}</ul>`;
const tag = text => ` <span class="tag">${text}</span>`;

const workflow = [
  {title:'Draw it. Quote it.', label:'Estimating', text:'Start from an enquiry, drawing or schedule. Review the take-off, price it with your own material rates and issue a quotation the customer can accept online.', asset:'multi-plot-quotation', alt:'StoneFlow quotation with house types and plot quantities'},
  {title:'Release it to production.', label:'Orders and production', plan:'Business', text:'Turn the accepted quotation into a sales order, release work by plot or phase and drag it onto a start date in the planner.', asset:'production', alt:'StoneFlow production planner showing casting and curing dates for released work'},
  {title:'Scan it onto a pallet.', label:'Pick & Pack', plan:'Business', text:'Scan the piece’s QR code. StoneFlow confirms the piece and the pallet, then updates the packed quantity on the works order.', scan:true},
  {title:'Invoice what went out.', label:'Invoicing', plan:'Business', text:'StoneFlow drafts an invoice for the pieces delivered and adds the quoted charges. Accounts can check it against the delivery paperwork before issue.', asset:'invoices', alt:'StoneFlow invoice register showing draft and issued invoices'},
];

const storyImage = step => step.scan ? `
 <div class="story-scan"><div class="story-label"><strong>STONEFLOW</strong><div class="story-qr"><img src="/assets/workflow-piece-qr.png" alt="Sample QR code for piece P000501" width="128" height="128" loading="lazy"><span class="scan-sweep" aria-hidden="true"></span></div><span>P000501</span><small>Sample piece label</small></div>
 <img class="story-phone" src="/assets/workflow-pick-pack-432.webp?v=app-20261215" alt="StoneFlow Pick & Pack confirms piece P000501 was packed and shows one of four pieces packed" width="780" height="1688" loading="lazy" decoding="async"></div>` : `
 <img class="story-screen" src="/assets/${step.asset}-768.webp?v=app-20261215" alt="${step.alt}" width="1440" height="900" loading="lazy" decoding="async">`;

const workflowStory = `<section class="workflow-story" id="workflow" aria-labelledby="workflow-heading" data-workflow-story>
 <div class="wrap"><header class="story-heading"><h2 id="workflow-heading">One job.<br><em>From drawing to invoice.</em></h2><p>Follow the job from the estimator’s desk to the yard and on to accounts.</p></header>
 <div class="story-grid">
  <ol class="story-steps">${workflow.map(step => `<li data-story-step><div class="story-copy"><p class="eyebrow">${step.label}${step.plan ? ` <small class="plan-flag">${step.plan} plan</small>` : ''}</p><h3>${step.title}</h3><p>${step.text}</p></div><figure class="story-inline${step.scan ? ' story-inline-scan' : ''}">${storyImage(step)}</figure></li>`).join('')}</ol>
  <div class="story-display" aria-hidden="true"><div class="story-progress"></div><div class="story-stage">${workflow.map((step,i)=>`<figure class="story-panel${i===0?' is-current':''}">${storyImage(step)}</figure>`).join('')}</div></div>
 </div>
 </div></section>`;

const home = `
<section class="hero-band" aria-labelledby="home-title">
  <input class="hero-motion-input sr-only" type="checkbox" id="hero-motion">
  <label class="hero-motion-label" for="hero-motion">Pause hero animation</label>
  <div class="hero-landscape" aria-hidden="true"><div class="hero-landscape-frame">
   <picture>
   <img src="/assets/architectural-hero-1600.webp" srcset="/assets/architectural-hero-840.webp 840w, /assets/architectural-hero-1600.webp 1600w" sizes="100vw" width="1600" height="900" alt="" fetchpriority="high">
   </picture>
  </div></div>
  <div class="hero-reveal" aria-hidden="true"><span></span><span></span><span></span></div>
  <div class="hero wrap">
   <div class="hero-copy">
    <h1 id="home-title"><span class="eyebrow">Cast stone · GRC · Natural stone</span><span class="hero-title-line">From drawing</span><br><em class="hero-title-line">to delivery.</em></h1>
    <p class="lead">Software for stone manufacturers. Quote from your customers’ drawings, plan production and invoice what went out.</p>
    <div class="actions">
      ${demoButton()}
      <div class="hero-secondary"><a class="text-link" href="#workflow">See how it works <span aria-hidden="true">↓</span></a>${trialLink}</div>
    </div>
    <p class="trial-note">20 minutes, using one of your own drawings.</p>
   </div>
   <figure class="hero-flow-figure">
    <figcaption class="sr-only">One stone job flows from Estimate to Sales Order, Production, Pick and Pack, Delivery and Invoice.</figcaption>
    <svg class="hero-flow-map" viewBox="0 0 640 398" aria-hidden="true">
     <defs>
      <linearGradient id="flow-signal">
       <stop stop-color="#9ee9d4"/><stop offset=".76" stop-color="#b2fbe3"/><stop offset="1" stop-color="#ffd1a7"/>
      </linearGradient>
     </defs>
     <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="flow-route-base" d="M38 148H558Q610 148 610 200V277Q610 335 552 335H38"/>
      <path class="flow-route-live" pathLength="100" d="M38 148H558Q610 148 610 200V277Q610 335 552 335H38"/>
      <path class="flow-traveller" pathLength="100" d="M38 148H558Q610 148 610 200V277Q610 335 552 335H38"/>
      <path class="flow-route-arrows" d="M191 142l7 6-7 6M422 142l7 6-7 6M604 238l6 7 6-7M440 329l-7 6 7 6M214 329l-7 6 7 6"/>
     </g>
     <g class="flow-step flow-estimate" transform="translate(91 148)">
      <path class="flow-stem" d="M0-14v-21"/>
      <g class="flow-icon" transform="translate(0 -79)">
       <image href="/assets/hero-iso-estimate.webp" x="-82" y="-62" width="164" height="113" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Estimate</text>
     </g>
     <g class="flow-step flow-order" transform="translate(320 148)">
      <path class="flow-stem" d="M0-14v-21"/>
      <g class="flow-icon" transform="translate(0 -80)">
       <image href="/assets/hero-iso-order.webp" x="-82" y="-62" width="164" height="113" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Sales Order</text>
     </g>
     <g class="flow-step flow-production" transform="translate(547 148)">
      <path class="flow-stem" d="M0-14v-21"/>
      <g class="flow-icon" transform="translate(0 -77)">
       <image href="/assets/hero-iso-production.webp?v=clean-alpha" x="-82" y="-62" width="164" height="113" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Production</text>
     </g>
     <g class="flow-step flow-pickpack" transform="translate(547 335)">
      <path class="flow-stem" d="M0-14v-23"/>
      <g class="flow-icon" transform="translate(0 -77)">
       <image href="/assets/hero-iso-pickpack.webp?v=clean-alpha" x="-82" y="-62" width="164" height="113" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Pick &amp; Pack</text>
     </g>
     <g class="flow-step flow-delivery" transform="translate(320 335)">
      <path class="flow-stem" d="M0-14v-23"/>
      <g class="flow-icon" transform="translate(0 -77)">
       <image href="/assets/hero-iso-delivery.webp" x="-70" y="-45" width="140" height="96" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Delivery</text>
     </g>
     <g class="flow-step flow-invoice" transform="translate(91 335)">
      <path class="flow-stem" d="M0-14v-23"/>
      <g class="flow-icon" transform="translate(0 -80)">
       <image href="/assets/hero-iso-invoice.webp" x="-82" y="-62" width="164" height="113" preserveAspectRatio="xMidYMid meet"/>
      </g>
      <circle class="flow-node-ripple" r="9"/><circle class="flow-node" r="9"/><circle class="flow-node-light" r="4"/>
      <text y="40">Invoice</text>
     </g>
    </svg>
   </figure>
  </div>
 </section>
 <div class="material-strip"><div class="wrap"><span>SET UP WITH YOUR OWN PRODUCTS, MATERIALS AND RATES</span><div>Natural stone <i>+</i> Wet-cast <i>+</i> Semi-dry <i>+</i> GRC</div></div></div>

${workflowStory}

<section class="section wrap problem"><div class="section-heading"><h2>From one piece<br><em>to a whole site.</em></h2><p>Whether it’s a single carved surround or six hundred cills across forty plots, the job runs the same way.</p></div><div class="cards three">
  <article><h3>Bespoke natural stone</h3><p>Quote a one-off surround, coping or carved piece with its own dimensions, material and price. Keep the specification and drawings with the job.</p></article>
  <article><h3>Repeat cast stone</h3><p>Reuse standard cills, heads and copings with their drawings. Price cast stone and glassfibre reinforced concrete (GRC) components using your own material rates and mould charges.</p></article>
  <article><h3>Multi-plot developments</h3><p>On Professional and Business, price each house type once and send a separate PDF for each plot in one email. On Business, call them off plot by plot as the site needs them.</p></article>
</div></section>



<section class="section dark ai-band" id="estimating"><div class="wrap feature"><div class="feature-copy"><p class="eyebrow">ESTIMATING AND AI IMPORT</p><h2>Enquiries in.<br><em>Schedules out.</em></h2><p class="lead">Forward a customer’s enquiry to StoneFlow. It reads the email and attachments and drafts a stone schedule for your estimator to check. Your estimator stays in control of every line that reaches the customer.</p>${tick([
  'Read PDFs, scans, photos, Word and Excel files, including drawing packs sent as ZIP files',
  'A second, independent AI check highlights the values to check first',
  'Teach it your abbreviations with a workspace and customer dictionary',
  'Customer amendments are compared with the quotation they replied to',
])}<a class="text-link" href="/features/">See all features ${arrow}</a></div>
<div class="feature-shot">${shot('quotations', 'Quotations', 'StoneFlow quotation register with status tabs, project references and quote values')}</div></div></section>

<section class="section wrap home-trust" id="security"><div class="section-heading"><h2>Your price book<br><em>stays yours.</em></h2><p>Each company has its own workspace, kept separate from every other company. You decide who on your team can see prices, and the activity log records who did what. <a class="text-link" href="/features/#security">More about security</a></p></div></section>

<section class="section workflow" id="about" aria-labelledby="about-heading"><div class="wrap maker"><img src="/assets/dominic-knight.webp" width="960" height="1200" alt="Dominic Knight" loading="lazy" decoding="async"><div><p class="eyebrow">WHO’S BEHIND STONEFLOW</p><h2 id="about-heading">Made by someone<br><em>who draws the stone.</em></h2><p class="lead">Dominic Knight details cast stone and GRC for UK manufacturers from a studio in Barnoldswick, Lancashire. StoneFlow grew out of that work, where the same piece is priced, drawn, made, packed and invoiced by different people, often in different spreadsheets.</p><p>Dominic builds and supports StoneFlow, so you deal directly with the person who makes it.</p><a class="text-link" href="https://pureknight.co.uk/about/">More about Dominic ${arrow}</a></div></div></section>

<section class="section wrap pilot" id="pilot"><div class="pilot-copy"><p class="eyebrow">FOUNDING CLIENTS</p><h2>Be one of<br><em>the first five.</em></h2><p class="lead">The first five UK stone manufacturers to join get 20% off any monthly plan for 12 months. We’ll help set up your workspace and work through a job with your team, with no setup fee.</p><p>In return, we ask for honest feedback on what works and what doesn’t. After 12 months, you move to the standard monthly price. The discount doesn’t apply to annual plans.</p></div><div class="pilot-card"><ol class="pilot-steps">
  <li><h3>Set up from your files</h3><p>Bring your material rates, product list and quotation template. We’ll work through the set-up with you.</p></li>
  <li><h3>Prove it on your enquiries</h3><p>Work through a recent enquiry with your estimator, from the original schedule to an online quotation.</p></li>
  <li><h3>Add the rest when you are ready</h3><p>Start with quoting and orders. Switch on production, despatch and invoicing when your team asks for them.</p></li>
</ol><div class="actions">${button('Ask about a founding place', pilot)}<a class="text-link" href="/pricing/">See plans and pricing ${arrow}</a></div></div></section>

<section class="closing wrap"><div><h2>Bring us<br><em>a tricky one.</em></h2><p>Take a recent enquiry through to a quotation using your own materials and rates.</p></div><div>${demoButton()}<a class="text-link" href="/pricing/">Compare plans ${arrow}</a></div></section>`;

const features = `<section class="page-heading wrap centered"><p class="eyebrow">FEATURES</p><h1>Everything the<br><em>job needs.</em></h1><p class="lead">From the first enquiry to the final invoice. Start with quoting and switch on production and despatch when you’re ready.</p></section>

<section class="section dark ai-band" id="estimating"><div class="wrap feature"><div class="feature-copy"><p class="eyebrow">ESTIMATING AND AI IMPORT</p><h2>Enquiries in.<br><em>Schedules out.</em></h2><p class="lead">Forward a customer’s enquiry to StoneFlow. It reads the email and attachments and drafts a stone schedule for your estimator to check. Your estimator stays in control of every line that reaches the customer.</p>${tick([
  'Read PDFs, scans, photos, Word and Excel files, including drawing packs sent as ZIP files',
  'A second, independent AI check highlights the values to check first',
  'Review source references and highlighted fields alongside the draft',
  'Set the scale from a known dimension and measure lengths on a PDF or image',
  'Keep your own enquiries address and have it forward to StoneFlow',
  'Teach it your abbreviations with a workspace and customer dictionary',
  'Customer amendments are compared with the quotation they replied to',
])}<p class="small-print">AI import is on every plan. <a href="/pricing/#g-allowances">Compare the included AI allowances</a>. Already priced a house type in Excel? Import it as a template and reuse your prices or apply current material rates.</p></div>
<div class="feature-shot">${shot('quotations', 'Quotations', 'StoneFlow quotation register with status tabs, project references and quote values')}</div></div></section>

<section class="section workflow"><div class="wrap"><div class="section-heading"><h2>Quotes customers<br><em>say yes to.</em></h2><p>Issue a branded PDF and a private online page. The customer can download it, ask a question, request changes, or accept with their purchase order.</p></div><div class="workflow-shots">
  <article><div>${shot('online-quotation', 'Online quotation', 'The customer-facing StoneFlow quote with project details, a PDF download and a priced schedule')}</div><h3>Online quotation</h3><p>Customers choose which extras to include. Only selected extras count towards the accepted total, and a branded receipt confirms acceptance.</p></article>
  <article><div>${shot('quotation-pdf', 'Branded quotation PDF', 'Example cast stone quotation PDF with component lines, VAT and totals', 1440, 900)}</div><h3>Branded quotation PDF</h3><p>Component groups, terms, VAT and a clear breakdown. StoneFlow keeps each issued version so you can compare revisions.</p></article>
  <article><div>${shot('sales-orders', 'Sales orders', 'StoneFlow sales order register with accepted work, customer PO references and call-off progress')}</div><h3>Accepted, checked, ordered</h3><p>Turn an accepted quotation into a sales order. On Professional and Business, compare the customer’s purchase order with the issued quotation and review each difference. On Business, release work by plot, section or quantity.</p></article>
</div></div></section>

<section class="section dark product-band" id="product"><div class="wrap"><div class="section-heading"><h2>The heavy lifting,<br><em>handled.</em></h2><p>Track what has been released, made, despatched, delivered and invoiced on the same job. Production, despatch and invoicing come with Business. Switch production and despatch on when your team is ready.</p></div>
<div class="workflow-shots">
  <article><div>${shot('production', 'Production queue', 'StoneFlow production planner with daily capacity, casting and curing dates and work still to plan')}</div><h3>Production, QC and stock${tag('Business')}</h3><p>Drag work onto a start date and see what would run late before you save. The plan allows for moulds and curing. Hold work until drawings are approved, then record inspections and trace batches. If a drawing changes after printing, the team gets an alert and the reprinted works order lists the changes.</p></article>
  <article><div>${shot('deliveries', 'Delivery notes', 'StoneFlow delivery notes register showing delivery destinations, quantities and delivery status')}</div><h3>Labels and despatch${tag('Business')}</h3><p>Scan pieces onto pallets and send the site a calendar invitation for delivery. Customers can flag damage or missing pieces when signing. Using a courier? Record the tracking number and attach their proof of delivery for accounts.</p></article>
  <article class="text-card"><h3>Invoices and accounts${tag('Business')}</h3><p>Check quoted charges on delivery invoices, bill in stages or take deposits. Track retention balances and release invoices separately, issue credits and take online payments through Stripe.</p></article>
  <article class="text-card"><h3>Reports and cash flow</h3><p>See the quotation pipeline with competing tenders counted once, aged debt, retentions and a 13-week cash-flow forecast. Export invoices for your accounts package and download Bibby factoring CSVs where configured.</p><h3>On your phone</h3><p>Check a job, resend a quotation or view a report from your phone. Quotations are built at the desk, where the schedule has room.</p></article>
</div><p class="caption">Screenshots use example companies and records. Select a screenshot to enlarge it.</p></div></section>

<section class="section" id="revisions" aria-labelledby="revisions-heading"><div class="wrap">
  <div class="section-heading"><h2 id="revisions-heading">What changed.<br><em>And who did it.</em></h2><p>Sizes, quantities and drawings move during a job. StoneFlow keeps the earlier versions and shows the differences, from the first quotation to the works order.</p></div>
  <div class="cards three plain">
    <article><h3>Quotation revisions</h3><p>Each issued quotation is kept as it was sent. Compare a new revision with the last issue before it goes out, and list the changes on the customer’s PDF.</p></article>
    <article><h3>PO check${tag('Professional and Business')}</h3><p>Compare the customer’s purchase order with the quotation you issued, including quantities, rates and the required date. Record a decision on every difference. Each check is kept with the order.</p></article>
    <article><h3>Order revisions${tag('Professional and Business')}</h3><p>Give a reason, then review every line added, removed or changed and the order value before and after. The order stays as it is until you apply the revision.</p></article>
    <article><h3>Revised acknowledgements</h3><p>If an order changes after you acknowledge it, StoneFlow marks the acknowledgement as out of date. The revised copy tells the customer what has changed since the last one.</p></article>
    <article><h3>Drawing revisions${tag('Business')}</h3><p>Earlier drawings stay with the works orders printed from them. Send a new revision to the people making the pieces and see who has yet to acknowledge it.</p></article>
    <article><h3>Activity log</h3><p>See who issued, changed, sent or exported a record, and when. Filter by person, activity, record type or date, search by reference and download the results as a CSV. Workspace roles control who can open it.</p></article>
  </div>
</div></section>

<section class="section workflow" id="workspace"><div class="wrap"><div class="section-heading"><h2>From sample<br><em>to sign-off.</em></h2><p>A project can start with a sample request. Keep photos and mix notes with the job, track despatch and approval, then use the approved colour on draft quotations.</p></div><div class="workflow-shots">
  <article><div>${shot('dashboard', 'Dashboard', 'StoneFlow dashboard with charts for work to cash, won and lost quotes, quotes going cold and quotations by material')}</div><h3>Project progress</h3><p>Import existing projects from a spreadsheet. See what needs attention, mark jobs lost or complete and set up automatic archiving.</p></article>
  <article><div>${shot('sign-in', 'Sign-in', 'The StoneFlow sign-in page with password and passkey sign-in')}</div><h3>Team access</h3><p>Give estimators and production staff access to the parts of the job they need. Each person signs in with a passkey or authenticator app.</p></article>
</div></div></section>

<section class="section" id="project-filing" aria-labelledby="project-filing-heading"><div class="wrap">
  <div class="section-heading"><h2 id="project-filing-heading">Project Filing<br><em>for Windows.</em></h2><p>Keep offline copies of your StoneFlow documents in numbered project folders on your Windows computer or network share. Project Filing is an optional Business feature currently in pilot testing.</p></div>
  <div class="cards three plain">
    <article><h3>File issued documents automatically</h3><p>Choose a folder template and the documents to file, including issued quotations and their terms, invoices, delivery notes, signed proof of delivery and selected correspondence.</p></article>
    <article><h3>Pick up when your share reconnects</h3><p>If the VPN or share goes offline, the Windows app alerts you and keeps the queue. Filing resumes when the share reconnects.</p></article>
    <article><h3>Keep references in step</h3><p>Keep each project number series in its own folder. When you move a quotation, filing follows it to the new project. You can still find it in StoneFlow by its old reference.</p></article>
  </div>
  <div class="actions"><a class="text-link" href="${pilot}">Ask about the Project Filing pilot ${arrow}</a></div>
</div></section>

<section class="section dark" id="security"><div class="wrap"><div class="section-heading"><h2>Your price book.<br><em>Under lock and key.</em></h2><p>Your price book and customer list are the business. StoneFlow is built so only the right people see them.</p></div><div class="cards three plain">
  <article><h3>Sign-in and permissions</h3><p>Users can secure sign-in with a passkey or authenticator app. Role permissions decide who can see prices, issue quotations, release work or handle accounts, with presets for accounts, production and despatch staff.</p></article>
  <article><h3>Separation and audit</h3><p>Each company has its own workspace. Its users can only see the prices, customers and files their workspace permissions allow. The activity log records who issued, changed, sent or exported what, and can be filtered and downloaded.</p></article>
  <article><h3>Workspace exports</h3><p>Administrators can download a workspace export. Access to records and exports is controlled through workspace roles.</p></article>
</div></div></section>

<section class="closing wrap"><div><h2>See it on<br><em>your own job.</em></h2><p>Pick a recent drawing and we’ll work through it together in 20 minutes.</p></div><div>${demoButton()}${trialLink}</div></section>`;

const cell = value => value === Y ? '<td><span class="yes" aria-hidden="true">✓</span><span class="sr-only">Included</span></td>' : value === N ? '<td><span class="no" aria-hidden="true">—</span><span class="sr-only">Not included</span></td>' : `<td>${value}</td>`;
const planHead = `<thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${plans.map(plan => `<th scope="col" data-catalogue-name="${plan.id}">${plan.name}</th>`).join('')}</tr></thead>`;
const groupTable = (id, title, rows, note = '') => `<section class="feature-group" aria-labelledby="g-${id}"><h3 id="g-${id}">${title}${note}</h3><table>${planHead}<tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map(cell).join('')}</tr>`).join('')}</tbody></table></section>`;
const planArt = plan => `<img class="plan-art" src="/assets/plan-${plan.id}.webp" width="256" height="144" alt="" decoding="async">`;
const cards = plans.map((plan, index) => `<article class="plan ${index === 1 ? 'featured' : ''}" data-catalogue-plan="${plan.id}">
<div class="plan-heading"><h2 class="plan-name" data-catalogue-name="${plan.id}">${plan.name}</h2>${planArt(plan)}</div><p class="price" data-plan-price data-loading><span class="sr-only">Loading prices…</span></p><noscript data-price-help><p>Enable JavaScript to see current prices or <a href="/contact/">talk to us</a>.</p></noscript><p class="plan-meta" data-billing-note>Per company workspace · excluding VAT</p><p class="plan-desc">${plan.desc}</p>
${trialButton('Request a free trial', index === 1 ? '' : 'outline', plan.id)}${tick(plan.summary)}<p data-ai-plan="${plan.id}" hidden></p><a class="plan-more" href="#features">See every feature</a></article>`).join('');
const allowances = [
  ['Emails per month (quotations and follow-ups are always sent)', ...plans.map(plan => plan.limits[0])],
  ['File saves per month', ...plans.map(plan => plan.limits[1])],
  ['Retained attachment storage', ...plans.map(plan => plan.limits[2])],
  ['AI-read enquiries included each month', ...plans.map(plan => `<span data-ai-compare="${plan.id}">See plan</span>`)],
  ['AI credit packs, bought when needed', '£25 or £50', '£25 or £50', '£25 or £50'],
];
const pricing = `<section class="page-heading wrap centered"><p class="eyebrow">PLANS AND PRICING</p><h1>StoneFlow plans<br><em>and pricing.</em></h1><p class="lead">Compare Starter for estimating and sales orders, Professional for multi-plot quoting, and Business for production, despatch and invoicing. All plans include unlimited users. Prices are per company workspace, excluding VAT.</p>${trialNote}</section>
<div class="pricing-band"><section class="wrap pricing-section"><div class="pricing-controls"><fieldset class="billing-frequency" id="billing-frequency" disabled><legend class="sr-only">Billing frequency</legend><label><input type="radio" name="billing-frequency" value="month" checked><span>Monthly</span></label><label><input type="radio" name="billing-frequency" value="year"><span>Annual upfront</span></label></fieldset><p class="pricing-saving" data-pricing-saving hidden></p><span class="sr-only" data-billing-announcement role="status"></span></div><div class="plans">${cards}</div><p class="pricing-footnote">Annual upfront pricing covers 12 months. Usage and AI allowances stay monthly. There is no setup fee.</p></section></div>

<section class="wrap plan-support" aria-labelledby="plan-support"><div class="plan-support-copy"><p class="eyebrow">SUPPORT ON EVERY PLAN</p><h2 id="plan-support">Stuck?<br><em>We’ve got you.</em></h2><p>Starter, Professional and Business all get the same support from Pure Knight, the team building StoneFlow. No support tiers and no extra charge.</p><div class="actions">${button('Open StoneFlow Help', appHelp)}<a class="text-link" href="${supportContact}">Get help signing in ${arrow}</a></div></div>
<ul class="support-points">
 <li><h3>Help inside the app</h3><p>Step-by-step guidance for each part of StoneFlow, without leaving the app.</p></li>
 <li><h3>Support requests</h3><p>Send a request with screenshots from StoneFlow and follow our replies in the app.</p></li>
 <li><h3>Sign-in help</h3><p>Locked out? Email us with your company and sign-in email and we’ll get you back in.</p></li>
</ul></section>

${drawingPrices(arrow)}
<section class="wrap section ai-pricing" aria-labelledby="ai-heading"><div><p class="eyebrow">AI ENQUIRY IMPORT</p><h2 id="ai-heading">AI on every plan, with credit when you need more.</h2><p>Every plan includes AI enquiry import. Large scanned drawing packs use more than a short email. Administrators are emailed at 80% of the allowance.</p><p>Above the allowance, scans and photos are read with a standard model. From 120%, new enquiries are drafted without AI until the next month, unless you have credit.</p><p class="small-print">See the monthly allowances in the comparison below.</p></div><div class="packs"><h3>AI credit packs</h3><p>Buy credit on any plan, at any time. A company administrator buys packs in StoneFlow under Settings › Subscription & billing › Workspace usage, and pays online. Credit is used only after the monthly allowance and never expires. VAT is added at checkout.</p><table data-credit-packs hidden><thead><tr><th scope="col">Pack price</th><th scope="col">Extra AI-read enquiries</th></tr></thead><tbody></tbody></table></div></section>

<section class="wrap section compare" id="features"><div class="section-heading"><h2>Every feature, by plan.</h2><p>Production, QC, stock, labels and despatch are Business modules you can enable as needed. If you move to a smaller plan, records from features it doesn’t include stay available to view and export.</p></div><nav class="feature-nav" aria-label="Feature categories">${[...groups, {id:'allowances', title:'Monthly allowances'}].map(group => `<a href="#g-${group.id}">${group.title}</a>`).join('')}</nav><div class="feature-groups">${groups.map(group => groupTable(group.id, group.title, group.rows, group.optional ? tag('Optional module') : '')).join('')}${groupTable('allowances', 'Monthly allowances', allowances)}</div></section>


<section class="wrap section faq"><h2>Common questions.</h2><div class="faq-grid">
<details><summary>Can I quote bespoke natural stone pieces?</summary><p>Yes. Give each piece its own description, dimensions, material and price. Keep drawings on the project or attach them to the product record for repeat work. You can quote one piece on a single schedule or work across multiple house types and plots.</p></details>
  <details><summary>Can we reuse our Excel quotations?</summary><p>Yes. Import a house-type quotation from Excel or CSV as a template on any plan. Start a new draft with the saved unit prices or apply today’s material rates. Professional and Business also let you combine house types across a site and send a PDF for each plot.</p></details>
  <details><summary>Can we send a sample before we quote?</summary><p>Yes. Record the request on the project and track it through to approval. The approved colour carries through to draft quotations. Business also gives production staff a queue of samples to make.</p></details>
<details><summary>How does AI-assisted estimating work?</summary><p>Forward a supported enquiry and StoneFlow drafts a component schedule for your estimator to review. It reads emails, PDFs (including scans and drawings), spreadsheets, Word documents and photos. Send drawing packs as ZIP, TAR or GZIP files. A second AI check compares the schedule with the source and marks the values to check first, and each line keeps a link to where it came from. Your team checks the source and controls what goes into the issued quotation.</p></details>
<details><summary>Do we have to use the factory and despatch modules?</summary><p>No. You can start with quoting and sales orders. Production planning, QC, stock, labels and despatch are switched on when you want them, so the workspace only shows the parts your team uses.</p></details>
<details><summary>Can we use our own email addresses?</summary><p>Yes, on every plan. Your enquiries mailbox can forward new mail to StoneFlow, and quotations and invoices can go out from your own domain. Your mailboxes stay with your current provider. <a href="${emailSetup}">See how to set up email.</a></p></details>
<details><summary>What happens if we go over the email allowance?</summary><p>Quotations and follow-ups are always sent. Administrators are warned from 80%, and if you go over we’ll get in touch to talk about the right plan. New incoming enquiries wait until the allowance resets at the start of the month.</p></details>
<details><summary>What do founding clients get?</summary><p>The first five UK stone manufacturers to join get 20% off any monthly plan for 12 months. We also help set up your materials, product library and quotation layout, then walk through a recent enquiry with your team. The discount doesn’t apply to annual plans. <a href="${pilot}">Ask about a founding place.</a></p></details>
<details><summary>Which accounting packages are supported?</summary><p>Business exports invoices for Xero, Sage 50, QuickBooks Online, FreeAgent and KashFlow, plus CSVs for Bibby factoring. If you issue estimates or invoices in QuickBooks Online UK, <a href="${pilot}">ask about the pilot for linking them to StoneFlow jobs</a>.</p></details>
<details><summary>Is Windows Project Filing available on my plan?</summary><p>Project Filing is an optional Business feature currently in pilot testing. It uses a Windows connector to save copies of selected issued project documents to a folder or network share your team already uses. <a href="/features/#project-filing">See how Project Filing works.</a></p></details>
<details><summary>How is our data protected?</summary><p>Users secure sign-in with a passkey or authenticator app. Role permissions control who sees prices and accounts, your records are kept separate from every other company’s, and the activity log records who did what. Administrators can export the workspace.</p></details>
<details><summary>Can we use it on a phone?</summary><p>Yes, to check jobs, resend quotations and view reports. Quotations are built on a desktop or laptop, where the schedule has room.</p></details>
</div></section>
<section class="closing wrap"><div><h2>Not sure which plan?</h2><p>Tell us how you quote and what you make. We’ll help you choose a plan.</p></div><div>${demoButton()}${trialLink}</div></section>`;

export async function writeSite(contact, emailGuide, drawings) {
  await mkdir('dist/pricing', {recursive:true});
  await mkdir('dist/features', {recursive:true});
  await mkdir('dist/drawings', {recursive:true});
  await mkdir('dist/contact', {recursive:true});
  await mkdir('dist/email-setup', {recursive:true});
  await Promise.all([
    writeFile('dist/index.html', page('home', 'Cast & Natural Stone Estimating Software', 'Estimate architectural masonry, quote cast stone, GRC and natural stone, and manage each job from sales order through production, despatch and invoicing.', '/', home)),
    writeFile('dist/features/index.html', page('features', 'Features for Stone Manufacturers', 'See how StoneFlow handles stone estimating, AI enquiry import, quotations, production, despatch, invoicing, revisions and security.', '/features/', features)),
    writeFile('dist/pricing/index.html', page('pricing', 'Pricing and Plans for Stone Manufacturers', 'Compare StoneFlow’s Starter, Professional and Business plans for stone businesses: features, AI allowances, credit packs and support, priced per workspace.', '/pricing/', pricing)),
    writeFile('dist/drawings/index.html', page('drawings', 'Cast Stone Drawing Software', 'Make A3 manufacturing drawings for cast stone cills, heads, copings and bay windows. Use StoneFlow Drawings on its own or inside StoneFlow.', '/drawings/', drawings)),
    writeFile('dist/contact/index.html', page('contact', 'Contact, Demos and Support', 'Contact Pure Knight to arrange a StoneFlow demo, discuss a trial for your stone business or get help with your existing workspace.', '/contact/', contact)),
    writeFile('dist/email-setup/index.html', page('email-setup', 'Set Up Incoming and Outgoing Email', 'Step-by-step guide to forwarding enquiries into StoneFlow from Microsoft 365 or Google, and sending quotations and invoices from your own domain.', emailSetup, emailGuide)),
    writeFile('dist/404.html', page('error', 'Page not found', 'This page could not be found.', '/404', `<section class="wrap page-heading not-found"><p class="eyebrow">404</p><h1>This page has<br><em>crumbled.</em></h1><p class="lead">Even stone wears away. Let’s get you back on solid ground.</p>${button('Back to the homepage', '/')}</section>`)),
    writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`),
    writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/features/', '/drawings/', '/pricing/', '/contact/', emailSetup].map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>\n`),
  ]);
}
