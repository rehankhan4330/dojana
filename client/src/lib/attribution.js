/**
 * Ad attribution: captured on first load, kept 30 days in localStorage (and the session copy
 * in sessionStorage). A new tagged link (utm_* / fbclid / gclid) overwrites the old one.
 * Attached to every lead.
 */
const KEY = 'dj_attr';
const TTL = 30 * 24 * 60 * 60 * 1000;
const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];

function read(storage) {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (v.at && Date.now() - v.at > TTL) {
      storage.removeItem(KEY);
      return null;
    }
    return v;
  } catch {
    return null;
  }
}

function write(v) {
  const s = JSON.stringify(v);
  try {
    localStorage.setItem(KEY, s);
  } catch {
    /* private mode */
  }
  try {
    sessionStorage.setItem(KEY, s);
  } catch {
    /* ignore */
  }
}

const clip = (s, n) => String(s || '').slice(0, n);

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const found = {};
  for (const p of PARAMS) {
    const v = url.searchParams.get(p);
    if (v) found[p] = clip(v, 200);
  }
  const tagged = Object.keys(found).length > 0;
  const existing = read(sessionStorage) || read(localStorage);
  if (existing && !tagged) return;

  let referrer = '';
  try {
    if (document.referrer && new URL(document.referrer).host !== window.location.host) referrer = clip(document.referrer, 500);
  } catch {
    /* ignore */
  }
  write({
    ...found,
    referrer,
    landingPage: clip(url.pathname + url.search, 500),
    at: Date.now(),
  });
}

export function getAttribution() {
  const v = (typeof window !== 'undefined' && (read(sessionStorage) || read(localStorage))) || {};
  return {
    utm: {
      source: v.utm_source || '',
      medium: v.utm_medium || '',
      campaign: v.utm_campaign || '',
      term: v.utm_term || '',
      content: v.utm_content || '',
    },
    fbclid: v.fbclid || '',
    gclid: v.gclid || '',
    referrer: v.referrer || '',
    landingPage: v.landingPage || '',
  };
}
