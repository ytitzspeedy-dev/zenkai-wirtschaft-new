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
const SPRITES = { orange: sprite('#ffd36bcc', '#ff4d0577'), dust: sprite('#d9ad7388', '#8a5a2c44'), violet: sprite('#fffbe0cc', '#8b3dff66') };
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
const SOLID = new Set(['rock', 'leaf', 'shuriken', 'smoke', 'koi', 'petal']);

const DRAW = {
  wisp(ctx, p, k) {
    ctx.globalAlpha = k * .8;
    ctx.fillStyle = p.color;
    circle(ctx, p.x, p.y, p.size * k);
    ctx.fill();
  },
  ring(ctx, p, k) {
    ctx.globalAlpha = k;
    circle(ctx, p.x, p.y, p.size * (1 - k * k));
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1 + 7 * k;
    ctx.stroke();
  },
  shuriken(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 3);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.age * p.vr);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8, r = p.size * (i % 2 ? .38 : 1.5);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#cfd8e3';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#1b0f0a';
    ctx.stroke();
    circle(ctx, 0, 0, p.size * .25);
    ctx.fillStyle = '#1b0f0a';
    ctx.fill();
  },
  smoke(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 1.8);
    circle(ctx, p.x, p.y, p.size * (1.5 - k * .7));
    ctx.fillStyle = '#efeae0';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#8d877c';
    ctx.stroke();
  },
  bolt(ctx, p, k) {
    ctx.globalAlpha = k;
    line(ctx, p.path, 16 * p.width, '#7a2cff40');
    line(ctx, p.path, 6 * p.width, '#b77bffa0');
    line(ctx, p.path, 1.8 * p.width, '#fffbe0');
  },
  spark(ctx, p, k) {
    ctx.globalAlpha = k;
    line(ctx, [[p.x, p.y], [p.x - p.vx * .035, p.y - p.vy * .035]], 2, p.color);
  },
  glow(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 1.6);
    glow(ctx, p.color, p.x, p.y, p.size * (.4 + k * .6));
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
  orb(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 4, (1 - k) * 6);
    glow(ctx, 'violet', p.x, p.y, p.size * 2.6);
    for (let i = 0; i < 4; i++) {
      const a = rand(0, TAU);
      line(ctx, jag(p.x, p.y, p.x + Math.cos(a) * p.size * 2.2, p.y + Math.sin(a) * p.size * 2.2, 12), 1.4, '#fffbe0');
    }
  },
  fireball(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 5);
    for (let i = 7; i >= 0; i--) {
      glow(ctx, 'orange', p.x - p.vx * i * .025 + rand(-3, 3), p.y - p.vy * i * .025 + rand(-3, 3), p.size * (2.4 - i * .22));
    }
  },
  ripple(ctx, p, k) {
    ctx.strokeStyle = '#9fe8ff';
    ctx.lineWidth = 1.5;
    for (const scale of [1, .6]) {
      ctx.globalAlpha = k * .8;
      ctx.beginPath();
      const r = p.size * (1 - k) * scale;
      ctx.ellipse(p.x, p.y, r, r * .45, 0, 0, TAU);
      ctx.stroke();
    }
  },
  koi(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 8, (1 - k) * 8) * .9;
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    const s = p.size, sway = Math.sin(p.age * 6 + s) * s * .45;
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.bezierCurveTo(s * .6, -s * .55, -s * .5, -s * .4, -s, sway * .4);
    ctx.bezierCurveTo(-s * .5, s * .4, s * .6, s * .55, s, 0);
    ctx.fillStyle = '#f4f1ea';
    ctx.fill();
    ctx.fillStyle = '#ff7a2f';
    ctx.beginPath();
    ctx.moveTo(-s * .9, sway * .4);
    ctx.lineTo(-s * 1.7, sway - s * .4);
    ctx.quadraticCurveTo(-s * 1.35, sway, -s * 1.7, sway + s * .4);
    ctx.fill();
    circle(ctx, s * .18, -s * .06, s * .23);
    ctx.fill();
    circle(ctx, -s * .42, s * .06, s * .16);
    ctx.fill();
    ctx.fillStyle = '#10131f';
    for (const y of [-.17, .17]) { circle(ctx, s * .68, s * y, s * .06); ctx.fill(); }
  },
  petal(ctx, p, k) {
    ctx.globalAlpha = Math.min(1, k * 4);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, .35 + Math.abs(Math.sin(p.age * 4 + p.size)) * .65);
    ctx.beginPath();
    ctx.moveTo(-p.size, 0);
    ctx.bezierCurveTo(-p.size * .3, -p.size, p.size, -p.size * .7, p.size * .6, 0);
    ctx.bezierCurveTo(p.size, p.size * .7, -p.size * .3, p.size, -p.size, 0);
    ctx.fillStyle = '#ffb7cd';
    ctx.fill();
  },
  gust(ctx, p, k) {
    ctx.globalAlpha = Math.sin(k * Math.PI) * .55;
    ctx.strokeStyle = '#d9fff0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, p.age * 7, p.age * 7 + 4);
    ctx.stroke();
  },
};
