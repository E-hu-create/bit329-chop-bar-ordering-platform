// Run: node order.test.js
const assert = require('assert');
const { pickupSlots, slotFull, placeOrder } = require('./order.js');

// Slots: first one at least 15 minutes away, on a 15-minute boundary, never past midnight.
assert.deepStrictEqual(pickupSlots(new Date(2026, 11, 22, 12, 0), 3), ['12:15', '12:30', '12:45'], 'on the hour: next slot 15 min later');
assert.deepStrictEqual(pickupSlots(new Date(2026, 11, 22, 12, 7), 2), ['12:30', '12:45'], 'between slots: round up past 15 min');
assert.deepStrictEqual(pickupSlots(new Date(2026, 11, 22, 23, 40)), [], 'too late: no slots left today');

const day = '2026-12-22';
const items = [{ id: 'a', name: 'Waakye', price: 20, soldOut: false }, { id: 'b', name: 'Banku', price: 45, soldOut: true }];
const full = [1, 2, 3].map(() => ({ day, slot: '12:30' }));

assert.strictEqual(slotFull(full, day, '12:30'), true, "slot with the vendor's maximum orders is full");
assert.strictEqual(slotFull(full, day, '12:45'), false, 'other slot still open');
assert.strictEqual(slotFull(full, '2026-12-23', '12:30'), false, "yesterday's orders do not fill today's slot");

const ok = placeOrder({ cart: { a: 2 }, items, orders: [{ day }], day, slot: '12:45' });
assert.deepStrictEqual(ok.order, { number: 'CB-20261222-002', day, slot: '12:45', status: 'Received',
  lines: [{ id: 'a', name: 'Waakye', price: 20, qty: 2 }], total: 40 }, 'cart + slot: order with a unique number');

const sold = placeOrder({ cart: { a: 1, b: 1 }, items, orders: [], day, slot: '12:45' });
assert.deepStrictEqual(sold.unavailable, ['b'], 'sold out after adding: order not placed');
assert.match(sold.error, /Banku is no longer available/, 'and the student is told which item');
assert.ok(!sold.order);

assert.match(placeOrder({ cart: { a: 1 }, items, orders: full, day, slot: '12:30' }).error, /filled up/, 'slot filled meanwhile: refused');
assert.match(placeOrder({ cart: { a: 1 }, items, orders: [], day }).error, /Choose a pickup time/, 'no slot chosen: refused');
assert.match(placeOrder({ cart: {}, items, orders: [], day, slot: '12:45' }).error, /empty/, 'empty cart: refused');
console.log('S4 order tests passed');
