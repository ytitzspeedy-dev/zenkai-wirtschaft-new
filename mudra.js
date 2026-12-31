// Mudra-Training: type the shown letters in order before the time runs out.
Z.$('pages').insertAdjacentHTML('beforeend', `
<section class="page" data-page="training" hidden>
  <header class="head" data-kanji="印"><h1>Mudra-Training</h1><p>Forme die Fingerzeichen, bevor die Zeit abläuft.</p></header>
  <div class="board dojo">
    <section class="panel" id="arena">
      <div class="panel-head"><h2 data-k="術">Dojo</h2></div>
      <div id="mLevels" role="group" aria-label="Schwierigkeit"></div>
      <p id="mState" role="status">Wähle eine Stufe und starte das Training.</p>
      <div id="mSeals"></div>
      <div class="chakra-bar" title="Restzeit"><i id="mTime"></i></div>
      <div id="mPad"></div>
      <div class="row" id="mControls"><input id="mName" class="grow" maxlength="20" placeholder="Dein Name" aria-label="Dein Name">
        <button type="button" class="main" id="mStart">Training starten</button></div>
      <p class="mute">Tippe die Buchstaben der Reihe nach. Jedes richtige Zeichen bringt 0,5 s, jedes falsche kostet 1 s. Läuft die Zeit ab, endet der Lauf. Alle 5 Runden steigst du zwei Stufen auf.</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2 data-k="榜">Bestenliste <small id="mTotal"></small></h2></div>
      <div class="table"><table><thead><tr><th>#</th><th>Name</th><th>Runden</th><th>XP</th><th>Stufe</th><th>Wann</th></tr></thead><tbody id="mBoard"></tbody></table></div>
    </section>
  </div>
</section>`);

