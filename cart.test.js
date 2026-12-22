// Run: node cart.test.js
const assert = require('assert');
const { setQty, addToCart, cartLines, cartTotal } = require('./cart.js');
const items = [{ id: 'a', name: 'A', price: 20 }, { id: 'b', name: 'B', price: 45 }];

assert.deepStrictEqual(addToCart({}, 'a'), { a: 1 }, "tap 'Add': item in cart with quantity 1");
assert.deepStrictEqual(addToCart({ a: 1 }, 'a'), { a: 2 }, "tap 'Add' again: quantity goes up");
assert.deepStrictEqual(setQty({ a: 2 }, 'a', 0), {}, 'quantity 0 removes the line');

const lines = cartLines({ a: 3, b: 1 }, items);
assert.deepStrictEqual(lines.map(l => l.total), [60, 45], 'line total = price x quantity');
assert.strictEqual(cartTotal(lines), 105, 'cart total = sum of line totals');
assert.deepStrictEqual(cartLines({ gone: 2 }, items), [], 'meal no longer on the menu: left out');
assert.strictEqual(cartTotal(cartLines({}, items)), 0, 'empty cart totals 0');
console.log('S3 cart tests passed');
