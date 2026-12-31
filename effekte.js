// Naruto effects: chakra trail, shuriken hits, manga sound words and jutsu cut-ins.
(() => {
  const { $, el } = Z;
  const color = () => getComputedStyle(document.body).getPropertyValue('--accent').trim();

  // Cursor trail and click effect follow the chakra nature.
  const bit = (x, y, extra) => add({ x, y, top: true, ...extra });
  const wisp = (x, y) => bit(x, y, { type: 'wisp', vx: rand(-20, 20), vy: rand(-60, -10), size: rand(2, 5), life: rand(.3, .55), color: color() });
  const TRAIL = {
    raiton: (x, y) => zap(x, y, rand(-45, 45), rand(-45, 45), .4, rand(.15, .28)),
    katon: (x, y) => bit(x, y, { type: 'glow', color: 'orange', vx: rand(-20, 20), vy: rand(-90, -30), size: rand(6, 13), life: rand(.3, .6) }),
    suiton: (x, y) => bit(x, y, { type: 'bubble', vx: rand(-20, 20), vy: rand(-80, -30), size: rand(2, 6), life: rand(.5, .9) }),
    doton: (x, y) => bit(x, y, { ...rock(rand(2, 4)), vx: rand(-40, 40), vy: rand(-60, 0), g: 700, life: rand(.4, .7) }),
    futon: (x, y) => bit(x, y, { type: 'leaf', vx: rand(-60, 60), vy: rand(-60, 30), size: rand(4, 7), vr: rand(-10, 10), life: rand(.5, .9) }),
  };
  const CLICK = {
    raiton(x, y) {
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + rand(-.3, .3), r = rand(50, 110);
        zap(x, y, Math.cos(a) * r, Math.sin(a) * r, .65, rand(.22, .38));
      }
      flashAt(x, y, .35);
    },
    katon: (x, y) => burst(16, x, y, 240, () => ({ type: 'glow', color: 'orange', top: true, size: rand(6, 18), drag: 3, g: -160, life: rand(.35, .7) })),
    suiton(x, y) {
      for (const size of [55, 100]) bit(x, y, { type: 'ripple', size, life: .7 });
      burst(10, x, y, 260, () => ({ type: 'drop', top: true, size: rand(2, 3.5), g: 900, life: rand(.35, .6) }));
      impact(x, y);
    },
    doton(x, y) {
      burst(9, x, y, 260, () => ({ ...rock(rand(3, 8)), top: true, g: 1100, life: rand(.4, .7) }));
      burst(8, x, y, 90, () => ({ type: 'glow', color: 'dust', top: true, size: rand(8, 20), drag: 3, life: rand(.4, .9) }));
      impact(x, y);
    },
    futon(x, y) {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU;
        bit(x + Math.cos(a) * 14, y + Math.sin(a) * 14, { type: 'leaf', vx: -Math.sin(a) * 240, vy: Math.cos(a) * 240, size: rand(4, 7), vr: 12, drag: 3, life: rand(.5, .8) });
      }
    },
  };
  const nature = () => document.body.dataset.element;

  let lx = -99, ly = -99;
  addEventListener('pointermove', (e) => {
    // The light inside a panel follows the mouse; the panel itself stays put.
    const panel = e.target.closest?.('.panel');
    if (panel) {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--px', `${e.clientX - r.x}px`);
      panel.style.setProperty('--py', `${e.clientY - r.y}px`);
    }
    if (calm || e.pointerType === 'touch' || Math.hypot(e.clientX - lx, e.clientY - ly) < 12) return;
    lx = e.clientX;
    ly = e.clientY;
    (TRAIL[nature()] ?? wisp)(lx + rand(-3, 3), ly + rand(-3, 3));
  });
  addEventListener('pointerdown', (e) => {
    if (calm) return;
    add({ type: 'ring', top: true, x: e.clientX, y: e.clientY, size: 46, life: .4, color: color() });
    CLICK[nature()]?.(e.clientX, e.clientY);
  });

  function word(text, x, y, big) {
    const node = el('span', { className: `sfx${big ? ' big' : ''}`, textContent: text, ariaHidden: 'true' });
    node.style.left = `${Math.min(Math.max(x, 90), innerWidth - 90)}px`;
    node.style.top = `${Math.max(y - 30, 60)}px`;
    node.style.setProperty('--turn', `${rand(-14, 14)}deg`);
    node.onanimationend = () => node.remove();
    document.body.append(node);
  }

  // Feedback for adding an item; Shift (+10) summons shadow clones.
  Z.hit = (x, y, amount) => {
    if (calm) return;
    const many = amount > 1;
    add({ type: 'ring', top: true, x, y, size: many ? 150 : 80, life: .5, color: color() });
    burst(many ? 10 : 3, x, y, 620, () => ({ type: 'shuriken', top: true, size: rand(7, 12), vr: rand(14, 24), g: 900, drag: 1.5, life: rand(.45, .8) }));
    if (many) burst(12, x, y, 190, () => ({ type: 'smoke', top: true, size: rand(12, 26), drag: 4, g: -60, life: rand(.45, .8) }));
    word(many ? '影分身の術!' : ['ドン!', 'バシッ!', 'シュッ!', 'ズドン!'][Math.floor(rand(0, 4))], x, y, many);
  };

  const tomoe = (turn) => `<g transform="rotate(${turn} 50 50)"><circle cx="50" cy="23" r="7" fill="#111"/><path d="M57 23C58 14 50 10 42 12C50 14 51 18 49 20Z" fill="#111"/></g>`;
  const SHARINGAN = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#c4101c" stroke="#111" stroke-width="5"/><circle cx="50" cy="50" r="27" fill="none" stroke="#111" stroke-width="2"/><circle cx="50" cy="50" r="10" fill="#111"/>${[0, 120, 240].map(tomoe).join('')}</svg>`;

  let cut;
  Z.jutsu = (kanji, title, text = '') => {
    if (calm) return;
    cut?.remove();
    cut = el('div', { className: 'cutin', ariaHidden: 'true' }, el('div', { className: 'band' },
      el('i', { innerHTML: SHARINGAN }), el('b', { textContent: kanji }),
      el('p', {}, el('strong', { textContent: title }), el('small', { textContent: text }))));
    const node = cut;
    document.body.append(node);
    setTimeout(() => node.remove(), 1200);
  };

  const ACTIONS = { '写': ['写輪眼', 'Sharingan!', 'Rechnung kopiert'], '帳': ['任務完了', 'Mission erfüllt', 'Kassenbucheintrag kopiert'],
    '封': ['封印術', 'Fūinjutsu!', 'Rechnung versiegelt'], '開': ['口寄せ', 'Kuchiyose!', 'Rechnung beschworen'], '合': ['合体術', 'Gattai!', 'Rechnungen vereint'] };
  const stamp = Z.stamp;
  Z.stamp = (kanji) => { stamp(kanji); Z.jutsu(...ACTIONS[kanji]); };

  const NATURES = { raiton: ['雷遁', 'Raiton!', 'Blitzversteck'], katon: ['火遁', 'Katon!', 'Feuerversteck'], suiton: ['水遁', 'Suiton!', 'Wasserversteck'],
    doton: ['土遁', 'Doton!', 'Erdversteck'], futon: ['風遁', 'Fūton!', 'Windversteck'], '': ['全開', 'Zenkai!', 'Volle Kraft'] };
  $('menu').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button) Z.jutsu(...NATURES[button.dataset.el]);
  });
})();
