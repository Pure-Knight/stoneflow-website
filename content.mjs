// Site content and page templates. build.mjs adds the contact page and writes dist/.
import {mkdir, writeFile} from 'node:fs/promises';

export const origin = 'https://stoneflow.pureknight.co.uk';
export const app = 'https://stoneflowapp.pureknight.co.uk/';
export const demo = '/contact/?intent=demo';
export const pilot = '/contact/?intent=pilot';
export const arrow = '<span aria-hidden="true">↗</span>';
const money = amount => `£${amount.toLocaleString('en-GB', {minimumFractionDigits: Number.isInteger(amount) ? 0 : 2})}`;

// Proposed launch packaging. Prices are the unchanged pre-release prices. The AI allowance is 10% of the monthly fee.
export const plans = [
  {id:'starter', name:'Starter', price:99, desc:'For teams pricing and issuing quotations by hand.', limits:['250', '500', '2 GB'],
    summary:['Product library, material rates and mould charges', 'Branded quotations, revisions and online acceptance', 'Projects, customers, project email and tasks', 'Sales orders with acknowledgements', 'Two-factor sign-in, roles and activity log']},
  {id:'professional', name:'Professional', price:199, desc:'For estimators handling repeat enquiries, drawings and larger sites.', limits:['1,000', '2,500', '10 GB'],
    summary:['Everything in Starter', 'AI reads enquiries, drawings, scans, photos, Word and Excel', 'AI second check with source evidence', 'Multi-plot and house-type quotations', 'Customer PO check and staged call-offs', '£19.90 of AI usage a month included']},
  {id:'business', name:'Business', price:399, desc:'For manufacturers running the factory, despatch and accounts in one place.', limits:['5,000', '10,000', '50 GB'],
    summary:['Everything in Professional', 'Production planning, works orders, QC and stock', 'Piece labels, pick-and-pack and delivery runs', 'Invoicing, statements, reminders and retentions', 'Online invoice payments and cash-flow forecast', '£39.90 of AI usage a month included']},
];
plans.forEach(plan => { plan.ai = plan.id === 'starter' ? 0 : plan.price / 10; });
const packs = [10, 25, 50];
const markup = 1.5;

