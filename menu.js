// S1: show today's menu. Returns null when the vendor has not published a menu for today.
function todaysMenu(menu, today) {
  return menu && menu.date === today ? menu.items : null;
}

// Menu text will come from vendors (S9), so escape it before putting it in HTML.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function renderMenu(el, items) {
  if (!items) {
    el.innerHTML = '<p class="empty">Menu not yet available. Check back soon.</p>';
    return;
  }
  el.innerHTML = items.map(m => `
    <article class="meal${m.soldOut ? ' sold-out' : ''}">
      <div class="photo" role="img" aria-label="${esc(m.name)}">${esc(m.photo)}</div>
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

if (typeof module !== 'undefined') module.exports = { todaysMenu, withSoldOut };
else if (document.getElementById('menu')) {
  let shown = '';
  // Re-check every 5 s (AC: within 10 s), but only redraw on a change so focus and screen readers are not disturbed.
  const refresh = () => {
    const items = withSoldOut(todaysMenu(MENU, new Date().toLocaleDateString('en-CA')), readSoldOut());
    if (JSON.stringify(items) !== shown) { shown = JSON.stringify(items); renderMenu(document.getElementById('menu'), items); }
  };
  refresh();
  setInterval(refresh, 5000);
  addEventListener('storage', refresh);
}
