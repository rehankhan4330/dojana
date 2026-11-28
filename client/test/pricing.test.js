import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as client from '../src/lib/pricing.js';
import * as server from '../../server/src/lib/pricing.js';
import { sofaWidthCm } from '../src/three/config.js';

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

test('client estimate mirrors the server for every combination', () => {
  for (const seats of [1, 2, 3, 4])
    for (const shape of ['straight', 'lshape', 'ushape'])
      for (const arms of ['round', 'track'])
        for (const legs of ['wood', 'black', 'brass'])
          for (const f of [1, 1.05, 1.1, 1.45]) {
            const cfg = { seats, shape, arms, legs };
            assert.deepEqual(client.estimatePrice(pricing, cfg, f), server.estimatePrice(pricing, cfg, f));
          }
});

test('no pricing → null (UI shows "Get a quote")', () => {
  assert.equal(client.estimatePrice({ seatBase: {} }, { seats: 3 }), null);
  assert.equal(client.hasPricing({ seatBase: { 1: 0, 2: 0 } }), false);
});

test('range formatting uses Indian grouping', () => {
  assert.equal(client.formatRange({ low: 120000, high: 139500 }), '₹1,20,000 – ₹1,39,500');
});

test('width formula', () => {
  assert.equal(sofaWidthCm({ seats: 3, shape: 'straight' }), 234);
  assert.equal(sofaWidthCm({ seats: 3, shape: 'lshape' }), 304);
  assert.equal(sofaWidthCm({ seats: 4, shape: 'ushape' }), 442);
  assert.equal(sofaWidthCm({ seats: 1 }), 98);
});