// Full feature list by area. Columns: Starter, Professional, Business.
const Y = 'y', N = 'n';
export const groups = [
  {id:'estimating', title:'Estimating and AI import', rows:[
    ['Product library with materials, colours, dimensions, volume and weight', Y, Y, Y],
    ['Material rates, mould charges, markup, trade discount and price rounding', Y, Y, Y],
    ['Weight-based sundries and technical warnings such as slenderness', Y, Y, Y],
    ['Paste from Excel, import Excel or CSV schedules, templates and copies', Y, Y, Y],
    ['Metric or imperial units, currency and tax wording per workspace', Y, Y, Y],
    ['AI reads emails, PDFs (including scans), photos, Word and Excel', N, Y, Y],
    ['Independent AI second check, with the values to check first highlighted', N, Y, Y],
    ['Every imported line keeps its source file, page and evidence for review', N, Y, Y],
    ['House-type drawing take-off and drawing opening marks', N, Y, Y],
    ['Import Dictionary for your masonry shorthand, workspace-wide or per customer', N, Y, Y],
    ['Customer amendments compared with the earlier quotation', N, Y, Y],
  ]},
  {id:'quotations', title:'Quotations and customer acceptance', rows:[
    ['Branded quotation PDFs with component groups, terms and VAT', Y, Y, Y],
    ['Review before issue, frozen revisions and comparison with the last issue', Y, Y, Y],
    ['Online quotation page: download, ask a question, request changes or decline', Y, Y, Y],
    ['Online acceptance with purchase order and terms acknowledgement', Y, Y, Y],
    ['Follow-up dates and a chase list for issued quotations', Y, Y, Y],
    ['Send from your own verified email domain, with the estimator as reply-to', Y, Y, Y],
    ['Multi-plot, sectional and house-type quotations with combined PDF and Excel', N, Y, Y],
  ]},
  {id:'projects', title:'Projects and correspondence', rows:[
    ['Projects with sites, customers, contacts, branches, notes, calls and files', Y, Y, Y],
    ['Several buyer quotations on one project, with competing tenders grouped', Y, Y, Y],
    ['Project email address: replies and attachments filed on the project', Y, Y, Y],
    ['Tasks and milestones with dependencies, staff alerts and a morning digest', Y, Y, Y],
    ['Private calendar feed for Outlook or Google Calendar', Y, Y, Y],
    ['Project team, commission rates and specified-supplier tracking', Y, Y, Y],
  ]},
  {id:'orders', title:'Orders, PO check and call-offs', rows:[
    ['Convert an accepted quotation to a sales order, with acknowledgement PDF and email', Y, Y, Y],
    ['Customer PO checked against the issued quotation, with a decision per difference', N, Y, Y],
    ['Call-offs by plot, section or quantity, with holds and balance close-out', N, Y, Y],
    ['Apply a revised quotation to an open order without losing progress', N, Y, Y],
    ['Catalogue and bespoke drawings on components, with drawing transmittals', N, N, Y],
  ]},
  {id:'production', title:'Production planning, QC and stock', optional:true, rows:[
    ['Capacity planning by material volume, mould count, curing and closure days', N, N, Y],
    ['Works orders, frozen production packs and lead-time warnings', N, N, Y],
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
    ['Delivery notes with signatures, photos and signing links', N, N, Y],
    ['Plot readiness, complete-plot despatch, shortages and replacements', N, N, Y],
  ]},
  {id:'invoicing', title:'Invoicing, accounts and payments', rows:[
    ['Invoices from deliveries or an agreed charge schedule, and credit notes', N, N, Y],
    ['Customer terms, credit limits, account stops, receipts and allocations', N, N, Y],
    ['Statements, automatic overdue reminders and monthly statement emails', N, N, Y],
    ['Retentions, valuations and applications for payment', N, N, Y],
    ['Online card and bank payments through your own Stripe account', N, N, Y],
    ['Import files for Xero, Sage 50, QuickBooks Online, FreeAgent and KashFlow', N, N, Y],
  ]},
  {id:'reports', title:'Reports and cash flow', rows:[
    ['Quotation pipeline, counting competing tenders once', Y, Y, Y],
    ['Filtered registers and CSV exports', Y, Y, Y],
    ['Sales, production and delivery reports with branded PDFs', N, N, Y],
    ['Aged debt and retention reports', N, N, Y],
    ['13-week or 12-month cash-flow forecast', N, N, Y],
  ]},
  {id:'security', title:'Security, backups and permissions', rows:[
    ['Two-factor sign-in for every user, with recovery and remembered devices', Y, Y, Y],
    ['Role permissions, with Accounts, Production and Despatch presets', Y, Y, Y],
    ['Activity log with filters and CSV download', Y, Y, Y],
    ['Each company’s records kept apart by the database itself', Y, Y, Y],
    ['Encrypted nightly backups and a full workspace export for administrators', Y, Y, Y],
  ]},
];