(() => {
  const { $, el } = Z;
  // name, keys, seconds, XP per round
  const LEVELS = [['Genin', 4, 6, 10], ['Chunin', 6, 7.5, 20], ['Konin', 8, 9, 35], ['Jonin', 10, 10.5, 50], ['Kage', 12, 12, 75]];
  const SEALS = '子丑寅卯辰巳午未申酉戌亥';
  const KEY = 'mudra-bestenliste';
  let chosen = 0, run = null;

  $('mLevels').replaceChildren(...LEVELS.map(([name, keys, seconds, xp], n) => {
    const b = el('button', { type: 'button', ariaPressed: String(n === chosen) },
      el('strong', { textContent: name }), el('small', { textContent: `${keys} Tasten · ${String(seconds).replace('.', ',')} s · ${xp} XP` }));
    b.onclick = () => {
      chosen = n;
      [...$('mLevels').children].forEach((c, i) => c.setAttribute('aria-pressed', i === n));
    };
    return b;
  }));

  $('mPad').replaceChildren(...['qwertzuiop', 'asdfghjkl', 'yxcvbnm'].map((line) => el('div', {}, ...[...line].map((letter) => {
    const b = el('button', { type: 'button', textContent: letter.toUpperCase(), tabIndex: -1 });
    b.onpointerdown = (e) => { e.preventDefault(); press(letter); };
    return b;
  }))));

  function lock(playing) {
    $('arena').classList.toggle('playing', playing);
    for (const node of $('arena').querySelectorAll('#mLevels button, #mName, #mStart')) node.disabled = playing;
  }

  function start() {
    Z.write('mudra-name', $('mName').value.trim());
    run = { level: chosen, best: chosen, rounds: 0, xp: 0, open: false };
    lock(true);
    $('mSeals').replaceChildren();
    $('mTime').style.width = '100%';
    $('mState').textContent = 'Bereit …';
    $('mState').className = '';
    $('arena').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    run.timer = setTimeout(round, 900);
  }

  function round() {
    const [name, keys, seconds] = LEVELS[run.level];
    run.seq = Array.from({ length: keys }, () => String.fromCharCode(97 + Math.floor(rand(0, 26))));
    run.pos = 0;
    run.open = true;
    run.length = seconds * 1000;
    run.end = performance.now() + run.length;
    $('mSeals').replaceChildren(...run.seq.map((letter) => el('span', {},
      el('i', { textContent: SEALS[letter.charCodeAt(0) % 12] }), el('b', { textContent: letter.toUpperCase() }))));
    $('mState').textContent = `${name} · Runde ${run.rounds + 1} · ${run.xp} XP`;
    tick();
  }

  function tick() {
    const left = run.end - performance.now();
    $('mTime').style.width = `${Math.min(100, Math.max(0, left / run.length * 100))}%`;
    if (left <= 0) return finish('Zeit abgelaufen.');
    run.raf = requestAnimationFrame(tick);
  }

  function press(letter) {
    if (!run?.open) return;
    if (performance.now() > run.end) return finish('Zeit abgelaufen.');
    const seal = $('mSeals').children[run.pos];
    if (letter !== run.seq[run.pos]) {
      run.end -= 1000;
      seal.className = 'wrong';
      return;
    }
    run.end += 500;
    seal.className = 'done';
    const box = seal.getBoundingClientRect();
    Z.burst(box.x + box.width / 2, box.y + box.height / 2, 8);
    if (++run.pos === run.seq.length) cleared();
  }

  function cleared() {
    run.open = false;
    cancelAnimationFrame(run.raf);
    run.rounds++;
    run.xp += LEVELS[run.level][3];
    run.best = run.level;
    $('mState').textContent = `Geschafft! +${LEVELS[run.level][3]} XP`;
    $('mState').className = 'good';
    const promote = run.rounds % 5 === 0 && run.level < LEVELS.length - 1;
    if (promote) {
      run.level = Math.min(LEVELS.length - 1, run.level + 2);
      Z.jutsu('昇格', 'Aufstieg!', `Jetzt ${LEVELS[run.level][0]}`);
    }
    run.timer = setTimeout(() => { $('mState').className = ''; round(); }, promote ? 1300 : 600);
  }

  function finish(reason) {
    const { rounds, xp, best, timer, raf } = run;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    run = null;
    lock(false);
    if (rounds) {
      const list = Z.read(KEY, []);
      list.push({ name: $('mName').value.trim() || 'Shinobi', rounds, xp, level: LEVELS[best][0], at: Date.now() });
      Z.write(KEY, list);
      render();
    }
    $('mState').textContent = `${reason} ${rounds} ${rounds === 1 ? 'Runde' : 'Runden'}, ${xp} XP.`;
    $('mState').className = 'bad';
  }

  function render() {
    const list = Z.read(KEY, []), name = $('mName').value.trim() || 'Shinobi';
    const mine = list.filter((r) => r.name === name).reduce((sum, r) => sum + r.xp, 0);
    $('mTotal').textContent = `${name}: ${mine.toLocaleString('de-DE')} XP gesamt`;
    const rows = [...list].sort((a, b) => b.xp - a.xp || a.at - b.at).slice(0, 25).map((r, n) => el('tr', {},
      ...[n + 1, r.name, r.rounds, r.xp, r.level, new Date(r.at).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })]
        .map((value) => el('td', { textContent: value }))));
    $('mBoard').replaceChildren(...rows);
    if (!rows.length) $('mBoard').append(el('tr', {}, el('td', { colSpan: 6, className: 'mute', textContent: 'Noch keine Läufe.' })));
  }

  addEventListener('keydown', (e) => {
    if (!run?.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return;
    e.preventDefault();
    press(e.key.toLowerCase());
  });
  Z.mudraStop = () => { if (run) finish('Training abgebrochen.'); };
  addEventListener('pagehide', Z.mudraStop);
  $('mStart').onclick = start;
  $('mName').value = Z.read('mudra-name', '');
  $('mName').oninput = render;
  render();
})();
