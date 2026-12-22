// Run: node menu.test.js
const assert = require('assert');
const { todaysMenu, withSoldOut } = require('./menu.js');
const menu = { date: '2026-12-21', items: [{ id: 'a', soldOut: false }, { id: 'b', soldOut: true }] };

assert.deepStrictEqual(todaysMenu(menu, '2026-12-21'), menu.items, "published today: show today's items");
assert.strictEqual(todaysMenu(menu, '2026-12-22'), null, 'menu from another day: not available');
assert.strictEqual(todaysMenu(null, '2026-12-21'), null, 'no menu at all: not available');
console.log('S1 menu tests passed');

assert.deepStrictEqual(withSoldOut(menu.items, { a: true }).map(m => m.soldOut), [true, true], 'vendor marks a meal sold out');
assert.deepStrictEqual(withSoldOut(menu.items, { b: false }).map(m => m.soldOut), [false, false], 'vendor toggles it back: orderable again');
assert.deepStrictEqual(withSoldOut(menu.items, {}), menu.items, 'no toggles: published menu unchanged');
assert.strictEqual(withSoldOut(null, { a: true }), null, 'no menu today: still not available');
console.log('S2 sold-out tests passed');
