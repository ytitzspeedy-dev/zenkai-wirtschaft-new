// Recipes and material planning.
Z.$('pages').insertAdjacentHTML('beforeend', `
<section class="page" data-page="werkstatt" hidden>
  <header class="head" data-kanji="鍛"><h1>Werkstatt</h1><p>Rezepte planen, Material prüfen und Kosten kalkulieren.</p></header>
  <div class="board craft">
    <section class="panel">
      <div class="panel-head"><h2>Rezept anlegen</h2><button type="button" id="rReset">Zurücksetzen</button></div>
      <div class="fields"><label>Name<input id="rName" placeholder="z. B. Kunai"></label>
        <label>Ergibt (Stück)<input id="rYield" type="number" min="1" value="1"></label>
        <label>Verkaufspreis je Stück<input id="rPrice" type="number" min="0" placeholder="Optional"></label></div>
      <div class="row"><select id="rPick" class="grow" aria-label="Zutat"></select><input id="rQty" type="number" min="1" value="1" aria-label="Menge"><button type="button" id="rAdd">Zutat +</button></div>
      <div id="parts"></div>
      <button type="button" class="main wide" id="rSave">Rezept speichern</button>
    </section>
    <section class="panel"><div class="panel-head"><h2>Rezeptbuch</h2></div><div id="recipes"></div></section>
    <aside class="panel"><div class="panel-head"><h2>Materialbedarf</h2></div><p class="mute">Zutaten der aktuellen Rechnung.</p><div id="needed"></div></aside>
  </div>
</section>`);

