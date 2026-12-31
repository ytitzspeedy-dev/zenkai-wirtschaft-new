// Wirtschaft page markup and the item inventory.
Z.$('pages').insertAdjacentHTML('beforeend', `
<section class="page" data-page="wirtschaft">
  <header class="head" data-kanji="商"><h1>Wirtschaft</h1><p>Bestand, Kasse und Abrechnung an einem Ort.</p></header>
  <div class="plates">
    <label class="panel plate"><span data-k="予">Budget der Wirtschaft</span><input id="eco" type="number" step="any" placeholder="0"><small>Ryo</small></label>
    <label class="panel plate"><span data-k="財">Aktueller Kontostand</span><input id="account" type="number" step="any" placeholder="0"><small>Ryo</small></label>
    <div class="panel plate"><span data-k="差">Differenz</span><b id="diff"></b></div>
  </div>
  <div class="board">
    <section class="panel inventory">
      <div class="panel-head"><h2 data-k="蔵">Gegenstände <small id="count"></small></h2><button type="button" class="main" id="new">＋ Neu</button></div>
      <div class="row"><input id="search" type="search" class="grow" placeholder="Suchen …" aria-label="Gegenstände suchen">
        <button type="button" id="x10" aria-pressed="false">×10</button><button type="button" id="vList">Liste</button><button type="button" id="vInv">Kacheln</button></div>
      <label class="check"><input id="showOff" type="checkbox"> Deaktivierte anzeigen</label>
      <div id="grid"></div>
      <p class="mute"><span class="fine-only">Klick +1 · Shift +10 · Zahl anklicken −1 · Rechtsklick bearbeiten</span><span class="touch-only">Tippen +1 · ×10 für Zehnerschritte · Zahl antippen −1 · ✎ bearbeiten</span></p>
    </section>
  </div>
</section>`);

