// Ledger of budget handovers.
Z.$('pages').insertAdjacentHTML('beforeend', `
<section class="page" data-page="kassenbuch" hidden>
  <header class="head" data-kanji="帳"><h1>Kassenbuch</h1><p>Übergaben und Budgetbewegungen festhalten.</p></header>
  <div class="board ledger">
    <form class="panel" id="bookForm">
      <div class="panel-head"><h2 data-k="渡">Übergabe festhalten</h2></div>
      <div class="fields"><label>Budget (Ryo)<input id="amount" type="number" step="any" placeholder="0"></label>
        <label>Empfänger<input id="lTo" placeholder="Name"></label><label>Absender<input id="lFrom" placeholder="Name"></label></div>
      <button class="main wide">Buchung speichern</button>
    </form>
    <section class="panel"><div class="panel-head"><h2 data-k="史">Verlauf <small id="lInfo"></small></h2><button type="button" id="lCopy">Verlauf kopieren</button></div><ol id="list"></ol></section>
  </div>
</section>`);

(() => {
  const { $, el } = Z;
  const entries = Z.read('budgetverlauf', []);

  function render() {
    $('lInfo').textContent = `${entries.length} ${entries.length === 1 ? 'Eintrag' : 'Einträge'}`;
    $('list').replaceChildren(...entries.map((entry) => {
      const remove = el('button', { type: 'button', textContent: '×', ariaLabel: 'Eintrag löschen' });
      remove.onclick = () => {
        if (!confirm('Eintrag löschen?')) return;
        entries.splice(entries.indexOf(entry), 1);
        Z.write('budgetverlauf', entries);
        render();
      };
      return el('li', {}, el('div', {}, el('small', { textContent: entry.date }), `${entry.from} → ${entry.to}`), el('b', { textContent: Z.ryo(entry.amount) }), remove);
    }));
    if (!entries.length) $('list').append(el('p', { className: 'mute', textContent: 'Noch keine Einträge.' }));
  }

  $('bookForm').onsubmit = (e) => {
    e.preventDefault();
    const amount = Number($('amount').value), to = $('lTo').value.trim(), from = $('lFrom').value.trim();
    if (!$('amount').value || !to || !from) return Z.toast('Bitte Budget, Empfänger und Absender ausfüllen.');
    entries.unshift({ date: new Date().toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }), amount, to, from });
    Z.write('budgetverlauf', entries);
    $('bookForm').reset();
    render();
    Z.jutsu('任務完了', 'Mission abgeschlossen', 'Buchung gespeichert');
  };
  $('lCopy').onclick = async () => {
    if (await Z.copy(entries.map((e) => `${e.date} | ${Z.ryo(e.amount)} | Von: ${e.from} | An: ${e.to}`).join('\n'))) Z.toast('Verlauf kopiert.');
  };
  render();
})();
