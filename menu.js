// S1: show today's menu. Returns null when the vendor has not published a menu for today.
function todaysMenu(menu, today) {
  return menu && menu.date === today ? menu.items : null;
}

// Menu text will come from vendors (S9), so escape it before putting it in HTML.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// S9: vendor photos are image data URLs; demo meals use an emoji. Only data:image/ may become an <img src>.
const photoHtml = p => (String(p).startsWith('data:image/') ? `<img src="${esc(p)}" alt="">` : esc(p));

function renderMenu(el, items) {
  if (!items) {
    el.innerHTML = '<p class="empty">Menu not yet available. Check back soon.</p>';
    return;
  }
  el.innerHTML = items.map(m => `
    <article class="meal${m.soldOut ? ' sold-out' : ''}">
      <div class="photo" role="img" aria-label="${esc(m.name)}">${photoHtml(m.photo)}</div>
      <h2>${esc(m.name)}</h2>
      <p class="price">GH₵ ${Number(m.price).toFixed(2)}</p>
      ${m.soldOut ? '<span class="badge">Sold out</span>' : ''}
      <button ${m.soldOut ? 'disabled' : ''} data-id="${esc(m.id)}">Add</button>
    </article>`).join('');
}

// S2: the vendor's sold-out toggles ({ mealId: true/false }) override the published menu.
function withSoldOut(items, soldOut) {
  return items && items.map(m => (m.id in soldOut ? { ...m, soldOut: soldOut[m.id] } : m));
}

// shortcut: sold-out state lives in this browser's localStorage, so only pages in the same browser see it; move it to the API once the backend exists.
const readSoldOut = () => JSON.parse(localStorage.getItem('soldOut') || '{}');

// S9: the vendor's edited menu replaces the demo items. shortcut: same browser-only storage as S2.
const readItems = () => JSON.parse(localStorage.getItem('menuItems') || 'null') || MENU.items;
// What students see right now: today's menu with the vendor's edits and sold-out toggles.
const menuToday = () => withSoldOut(todaysMenu({ ...MENU, items: readItems() }, new Date().toLocaleDateString('en-CA')), readSoldOut());

// S9: a meal needs a name and a price above 0. Returns the error to show, or null.
function validateMeal({ name, price }) {
  if (!String(name || '').trim()) return 'Enter the meal name.';
  if (!(Number(price) > 0)) return 'Price must be more than GH₵ 0. The price was not saved.';
  return null;
}

if (typeof module !== 'undefined') module.exports = { todaysMenu, withSoldOut, validateMeal };
else if (document.getElementById('menu')) {
  let shown = '';
  // Re-check every 5 s (AC: within 10 s), but only redraw on a change so focus and screen readers are not disturbed.
  const refresh = () => {
    const items = menuToday();
    if (JSON.stringify(items) !== shown) {
      shown = JSON.stringify(items);
      renderMenu(document.getElementById('menu'), items);
      dispatchEvent(new Event('menu-changed')); // the cart re-prices its lines
    }
  };
  refresh();
  setInterval(refresh, 5000);
  addEventListener('storage', refresh);
}
