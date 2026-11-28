import { api, apiBase } from './api.js';
import { getAttribution } from './attribution.js';
import { track } from './tracking.js';

/** Client-side copy of the server phone rule (server re-validates). */
export function normalizePhone(input) {
  let d = String(input || '').replace(/[\s\-().]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 13 && d.startsWith('091')) d = d.slice(3);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

export function validateLead({ name, phone, email }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Please enter your name';
  if (!normalizePhone(phone)) errors.phone = 'Please enter a valid 10-digit mobile number';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'Please enter a valid email';
  return errors;
}

/** Builds the POST /api/leads body from form values + enquiry context + attribution. */
export function buildLeadPayload(values, ctx = {}, channel = 'callback') {
  const attr = getAttribution();
  const body = {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: (values.email || '').trim(),
    message: (values.message || '').trim(),
    website: values.website || '', // honeypot
    channel,
    type: ctx.config ? 'custom' : ctx.productId ? 'product' : 'general',
    sourcePage: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '',
    ...attr,
  };
  if (ctx.productId) body.productId = ctx.productId;
  if (ctx.productName) body.productName = ctx.productName;
  if (ctx.config) {
    const c = ctx.config;
    body.customConfig = {
      seats: c.seats,
      shape: c.shape,
      arms: c.arms,
      legs: c.legs,
      ...(ctx.fabric?.name ? { fabricName: ctx.fabric.name } : {}),
      ...(ctx.fabric?.hex ? { fabricHex: ctx.fabric.hex } : {}),
      ...(ctx.fabric?.material ? { material: ctx.fabric.material } : {}),
      ...(c.widthCm ? { widthCm: Number(c.widthCm) } : {}),
      ...(ctx.estimate ? { estimateMin: ctx.estimate.low, estimateMax: ctx.estimate.high } : {}),
      ...(c.roomNote ? { roomNote: String(c.roomNote).slice(0, 500) } : {}),
    };
  } else if (ctx.fabric?.name && ctx.productId) {
    body.message = [body.message, `Fabric: ${ctx.fabric.name}`].filter(Boolean).join('\n');
  }
  return body;
}

export async function submitLead(values, ctx, channel = 'callback') {
  const body = buildLeadPayload(values, ctx, channel);
  const res = await api('/leads', { method: 'POST', body, critical: false });
  track('Lead', { content_name: ctx?.productName || (ctx?.config ? 'Custom sofa' : 'Enquiry') });
  return res;
}

/**
 * Fire-and-forget save before opening WhatsApp (keepalive survives the page switching to the app).
 */
export function saveLeadInBackground(values, ctx) {
  const body = buildLeadPayload(values, ctx, 'whatsapp');
  try {
    fetch(`${apiBase}/leads`, {
      method: 'POST',
      keepalive: true,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
  track('Lead', { content_name: ctx?.productName || (ctx?.config ? 'Custom sofa' : 'Enquiry') });
  track('Contact', { method: 'whatsapp' });
}
