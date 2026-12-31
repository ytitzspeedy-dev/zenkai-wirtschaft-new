// Saved invoices, shown as rolled-up scrolls.
document.querySelector('.board').insertAdjacentHTML('beforeend', `
<aside class="panel archive">
  <div class="panel-head"><h2 data-k="庫">Archiv</h2></div>
  <form class="row" id="storeForm"><input id="saveName" class="grow" placeholder="Name der Rechnung" aria-label="Name der Rechnung"><button class="main">Speichern</button></form>
  <div id="saved"></div>
  <p class="mute">Mehrere Belege zu einer Sammelrechnung verbinden.</p>
  <button type="button" id="merge" class="wide">Auswahl zusammenführen</button>
</aside>`);

(() => {
  const { $, el, state } = Z;
  const marked = new Set();
  const snapshot = (name) => ({ name, cart: { ...state.cart }, sum: Z.total(), budget: Number(state.eco) || 0, from: state.from, to: state.to });

  function entry(saved) {
    const check = el('input', { type: 'checkbox', checked: marked.has(saved.name), ariaLabel: `${saved.name} auswählen` });
    const open = el('button', { type: 'button', className: 'open', title: 'Laden' }, saved.name, el('small', { textContent: Z.ryo(saved.sum) }));
    const remove = el('button', { type: 'button', textContent: '×', ariaLabel: `${saved.name} löschen` });
    check.onchange = () => { check.checked ? marked.add(saved.name) : marked.delete(saved.name); Z.renderArchive(); };
    open.onclick = () => {
      Object.assign(state, { cart: { ...saved.cart }, eco: saved.budget, from: saved.from, to: saved.to });
      $('saveName').value = saved.name;
      Z.render();
      Z.stamp('開');
    };
    remove.onclick = () => {
      if (!confirm(`„${saved.name}“ löschen?`)) return;
      state.saved.splice(state.saved.indexOf(saved), 1);
      marked.delete(saved.name);
      Z.render();
    };
    return el('div', { className: 'roll' }, check, open, remove);
  }

  Z.renderArchive = () => {
    $('saved').replaceChildren(...state.saved.map(entry));
    if (!state.saved.length) $('saved').append(el('p', { className: 'mute', textContent: 'Noch nichts gespeichert.' }));
    $('merge').disabled = marked.size < 2;
  };

  $('storeForm').onsubmit = (e) => {
    e.preventDefault();
    if (!Z.lines().length) return Z.toast('Die Rechnung ist leer.');
    const name = $('saveName').value.trim() || `Rechnung ${new Date().toLocaleString('de-DE')}`;
    const index = state.saved.findIndex((s) => s.name === name);
    if (index >= 0 && !confirm(`„${name}“ überschreiben?`)) return;
    if (index >= 0) state.saved[index] = snapshot(name); else state.saved.push(snapshot(name));
    $('saveName').value = '';
    Z.render();
    Z.stamp('封');
    Z.toast('Rechnung im Archiv versiegelt.');
  };

  $('merge').onclick = () => {
    const list = state.saved.filter((s) => marked.has(s.name));
    if (list.length < 2 || !confirm(`${list.length} Rechnungen zusammenführen? Die Einzelrechnungen werden gelöscht, der Rechner wird ersetzt.`)) return;
    state.cart = {};
    for (const s of list) for (const [id, n] of Object.entries(s.cart)) state.cart[id] = (state.cart[id] || 0) + n;
    state.eco = list.reduce((a, s) => a + s.budget, 0);
    for (const key of ['from', 'to']) state[key] = [...new Set(list.map((s) => s[key]).filter(Boolean))].join(', ');
    const base = `Sammelrechnung ${new Date().toLocaleDateString('de-DE')}`;
    let name = base;
    for (let n = 2; state.saved.some((s) => s.name === name); n++) name = `${base} (${n})`;
    state.saved = state.saved.filter((s) => !list.includes(s));
    state.saved.push(snapshot(name));
    $('saveName').value = name;
    marked.clear();
    Z.render();
    Z.stamp('合');
  };
})();