(() => {
  const { $, el, state } = Z;
  // Ids match the standard items in store.js.
  const ids = { chakra: 0, iron: 1, gold: 4, resin: 6, wood: 7, titan: 9, copper: 100, fur: 102 };
  const A = { chakra: 2, gold: 6, resin: 20, wood: 20, copper: 20, titan: 6 };
  const B = { chakra: 2, iron: 6, fur: 16, wood: 20, copper: 20, titan: 6 };
  const C = { chakra: 2, iron: 6, fur: 16, gold: 6, resin: 20, copper: 20 };
  const D = { chakra: 2, iron: 6, fur: 16, gold: 6, resin: 20, wood: 20 };
  const t3 = [['Hose Jutsu', A], ['Hose Leben', B], ['Hose Rüstung', C], ['Oberteil Jutsu', { chakra: 2, iron: 6, fur: 16, resin: 20, copper: 20, titan: 6 }], ['Oberteil Rüstung', C], ['Handschuhe', A],
    ['Schuhe Jutsu', { chakra: 2, fur: 16, gold: 6, resin: 20, wood: 20, titan: 6 }], ['Schuhe Rüstung', A], ['Schuhe Zähigkeit', B], ['Kette', B], ['Ohrringe', D], ['Ring', D]]
    .map(([name, mats]) => ({ name: `T3 ${name}`, yield: 1, price: 0, parts: Object.fromEntries(Object.entries(mats).map(([m, n]) => [ids[m], n])) }));

  let recipes = Z.read('herstellungsrechner', []);
  if (localStorage.getItem('herstellungsrechner:t3-seeded') !== '1') {
    for (const r of recipes) if (t3.some((t) => t.name === `T3 ${r.name}`)) r.name = `T3 ${r.name}`;
    recipes.push(...t3.filter((t) => !recipes.some((r) => r.name === t.name)));
    Z.write('herstellungsrechner', recipes);
    localStorage.setItem('herstellungsrechner:t3-seeded', '1');
  }

  let parts = {}, editing = null;
  const times = new Map();
  const cost = (p) => Z.lines(p).reduce((a, l) => a + l.item.price * l.n, 0);
  const material = ({ item, n }, ...extra) => el('div', { className: 'mat' }, Z.pic(item), el('span', { textContent: `${n}× ${item.name}` }), el('b', { textContent: Z.ryo(item.price * n) }), ...extra);
  const button = (textContent, className, onclick) => el('button', { type: 'button', textContent, className, onclick });

  function renderForm() {
    const old = $('rPick').value;
    $('rPick').replaceChildren(...state.items.filter((i) => !i.off).map((i) => new Option(`${i.name} – ${Z.ryo(i.price)}`, i.id)));
    if ([...$('rPick').options].some((o) => o.value === old)) $('rPick').value = old;
    $('parts').replaceChildren(...Z.lines(parts).map((line) => {
      const remove = button('×', '', () => { delete parts[line.item.id]; renderForm(); });
      remove.ariaLabel = `${line.item.name} entfernen`;
      return material(line, remove);
    }), el('p', { className: 'mute', textContent: `Materialkosten: ${Z.ryo(cost(parts))}` }));
  }

  function card(recipe) {
    const t = times.get(recipe) || 1;
    const wanted = Object.fromEntries(Object.entries(recipe.parts).map(([id, n]) => [id, n * t]));
    const total = cost(wanted), pieces = recipe.yield * t;
    const input = el('input', { type: 'number', min: 1, value: t, ariaLabel: `Anzahl ${recipe.name}` });
    input.onchange = () => { times.set(recipe, Z.int(input.value, 1)); renderRecipes(); };
    const take = button('Zutaten in Rechnung', 'main', (e) => {
      for (const [id, n] of Object.entries(wanted)) state.cart[id] = (state.cart[id] || 0) + n;
      Z.render();
      Z.burst(e.clientX, e.clientY, 30);
      Z.toast(`Zutaten für ${t}× ${recipe.name} übernommen.`);
    });
    const profit = recipe.price * pieces - total;
    const details = el('details', {}, el('summary', { textContent: `Ergibt ${pieces} Stück · Material ${Z.ryo(total)}` }),
      ...Z.lines(wanted).map((l) => material(l)),
      el('p', { textContent: `Kosten je Stück: ${Z.ryo(total / pieces)}` }),
      recipe.price ? el('p', { className: profit < 0 ? 'bad' : 'good', textContent: `Gewinn: ${Z.ryo(profit)}` }) : null);
    const edit = button('Bearbeiten', '', () => {
      editing = recipe;
      parts = { ...recipe.parts };
      $('rName').value = recipe.name;
      $('rYield').value = recipe.yield;
      $('rPrice').value = recipe.price || '';
      renderForm();
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    const remove = button('Löschen', 'danger', () => {
      if (!confirm(`„${recipe.name}“ löschen?`)) return;
      recipes.splice(recipes.indexOf(recipe), 1);
      Z.write('herstellungsrechner', recipes);
      clear();
      renderRecipes();
    });
    return el('article', { className: 'recipe' }, el('h3', { textContent: recipe.name }), details,
      el('div', { className: 'row' }, input, el('span', { textContent: '×' }), take, edit, remove));
  }

  function renderRecipes() {
    const open = new Set([...document.querySelectorAll('.recipe details[open]')].map((d) => d.parentElement.querySelector('h3').textContent));
    $('recipes').replaceChildren(...recipes.map(card));
    for (const h of document.querySelectorAll('.recipe h3')) if (open.has(h.textContent)) h.nextElementSibling.open = true;
  }
  function clear() {
    editing = null;
    parts = {};
    $('rName').value = $('rPrice').value = '';
    $('rYield').value = 1;
    renderForm();
  }
  Z.renderCraft = () => {
    renderForm();
    renderRecipes();
    $('needed').replaceChildren(...Z.lines().map((l) => material(l)));
    if (!Z.lines().length) $('needed').append(el('p', { className: 'mute', textContent: 'Noch keine Zutaten übernommen.' }));
  };

  $('rAdd').onclick = () => {
    const id = $('rPick').value;
    if (id === '') return;
    parts[id] = (parts[id] || 0) + Z.int($('rQty').value, 1);
    renderForm();
  };
  $('rReset').onclick = clear;
  $('rSave').onclick = () => {
    const name = $('rName').value.trim();
    if (!name || !Object.keys(parts).length) return Z.toast('Bitte Name und mindestens eine Zutat eintragen.');
    const recipe = { name, yield: Z.int($('rYield').value, 1), price: Number($('rPrice').value) || 0, parts: { ...parts } };
    const same = recipes.find((r) => r.name === name);
    if (same && same !== editing && !confirm(`„${name}“ überschreiben?`)) return;
    if (same && editing && same !== editing) recipes.splice(recipes.indexOf(editing), 1);
    const target = same || editing;
    if (target) recipes[recipes.indexOf(target)] = recipe; else recipes.push(recipe);
    Z.write('herstellungsrechner', recipes);
    clear();
    renderRecipes();
    Z.toast(`Rezept „${name}“ gespeichert.`);
  };
})();
