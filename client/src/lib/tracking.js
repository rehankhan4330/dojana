/**
 * Meta Pixel + GA4. Loaded only when (1) the owner filled the ID in admin Settings,
 * (2) the visitor clicked Accept on the cookie notice, (3) after first paint (idle).
 * Never loaded on /admin.
 */
const CONSENT_KEY = 'dj_consent';
let loaded = { meta: false, ga: false };
let ids = { metaPixelId: '', googleAnalyticsId: '' };
const consentListeners = new Set();

export function getConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) || '';
  } catch {
    return '';
  }
}

export function setConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* ignore */
  }
  consentListeners.forEach((fn) => fn(value));
  if (value === 'accepted') loadTrackers();
}

export function onConsentChange(fn) {
  consentListeners.add(fn);
  return () => consentListeners.delete(fn);
}

export function trackingConfigured() {
  return Boolean(ids.metaPixelId || ids.googleAnalyticsId);
}

const isAdmin = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

export function configureTracking(settings) {
  ids = {
    metaPixelId: /^\d{6,20}$/.test(settings?.metaPixelId || '') ? settings.metaPixelId : '',
    googleAnalyticsId: /^G-[A-Z0-9]{4,16}$/i.test(settings?.googleAnalyticsId || '') ? settings.googleAnalyticsId : '',
  };
  if (getConsent() === 'accepted') loadTrackers();
}

function whenIdle(fn) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 3000 });
  else setTimeout(fn, 1500);
}

function loadTrackers() {
  if (isAdmin() || getConsent() !== 'accepted') return;
  whenIdle(() => {
    if (ids.metaPixelId && !loaded.meta) {
      loaded.meta = true;
      /* Meta Pixel base code (official snippet, unminified) */
      const f = window;
      if (!f.fbq) {
        const n = (f.fbq = function fbq(...args) {
          if (n.callMethod) n.callMethod(...args);
          else n.queue.push(args);
        });
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);
      }
      window.fbq('init', ids.metaPixelId);
      window.fbq('track', 'PageView');
    }
    if (ids.googleAnalyticsId && !loaded.ga) {
      loaded.ga = true;
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.googleAnalyticsId)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
      };
      window.gtag('js', new Date());
      window.gtag('config', ids.googleAnalyticsId, { send_page_view: true });
    }
  });
}

let lastPath = '';
export function trackPageView(path) {
  if (isAdmin() || path === lastPath) return;
  const first = !lastPath;
  lastPath = path;
  if (first) return; // the first PageView is sent by the loader itself
  if (window.fbq && loaded.meta) window.fbq('track', 'PageView');
  if (window.gtag && loaded.ga) window.gtag('event', 'page_view', { page_path: path });
}

const GA_NAMES = { ViewContent: 'view_item', Lead: 'generate_lead', Contact: 'contact' };

/** event: 'ViewContent' | 'Lead' | 'Contact' */
export function track(event, params = {}) {
  if (isAdmin()) return;
  try {
    if (window.fbq && loaded.meta) window.fbq('track', event, params);
    if (window.gtag && loaded.ga) window.gtag('event', GA_NAMES[event] || event, params);
  } catch {
    /* tracking must never break the page */
  }
}
