// S3: the cart is { mealId: quantity }. Quantities of 0 or less remove the line.
function setQty(cart, id, qty) {
  const next = { ...cart };
  if (qty > 0) next[id] = qty; else delete next[id];
  return next;
}
const addToCart = (cart, id) => setQty(cart, id, (cart[id] || 0) + 1);

// Lines in menu order, priced from today's menu; meals no longer on the menu are left out.
function cartLines(cart, items) {
  return (items || []).filter(m => cart[m.id]).map(m => ({ ...m, qty: cart[m.id], total: m.price * cart[m.id] }));
}
const cartTotal = lines => lines.reduce((sum, l) => sum + l.total, 0);

// S9: lines whose price changed since the student added them ({ mealId: price when added }).
const priceChanges = (lines, seen) =>
  lines.filter(l => l.id in seen && seen[l.id] !== l.price).map(l => ({ name: l.name, from: seen[l.id], to: l.price }));

if (typeof module !== 'undefined') module.exports = { setQty, addToCart, cartLines, cartTotal, priceChanges };
else {
  // shortcut: the cart lives in this browser's localStorage, like S2's sold-out state; move it to the API with S4.
  let cart = JSON.parse(localStorage.getItem('cart') || '{}');
  const money = n => `GH₵ ${n.toFixed(2)}`;
  const el = document.getElementById('cart');
  const readSeen = () => JSON.parse(localStorage.getItem('cartPrices') || '{}');

  let removedNotice = false;
  function drawCart() {
    // A meal the vendor removed (S9) cannot be shown or ordered, so drop it instead of blocking checkout.
    const onMenu = new Set((menuToday() || []).map(m => m.id));
    const gone = Object.keys(cart).filter(id => !onMenu.has(id));
    if (gone.length) { removedNotice = true; return save(Object.fromEntries(Object.entries(cart).filter(([id]) => onMenu.has(id)))); }
    const lines = cartLines(cart, menuToday());
    const changes = priceChanges(lines, readSeen());
    const showRemoved = removedNotice; // shown once, on the redraw right after the removal
    removedNotice = false;
    el.innerHTML = `<h2>Your cart</h2>
      ${showRemoved ?'<p class="notice" role="status">A meal in your cart was taken off the menu, so it was removed.</p>' : ''}
      ${changes.map(c =>`<p class="notice" role="status">The price of ${esc(c.name)} changed from ${money(c.from)} to ${money(c.to)}. Checkout uses the new price.</p>`).join('')}
      ${lines.length ? `<ul>${lines.map(l => `
        <li><span class="name">${esc(l.name)}</span>
          <span class="qty">
            <button data-qty="${esc(l.id)}" data-step="-1" aria-label="One less ${esc(l.name)}">−</button>
            <output aria-label="Quantity of ${esc(l.name)}">${l.qty}</output>
            <button data-qty="${esc(l.id)}" data-step="1" aria-label="One more ${esc(l.name)}">+</button>
          </span>
          <span class="line-total">${money(l.total)}</span></li>`).join('')}</ul>`
        : '<p>Your cart is empty.</p>'}
      <p class="total">Total: <strong>${money(cartTotal(lines))}</strong></p>
      <button id="checkout" ${lines.length ? '' : 'disabled'}>Checkout</button>`;
  }
  function save(next, focusSel) {
    cart = next;
    localStorage.setItem('cart', JSON.stringify(cart));
    // Remember the price each meal had when added, and forget meals that left the cart.
    const seen = readSeen(), keep = {};
    for (const m of menuToday() || []) if (cart[m.id]) keep[m.id] = m.id in seen ? seen[m.id] : m.price;
    localStorage.setItem('cartPrices', JSON.stringify(keep));
    drawCart();
    // Redrawing replaces the buttons; put focus back so keyboard users keep their place.
    if (focusSel) (el.querySelector(focusSel) || el.querySelector('#checkout')).focus();
  }

  document.getElementById('menu').addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (b && !b.disabled) save(addToCart(cart, b.dataset.id));
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-qty]');
    if (b) save(setQty(cart, b.dataset.qty, (cart[b.dataset.qty] || 0) + Number(b.dataset.step)),
      `button[data-qty="${b.dataset.qty}"][data-step="${b.dataset.step}"]`);
  });
  // S4 empties the cart after an order is placed.
  addEventListener('cart-changed', () => { save(JSON.parse(localStorage.getItem('cart') || '{}')); });
  addEventListener('menu-changed', drawCart);
  drawCart();
}
