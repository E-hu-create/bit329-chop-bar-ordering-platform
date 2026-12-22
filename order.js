// S4: place an order for a 15-minute pickup slot.
const SLOT_MIN = 15;
// shortcut: one fixed limit for every slot; make it a vendor setting once vendors have settings (S9).
const MAX_PER_SLOT = 3;
const cartFns = typeof module !== 'undefined' ? require('./cart.js') : { cartLines, cartTotal };
const pad = (n, w = 2) => String(n).padStart(w, '0');

// Today's slots, the first at least 15 minutes from now (time to cook), none past midnight.
function pickupSlots(now, count = 8) {
  const first = Math.ceil((now.getHours() * 60 + now.getMinutes() + SLOT_MIN) / SLOT_MIN) * SLOT_MIN;
  const slots = [];
  for (let m = first; m < 24 * 60 && slots.length < count; m += SLOT_MIN) slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return slots;
}

const slotFull = (orders, day, slot, max = MAX_PER_SLOT) =>
  orders.filter(o => o.day === day && o.slot === slot).length >= max;

// Returns { order } or { error }. `items` is today's menu with sold-out toggles applied, read at confirm time.
function placeOrder({ cart, items, orders, day, slot, max = MAX_PER_SLOT }) {
  const ids = Object.keys(cart);
  if (!ids.length) return { error: 'Your cart is empty.' };
  const unavailable = ids.filter(id => !(items || []).some(m => m.id === id && !m.soldOut));
  if (unavailable.length) {
    const names = unavailable.map(id => ((items || []).find(m => m.id === id) || { name: id }).name);
    return { error: `Sorry, ${names.join(' and ')} ${names.length > 1 ? 'are' : 'is'} no longer available. Remove it from your cart to place the order.`, unavailable };
  }
  if (!slot) return { error: 'Choose a pickup time.' };
  if (slotFull(orders, day, slot, max)) return { error: `The ${slot} slot just filled up. Choose another time.` };
  const lines = cartFns.cartLines(cart, items);
  // Orders are never deleted, so the count for the day gives a unique, readable number.
  const number = `CB-${day.replace(/-/g, '')}-${pad(orders.filter(o => o.day === day).length + 1, 3)}`;
  return { order: { number, day, slot, status: 'Received',
    lines: lines.map(({ id, name, price, qty }) => ({ id, name, price, qty })), total: cartFns.cartTotal(lines) } };
}

if (typeof module !== 'undefined') module.exports = { pickupSlots, slotFull, placeOrder };
else {
  // shortcut: orders live in this browser's localStorage, so slot limits only count orders made here; move to the API with the backend.
  const readOrders = () => JSON.parse(localStorage.getItem('orders') || '[]');
  const today = () => new Date().toLocaleDateString('en-CA');
  const box = document.getElementById('checkout-box');

  document.getElementById('cart').addEventListener('click', e => {
    if (e.target.id !== 'checkout') return;
    const orders = readOrders();
    const slots = pickupSlots(new Date());
    box.innerHTML = `<h2>Choose a pickup time</h2>
      ${slots.length ? `<fieldset><legend>15-minute slots today</legend>
        ${slots.map(s => {
          const full = slotFull(orders, today(), s);
          return `<label class="slot${full ? ' full' : ''}"><input type="radio" name="slot" value="${s}"${full ? ' disabled' : ''}> ${s}${full ? ' — full' : ''}</label>`;
        }).join('')}</fieldset>
        <button id="confirm">Confirm order</button>` : '<p>No pickup times left today.</p>'}
      <p id="order-msg" role="alert"></p>`;
    box.hidden = false;
    (box.querySelector('input:not(:disabled)') || box).focus();
  });

  box.addEventListener('click', e => {
    if (e.target.id !== 'confirm') return;
    const orders = readOrders();
    const r = placeOrder({
      cart: JSON.parse(localStorage.getItem('cart') || '{}'),
      items: menuToday(), // current prices (S9) and sold-out toggles (S2)
      orders, day: today(),
      slot: (box.querySelector('input[name=slot]:checked') || {}).value,
    });
    if (r.error) { box.querySelector('#order-msg').textContent = r.error; return; }
    localStorage.setItem('orders', JSON.stringify([...orders, r.order]));
    localStorage.setItem('cart', '{}');
    dispatchEvent(new Event('cart-changed'));
    box.innerHTML = `<h2>Order placed</h2>
      <p role="status">Your order number is <strong>${esc(r.order.number)}</strong>. Pick it up at ${esc(r.order.slot)}.</p>`;
    box.focus();
  });
}
