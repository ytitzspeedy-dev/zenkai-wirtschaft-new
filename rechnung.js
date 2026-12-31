// The invoice, written on a paper scroll.
document.querySelector('.board').insertAdjacentHTML('beforeend', `
<section class="panel bill" id="scroll">
    <div class="panel-head"><div><h2 data-k="巻">Rechnung</h2><small id="stamp-info"></small></div><button type="button" id="clear">Leeren</button></div>
    <form class="row" id="addForm"><select id="pick" class="grow" aria-label="Gegenstand"></select>
      <input id="qty" type="number" min="1" value="1" aria-label="Menge"><button class="main">Hinzufügen</button></form>
    <details id="import"><summary>Positionen aus Text übernehmen</summary>
      <textarea id="importText" rows="3" placeholder="6x Eisenerz, 3x Holz"></textarea><button type="button" id="load">Übernehmen</button></details>
    <div id="cart" aria-live="polite"></div>
    <div class="sumline"><span id="rank"><i></i>Rang</span><span>Rechnungsbetrag</span><b id="total"></b></div>
    <div class="fields">
      <label>Budget (Ryo)<input id="budget" type="number" min="0" placeholder="0"></label>
      <label>Ausgestellt von<input id="from" placeholder="Name"></label>
      <label>Entgegengenommen von<input id="to" placeholder="Name"></label>
    </div>
    <div class="chakra-bar" title="Budgetverbrauch"><i id="fill"></i></div>
    <div class="sumline small"><span id="restName">Rückgeld</span><b id="rest"></b></div>
    <div class="row">
      <button type="button" class="main grow" id="bill">Rechnung kopieren</button>
      <select id="cat" aria-label="Kategorie"><option>Material</option><option>Waffen</option><option>Nahrung</option><option>Sonstiges</option></select>
      <button type="button" id="log">Kassenbucheintrag kopieren</button>
    </div>
    <div id="seal" aria-hidden="true"></div>
</section>`);

