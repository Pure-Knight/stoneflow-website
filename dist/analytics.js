(() => {
  const measurementId = 'G-G8YYX2GJVF';
  const production = location.hostname === 'stoneflow.pureknight.co.uk';
  const consentKey = 'stoneflow-analytics-consent';
  const consentLifetime = 180 * 24 * 60 * 60 * 1000;
  const cookieLifetime = consentLifetime / 1000;
  const disableKey = 'ga-disable-' + measurementId;
  const panel = document.querySelector('[data-analytics-choice]');
  if (!panel) return;

  const choices = panel.querySelectorAll('[data-analytics-consent]');
  let opener;
  let started = false;
  let consent = readChoice();
  window[disableKey] = consent !== 'granted';
  panel.hidden = Boolean(consent);

  function readChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(consentKey));
      if (choice?.expires > Date.now() && ['granted', 'denied'].includes(choice.value)) {
        return choice.value;
      }
    } catch {
      // The choice still applies to this page when storage is unavailable.
    }
    return null;
  }

  function storeChoice(value) {
    try {
      localStorage.setItem(consentKey, JSON.stringify({
        value,
        expires: Date.now() + consentLifetime,
      }));
    } catch {
      // Analytics stays off on later pages unless the visitor opts in again.
    }
  }

  function removeAnalyticsCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (/^_?stoneflow_ga(?:_|$)/.test(name) || name === '_ga_' + measurementId.slice(2)) {
        const expires = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie = expires;
        document.cookie = expires + '; Domain=' + location.hostname;
        if (production && name === '_ga_' + measurementId.slice(2)) {
          document.cookie = expires + '; Domain=pureknight.co.uk';
        }
      }
    }
  }

  function pageLocation() {
    const page = new URL(location.pathname, location.origin);
    const query = new URLSearchParams(location.search);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term']) {
      const value = query.get(key);
      if (value && /^[\p{L}\p{N} _.-]{1,100}$/u.test(value)) page.searchParams.set(key, value);
    }
    return page.href;
  }

  function pageReferrer() {
    if (!document.referrer) return '';
    const referrer = new URL(document.referrer);
    return referrer.origin === location.origin ? referrer.origin + referrer.pathname : referrer.origin;
  }

  function startAnalytics() {
    if (!production || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('set', {
      cookie_domain: location.hostname,
      cookie_prefix: 'stoneflow',
      cookie_expires: cookieLifetime,
      cookie_update: false,
    });
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: pageLocation(),
      page_referrer: pageReferrer(),
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  document.querySelector('[data-analytics-settings]').addEventListener('click', event => {
    opener = event.currentTarget;
    panel.hidden = false;
    panel.querySelector('h2').focus({ preventScroll: true });
  });

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const value = choice.dataset.analyticsConsent;
      const withdrawing = consent === 'granted' && value === 'denied';
      consent = value;
      window[disableKey] = value !== 'granted';
      storeChoice(value);
      panel.hidden = true;
      opener?.focus({ preventScroll: true });
      opener = undefined;
      if (value === 'granted') startAnalytics();
      else removeAnalyticsCookies();
      if (withdrawing && started) location.reload();
    });
  }

  function record(name, details) {
    if (started && consent === 'granted') {
      window.gtag('event', name, { ...details, send_to: measurementId });
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.matches('[data-trial-cta]')) {
      const destination = new URL(link.href);
      if (destination.origin !== 'https://stoneflowapp.pureknight.co.uk' || destination.pathname !== '/signup') return;
      const plan = destination.searchParams.get('plan');
      record('trial_click', {
        plan: ['starter', 'professional', 'business'].includes(plan) ? plan : 'unspecified',
        billing_interval: destination.searchParams.get('billing_interval') === 'year' ? 'year' : 'month',
      });
    } else if (link.protocol === 'mailto:') {
      record('contact_email_click');
    }
  });

  document.querySelector('#enquiry-form')?.addEventListener('submit', () => {
    record('enquiry_email_open');
  });

  window.addEventListener('storage', event => {
    if (event.key === consentKey && readChoice() !== consent) location.reload();
  });

  if (consent === 'granted') startAnalytics();
})();