const brand = `<a class="brand" href="/" aria-label="StoneFlow home"><img src="/assets/stoneflow-mark.png" width="56" height="42" alt=""><span>StoneFlow<small>BY PURE KNIGHT</small></span></a>`;
export const button = (label, href = demo, classes = '', aria = '') => `<a class="button ${classes}" href="${href}"${aria ? ` aria-label="${aria}"` : ''}>${label} ${arrow}</a>`;
const nav = (id, label, href, current) => `<a href="${href}"${id === current ? ' aria-current="page"' : ''}>${label}</a>`;
const header = current => `<a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap nav">${brand}<button class="menu-toggle" aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">☰</span></button><nav id="navigation" aria-label="Main navigation">${nav('home', 'Product', '/', current)}${nav('pricing', 'Pricing', '/pricing/', current)}<a href="/#pilot">Founding clients</a>${nav('contact', 'Contact', '/contact/', current)}<span class="nav-divider"></span><a href="${app}" class="login">Log in ${arrow}</a>${button('Book a demo', demo, 'small')}</nav></div></header>`;
const footer = `<footer><div class="wrap footer-top">${brand}<p>Quotation, order, production and invoicing software<br>for UK precast and cast-stone manufacturers.</p><div><a href="/pricing/">Pricing</a><a href="/#pilot">Founding clients</a><a href="/contact/">Contact</a><a href="${app}">App login ↗</a></div></div><div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} Pure Knight Limited</span><a href="https://pureknight.co.uk/">A Pure Knight product ↗</a><a href="/contact/#privacy">Privacy &amp; enquiries</a></div></footer>`;
const dialog = `<dialog class="image-dialog" id="image-dialog" aria-label="Enlarged screenshot"><button class="dialog-close">Close ×</button><img alt=""><p>StoneFlow with example records.</p></dialog>`;
const jsonLd = JSON.stringify({'@context':'https://schema.org', '@graph':[
  {'@type':'Organization', '@id':`${origin}/#org`, name:'Pure Knight Limited', url:'https://pureknight.co.uk/', logo:`${origin}/assets/stoneflow-mark-180.png`},
  {'@type':'SoftwareApplication', name:'StoneFlow', applicationCategory:'BusinessApplication', operatingSystem:'Web browser', url:origin, publisher:{'@id':`${origin}/#org`},
    description:'Quotation, order, production, despatch and invoicing software for UK precast and cast-stone manufacturers.'},
]});

