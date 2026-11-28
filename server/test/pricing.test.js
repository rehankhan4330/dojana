import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimatePrice, hasPricing, roundToStep, formatINR } from '../src/lib/pricing.js';

const pricing = {
  seatBase: { 1: 18000, 2: 32000, 3: 42000, 4: 52000 },
  lShapeAdd: 18000,
  uShapeAdd: 32000,
  armAdd: { round: 2000, track: 0 },
  legAdd: { wood: 0, black: 1000, brass: 3500 },
  rangeLowPct: 0.95,
  rangeHighPct: 1.1,
  roundTo: 500,
};

test('straight 3-seater, round arms, wood legs, factor 1', () => {
  const r = estimatePrice(pricing, { seats: 3, shape: 'straight', arms: 'round', legs: 'wood' }, 1);
  // base 44000 -> 41800 -> 42000 ; 48400 -> 48500
  assert.deepEqual([r.low, r.high], [42000, 48500]);
});

test('L-shape adds lShapeAdd and fabric factor applies', () => {
  const r = estimatePrice(pricing, { seats: 3, shape: 'lshape', arms: 'track', legs: 'brass' }, 1.1);
  // base 42000+18000+0+3500 = 63500 ; mid 69850 ; low 66357.5 -> 66500 ; high 76835 -> 77000
  assert.deepEqual([r.low, r.high], [66500, 77000]);
});

test('U-shape uses uShapeAdd', () => {
  const r = estimatePrice(pricing, { seats: 4, shape: 'ushape', arms: 'track', legs: 'black' }, 1);
  // 52000+32000+1000 = 85000 ; 80750 -> 81000 (80750/500=161.5 -> 162) ; 93500
  assert.deepEqual([r.low, r.high], [81000, 93500]);
});

test('returns null when seat base is empty or zero', () => {
  assert.equal(estimatePrice({ ...pricing, seatBase: { 1: 0, 2: 0, 3: 0, 4: 0 } }, { seats: 2 }, 1), null);
  assert.equal(estimatePrice({ ...pricing, seatBase: {} }, { seats: 2 }, 1), null);
  assert.equal(estimatePrice(null, { seats: 2 }, 1), null);
  assert.equal(hasPricing({ seatBase: { 1: 0 } }), false);
  assert.equal(hasPricing(pricing), true);
});

test('string keys (from JSON) work the same', () => {
  const p = JSON.parse(JSON.stringify(pricing));
  const r = estimatePrice(p, { seats: '2', shape: 'straight', arms: 'track', legs: 'wood' }, 1);
  assert.deepEqual([r.low, r.high], [30500, 35000]);
});

test('seats are clamped to 1..4 and bad factor falls back to 1', () => {
  const r = estimatePrice(pricing, { seats: 9, shape: 'straight', arms: 'track', legs: 'wood' }, 0);
  assert.equal(r.mid, 52000);
});

test('rounding and INR formatting', () => {
  assert.equal(roundToStep(1249, 500), 1000);
  assert.equal(roundToStep(1250, 500), 1500);
  assert.equal(formatINR(125000), '₹1,25,000');
});
