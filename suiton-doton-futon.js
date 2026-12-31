ELEMENTS.suiton = {
  mode: 3, kanji: '水', name: 'Suiton', german: 'Wasserversteck',
  text: 'Wasser-Chakra formt und bewegt Wasser, aus der Umgebung oder direkt aus dem eigenen Körper.',
  facts: { Reich: 'Mizu no Kuni · Kirigakure', 'Stark gegen': 'Katon', 'Schwach gegen': 'Doton', Anwender: 'Tobirama, Kisame, Zabuza', Jutsu: 'Suiryūdan (Wasserdrache)' },
  hint: 'Bewegen: Wellen · Klicken: Platschen · Halten & loslassen: Wasserdrache',
  idle(dt, m) {
    if (Math.random() < dt * 8) add({ type: 'bubble', x: rand(0, W), y: H + 10, vy: rand(-110, -40), size: rand(2, 8), life: rand(3, 7) });
    if (m.moved > 70) {
      impact(m.x, m.y);
      m.moved = 0;
      burst(3, m.x, m.y, 90, () => ({ type: 'bubble', size: rand(2, 5), life: rand(.5, 1.2), g: -150 }));
    }
    if (Math.random() < dt * .8) impact(rand(0, W), rand(0, H));
  },
  hold(dt, m, c) {
    add({ type: 'orb', x: m.x, y: m.y, size: 18 + c * 62, life: .05 });
    for (let i = 0; i < 3; i++) {
      const a = rand(0, TAU), r = 80 + c * 100;
      add({ type: 'drop', x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, vx: -Math.sin(a) * 260 - Math.cos(a) * 180, vy: Math.cos(a) * 260 - Math.sin(a) * 180, size: rand(2, 6), life: .4 });
    }
  },
  strike(x, y) {
    impact(x, y);
    burst(55, x, y, 480, () => ({ type: 'drop', size: rand(2, 7), life: rand(.5, 1.2), g: 1100 }));
    add({ type: 'ring', x, y, color: '#bdf6ff', grow: 320, life: .7 });
  },
  release(x, y, c) {
    const side = x < W / 2 ? W * .95 : W * .05;
    add({ type: 'dragon', x, y, sx: side, sy: H + 60, tx: x, ty: y, size: 20 + c * 26, trail: [], life: 1.5 });
  },
};

ELEMENTS.doton = {
  mode: 4, kanji: '土', name: 'Doton', german: 'Erdversteck',
  text: 'Erd-Chakra verändert Härte und Form von Gestein und Boden, für mächtige Verteidigungen und Angriffe aus dem Untergrund.',
  facts: { Reich: 'Tsuchi no Kuni · Iwagakure', 'Stark gegen': 'Suiton', 'Schwach gegen': 'Raiton', Anwender: 'Kitsuchi, Kakuzu, Kakashi', Jutsu: 'Doryūheki (Erdwall)' },
  hint: 'Bewegen: Fackellicht · Klicken: Boden aufbrechen · Halten & loslassen: Erdwall',
  idle(dt, m) {
    if (Math.random() < dt * 12) add({ type: 'glow', color: 'dust', x: rand(0, W), y: rand(0, H), vx: rand(-12, 12), vy: rand(5, 25), size: rand(2, 5), life: rand(2, 5) });
    if (m.moved > 45) {
      add(rock(rand(2, 6), { x: m.x + rand(-15, 15), y: m.y + 10, vx: rand(-40, 40), g: 1300, life: 1.2 }));
      m.moved = 0;
    }
  },
  hold(dt, m, c) {
    if (Math.random() < dt * 30) {
      const x = m.x + rand(-220, 220), y = Math.min(H, m.y + rand(100, 300));
      add(rock(rand(5, 12 + c * 14), { x, y, vx: (m.x - x) * 1.5, vy: (m.y - y) * 1.5, life: .65 }));
    }
    shake(c * 6);
  },
  strike(x, y) {
    impact(x, y);
    shake(14);
    burst(26, x, y, 520, () => rock(rand(4, 17), { life: rand(.8, 1.6), g: 1500 }));
    burst(14, x, y, 180, () => ({ type: 'smoke', color: 'dust', size: rand(25, 55), life: rand(.7, 1.5), drag: 2 }));
  },
  release(x, y, c) {
    const height = Math.max(H - y, H * .2) * (.6 + c * .4);
    for (let i = -3; i <= 3; i++) {
      const sx = x + i * 74;
      add({ type: 'slab', x: sx, y: H, height: height * (1 - Math.abs(i) * .11) * rand(.85, 1.1), top: Array.from({ length: 5 }, () => rand(-22, 22)), life: 3.2 + rand(0, .3) });
      impact(sx, H - 40);
      burst(10, sx, H, 520, () => rock(rand(4, 14), { life: rand(.8, 1.5), g: 1500 }));
    }
    shake(28);
  },
};

ELEMENTS.futon = {
  mode: 5, kanji: '風', name: 'Fūton', german: 'Windversteck',
  text: 'Wind-Chakra ist messerscharf. Es schneidet auf kurze wie auf große Distanz und facht Feuer noch weiter an.',
  facts: { Reich: 'Kaze no Kuni · Sunagakure', 'Stark gegen': 'Raiton', 'Schwach gegen': 'Katon', Anwender: 'Naruto, Asuma, Temari', Jutsu: 'Rasenshuriken' },
  hint: 'Bewegen: Blätter verwirbeln · Klicken: Windklingen · Halten & loslassen: Rasenshuriken',
  idle(dt, m) {
    if (Math.random() < dt * 7) add({ type: 'leaf', x: -30, y: rand(0, H), vx: rand(150, 380), vy: rand(-40, 40), size: rand(7, 15), vr: rand(-6, 6), life: rand(4, 9) });
    if (Math.random() < dt * 18) add({ type: 'spark', color: '#d9fff0', x: rand(-100, W), y: rand(0, H), vx: rand(600, 1100), life: rand(.15, .4) });
    if (Math.random() < dt * 10) add({ type: 'arc', x: m.x, y: m.y, size: rand(20, 80), rot: rand(0, TAU), vr: rand(8, 14), life: rand(.2, .5) });
  },
  hold(dt, m, c) {
    add({ type: 'shuriken', x: m.x, y: m.y, size: 35 + c * 75, life: .05 });
    if (Math.random() < dt * 40) add({ type: 'arc', x: m.x, y: m.y, size: rand(60, 130 + c * 80), rot: rand(0, TAU), vr: 18, life: .25 });
    shake(c * 3);
  },
  strike(x, y) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU;
      add({ type: 'blade', x, y, size: rand(35, 70), rot: a, vx: Math.cos(a) * 750, vy: Math.sin(a) * 750, life: .5 });
    }
    add({ type: 'ring', x, y, color: '#d9fff0', grow: 650, life: .45 });
    burst(8, x, y, 420, () => ({ type: 'leaf', size: rand(7, 13), vr: rand(-12, 12), life: 2.5, drag: 1 }));
    shake(5);
  },
  release(x, y, c) {
    add({ type: 'vortex', x, y, size: 90 + c * 170, life: 1.8 });
    burst(45, x, y, 700, () => ({ type: 'leaf', size: rand(6, 14), vr: rand(-12, 12), life: 3, drag: 1.2 }));
    flashAt(x, y, .6);
    shake(20 * c);
  },
};