function page(id, title, description, path, content) {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | StoneFlow</title><meta name="description" content="${description}"><meta name="robots" content="${id === 'error' ? 'noindex' : 'index,follow'}"><link rel="canonical" href="${origin}${path}">
<meta name="theme-color" content="#f6f4f0"><meta property="og:type" content="website"><meta property="og:site_name" content="StoneFlow"><meta property="og:locale" content="en_GB"><meta property="og:title" content="${title} | StoneFlow"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/assets/og-image.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/stoneflow-mark.png"><link rel="apple-touch-icon" href="/assets/stoneflow-mark-180.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Space+Grotesk:wght@500;600;700&amp;display=swap"><link rel="stylesheet" href="/style.css?v=2"><script defer src="/site.js?v=2"></script>${id === 'home' ? `<script type="application/ld+json">${jsonLd}</script>` : ''}</head>
<body>${header(id)}<main id="main">${content}</main>${footer}${id === 'home' ? dialog : ''}</body></html>`;
}

const shot = (name, label, alt, width = 1440, height = 900, eager = false) => `<button class="screenshot-button" type="button" data-image="/assets/${name}.webp" aria-label="Enlarge ${label} screenshot"><img src="/assets/${name}.webp" width="${width}" height="${height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></button>`;
const tick = list => `<ul class="ticks">${list.map(item => `<li>${item}</li>`).join('')}</ul>`;
const tag = text => ` <span class="tag">${text}</span>`;

const flow = [
  ['Enquiry', 'Forward the email, drawings or schedule. AI drafts the component schedule with evidence.'],
  ['Quote', 'Price from your library and rates. Review, then issue a branded PDF and online quotation.'],
  ['Order', 'The customer accepts online with a PO. Check the PO, convert to an order and release call-offs.'],
  ['Production', 'Plan against capacity, print works orders and record pieces made and passed by QC.', true],
  ['Delivery', 'Label pieces, pack pallets, load and deliver with signed proof.', true],
  ['Invoice', 'Invoice what was delivered, chase overdue accounts and take payment online.'],
];
const flowList = `<ol class="flow">${flow.map(([title, copy, optional], i) => `<li><span class="flow-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${title}${optional ? tag('Optional') : ''}</h3><p>${copy}</p></li>`).join('')}</ol>`;

const home = `
<section class="hero wrap">
  <div class="hero-copy"><p class="eyebrow"><span></span> FOR UK PRECAST AND CAST-STONE MANUFACTURERS</p><h1>Quote faster.<br>Run every job<br>to <em>invoice.</em></h1><p class="lead">StoneFlow turns enquiries and drawings into priced component schedules your estimator checks against the source. Issue professional quotations customers accept online, then carry the same quantities through orders, production, despatch and invoicing.</p><div class="actions">${button('Book a demo')}<a class="text-link" href="#pilot">Become a founding client <span aria-hidden="true">↓</span></a></div><ul class="hero-points"><li>AI import with reviewed evidence</li><li>Online acceptance with PO</li><li>Factory modules when you need them</li></ul></div>
  <figure class="hero-visual">${shot('multi-plot-quotation', 'Multi-plot quotation', 'StoneFlow quotation editor showing Hawthorn on plots 1–4 and Rowan on plots 5–10, with combined component quantities, unit prices and line totals', 1138, 708, true)}<figcaption class="screenshot-note">One quotation across several house types, with quantities and prices rolled up by plot. Example records.</figcaption></figure>
</section>
<div class="material-strip"><div class="wrap"><span>SET UP WITH YOUR OWN PRODUCTS, MATERIALS AND RATES</span><div>Wetcast <i>+</i> Semi-dry <i>+</i> GRC</div></div></div>

<section class="section wrap problem"><div class="section-heading"><h2>Where the time goes today.</h2><p>Most cast-stone offices run on drawings, spreadsheets and inboxes. The work is skilled; the re-keying isn’t.</p></div><div class="cards three">
  <article><h3>Typing schedules from drawings</h3><p>Estimators count sills, heads and copings from PDFs and re-type them into a spreadsheet before a single price is worked out.</p></article>
  <article><h3>Chasing quotes by email</h3><p>Revisions, follow-ups and the customer’s PO live in different places, so it is hard to see what was accepted and at what price.</p></article>
  <article><h3>Losing track after the order</h3><p>What has been released, cast, passed, loaded, delivered and invoiced sits on whiteboards and in separate files.</p></article>
</div></section>

<section class="section workflow"><div class="wrap"><div class="section-heading"><h2>One record from<br>enquiry to invoice.</h2><p>Each step picks up the quantities from the last, so nothing is typed twice. Start with quoting and orders, and switch on the factory steps when you are ready.</p></div>${flowList}</div></section>

<section class="section wrap feature" id="estimating"><div class="feature-copy"><p class="eyebrow">ESTIMATING AND AI IMPORT</p><h2>A first draft in minutes, checked against the source.</h2><p class="lead">Forward the enquiry to your workspace. StoneFlow reads the email and its attachments and drafts the schedule. Your estimator stays in control of every line that reaches the customer.</p>${tick([
  'Reads emails, PDFs including scans, drawings, photos, Word and Excel',
  'A second, independent AI check highlights the values to check first',
  'Each line keeps its source file, page and the text it came from',
  'Draft one schedule per house type and combine them by plot',
  'Teach it your abbreviations with a workspace and customer dictionary',
  'Customer amendments are compared with the quotation they replied to',
])}<p class="small-print">AI import is on the Professional and Business plans. Starter works from your product library, Excel paste and CSV import.</p></div>
<div class="feature-shot">${shot('online-quotation', 'Online quotation', 'Example customer quotation page with a schedule, price summary and response buttons', 1280, 1167)}<p class="caption">The customer’s online quotation page. Example records.</p></div></section>

<section class="section workflow"><div class="wrap"><div class="section-heading"><h2>Quotations customers<br>can say yes to.</h2><p>Issue a branded PDF and a private online page. The customer can download it, ask a question, request changes, or accept with their purchase order.</p></div><div class="workflow-shots">
  <article><div>${shot('quotation-pdf', 'Branded quotation PDF', 'Example cast stone quotation PDF with grouped component lines, VAT and totals', 1684, 810)}</div><h3>Branded quotation PDF</h3><p>Component groups, terms, VAT and a clear breakdown. Every issue is frozen, so revisions can be compared.</p></article>
  <article><div>${shot('sales-orders', 'Sales orders', 'StoneFlow sales order register with accepted work, customer PO references and call-off progress')}</div><h3>Accepted, checked, ordered</h3><p>Check the customer’s PO against the issued quotation, decide each difference and release work by plot, section or quantity.</p></article>
</div></div></section>

<section class="section wrap" id="product"><div class="section-heading"><h2>From accepted quote<br>to paid invoice.</h2><p>Track what has been released, made, despatched, delivered and invoiced on the same job. Production and despatch are optional modules.</p></div>
<div class="workflow-shots">
  <article><div>${shot('production', 'Production queue', 'StoneFlow production queue with call-offs, required dates and production estimates')}</div><h3>Production, QC and stock${tag('Optional')}</h3><p>Plan against material capacity, mould counts and curing time. Print works orders, hold manufacture until the drawing is approved, inspect with checklists and trace each casting batch.</p></article>
  <article><div>${shot('deliveries', 'Delivery notes', 'StoneFlow delivery notes register showing delivery destinations, quantities and delivery status')}</div><h3>Labels and despatch${tag('Optional')}</h3><p>Print a QR label for each piece, scan pieces onto pallets and pallets onto the load. Capture signatures and photos and link shortages to their replacements.</p></article>
  <article><div>${shot('invoices', 'Invoices', 'StoneFlow invoice register with draft, issued and paid invoices and outstanding totals')}</div><h3>Invoices and accounts</h3><p>Invoice what was delivered. Manage terms, credit limits, receipts, statements, reminders and retentions, and let customers pay online through your own Stripe account.</p></article>
  <article class="text-card"><h3>Reports and cash flow</h3><p>See the quotation pipeline with competing tenders counted once, aged debt, retentions and a 13-week cash-flow forecast. Download import files for Xero, Sage 50, QuickBooks Online, FreeAgent and KashFlow.</p><h3>On your phone</h3><p>Check a job, re-send a quotation or pull a report from your phone. Quotations are built at the desk, where the schedule has room.</p></article>
</div><p class="caption">Screenshots use example companies and records. Select a screenshot to enlarge it.</p></section>

<section class="section workflow" id="security"><div class="wrap"><div class="section-heading"><h2>Your prices and customers,<br>protected.</h2><p>Your price book and customer list are the business. StoneFlow is built so only the right people see them.</p></div><div class="cards three plain">
  <article><h3>Sign-in and permissions</h3><p>Two-factor sign-in for every user. Role permissions decide who can see prices, issue quotations, release work or handle accounts, with presets for accounts, production and despatch staff.</p></article>
  <article><h3>Separation and audit</h3><p>Each company’s records are kept apart by the database itself. The activity log records who issued, changed, sent or exported what, and can be filtered and downloaded.</p></article>
  <article><h3>Backups and your data</h3><p>Encrypted nightly backups with an automatic weekly restore check. Administrators can download a full export of the workspace at any time. Your data stays yours.</p></article>
</div></div></section>

<section class="section wrap pilot" id="pilot"><div class="pilot-copy"><p class="eyebrow">FOUNDING CLIENTS</p><h2>Start with a founding-client pilot.</h2><p class="lead">We are working closely with a small number of UK manufacturers before general launch. Founding clients get hands-on set-up and a direct line to the people building StoneFlow.</p></div><div class="pilot-card"><ol class="pilot-steps">
  <li><h3>Set up from your files</h3><p>We load your materials, products, customers, quotation layout and terms from the spreadsheets and documents you already have.</p></li>
  <li><h3>Prove it on your enquiries</h3><p>We run your recent enquiries through StoneFlow with your estimator, from import to issued quotation and online acceptance.</p></li>
  <li><h3>Add the rest when you are ready</h3><p>Start with quoting and orders. Switch on production, despatch and invoicing when your team asks for them.</p></li>
</ol><div class="actions">${button('Ask about the pilot', pilot)}<a class="text-link" href="/pricing/">See plans and pricing ${arrow}</a></div></div></section>

<section class="closing wrap"><div><h2>See it on a job<br>like yours.</h2><p>Send us a recent enquiry and tell us how you quote and release work. We’ll walk through it in StoneFlow.</p></div><div>${button('Book a demo')}<a class="text-link" href="/pricing/">Compare plans ${arrow}</a></div></section>`;

const cell = value => value === Y ? '<td><span class="yes" aria-hidden="true">✓</span><span class="sr-only">Included</span></td>' : value === N ? '<td><span class="no" aria-hidden="true">—</span><span class="sr-only">Not included</span></td>' : `<td>${value}</td>`;
const planHead = `<thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${plans.map(plan => `<th scope="col">${plan.name}</th>`).join('')}</tr></thead>`;
const groupTable = (id, title, rows, note = '') => `<section class="feature-group" aria-labelledby="g-${id}"><h3 id="g-${id}">${title}${note}</h3><table>${planHead}<tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map(cell).join('')}</tr>`).join('')}</tbody></table></section>`;
const cards = plans.map((plan, index) => `<article class="plan ${index === 1 ? 'featured' : ''}">
<p class="plan-name">${plan.name}</p><p class="plan-desc">${plan.desc}</p><p class="price" data-monthly="${plan.price}"><span>${money(plan.price)}</span> / month</p><p class="plan-meta" data-billing-note>Per company workspace · excluding VAT</p>
${button('Book a demo', `${demo}&amp;plan=${plan.id}`, index === 1 ? '' : 'outline', `Book a demo about the ${plan.name} plan`)}${tick(plan.summary)}<a class="plan-more" href="#features">See every feature</a></article>`).join('');
const allowances = [
  ['Emails per month', ...plans.map(plan => plan.limits[0])],
  ['File saves per month', ...plans.map(plan => plan.limits[1])],
  ['Retained attachment storage', ...plans.map(plan => plan.limits[2])],
  ['AI usage included each month', ...plans.map(plan => plan.ai ? money(plan.ai) : N)],
  ['AI credit packs', N, Y, Y],
];
const pricing = `<section class="page-heading wrap centered"><p class="eyebrow">PRE-RELEASE PRICING</p><h1>Everything from enquiry<br>to <em>invoice.</em></h1><p class="lead">Proposed UK pricing per company workspace, excluding VAT. Plans and allowances will be confirmed at launch. Demos and founding-client pilots are available now.</p></section>
<section class="wrap pricing-section"><label class="billing-frequency">View pricing <select id="billing-frequency"><option value="month">Monthly</option><option value="year">Annual upfront</option></select></label><div class="plans">${cards}</div><p class="pricing-footnote">Annual upfront pricing covers 12 months for the price of 10 monthly payments. Usage and AI allowances stay monthly. Online purchasing and trial signup are closed during pre-release.</p></section>

