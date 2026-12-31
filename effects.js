// Particle helpers. Drawn and updated in script.js.
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const particles = [];
const add = (p) => {
  if (particles.length < 900) particles.push({ vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, age: 0, life: 1, size: 4, ...p });
};
const burst = (n, x, y, speed, make) => {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(speed * .2, speed);
    add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, ...make() });
  }
};

// Midpoint displacement gives the jagged lightning shape.
function jag(x1, y1, x2, y2, spread) {
  if (spread < 4) return [[x1, y1], [x2, y2]];
  const mx = (x1 + x2) / 2 + rand(-spread, spread), my = (y1 + y2) / 2 + rand(-spread, spread);
  return [...jag(x1, y1, mx, my, spread / 2), ...jag(mx, my, x2, y2, spread / 2).slice(1)];
}
function bolt(x1, y1, x2, y2, width = 1, life = .22) {
  const spread = Math.hypot(x2 - x1, y2 - y1) * .18;
  const path = jag(x1, y1, x2, y2, spread);
  add({ type: 'bolt', path, width, life });
  if (width > .8) {
    const [bx, by] = path[Math.floor(rand(.2, .7) * path.length)];
    add({ type: 'bolt', path: jag(bx, by, bx + rand(-160, 160), by + rand(20, 200), 40), width: width * .4, life });
  }
}

const rock = (size, extra) => ({
  type: 'rock', size, vr: rand(-6, 6),
  shape: Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * TAU) * rand(.65, 1.25), Math.sin(i / 7 * TAU) * rand(.65, 1.25)]),
  ...extra,
});
const flame = (x, y, size, extra) => ({ type: 'glow', x, y, size, color: Math.random() < .3 ? 'yellow' : 'orange', ...extra });

// Per element: idle runs every frame, hold while charging (c = 0..1),
// strike on click, release after charging.
const ELEMENTS = {};
