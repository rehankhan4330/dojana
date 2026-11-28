import { config } from '../config.js';
import { escapeHtml } from './sanitize.js';
import { digitsOnly } from './phone.js';

/**
 * Sends the "new lead" email through Resend (plain fetch, no SDK).
 * Never throws: an email failure must not fail the lead.
 */
export async function notifyNewLead(lead, settings) {
  const to = settings?.notificationEmail;
  if (!config.resendKey || !to) return { skipped: true };

  const from = config.mailFrom || 'Dojana Studio <onboarding@resend.dev>';
  const brand = settings.brandName || 'Dojana Studio';
  const phoneDigits = digitsOnly(lead.phone);
  const waText = encodeURIComponent(`Hello ${lead.name}, this is ${brand}. Thank you for your enquiry.`);
  const waLink = `https://wa.me/${phoneDigits}?text=${waText}`;
  const telLink = `tel:${lead.phone}`;

  const cfg = lead.customConfig || {};
  const rows = [
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Type', lead.type],
    ['Via', lead.channel],
    ['Product', lead.productName],
    ['Seats', cfg.seats],
    ['Shape', cfg.shape],
    ['Arms', cfg.arms],
    ['Legs', cfg.legs],
    ['Fabric', cfg.fabricName ? `${cfg.fabricName} (${cfg.material || ''})` : ''],
    ['Width (cm)', cfg.widthCm],
    ['Estimate shown', cfg.estimateMin ? `₹${cfg.estimateMin.toLocaleString('en-IN')} – ₹${(cfg.estimateMax || 0).toLocaleString('en-IN')}` : ''],
    ['Room note', cfg.roomNote],
    ['Message', lead.message],
    ['Page', lead.sourcePage],
    ['Source', [lead.utm?.source, lead.utm?.medium, lead.utm?.campaign].filter(Boolean).join(' / ') || (lead.fbclid ? 'Meta ad' : lead.gclid ? 'Google ad' : '')],
  ].filter(([, v]) => v !== undefined && v !== null && v !== '');

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#EDE6D8;padding:24px;color:#0A0F2C">
  <div style="max-width:560px;margin:auto;background:#FBF7EC;border-radius:24px;padding:28px">
    <h2 style="margin:0 0 6px">New enquiry</h2>
    <p style="margin:0 0 20px;color:#4A4F72">${escapeHtml(brand)} website</p>
    <p style="margin:0 0 22px">
      <a href="${escapeHtml(telLink)}" style="display:inline-block;background:#3A55D6;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold;margin-right:8px">Call ${escapeHtml(lead.name)}</a>
      <a href="${escapeHtml(waLink)}" style="display:inline-block;background:#F5DB84;color:#0A0F2C;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">WhatsApp</a>
    </p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 10px 8px 0;color:#4A4F72;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid #E0D7C2">${escapeHtml(String(v))}</td></tr>`
        )
        .join('')}
    </table>
  </div></body></html>`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New enquiry: ${lead.name}${lead.productName ? ` – ${lead.productName}` : lead.type === 'custom' ? ' – custom sofa' : ''}`,
        html,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      console.warn(`[mail] Resend responded ${res.status}`);
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.warn('[mail] Could not send lead email:', err?.name || 'error');
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