<section class="wrap section ai-pricing" aria-labelledby="ai-heading"><div><p class="eyebrow">AI USAGE</p><h2 id="ai-heading">AI included, with credit when you need more.</h2><p>Professional and Business include AI usage worth 10% of the monthly fee: ${money(plans[1].ai)} and ${money(plans[2].ai)} a month, measured at our AI cost. Administrators are emailed at 80% and 100% of the allowance.</p><p>Above the allowance, scans and photos are read with a standard model. From 120%, new enquiries are drafted without AI until the next month, unless you have credit.</p></div><div class="packs"><h3>AI credit packs</h3><p>Buy credit at any time. It is used only after the monthly allowance and never expires. Credit is priced at ${markup}× our AI cost, and VAT is added at checkout.</p><table><thead><tr><th scope="col">Pack price</th><th scope="col">AI usage added</th></tr></thead><tbody>${packs.map(pack => `<tr><td>${money(pack)}</td><td>${money(Math.round(pack / markup * 100) / 100)}</td></tr>`).join('')}</tbody></table></div></section>

<section class="wrap section compare" id="features"><div class="section-heading"><h2>Every feature, by plan.</h2><p>Production, QC, stock, labels and despatch are optional modules. We switch them on when your team is ready, so the workspace only shows what you use.</p></div><div class="feature-groups">${groups.map(group => groupTable(group.id, group.title, group.rows, group.optional ? tag('Optional module') : '')).join('')}${groupTable('allowances', 'Monthly allowances', allowances)}</div></section>

