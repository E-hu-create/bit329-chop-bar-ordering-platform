// Run: node menu.test.js
const assert = require('assert');
const { todaysMenu } = require('./menu.js');
const menu = { date: '2026-12-21', items: [{ id: 'a', soldOut: false }, { id: 'b', soldOut: true }] };

assert.deepStrictEqual(todaysMenu(menu, '2026-12-21'), menu.items, "published today: show today's items");
assert.strictEqual(todaysMenu(menu, '2026-12-22'), null, 'menu from another day: not available');
assert.strictEqual(todaysMenu(null, '2026-12-21'), null, 'no menu at all: not available');
console.log('S1 menu tests passed');
