/**
 * Mirror of server/src/lib/pricing.js — keep both identical in behaviour.
 * Pricing values come from /api/settings/public (owner sets them in admin). Never hardcode prices.
 */
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function roundToStep(value, step) {
  const s = num(step) || 1;
  return Math.round(value / s) * s;
}

export function hasPricing(pricing) {
  const sb = pricing?.seatBase || {};
  return [1, 2, 3, 4].some((k) => num(sb[k] ?? sb[String(k)]) > 0);
}

export function estimatePrice(pricing, config, priceFactor = 1) {
  if (!pricing || !config) return null;
  const seats = Math.min(4, Math.max(1, Math.round(Number(config.seats) || 0)));
  const sb = pricing.seatBase || {};
  const seatBase = num(sb[seats] ?? sb[String(seats)]);
  if (!seatBase) return null;

  const shapeAdd =
    config.shape === 'lshape' ? num(pricing.lShapeAdd) : config.shape === 'ushape' ? num(pricing.uShapeAdd) : 0;
  const armAdd = num(pricing.armAdd?.[config.arms]);
  const legAdd = num(pricing.legAdd?.[config.legs]);
  const base = seatBase + shapeAdd + armAdd + legAdd;
  const factor = num(priceFactor) || 1;
  const mid = base * factor;
  const lowPct = num(pricing.rangeLowPct) || 0.95;
  const highPct = num(pricing.rangeHighPct) || 1.1;
  const step = num(pricing.roundTo) || 500;
  const low = roundToStep(mid * lowPct, step);
  const high = roundToStep(mid * highPct, step);
  return { low: Math.min(low, high), high: Math.max(low, high), mid };
}

export function formatINR(n) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export function formatRange(r) {
  return r ? `${formatINR(r.low)} – ${formatINR(r.high)}` : '';
}

export const ESTIMATE_NOTE = 'Estimate. Final price confirmed by our team.';
