import { useSettings } from '../../context/SettingsContext.jsx';

/* global __SITE_URL__ */
const BUILD_SITE_URL = typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : '';

export function useSiteUrl() {
  const s = useSettings();
  return (s.siteUrl || BUILD_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
}

/** Removes empty strings / empty arrays / undefined recursively (no empty fields in JSON-LD). */
export function clean(obj) {
  if (Array.isArray(obj)) {
    const arr = obj.map(clean).filter((v) => v !== undefined);
    return arr.length ? arr : undefined;
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      const c = clean(v);
      if (c !== undefined) out[k] = c;
    }
    return Object.keys(out).length ? out : undefined;
  }
  if (obj === '' || obj === null || obj === undefined) return undefined;
  return obj;
}

export function JsonLd({ data }) {
  const c = clean(data);
  if (!c) return null;
  const json = JSON.stringify(c).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/**
 * Per-route metadata with React 19 native document metadata (hoisted into <head>).
 */
export function Seo({ title, description, path = '', image, noindex = false, type = 'website', jsonLd }) {
  const s = useSettings();
  const site = useSiteUrl();
  const brand = s.brandName || 'Dojana Studio';
  const fullTitle = title ? `${title} | ${brand}` : `${brand} — Sofas made to measure in Bengaluru`;
  const canonical = `${site}${path || (typeof window !== 'undefined' ? window.location.pathname : '/')}`;
  // TODO(client): a share image (logo / showroom photo). Until then only product photos are used.
  const img = image || '';
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={brand} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={canonical} />
      {img && <meta property="og:image" content={img} />}
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content={img ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      {img && <meta name="twitter:image" content={img} />}
      {(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []).map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
    </>
  );
}

export default Seo;
