// Ambient effects, one set per chakra nature. idle runs every frame.
const every = (rate, dt) => Math.random() < rate * dt;
const side = () => (Math.random() < .5 ? 1 : -1);

// A random point on the top or bottom rod of a panel that is on screen.
function edge(bottom) {
  if (calm) return null;
  const panels = document.querySelectorAll('.page:not([hidden]) .panel');
  const r = panels[Math.floor(rand(0, panels.length))]?.getBoundingClientRect();
  if (!r) return null;
  const y = bottom ? r.bottom : r.top;
  return y > 0 && y < H ? { x: rand(r.left, r.right), y } : null;
}
// Short crackling arc above the interface.
function zap(x, y, dx, dy, width = .45, life = rand(.08, .18)) {
  add({ type: 'bolt', top: true, path: jag(x, y, x + dx, y + dy, Math.hypot(dx, dy) * .25), width, life });
}
// Something that crosses the whole screen from the left or right.
function cross(type, speed, extra) {
  const dir = side();
  add({ type, x: dir > 0 ? -80 : W + 80, y: rand(H * .1, H * .9), vx: dir * speed, life: (W + 180) / speed, ...extra });
}

const ELEMENTS = {
  raiton: { mode: 1, idle(dt) {
    if (every(1.4, dt)) {
      const x = rand(0, W), y = rand(H * .25, H * .75);
      bolt(x + rand(-150, 150), -20, x, y, rand(.7, 1.1));
      flashAt(x, y * .4, .45);
    }
    if (every(8, dt)) { const p = edge(every(.5, 1)); if (p) zap(p.x, p.y, rand(-110, 110), rand(-8, 8)); }
    if (every(16, dt)) add({ type: 'spark', color: '#fff27a', x: rand(0, W), y: rand(0, H), vx: rand(-500, 500), vy: rand(-500, 500), life: rand(.06, .16) });
    if (every(.35, dt)) add({ type: 'orb', x: rand(0, W), y: rand(H * .15, H * .85), vx: rand(-90, 90), vy: rand(-40, 40), size: rand(14, 26), life: rand(2.5, 4.5) });
  } },
  katon: { mode: 2, idle(dt) {
    if (every(34, dt)) add({ type: 'spark', color: '#ffb347', x: rand(0, W), y: H + 10, vx: rand(-40, 40), vy: rand(-300, -90), life: rand(1, 3.5) });
    if (every(6, dt)) add({ type: 'glow', color: 'orange', x: rand(0, W), y: H + 20, vy: rand(-170, -70), size: rand(18, 42), life: rand(1, 2.2) });
    if (every(18, dt)) { const p = edge(false); if (p) add({ type: 'glow', top: true, color: 'orange', ...p, vx: rand(-10, 10), vy: rand(-75, -30), size: rand(5, 12), life: rand(.35, .8) }); }
    if (every(.45, dt)) cross('fireball', rand(420, 620), { vy: rand(-30, 40), size: rand(14, 24) });
  } },
  suiton: { mode: 3, idle(dt) {
    if (every(14, dt)) add({ type: 'bubble', x: rand(0, W), y: H + 10, vy: rand(-120, -40), size: rand(3, 11), life: rand(3, 7) });
    if (every(.8, dt)) impact(rand(0, W), rand(0, H));
    if (every(2.5, dt)) add({ type: 'ripple', x: rand(0, W), y: rand(0, H), size: rand(40, 120), life: 2.2 });
    if (every(2, dt) && particles.filter((p) => p.type === 'koi').length < 5) cross('koi', rand(55, 120), { size: rand(18, 32) });
    if (every(7, dt)) { const p = edge(true); if (p) add({ type: 'drop', top: true, x: p.x, y: p.y + 6, vy: 20, g: 700, size: rand(2, 3.5), life: .8 }); }
  } },
  doton: { mode: 4, idle(dt) {
    if (every(18, dt)) add({ type: 'glow', color: 'dust', x: rand(0, W), y: rand(0, H), vx: rand(-12, 12), vy: rand(5, 25), size: rand(2, 6), life: rand(2, 5) });
    if (every(1.8, dt)) add({ ...rock(rand(5, 17)), x: rand(0, W), y: -20, vx: rand(-20, 20), vy: rand(40, 120), g: 170, life: 5 });
    if (every(8, dt)) { const p = edge(true); if (p) add({ ...rock(rand(2, 4)), top: true, x: p.x, y: p.y + 6, g: 900, life: .8 }); }
  } },
  futon: { mode: 5, idle(dt) {
    if (every(9, dt)) add({ type: 'leaf', x: -30, y: rand(0, H), vx: rand(150, 380), vy: rand(-40, 40), size: rand(7, 15), vr: rand(-6, 6), life: rand(4, 9) });
    if (every(7, dt)) add({ type: 'petal', x: -20, y: rand(-H * .2, H), vx: rand(90, 220), vy: rand(20, 70), size: rand(5, 9), vr: rand(-4, 4), life: rand(5, 10) });
    if (every(24, dt)) add({ type: 'spark', color: '#d9fff0', x: rand(-100, W), y: rand(0, H), vx: rand(600, 1100), life: rand(.15, .4) });
    if (every(1.2, dt)) add({ type: 'gust', x: rand(0, W), y: rand(0, H), vx: rand(180, 360), size: rand(30, 80), life: 1.1 });
    if (every(5, dt)) { const p = edge(false); if (p) add({ type: 'leaf', top: true, ...p, vx: rand(120, 300), vy: rand(-60, 20), size: rand(4, 8), vr: rand(-9, 9), life: .9 }); }
  } },
};

// The "Zenkai" design without a chakra nature still moves.
const ZENKAI = { idle(dt) {
  if (every(12, dt)) add({ type: 'glow', color: 'orange', x: rand(0, W), y: H + 10, vy: rand(-110, -40), size: rand(3, 9), life: rand(2, 5) });
  if (every(.6, dt)) cross('shuriken', rand(500, 800), { size: rand(9, 14), vr: rand(14, 22) });
} };