(() => {
  const { $, el, state } = Z;
  let seen = new Map(); // quantities of the last render, to highlight what changed
  const today = () => new Date().toLocaleDateString('de-DE');

  Z.setQty = (id, amount) => {
    const n = Z.int(amount);
    if (n) state.cart[id] = n; else delete state.cart[id];
    Z.render();
  };

  Z.stamp = (kanji) => {
    const seal = $('seal');
    seal.textContent = kanji;
    seal.className = '';
    seal.offsetWidth; // restart the animation
    seal.className = 'show';
  };

  function row({ item, n }) {
    const input = el('input', { type: 'number', min: 0, value: n, ariaLabel: `Menge ${item.name}` });
    const button = (textContent, label, next) => {
      const b = el('button', { type: 'button', textContent, ariaLabel: `${item.name} ${label}` });
      b.onclick = (e) => Z.setQty(item.id, next(e.shiftKey ? 10 : 1));
      return b;
    };
    input.onchange = () => Z.setQty(item.id, input.value);
    return el('div', { className: seen.get(item.id) === n ? 'line' : 'line fresh' }, Z.pic(item),
      el('div', { className: 'what' }, item.name, el('small', { textContent: `${Z.ryo(item.price)} / Stück` })),
      el('div', { className: 'stepper' }, button('−', 'verringern', (s) => n - s), input, button('+', 'erhöhen', (s) => n + s)),
      el('b', { textContent: Z.ryo(item.price * n) }),
      button('×', 'entfernen', () => 0));
  }

  Z.renderBill = () => {
    const pick = $('pick').value, lines = Z.lines(), total = Z.total(), budget = Number(state.eco) || 0, rest = budget - total;
    $('pick').replaceChildren(...state.items.filter((i) => !i.off).map((i) => new Option(`${i.name} – ${Z.ryo(i.price)}`, i.id)));
    if ([...$('pick').options].some((o) => o.value === pick)) $('pick').value = pick;
    $('cart').replaceChildren(...lines.map(row));
    seen = new Map(lines.map((l) => [l.item.id, l.n]));
    if (!lines.length) $('cart').append(el('p', { className: 'empty', textContent: 'Die Schriftrolle ist leer. Klicke links auf ein Material.' }));
    $('stamp-info').textContent = `${today()} · ${lines.reduce((a, l) => a + l.n, 0)} Stück`;
    Z.count($('total'), total);
    $('footSum').textContent = `Rechnung: ${Z.ryo(total)}`;
    // Mission rank like in the shinobi world.
    const [letter, color] = [[500000, 'S', '#ff3b5c'], [150000, 'A', '#ff8a2a'], [50000, 'B', '#ffd23f'], [10000, 'C', '#4fd6a0'], [0, 'D', '#9aa4b5']].find(([min]) => total >= min).slice(1);
    const badge = $('rank').firstChild;
    if (badge.textContent !== letter) {
      badge.textContent = letter;
      badge.style.setProperty('--rank', color);
      badge.className = '';
      badge.offsetWidth;
      badge.className = 'up';
    }
    $('fill').parentElement.classList.toggle('over', rest < 0);
    $('fill').style.width = `${Math.min(100, budget ? total / budget * 100 : 0)}%`;
    $('restName').textContent = rest < 0 ? 'Es fehlen' : 'Rückgeld';
    Z.count($('rest'), Math.abs(rest));
    $('rest').className = rest < 0 ? 'bad' : 'good';
    for (const [id, key] of [['eco', 'eco'], ['budget', 'eco'], ['account', 'account'], ['from', 'from'], ['to', 'to']]) {
      if (document.activeElement !== $(id)) $(id).value = state[key] ?? '';
    }
    const diff = (Number(state.account) || 0) - budget;
    Z.count($('diff'), diff, (n) => (n > 0 ? '+' : '') + Z.ryo(n));
    $('diff').className = diff < 0 ? 'bad' : diff > 0 ? 'good' : '';
  };

  $('addForm').onsubmit = (e) => {
    e.preventDefault();
    const id = $('pick').value;
    if (id !== '') Z.setQty(id, (state.cart[id] || 0) + Z.int($('qty').value, 1));
  };
  $('clear').onclick = () => { state.cart = {}; Z.render(); };
  // One entry per line or comma: "6x Eisenerz"
  $('load').onclick = () => {
    const unknown = [];
    for (const part of $('importText').value.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)) {
      const match = part.match(/^(\d+)\s*[x×]?\s+(.+)$/i);
      const item = match && state.items.find((i) => !i.off && i.name.toLowerCase() === match[2].trim().toLowerCase());
      if (item) state.cart[item.id] = (state.cart[item.id] || 0) + Number(match[1]);
      else unknown.push(part);
    }
    $('importText').value = unknown.join('\n');
    Z.render();
    Z.toast(unknown.length ? `Nicht erkannt: ${unknown.join(', ')}` : 'Positionen übernommen.');
  };
  for (const [id, key] of [['eco', 'eco'], ['budget', 'eco'], ['account', 'account'], ['from', 'from'], ['to', 'to']]) {
    $(id).oninput = () => { state[key] = $(id).value; Z.save(); Z.renderBill(); };
  }
  $('bill').onclick = async () => {
    const ok = await Z.copy([`Rechnung vom ${today()}`,
      ...Z.lines().map(({ item, n }) => `${n}x ${item.name} – ${Z.ryo(item.price * n)}`),
      `Gesamt: ${Z.ryo(Z.total())}`, `Budget: ${Z.ryo(Number(state.eco) || 0)}`, `${$('restName').textContent}: ${$('rest').textContent}`,
      `Ausgestellt von: ${state.from}`, `Entgegengenommen von: ${state.to}`].join('\n'));
    if (ok) { Z.stamp('写'); Z.toast('Rechnung kopiert.'); }
  };
  $('log').onclick = async () => {
    const ok = await Z.copy(`${today()} | ${$('cat').value} | ${Z.lines().map((l) => `${l.n}x ${l.item.name}`).join(', ')} | ${Z.ryo(Z.total())} | ${state.from} → ${state.to}`);
    if (ok) { Z.stamp('帳'); Z.toast('Kassenbucheintrag kopiert.'); }
  };
})();
