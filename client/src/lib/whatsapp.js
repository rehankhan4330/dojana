import { formatRange } from './pricing.js';
import { SHAPE_LABELS, ARM_LABELS, LEG_LABELS } from '../three/config.js';

export const digits = (s) => String(s || '').replace(/\D/g, '');

/** wa.me link built ONLY from Settings.whatsapp. Returns '' when no number is set. */
export function waLink(number, text = '') {
  const n = digits(number);
  if (!n) return '';
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function telLink(phone) {
  const p = String(phone || '').replace(/[^\d+]/g, '');
  return p ? `tel:${p}` : '';
}

/** Lines describing the enquiry context (product / configuration). */
export function contextLines(ctx = {}) {
  const lines = [];
  if (ctx.productName) lines.push(`Product: ${ctx.productName}`);
  const c = ctx.config;
  if (c) {
    if (c.seats) lines.push(`Seats: ${c.seats}`);
    if (c.shape) lines.push(`Shape: ${SHAPE_LABELS[c.shape] || c.shape}`);
    if (c.arms) lines.push(`Arms: ${ARM_LABELS[c.arms] || c.arms}`);
    if (c.legs) lines.push(`Legs: ${LEG_LABELS[c.legs] || c.legs}`);
    if (c.widthCm) lines.push(`Width: about ${c.widthCm} cm`);
    if (c.roomNote) lines.push(`Room: ${c.roomNote}`);
  }
  if (ctx.fabric?.name) lines.push(`Fabric: ${ctx.fabric.name}`);
  if (ctx.estimate) lines.push(`Estimate seen: ${formatRange(ctx.estimate)}`);
  return lines;
}

export function buildWaMessage({ brandName = 'Dojana Studio', name = '', message = '', ctx = {} }) {
  const intro = ctx.intent === 'visit' ? `Hi ${brandName}, I'd like to visit the showroom.` : `Hi ${brandName}, I'm interested in a sofa.`;
  return [intro, ...contextLines(ctx), message ? `Note: ${message}` : '', name ? `– ${name}` : '']
    .filter(Boolean)
    .join('\n');
}
