// One draw function per particle type. k = remaining life, 1 -> 0.
function sprite(inner, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(.35, outer);
  grad.addColorStop(1, 'transparent');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}
const SPRITES = {
  orange: sprite('#ffd36bcc', '#ff4d0577'), yellow: sprite('#fffbe0dd', '#ffae2277'),
  blue: sprite('#cfe4ffcc', '#2f63ff66'), white: sprite('#ffffff', '#cfe8ff99'),
  water: sprite('#8fe6ffaa', '#0b7fd077'), wind: sprite('#f0fffacc', '#35d9a455'),
  dust: sprite('#d9ad7388', '#8a5a2c44'), smoke: sprite('#1a100ccc', '#1a100c66'),
};
const glow = (ctx, color, x, y, r) => ctx.drawImage(SPRITES[color], x - r, y - r, r * 2, r * 2);
const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0), 0, TAU); };
const line = (ctx, points, width, color) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
};

// Types drawn opaque; everything else is added as light.
const SOLID = new Set(['rock', 'slab', 'smoke', 'leaf']);

const DRAW = {
  bolt(ctx, p, k) {
    ctx.globalAlpha = k;
    line(ctx, p.path, 16 * p.width, '#2f5bff30');
    line(ctx, p.path, 6 * p.width, '#6f9dff80');
    line(ctx, p.path, 1.8 * p.width, '#f4faff');
  },
  spark(ctx, p, k) {
    ctx.globalAlpha = k;
    line(ctx, [[p.x, p.y], [p.x - p.vx * .035, p.y - p.vy * .035]], 2, p.color);
  },
  glow(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 1.6);
    glow(ctx, p.color, p.x, p.y, p.size * (.4 + k * .6));
  },
  smoke(ctx, p, k) {
    ctx.globalAlpha = k * .5;
    glow(ctx, p.color || 'smoke', p.x, p.y, p.size * (2 - k));
  },
  ring(ctx, p, k) {
    ctx.globalAlpha = k;
    circle(ctx, p.x, p.y, p.grow * p.age);
    ctx.lineWidth = 1 + 10 * k;
    ctx.strokeStyle = p.color;
    ctx.stroke();
  },
  drop(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 2);
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * (1 + Math.hypot(p.vx, p.vy) / 250), p.size * .7, 0, 0, TAU);
    ctx.fillStyle = '#7fd8ffaa';
    ctx.fill();
  },
  bubble(ctx, p, k) {
    ctx.globalAlpha = Math.min(.7, k * 2);
    const x = p.x + Math.sin(p.age * 4 + p.size) * 6;
    circle(ctx, x, p.y, p.size);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#bff2ff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - p.size * .45, p.y - p.size * .45, 1.8, 1.8);
  },
  orb(ctx, p) {
    glow(ctx, 'water', p.x, p.y, p.size * 2);
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = i / 40 * TAU, r = p.size * (1 - j * .2) + Math.sin(a * (3 + j) + time * (8 + j * 3)) * p.size * .07;
        ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
      }
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ['#e8fcff', '#63d4ff', '#1b8fe0'][j];
      ctx.stroke();
    }
  },
  rock(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 3);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.beginPath();
    p.shape.forEach(([x, y]) => ctx.lineTo(x * p.size, y * p.size));
    ctx.closePath();
    const g = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
    g.addColorStop(0, '#b08a64');
    g.addColorStop(1, '#2b1a0e');
    ctx.fillStyle = g;
    ctx.fill();
  },
  leaf(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 3);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, .35 + Math.abs(Math.sin(p.age * 5 + p.size)) * .65);
    ctx.beginPath();
    ctx.moveTo(-p.size, 0);
    ctx.quadraticCurveTo(0, -p.size * .9, p.size, 0);
    ctx.quadraticCurveTo(0, p.size * .9, -p.size, 0);
    ctx.fillStyle = p.size > 10 ? '#5fae3c' : '#8ccf4d';
    ctx.fill();
    line(ctx, [[-p.size * 1.4, 0], [p.size * .7, 0]], 1, '#2c5a1c');
  },
  arc(ctx, p, k) {
    ctx.globalAlpha = k * .8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, p.rot, p.rot + 1.7);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#d9fff0';
    ctx.stroke();
  },
  blade(ctx, p, k) {
    ctx.globalAlpha = k;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.beginPath();
    ctx.arc(-p.size * .6, 0, p.size, -1.1, 1.1);
    ctx.arc(-p.size * 1.05, 0, p.size * 1.15, .8, -.8, true);
    ctx.fillStyle = '#eafff8';
    ctx.fill();
  },
  shuriken(ctx, p) { ctx.globalAlpha = .4; rasenshuriken(ctx, p.x, p.y, p.size); },
  vortex(ctx, p, k) {
    const r = p.size * (.5 + Math.min(1, p.age * 2.5) * .9);
    ctx.globalAlpha = Math.min(1, k * 2);
    rasenshuriken(ctx, p.x, p.y, r);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + time * (i % 2 ? 11 : -8);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (.3 + (i % 7) * .14), a, a + 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#cfffee';
      ctx.stroke();
    }
  },
  fireball(ctx, p) {
    const r = p.size * (.35 + p.age / p.life * .65);
    glow(ctx, 'orange', p.x, p.y, r * 2.4);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + time * 9;
      glow(ctx, 'orange', p.x + Math.cos(a) * r * .55, p.y + Math.sin(a) * r * .55, r);
    }
    glow(ctx, 'yellow', p.x, p.y, r * 1.15);
  },
};

function rasenshuriken(ctx, x, y, r) {
  glow(ctx, 'wind', x, y, r * 1.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 24);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(TAU / 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * .28);
    ctx.quadraticCurveTo(r * .9, -r * .55, r * 1.55, r * .12);
    ctx.quadraticCurveTo(r * .8, -r * .05, r * .28, 0);
    ctx.fillStyle = '#9fffe055';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#f2fffbcc";
    ctx.stroke();
  }
  ctx.restore();
  glow(ctx, 'white', x, y, r * .55);
}
