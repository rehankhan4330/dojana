import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leadSchema, settingsSchema, productSchema } from '../src/lib/schemas.js';
import { normalizeIndianMobile } from '../src/lib/phone.js';
import { stripMongoKeys } from '../src/lib/sanitize.js';

const ok = (data) => leadSchema.safeParse(data);

test('valid minimal lead', () => {
  const r = ok({ name: 'Asha', phone: '98765 43210' });
  assert.equal(r.success, true);
  assert.equal(r.data.phone, '+919876543210');
  assert.equal(r.data.type, 'general');
  assert.equal(r.data.email, '');
  assert.equal(r.data.website, '');
});

test('phone formats accepted', () => {
  for (const p of ['+91 98765 43210', '919876543210', '09876543210', '98765-43210', '(987) 654 3210']) {
    assert.equal(normalizeIndianMobile(p), '+919876543210', p);
  }
});

test('phone formats rejected', () => {
  for (const p of ['12345', '5876543210', '+1 2025550123', 'abcdefghij', '98765432101', '']) {
    assert.equal(ok({ name: 'Asha', phone: p }).success, false, p);
  }
});

test('name required and length limited', () => {
  assert.equal(ok({ phone: '9876543210' }).success, false);
  assert.equal(ok({ name: 'A', phone: '9876543210' }).success, false);
  assert.equal(ok({ name: 'x'.repeat(81), phone: '9876543210' }).success, false);
  assert.equal(ok({ name: '   Asha   ', phone: '9876543210' }).data.name, 'Asha');
});

test('email optional but validated', () => {
  assert.equal(ok({ name: 'Asha', phone: '9876543210', email: '' }).success, true);
  assert.equal(ok({ name: 'Asha', phone: '9876543210', email: 'not-an-email' }).success, false);
  assert.equal(ok({ name: 'Asha', phone: '9876543210', email: 'A@Example.com' }).data.email, 'a@example.com');
});

test('message length limit', () => {
  assert.equal(ok({ name: 'Asha', phone: '9876543210', message: 'x'.repeat(1001) }).success, false);
});

test('custom config validated', () => {
  const good = ok({
    name: 'Asha',
    phone: '9876543210',
    type: 'custom',
    customConfig: { seats: 3, shape: 'lshape', arms: 'round', legs: 'brass', fabricHex: '#3A55D6', material: 'velvet', widthCm: 304 },
  });
  assert.equal(good.success, true);
  assert.equal(ok({ name: 'Asha', phone: '9876543210', customConfig: { seats: 7 } }).success, false);
  assert.equal(ok({ name: 'Asha', phone: '9876543210', customConfig: { shape: 'round' } }).success, false);
  assert.equal(ok({ name: 'Asha', phone: '9876543210', customConfig: { fabricHex: 'red' } }).success, false);
});

test('honeypot passes through for the route to detect', () => {
  const r = ok({ name: 'Bot', phone: '9876543210', website: 'http://spam' });
  assert.equal(r.success, true);
  assert.equal(r.data.website, 'http://spam');
});

test('unknown keys are stripped (no status/notes injection)', () => {
  const r = ok({ name: 'Asha', phone: '9876543210', status: 'won', notes: ['x'], ip: '1.2.3.4' });
  assert.equal(r.success, true);
  assert.equal('status' in r.data, false);
  assert.equal('notes' in r.data, false);
  assert.equal('ip' in r.data, false);
});

test('bad productId rejected', () => {
  assert.equal(ok({ name: 'Asha', phone: '9876543210', productId: '{"$gt":""}' }).success, false);
});

test('mongo operator keys are stripped', () => {
  const o = stripMongoKeys({ a: { $gt: '' }, 'b.c': 1, d: [{ $where: 'x' }], e: 'ok' });
  assert.deepEqual(o, { a: {}, d: [{}], e: 'ok' });
});

test('settings schema fills nested pricing defaults', () => {
  const r = settingsSchema.safeParse({ brandName: 'Dojana Studio' });
  assert.equal(r.success, true);
  assert.equal(r.data.pricing.rangeLowPct, 0.95);
  assert.equal(r.data.pricing.seatBase[3], 0);
  assert.equal(r.data.whatsapp, '');
});

test('settings whatsapp keeps digits only', () => {
  const r = settingsSchema.safeParse({ brandName: 'X', whatsapp: '+91 98765 43210' });
  assert.equal(r.data.whatsapp, '919876543210');
});

test('product schema defaults model3d', () => {
  const r = productSchema.safeParse({ name: 'Test sofa' });
  assert.equal(r.success, true);
  assert.equal(r.data.model3d.seats, 3);
  assert.equal(r.data.basePrice, null);
});