(() => {
  const { $, el, state } = Z;
  let editing = null, tens = false;
  const cache = new Map(); // tile nodes are reused so hover and ring do not restart on every click

  function add(item, event, sign = 1) {
    const amount = sign * (event.shiftKey || tens ? 10 : 1);
    const source = event.currentTarget.closest('.tile');
    const box = source.getBoundingClientRect();
    const x = event.clientX || box.x + box.width / 2, y = event.clientY || box.y + box.height / 2;
    Z.setQty(item.id, (state.cart[item.id] || 0) + amount);
    if (sign > 0) Z.fly(item, x, y, amount);
  }

  // Tiles tilt towards the cursor and carry a moving highlight.
  function tilt(tile) {
    tile.onpointermove = (e) => {
      if (calm || e.pointerType === 'touch') return;
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.x) / r.width, y = (e.clientY - r.y) / r.height;
      tile.style.setProperty('--rx', `${(.5 - y) * 16}deg`);
      tile.style.setProperty('--ry', `${(x - .5) * 16}deg`);
      tile.style.setProperty('--mx', `${x * 100}%`);
      tile.style.setProperty('--my', `${y * 100}%`);
    };
    tile.onpointerleave = () => tile.removeAttribute('style');
  }

  function build(item) {
    const main = el('button', { type: 'button', className: 'take', disabled: !!item.off },
      Z.pic(item), el('strong', { textContent: item.name }),
      el('em', { textContent: item.price ? Z.ryo(item.price) : 'Preis fehlt' }));
    const edit = el('button', { type: 'button', className: 'edit', textContent: '✎', ariaLabel: `${item.name} bearbeiten` });
    const node = el('article', { className: `tile${item.off ? ' off' : ''}` }, main, edit);
    node.dataset.id = item.id;
    main.onclick = (e) => add(item, e);
    edit.onclick = () => open(item);
    node.oncontextmenu = (e) => { e.preventDefault(); open(item); };
    tilt(node);
    return node;
  }

  function tile(item) {
    const key = JSON.stringify([item.name, item.price, item.icon, item.img, item.off, item.custom]);
    let entry = cache.get(item.id);
    if (!entry || entry.key !== key) cache.set(item.id, entry = { key, node: build(item), qty: 0 });
    const qty = state.cart[item.id] || 0;
    let badge = entry.node.querySelector('.badge');
    if (qty !== entry.qty) {
      badge?.remove();
      if (qty) {
        badge = el('button', { type: 'button', className: 'badge bump', textContent: qty, ariaLabel: `${item.name} verringern` });
        badge.onclick = (e) => add(item, e, -1);
        entry.node.append(badge);
      }
      entry.qty = qty;
    }
    entry.node.classList.toggle('picked', !!qty);
    return entry.node;
  }

  Z.renderInventory = () => {
    const query = $('search').value.trim().toLowerCase();
    const off = state.items.filter((i) => i.off).length;
    $('count').textContent = `${state.items.length} Einträge · ${off} deaktiviert`;
    $('grid').className = state.list ? 'list' : '';
    $('vList').setAttribute('aria-pressed', !!state.list);
    $('vInv').setAttribute('aria-pressed', !state.list);
    const scroll = $('grid').scrollTop;
    const focused = document.activeElement?.closest?.('#grid .take')?.parentElement.dataset.id;
    const nodes = state.items.filter((i) => ($('showOff').checked || !i.off) && i.name.toLowerCase().includes(query)).map(tile);
    const same = nodes.length === $('grid').children.length && nodes.every((node, n) => node === $('grid').children[n]);
    if (!same) $('grid').replaceChildren(...nodes);
    $('grid').scrollTop = scroll;
    if (focused) $('grid').querySelector(`[data-id="${focused}"] .take`)?.focus({ preventScroll: true });
  };

  function open(item) {
    editing = item;
    $('dName').value = item?.name || '';
    $('dPrice').value = item?.price ?? '';
    $('dIcon').value = item?.icon || '📦';
    $('dOff').checked = !!item?.off;
    $('dImg').value = '';
    $('dDelete').hidden = !item;
    $('dlg').returnValue = '';
    $('dlg').showModal();
  }

  $('dSave').onclick = async (event) => {
    event.preventDefault();
    const name = $('dName').value.trim();
    if (!name) return $('dName').focus();
    if (state.items.some((i) => i !== editing && i.name.toLowerCase() === name.toLowerCase())) return Z.toast(`„${name}“ gibt es schon.`);
    const item = editing || { id: Date.now() };
    if (editing && $('dIcon').value !== (editing.icon || '📦')) item.custom = true;
    Object.assign(item, { name, price: Math.max(0, Number($('dPrice').value) || 0), icon: $('dIcon').value, off: $('dOff').checked });
    const file = $('dImg').files[0];
    if (file) try {
      const bmp = await createImageBitmap(file), canvas = el('canvas', { width: 200, height: 200 });
      const side = Math.min(bmp.width, bmp.height);
      canvas.getContext('2d').drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 200, 200);
      item.img = canvas.toDataURL('image/webp', .85);
    } catch { Z.toast('Das Bild konnte nicht gelesen werden.'); }
    if (!editing) state.items.push(item);
    if (item.off) delete state.cart[item.id];
    $('dlg').close();
    Z.render();
  };
  $('dDelete').onclick = () => {
    if (!confirm(`„${editing.name}“ wirklich löschen?`)) return;
    state.items.splice(state.items.indexOf(editing), 1);
    delete state.cart[editing.id];
    $('dlg').close();
    Z.render();
  };

  $('new').onclick = () => open(null);
  $('x10').onclick = () => { tens = !tens; $('x10').setAttribute('aria-pressed', tens); };
  $('search').oninput = $('showOff').onchange = Z.renderInventory;
  $('vList').onclick = () => { state.list = true; Z.render(); };
  $('vInv').onclick = () => { state.list = false; Z.render(); };
})();
