import { useEffect, useState } from 'react';
import { adminApi } from './AdminApp.jsx';
import { Card, Field, PageTitle, useToast } from './ui.jsx';
import { estimatePrice, formatRange, hasPricing } from '../lib/pricing.js';

/** TODO(client) checklist: every client fact that is still empty. */
function missingItems(s) {
  const showrooms = (s.showrooms || []).filter((r) => r.address);
  const list = [
    [!s.phone, 'Phone number', 'contact'],
    [!s.whatsapp, 'WhatsApp number (WhatsApp buttons are hidden until set)', 'contact'],
    [!s.email, 'Public email', 'contact'],
    [!s.instagram, 'Instagram link', 'contact'],
    [showrooms.length < 2, `Showroom addresses (${showrooms.length} of 2 filled)`, 'showrooms'],
    [!(s.showrooms || []).some((r) => r.hours), 'Opening hours', 'showrooms'],
    [!(s.showrooms || []).some((r) => r.mapsUrl) && !(s.mapsLinks || []).some((m) => m.url), 'Google Maps links', 'showrooms'],
    [!s.warranty, 'Warranty terms (the warranty FAQ stays hidden until filled)', 'delivery'],
    [!hasPricing(s.pricing), 'Pricing table (the estimate shows "Get a quote" until set)', 'pricing'],
    [!s.legalName, 'Registered business name', 'contact'],
    [!s.gstin, 'GST number', 'contact'],
    [!s.notificationEmail, 'Notification email for new leads', 'notifications'],
    [!s.siteUrl, 'Website URL (for sitemap and share links)', 'tracking'],
  ];
  return list.filter(([missing]) => missing).map(([, label, group]) => ({ label, group }));
}

const SECTIONS = [
  ['contact', 'Contact'],
  ['showrooms', 'Showrooms'],
  ['delivery', 'Delivery & lead time'],
  ['pricing', 'Pricing table'],
  ['tracking', 'Tracking'],
  ['notifications', 'Notifications'],
];

