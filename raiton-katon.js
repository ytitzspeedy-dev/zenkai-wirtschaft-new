ELEMENTS.raiton = {
  mode: 1, kanji: '雷', name: 'Raiton', german: 'Blitzversteck',
  text: 'Blitz-Chakra vibriert in hoher Frequenz. Es macht Klingen schneidender, betäubt Gegner und steigert die eigene Geschwindigkeit.',
  facts: { Reich: 'Kaminari no Kuni · Kumogakure', 'Stark gegen': 'Doton', 'Schwach gegen': 'Fūton', Anwender: 'Kakashi, Sasuke, A', Jutsu: 'Chidori · Kirin' },
  hint: 'Bewegen: Funken · Klicken: Blitzschlag · Halten: Chidori · Loslassen: Kirin',
  idle(dt, m) {
    if (Math.random() < dt * 14) bolt(m.x, m.y, m.x + rand(-55, 55), m.y + rand(-55, 55), .25, .09);
    if (Math.random() < dt * .7) {
      const x = rand(0, W), y = rand(H * .25, H * .7);
      bolt(x + rand(-150, 150), -20, x, y, .7);
      flashAt(x, y * .4, .5);
    }
  },
  hold(dt, m, c) {
    for (let i = 0; i < 2 + c * 4; i++) {
      const a = rand(0, TAU), r = rand(30, 60 + c * 110);
      bolt(m.x, m.y, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, .3, .06);
    }
    add({ type: 'glow', color: 'blue', x: m.x, y: m.y, size: 25 + c * 60, life: .08 });
    add({ type: 'glow', color: 'white', x: m.x, y: m.y, size: 8 + c * 22, life: .08 });
    shake(c * 3);
  },
  strike(x, y) {
    bolt(x + rand(-200, 200), -20, x, y, 1.3, .35);
    flashAt(x, y, 1);
    shake(9);
    burst(35, x, y, 650, () => ({ type: 'spark', color: '#bfe3ff', life: rand(.2, .6), g: 900, drag: 2 }));
  },
  release(x, y, c) {
    for (let i = 0; i < 4 + c * 6; i++) bolt(x + rand(-W / 3, W / 3), -20, x + rand(-25, 25), y + rand(-25, 25), 1.2 + c, rand(.2, .7));
    flashAt(x, y, 1.6);
    shake(26 * c);
    add({ type: 'ring', x, y, color: '#bfe3ff', grow: 900, life: .6 });
    burst(120, x, y, 1100, () => ({ type: 'spark', color: '#dff1ff', life: rand(.3, .9), g: 700, drag: 1.8 }));
  },
};

ELEMENTS.katon = {
  mode: 2, kanji: '火', name: 'Katon', german: 'Feuerversteck',
  text: 'Feuer-Chakra wird in der Brust gesammelt und als Flammen ausgestoßen. Das Markenzeichen des Uchiha-Clans.',
  facts: { Reich: 'Hi no Kuni · Konohagakure', 'Stark gegen': 'Fūton', 'Schwach gegen': 'Suiton', Anwender: 'Sasuke, Itachi, Madara', Jutsu: 'Gōkakyū no Jutsu' },
  hint: 'Bewegen: Flammen · Klicken: Explosion · Halten & loslassen: Große Feuerkugel',
  idle(dt, m) {
    if (Math.random() < dt * 28) add({ type: 'spark', color: '#ffb347', x: rand(0, W), y: H + 10, vx: rand(-40, 40), vy: rand(-280, -90), life: rand(1, 3.5) });
    if (Math.random() < dt * 45) add(flame(m.x + rand(-9, 9), m.y + rand(-4, 9), rand(10, 26), { vx: rand(-25, 25), vy: rand(-150, -50), life: rand(.3, .7) }));
    if (Math.random() < dt * 3) add({ type: 'smoke', x: m.x, y: m.y - 40, vy: rand(-90, -40), vx: rand(-20, 20), size: 30, life: 2 });
  },
  hold(dt, m, c) {
    for (let i = 0; i < 4; i++) {
      const a = rand(0, TAU), r = 90 + c * 90;
      add(flame(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, rand(8, 20), { vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: .3 }));
    }
    add(flame(m.x, m.y, 25 + c * 75, { life: .1 }));
    shake(c * 3);
  },
  strike(x, y) {
    burst(45, x, y, 330, () => flame(x, y, rand(14, 36), { life: rand(.3, .8), drag: 2.5, g: -300 }));
    burst(30, x, y, 600, () => ({ type: 'spark', color: '#ffd27a', life: rand(.4, 1.2), g: 500, drag: 1.5 }));
    impact(x, y);
    shake(7);
  },
  release(x, y, c) {
    add({ type: 'fireball', x: W / 2, y: H + 80, sx: W / 2, sy: H + 80, tx: x, ty: y, size: 50 + c * 80, life: .75 });
  },
};
