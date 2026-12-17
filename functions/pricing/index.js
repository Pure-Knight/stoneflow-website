// Include the current catalogue prices in the HTML for readers without JavaScript.
export async function onRequestGet(context) {
  const page = await context.next();
  if (page.status !== 200 || !page.headers.get('content-type')?.includes('text/html')) return page;

  const preview = new URL(context.request.url).hostname.endsWith('.stoneflow-website.pages.dev');
  const catalogueOrigin = preview ? 'https://dev-stoneflow.pureknight.co.uk' : 'https://stoneflowapp.pureknight.co.uk';
  let catalogue;
  try {
    const response = await fetch(catalogueOrigin + '/api/public/pricing', {
      signal: AbortSignal.timeout(2500),
      // site.js always checks the live prices, so this copy only has to be recent.
      cf: {cacheEverything: true, cacheTtlByStatus: {'200-299': 3600, '400-599': 0}},
    });
    if (!response.ok) return page;
    catalogue = await response.json();
  } catch {
    return page;
  }
  if (catalogue?.currency !== 'GBP' || catalogue.tax_behavior !== 'exclusive' || !Array.isArray(catalogue.plans)) return page;

  const money = pence => new Intl.NumberFormat('en-GB', {
    style: 'currency', currency: 'GBP', minimumFractionDigits: pence % 100 ? 2 : 0,
  }).format(pence / 100);
  const rewriter = new HTMLRewriter();
  for (const key of ['starter', 'professional', 'business']) {
    const plan = catalogue.plans.find(item => item?.key === key);
    if (![plan?.monthly_pence, plan?.annual_pence].every(pence => Number.isSafeInteger(pence) && pence >= 0)) return page;
    const card = `[data-catalogue-plan="${key}"]`;
    rewriter.on(card + ' [data-plan-price]', {element(price) {
      price.removeAttribute('data-loading');
      price.setInnerContent(`<span>${money(plan.monthly_pence)}</span> / month`, {html: true});
    }});
    rewriter.on(card + ' [data-billing-note]', {element(note) {
      note.setInnerContent(`${money(plan.annual_pence)} per year paid upfront · excluding VAT`);
    }});
    rewriter.on(card + ' [data-price-help]', {element(note) { note.remove(); }});
  }
  const priced = rewriter.transform(page);
  priced.headers.delete('etag');
  priced.headers.delete('last-modified');
  priced.headers.set('Cache-Control', 'no-store');
  return priced;
}
