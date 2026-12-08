const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const dialog = document.querySelector('#image-dialog');
if (dialog) {
  const image = dialog.querySelector('img');
  for (const button of document.querySelectorAll('[data-image]')) {
    button.addEventListener('click', () => {
      image.src = button.dataset.image;
      image.alt = button.querySelector('img').alt;
      dialog.showModal();
    });
  }
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const frequency = document.querySelector('#billing-frequency');
const annualSelected = () => frequency?.querySelector('input:checked')?.value === 'year';
const trialButtons = [...document.querySelectorAll('[data-trial-cta]')];
if (trialButtons.length) {
  const pounds = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP', maximumFractionDigits:0});
  const withPence = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP'});
  const money = pence => (pence % 100 ? withPence : pounds).format(pence / 100);
  const cards = [...document.querySelectorAll('[data-catalogue-plan]')];
  const preview = location.hostname.endsWith('.stoneflow-website.pages.dev');
  const catalogueOrigin = preview ? 'https://dev-stoneflow.pureknight.co.uk' : 'https://stoneflowapp.pureknight.co.uk';
  let catalogue;
  function renderTrialLinks() {
    const open = !preview && catalogue?.signup_open === true;
    for (const link of trialButtons) {
      const plan = catalogue.plans.find(item => item.key === link.dataset.trialPlan);
      if (!open && !plan) continue;
      const destination = open ? new URL('/signup', catalogueOrigin) : new URL('/contact/', location.origin);
      if (!open) {
        destination.searchParams.set('intent', 'trial');
        destination.hash = 'enquiry-form';
      }
      if (plan) destination.searchParams.set('plan', plan.key);
      if (annualSelected()) destination.searchParams.set('billing_interval', 'year');
      const label = open ? 'Start a free trial' : 'Request a free trial';
      link.href = destination.href;
      link.querySelector('.button-label').textContent = label;
      if (plan) link.setAttribute('aria-label', label+' of '+plan.name);
    }
    for (const item of document.querySelectorAll('[data-trial-open]')) item.hidden = !open;
  }
  const cents = value => Number.isSafeInteger(value) && value >= 0;
  function renderPricing(event) {
    renderTrialLinks();
    if (!frequency) return;
    const annual = annualSelected();
    const maximumSaving = Math.max(0, ...catalogue.plans.map(plan => 12 * plan.monthly_pence - plan.annual_pence));
    const savingNote = document.querySelector('[data-pricing-saving]');
    savingNote.hidden = !maximumSaving;
    savingNote.textContent = maximumSaving ? `Save up to ${money(maximumSaving)} a year with annual upfront` : '';
    if (event) document.querySelector('[data-billing-announcement]').textContent = annual ? 'Showing annual upfront pricing' : 'Showing monthly pricing';
    for (const card of cards) {
      const plan = catalogue.plans.find(plan => plan.key === card.dataset.cataloguePlan);
      const price = card.querySelector('[data-plan-price]');
      const amount = document.createElement('span');
      amount.textContent = money(annual ? plan.annual_pence : plan.monthly_pence);
      price.replaceChildren(amount, annual ? ' / year upfront' : ' / month');
      price.removeAttribute('data-loading');
      if (event && matchMedia('(prefers-reduced-motion: no-preference)').matches && amount.animate) {
        amount.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
      }
      const saving = (plan.monthly_pence * 12) - plan.annual_pence;
      const annualNote = saving > 0 ? `Save ${money(saving)} a year · excluding VAT` : 'Per company workspace · excluding VAT';
      card.querySelector('[data-billing-note]').textContent = annual
        ? annualNote
        : `${money(plan.annual_pence)} per year paid upfront · excluding VAT`;
    }
  }
  async function loadCatalogue() {
    try {
      const response = await fetch(catalogueOrigin + '/api/public/pricing', {credentials:'omit', signal:AbortSignal.timeout(5000)});
      if (!response.ok) throw Error('Pricing unavailable');
      const data = await response.json();
      if (data.currency !== 'GBP' || data.tax_behavior !== 'exclusive' || !Array.isArray(data.plans) || !Array.isArray(data.ai_credit_packs)) throw Error('Invalid pricing');
      if (!cards.every(card => data.plans.some(plan => plan.key === card.dataset.cataloguePlan && typeof plan.name === 'string' &&
        cents(plan.monthly_pence) && cents(plan.annual_pence) && cents(plan.ai_enquiries ?? 0)))) throw Error('Invalid plan pricing');
      catalogue = data;
      if (frequency) frequency.disabled = false;
      renderPricing();
      if (!frequency) return;
      for (const plan of catalogue.plans) {
        for (const name of document.querySelectorAll('[data-catalogue-name]')) {
          if (name.dataset.catalogueName === plan.key) name.textContent = plan.name;
        }
        const amount = plan.ai_enquiries ? 'About ' + plan.ai_enquiries : '—';
        for (const entry of document.querySelectorAll('[data-ai-compare]')) {
          if (entry.dataset.aiCompare === plan.key) entry.textContent = amount;
        }
        for (const entry of document.querySelectorAll('[data-ai-plan]')) {
          if (entry.dataset.aiPlan !== plan.key) continue;
          entry.hidden = !plan.ai_enquiries;
          entry.textContent = amount + ' AI-read enquiries a month';
        }
      }
      const table = document.querySelector('[data-credit-packs]');
      // Show packs as enquiries, using the plans' own allowance per enquiry, rounded to the nearest 5.
      const rated = catalogue.plans.filter(plan => plan.ai_enquiries > 0 && plan.ai_allowance_pence > 0);
      const penceEach = rated.length ? rated.reduce((sum, plan) => sum + plan.ai_allowance_pence / plan.ai_enquiries, 0) / rated.length : 0;
      const rows = penceEach ? catalogue.ai_credit_packs.filter(pack => cents(pack.price_pence) && cents(pack.credit_pence)).map(pack => {
        const row = document.createElement('tr');
        const enquiries = Math.max(5, Math.round(pack.credit_pence / penceEach / 5) * 5);
        for (const text of [money(pack.price_pence), 'About ' + enquiries]) {
          const cell = document.createElement('td');
          cell.textContent = text;
          row.append(cell);
        }
        return row;
      }) : [];
      table.tBodies[0].replaceChildren(...rows);
      table.hidden = !rows.length;
    } catch {
      for (const price of document.querySelectorAll('[data-plan-price][data-loading]')) {
        price.removeAttribute('data-loading');
        price.textContent = 'Price temporarily unavailable';
      }
    }
  }
  frequency?.addEventListener('change', renderPricing);
  loadCatalogue();
}

const form = document.querySelector('#enquiry-form');
if (form) {
  const params = new URLSearchParams(location.search);
  const {plan, intent, billing_interval: billing} = form.elements;
  const formHeading = document.querySelector('[data-enquiry-title]');
  const billingField = form.querySelector('[data-billing-preference]');
  const status = document.querySelector('#form-status');
  const prepared = document.querySelector('#prepared-message');
  const recipient = 'info@pureknight.co.uk';
  if ([...plan.options].some(option => option.value === params.get('plan'))) plan.value = params.get('plan');
  if ([...intent.options].some(option => option.value === params.get('intent'))) intent.value = params.get('intent');
  if (params.get('billing_interval') === 'year') billing.value = 'year';
  function describeEnquiry() {
    const requestedTrial = intent.value === 'trial';
    billingField.hidden = !requestedTrial;
    billing.disabled = !requestedTrial;
    const chosenPlan = plan.value === 'undecided' ? '' : plan.selectedOptions[0].textContent;
    formHeading.textContent = requestedTrial ? (chosenPlan ? `Request a ${chosenPlan} trial` : 'Request a free trial') : 'Send us an enquiry';
  }
  intent.addEventListener('change', describeEnquiry);
  plan.addEventListener('change', describeEnquiry);
  describeEnquiry();
  const wording = {
    trial: ['StoneFlow free trial', 'I’d like to request a free trial of StoneFlow.'],
    demo: ['StoneFlow demo', 'I’d like to book a demo of StoneFlow.'],
    pilot: ['StoneFlow founding-client pilot', 'I’d like to hear about the StoneFlow founding-client pilot.'],
    question: ['StoneFlow product enquiry', 'I have a question about StoneFlow.'],
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const [subject, opening] = wording[intent.value] || wording.demo;
    const message = data.get('message').trim();
    const details = [
      'Hello Pure Knight,', '',
      opening, '',
      `Name: ${data.get('name').trim()}`,
      `Work email: ${data.get('email').trim()}`,
      `Company: ${data.get('company').trim()}`,
      `Plan interest: ${plan.selectedOptions[0].textContent}`,
    ];
    if (intent.value === 'trial') details.push('Billing preference: '+billing.selectedOptions[0].textContent);
    if (message) details.push('', message);
    prepared.value = details.join('\n');
    document.querySelector('#email-fallback').hidden = false;
    status.textContent = 'Your email is ready to send. You can also copy the message below.';
    location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(prepared.value)}`;
  });
  document.querySelector('#copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prepared.value);
      status.textContent = `Message copied. Paste it into an email to ${recipient}.`;
    } catch {
      prepared.select();
      status.textContent = `Copy the selected message and email it to ${recipient}.`;
    }
  });
}

const story = document.querySelector('[data-workflow-story]');
if (story) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = matchMedia('(min-width: 940px) and (min-height: 620px)');
  const steps = [...story.querySelectorAll('[data-story-step]')];
  const panels = [...story.querySelectorAll('.story-panel')];
  const scan = story.querySelector('.story-inline-scan');
  let frame = 0, current = -1, observer;
  function drawStory() {
    frame = 0;
    const line = innerHeight * .47;
    const first = steps[0].getBoundingClientRect().top;
    const last = steps.at(-1).getBoundingClientRect().top;
    if (first > innerHeight || last < -innerHeight) return;
    const progress = Math.min(1, Math.max(0, (line - first) / Math.max(1, last - first)));
    story.style.setProperty('--story-progress', progress.toFixed(3));
    const index = steps.findLastIndex(step => step.getBoundingClientRect().top <= line);
    const next = Math.max(0, index);
    if (next === current) return;
    current = next;
    steps.forEach((step, i) => step.classList.toggle('is-current', i === current));
    panels.forEach((panel, i) => panel.classList.toggle('is-current', i === current));
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(drawStory);
  }
  function configureStory() {
    const pinned = motion.matches && desktop.matches;
    story.classList.toggle('story-enhanced', pinned);
    window.removeEventListener('scroll', requestDraw);
    window.removeEventListener('resize', requestDraw);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    if (pinned) {
      window.addEventListener('scroll', requestDraw, {passive:true});
      window.addEventListener('resize', requestDraw);
      requestDraw();
    } else if (motion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          scan.classList.add('is-scanning');
          observer.disconnect();
        }
      }, {threshold:.35});
      observer.observe(scan);
    }
  }
  motion.addEventListener('change', configureStory);
  desktop.addEventListener('change', configureStory);
  configureStory();
}



// Bolder layer: reveal headings, cards and screenshots as they scroll into view.
(() => {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return;
  const groups = document.querySelectorAll('.section-heading,.feature-copy,.feature-shot,.cards,.workflow-shots,.pilot-copy,.pilot-card,.closing,.plan-support-copy,.support-points,.plans,.faq-grid,.not-found');
  const items = [];
  for (const group of groups) {
    const children = group.matches('.cards,.workflow-shots,.plans,.faq-grid,.support-points') ? [...group.children] : [group];
    children.forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--reveal-delay', (i % 4) * 0.09 + 's'); items.push(el); });
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
  }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
  items.forEach(el => observer.observe(el));
})();
