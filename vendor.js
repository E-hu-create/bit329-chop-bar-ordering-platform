// S2 + S9: the vendor marks meals sold out and adds, edits and removes meals.
const list = document.getElementById('vendor');
const msg = document.getElementById('vendor-msg');
const form = document.getElementById('add-meal');
const saveItems = items => localStorage.setItem('menuItems', JSON.stringify(items));
const toPrice = n => Math.round(n * 100) / 100;
const say = (text, isError) => { msg.textContent = text; msg.className = isError ? 'error' : 'ok'; };

function draw() {
  list.innerHTML = withSoldOut(readItems(), readSoldOut()).map(m => `
    <li data-id="${esc(m.id)}">
      <span class="name">${esc(m.name)}</span>
      <label class="price-edit">GH₵ <input type="number" step="0.5" value="${esc(m.price)}" aria-label="Price of ${esc(m.name)} in cedis"></label>
      <button data-act="price">Save price</button>
      <button data-act="sold" aria-pressed="${m.soldOut}">${m.soldOut ? 'Sold out' : 'Available'}</button>
      <button data-act="remove" class="remove" aria-label="Remove ${esc(m.name)}">Remove</button>
    </li>`).join('');
}

list.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const id = b.closest('li').dataset.id, items = readItems(), meal = items.find(m => m.id === id);
  if (b.dataset.act === 'sold') {
    const soldOut = b.getAttribute('aria-pressed') !== 'true';
    localStorage.setItem('soldOut', JSON.stringify({ ...readSoldOut(), [id]: soldOut }));
    b.setAttribute('aria-pressed', soldOut);
    b.textContent = soldOut ? 'Sold out' : 'Available';
  } else if (b.dataset.act === 'price') {
    const price = b.closest('li').querySelector('input').valueAsNumber;
    const error = validateMeal({ name: meal.name, price });
    if (error) return say(error, true);
    saveItems(items.map(m => (m.id === id ? { ...m, price: toPrice(price) } : m)));
    say(`Saved: ${meal.name} now costs GH₵ ${toPrice(price).toFixed(2)}.`);
  } else if (b.dataset.act === 'remove') {
    saveItems(items.filter(m => m.id !== id));
    draw();
    say(`Removed ${meal.name} from the menu.`);
    form.querySelector('input').focus(); // the removed row took the focus with it
  }
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = new FormData(form), file = data.get('photo');
  const meal = { name: data.get('name').trim(), price: Number(data.get('price')) };
  // shortcut: photos are stored as data URLs in localStorage (about 5 MB in all), so each one is capped at 300 KB until there is file storage.
  const error = validateMeal(meal) || (!file.size ? 'Choose a photo of the meal.'
    : !file.type.startsWith('image/') ? 'The photo must be an image file.'
    : file.size > 300000 ? 'The photo is too big. Choose one under 300 KB.' : null);
  if (error) return say(error, true);
  const photo = await new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = fail;
    r.readAsDataURL(file);
  });
  const id = `${meal.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
  try {
    saveItems([...readItems(), { id, name: meal.name, price: toPrice(meal.price), photo, soldOut: false }]);
  } catch {
    return say('Could not save: this browser has no room left for more photos. Remove a meal first.', true);
  }
  form.reset();
  draw();
  say(`Added ${meal.name}. Students see it within 10 seconds.`);
});

draw();