export default function SettingsPage() {
  const [s, setS] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    adminApi('/settings')
      .then(setS)
      .catch((e) => toast(e.message, 'error'));
  }, [toast]);

  if (!s) return <p className="text-muted">Loading…</p>;

  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const setP = (path, v) =>
    setS((x) => {
      const pricing = structuredClone(x.pricing || {});
      let o = pricing;
      for (let i = 0; i < path.length - 1; i++) o = o[path[i]] = o[path[i]] || {};
      o[path[path.length - 1]] = v;
      return { ...x, pricing };
    });
  const num = (v) => (v === '' ? 0 : Number(v));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const p = s.pricing || {};
    const body = {
      brandName: s.brandName,
      tagline: s.tagline,
      phone: s.phone,
      whatsapp: s.whatsapp,
      email: s.email,
      instagram: s.instagram,
      facebook: s.facebook,
      mapsLinks: (s.mapsLinks || []).filter((m) => m.url || m.label),
      showrooms: (s.showrooms || []).filter((r) => r.name || r.address || r.mapsUrl || r.hours || r.phone),
      factoryNote: s.factoryNote,
      deliveryLine: s.deliveryLine,
      leadTimeLine: s.leadTimeLine,
      warranty: s.warranty,
      priorityRadius: s.priorityRadius,
      legalName: s.legalName,
      gstin: s.gstin,
      pricing: {
        seatBase: { 1: num(p.seatBase?.[1]), 2: num(p.seatBase?.[2]), 3: num(p.seatBase?.[3]), 4: num(p.seatBase?.[4]) },
        lShapeAdd: num(p.lShapeAdd),
        uShapeAdd: num(p.uShapeAdd),
        armAdd: { round: num(p.armAdd?.round), track: num(p.armAdd?.track) },
        legAdd: { wood: num(p.legAdd?.wood), black: num(p.legAdd?.black), brass: num(p.legAdd?.brass) },
        rangeLowPct: Number(p.rangeLowPct) || 0.95,
        rangeHighPct: Number(p.rangeHighPct) || 1.1,
        roundTo: Number(p.roundTo) || 500,
      },
      metaPixelId: s.metaPixelId,
      googleAnalyticsId: s.googleAnalyticsId,
      notificationEmail: s.notificationEmail,
      siteUrl: s.siteUrl,
    };
    try {
      const saved = await adminApi('/settings', { method: 'PUT', body });
      setS(saved);
      try {
        localStorage.removeItem('dj_settings_v1');
      } catch {
        /* ignore */
      }
      toast('Settings saved');
    } catch (err) {
      setErrors(err.fields || {});
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const missing = missingItems(s);
  const text = (k, label, opts = {}) => (
    <Field label={label} id={`s-${k}`} hint={opts.hint} error={errors[k]}>
      {opts.area ? (
        <textarea id={`s-${k}`} className="field" rows={3} value={s[k] || ''} onChange={(e) => set(k, e.target.value)} />
      ) : (
        <input id={`s-${k}`} className="field" type={opts.type || 'text'} inputMode={opts.inputMode} value={s[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder={opts.placeholder} />
      )}
    </Field>
  );
  const money = (path, label) => {
    const v = path.reduce((o, k) => o?.[k], s.pricing) ?? '';
    const id = `p-${path.join('-')}`;
    return (
      <Field label={label} id={id}>
        <input id={id} className="field" inputMode="numeric" value={v === 0 ? '' : v} placeholder="0" onChange={(e) => setP(path, e.target.value.replace(/\D/g, ''))} />
      </Field>
    );
  };
  const sample = hasPricing(s.pricing) ? estimatePrice(s.pricing, { seats: 3, shape: 'straight', arms: 'round', legs: 'wood' }, 1) : null;

  return (
    <form onSubmit={save} noValidate>
      <PageTitle
        actions={
          <button type="submit" className="btn btn-sm btn-cobalt" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        }
      >
        Settings
      </PageTitle>

      {missing.length > 0 && (
        <Card className="mb-6 !border-butter !bg-[#fff8de]">
          <h2 className="text-lg font-bold">Missing client info ({missing.length})</h2>
          <p className="text-sm text-muted">Anything empty is hidden on the website. Fill these in when ready.</p>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2">
            {missing.map((m) => (
              <li key={m.label}>
                <a href={`#sec-${m.group}`} className="flex items-start gap-2 text-sm hover:underline">
                  <span aria-hidden="true">☐</span>
                  {m.label}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <nav aria-label="Settings sections" className="mb-6 flex flex-wrap gap-2">
        {SECTIONS.map(([id, l]) => (
          <a key={id} href={`#sec-${id}`} className="chip hover:bg-white">
            {l}
          </a>
        ))}
      </nav>

      <div className="grid gap-6">
        <Card>
          <h2 id="sec-contact" className="mb-4 scroll-mt-6 text-xl font-bold">
            Contact
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('brandName', 'Brand name')}
            {text('tagline', 'Tagline')}
            {text('phone', 'Phone', { type: 'tel', placeholder: '+91 98xxxxxxxx' })}
            {text('whatsapp', 'WhatsApp number', { inputMode: 'numeric', hint: 'Digits with country code, e.g. 9198xxxxxxxx', placeholder: '9198xxxxxxxx' })}
            {text('email', 'Public email', { type: 'email' })}
            {text('instagram', 'Instagram URL', { placeholder: 'https://instagram.com/…' })}
            {text('facebook', 'Facebook URL', { placeholder: 'https://facebook.com/…' })}
            {text('legalName', 'Registered business name')}
            {text('gstin', 'GSTIN')}
          </div>
        </Card>

        <Card>
          <h2 id="sec-showrooms" className="mb-4 scroll-mt-6 text-xl font-bold">
            Showrooms
          </h2>
          <div className="grid gap-4">
            {(s.showrooms || []).map((r, i) => (
              <fieldset key={i} className="grid gap-3 rounded-2xl border-2 border-line p-4 sm:grid-cols-2">
                <legend className="px-1 font-semibold">Showroom {i + 1}</legend>
                {[
                  ['name', 'Name'],
                  ['address', 'Address'],
                  ['hours', 'Opening hours'],
                  ['phone', 'Phone'],
                  ['mapsUrl', 'Google Maps link'],
                ].map(([k, l]) => (
                  <Field key={k} label={l} id={`sr-${i}-${k}`} error={errors[`showrooms.${i}.${k}`]}>
                    <input
                      id={`sr-${i}-${k}`}
                      className="field"
                      value={r[k] || ''}
                      onChange={(e) => set('showrooms', s.showrooms.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))}
                    />
                  </Field>
                ))}
                <button type="button" className="justify-self-start self-end text-sm font-semibold text-danger" onClick={() => set('showrooms', s.showrooms.filter((_, j) => j !== i))}>
                  Remove showroom
                </button>
              </fieldset>
            ))}
            {(s.showrooms || []).length < 6 && (
              <button type="button" className="btn btn-sm btn-paper justify-self-start border-2 border-line" onClick={() => set('showrooms', [...(s.showrooms || []), { name: '', address: '', mapsUrl: '', hours: '', phone: '' }])}>
                + Add showroom
              </button>
            )}
            <h3 className="mt-2 font-bold">Extra map links</h3>
            {(s.mapsLinks || []).map((m, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                <input aria-label="Label" className="field" placeholder="Factory" value={m.label} onChange={(e) => set('mapsLinks', s.mapsLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="URL" className="field" placeholder="https://maps.google.com/…" value={m.url} onChange={(e) => set('mapsLinks', s.mapsLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                <button type="button" className="px-2 font-semibold text-danger" onClick={() => set('mapsLinks', s.mapsLinks.filter((_, j) => j !== i))} aria-label="Remove link">
                  ✕
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-paper justify-self-start border-2 border-line" onClick={() => set('mapsLinks', [...(s.mapsLinks || []), { label: '', url: '' }])}>
              + Add map link
            </button>
          </div>
        </Card>

        <Card>
          <h2 id="sec-delivery" className="mb-4 scroll-mt-6 text-xl font-bold">
            Delivery &amp; lead time
          </h2>
          <div className="grid gap-4">
            {text('deliveryLine', 'Delivery line', { hint: 'Never promise free delivery unless it is true.' })}
            {text('priorityRadius', 'Priority area line')}
            {text('leadTimeLine', 'Lead time line')}
            {text('factoryNote', 'Factory note')}
            {text('warranty', 'Warranty (leave empty to hide)', { area: true })}
          </div>
        </Card>

        <Card>
          <h2 id="sec-pricing" className="mb-1 scroll-mt-6 text-xl font-bold">
            Pricing table
          </h2>
          <p className="mb-4 text-sm text-muted">Used for the live estimate in the sofa planner. Leave seat prices empty to show &ldquo;Get a quote&rdquo; instead.</p>
          <div className="grid gap-4 sm:grid-cols-4">
            {money(['seatBase', '1'], '1 seat ₹')}
            {money(['seatBase', '2'], '2 seats ₹')}
            {money(['seatBase', '3'], '3 seats ₹')}
            {money(['seatBase', '4'], '4 seats ₹')}
            {money(['lShapeAdd'], 'L-shape add ₹')}
            {money(['uShapeAdd'], 'U-shape add ₹')}
            {money(['armAdd', 'round'], 'Round arms add ₹')}
            {money(['armAdd', 'track'], 'Track arms add ₹')}
            {money(['legAdd', 'wood'], 'Wood legs add ₹')}
            {money(['legAdd', 'black'], 'Black legs add ₹')}
            {money(['legAdd', 'brass'], 'Brass legs add ₹')}
            <Field label="Round to ₹" id="p-round">
              <input id="p-round" className="field" inputMode="numeric" value={s.pricing?.roundTo ?? 500} onChange={(e) => setP(['roundTo'], e.target.value.replace(/\D/g, ''))} />
            </Field>
            <Field label="Range low (×)" id="p-low" hint="e.g. 0.95">
              <input id="p-low" className="field" inputMode="decimal" value={s.pricing?.rangeLowPct ?? 0.95} onChange={(e) => setP(['rangeLowPct'], e.target.value.replace(/[^\d.]/g, ''))} />
            </Field>
            <Field label="Range high (×)" id="p-high" hint="e.g. 1.10">
              <input id="p-high" className="field" inputMode="decimal" value={s.pricing?.rangeHighPct ?? 1.1} onChange={(e) => setP(['rangeHighPct'], e.target.value.replace(/[^\d.]/g, ''))} />
            </Field>
          </div>
          {sample && <p className="mt-4 rounded-2xl bg-cream p-3 text-sm">Example: 3-seat straight, round arms, wood legs, fabric × 1 → {formatRange(sample)}</p>}
        </Card>

        <Card>
          <h2 id="sec-tracking" className="mb-4 scroll-mt-6 text-xl font-bold">
            Tracking &amp; site
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('metaPixelId', 'Meta Pixel ID', { inputMode: 'numeric', hint: 'Loads only after the visitor accepts cookies' })}
            {text('googleAnalyticsId', 'Google Analytics 4 ID', { placeholder: 'G-XXXXXXX' })}
            {text('siteUrl', 'Website URL', { placeholder: 'https://yourdomain.in', hint: 'Used in the sitemap and canonical links' })}
          </div>
        </Card>

        <Card>
          <h2 id="sec-notifications" className="mb-4 scroll-mt-6 text-xl font-bold">
            Notifications
          </h2>
          {text('notificationEmail', 'Send new-lead emails to', { type: 'email', hint: 'Private. Needs RESEND_API_KEY on the server.' })}
        </Card>
      </div>

      <div className="sticky bottom-4 mt-6 flex justify-end">
        <button type="submit" className="btn btn-cobalt shadow-lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}