<section class="wrap section faq"><h2>Common questions.</h2><div class="faq-grid">
<details><summary>How does AI-assisted estimating work?</summary><p>Forward a supported enquiry and StoneFlow drafts a component schedule for your estimator to review. It reads emails, PDFs (including scans and drawings), spreadsheets, Word documents and photos. A second AI check compares the schedule with the source and marks the values to check first, and each line keeps a link to where it came from. Your team checks the source and controls what goes into the issued quotation.</p></details>
<details><summary>Do we have to use the factory and despatch modules?</summary><p>No. Most companies start with quoting and sales orders. Production planning, QC, stock, labels and despatch are switched on when you want them, so the workspace only shows the parts your team uses.</p></details>
<details><summary>What is a founding-client pilot?</summary><p>We set StoneFlow up from your own product lists, materials, customers and quotation layout, then prove it on your recent enquiries with your estimator. <a href="${pilot}">Ask about the pilot.</a></p></details>
<details><summary>Which accounting packages are supported?</summary><p>StoneFlow generates import files for Xero, Sage 50, QuickBooks Online, FreeAgent and KashFlow. Download the file and import it into your accounting package. There is no live accounting sync.</p></details>
<details><summary>How is our data protected?</summary><p>Every user signs in with two-factor authentication. Role permissions control who sees prices and accounts, each company’s records are kept apart by the database, and the activity log records who did what. Workspaces are backed up nightly with encryption, and administrators can export the whole workspace.</p></details>
<details><summary>Can we use it on a phone?</summary><p>Yes, to check jobs, re-send quotations and view reports. Quotations are built on a desktop or laptop, where the schedule has room.</p></details>
</div></section>
<section class="closing wrap"><div><h2>Not sure which plan?</h2><p>Tell us how you quote and what you make. We’ll show you the plan that fits in a short demo.</p></div><div>${button('Book a demo')}<a class="text-link" href="${pilot}">Ask about the pilot ${arrow}</a></div></section>`;

export async function writeSite(contact) {
  await mkdir('dist/pricing', {recursive:true});
  await mkdir('dist/contact', {recursive:true});
  await Promise.all([
    writeFile('dist/index.html', page('home', 'Quotation to Invoice Software for Precast and Cast Stone', 'StoneFlow helps UK precast and cast-stone manufacturers quote faster with reviewed AI take-off and online acceptance, then run orders, production, despatch and invoicing in one place.', '/', home)),
    writeFile('dist/pricing/index.html', page('pricing', 'Plans, Pricing and Features', 'Compare StoneFlow’s Starter, Professional and Business plans: every estimating, quotation, order, production, despatch, invoicing and security feature, plus AI allowances and credit packs.', '/pricing/', pricing)),
    writeFile('dist/contact/index.html', page('contact', 'Book a Demo or Founding-Client Pilot', 'Book a StoneFlow demo or ask about a founding-client pilot for your precast, cast-stone or GRC company.', '/contact/', contact)),
    writeFile('dist/404.html', page('error', 'Page not found', 'This page could not be found.', '/404', `<section class="wrap page-heading"><h1>Page not found.</h1>${button('Back to the homepage', '/')}</section>`)),
    writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`),
    writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/pricing/', '/contact/'].map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>\n`),
  ]);
}
