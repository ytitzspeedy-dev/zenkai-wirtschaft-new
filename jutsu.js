// Water dragon: a tapered body with fins and scales, then the head.
DRAW.dragon = (ctx, p) => {
  const n = p.trail.length;
  if (n < 3) return;
  const s = p.size;
  for (const [scale, color] of [[2.5, '#0a6fd038'], [1.5, '#1b9be899'], [.8, '#6fd8ffaa'], [.22, '#f0fdff']]) {
    for (let i = 1; i < n; i++) line(ctx, [p.trail[i - 1], p.trail[i]], s * scale * (.15 + .85 * i / n), color);
  }
  for (let i = 2; i < n - 2; i += 2) {
    const [x, y] = p.trail[i], [px, py] = p.trail[i - 1];
    const a = Math.atan2(y - py, x - px), r = s * (.2 + .7 * i / n);
    ctx.beginPath();
    ctx.arc(x, y, r * .7, a - 1.3, a + 1.3);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#d4f6ffaa';
    ctx.stroke();
    const nx = Math.sin(a), ny = -Math.cos(a), side = Math.cos(a) < 0 ? -1 : 1;
    line(ctx, [[x + nx * r * side, y + ny * r * side], [x + nx * r * 1.9 * side - Math.cos(a) * r, y + ny * r * 1.9 * side - Math.sin(a) * r]], 3, '#8fe4ffcc');
  }

  const [x, y] = p.trail[n - 1], [px, py] = p.trail[n - 3];
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(y - py, x - px));
  if (x < px) ctx.scale(1, -1);
  glow(ctx, 'water', s * .6, 0, s * 2.2);
  const shape = (points, fill) => {
    ctx.beginPath();
    points.forEach(([a, b]) => ctx.lineTo(a * s, b * s));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#e6fbff';
    ctx.stroke();
  };
  // upper skull and snout, lower jaw, two horns
  shape([[-.6, -.55], [.3, -.85], [.8, -.55], [1.5, -.5], [2.1, -.3], [2.05, -.02], [1.6, .02], [1.4, .18], [1.2, 0], [.5, .1], [-.5, .3]], '#1b8fe0b0');
  shape([[-.4, .35], [.5, .35], [1, .55], [1.75, .75], [1.55, .98], [.6, .9], [-.3, .7]], '#1477c4b0');
  shape([[.1, -.75], [-.8, -1.25], [-1.7, -1.3], [-.9, -.95], [-.4, -.55]], '#8fe4ffaa');
  shape([[-.3, -.6], [-1.2, -.8], [-1.9, -.65], [-1, -.45]], '#8fe4ffaa');
  for (const t of [.75, 1.05, 1.35]) shape([[t, .05], [t + .09, .3], [t + .18, .05]], '#f4feff');
  glow(ctx, 'white', s * .55, -s * .42, s * .34);
  for (const dir of [-.1, .55]) {
    ctx.beginPath();
    ctx.moveTo(s * 1.8, -s * .15);
    ctx.bezierCurveTo(s * 1.6, s * (dir + .8), s * .2, s * (dir + Math.sin(time * 9) * .4 + 1), -s * 1.2, s * (dir + 1.2));
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c9f3ff';
    ctx.stroke();
  }
};

// Stone grain, generated once and tiled over the earth wall.
const STONE = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#6b4c32';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const big = i < 160;
    g.fillStyle = Math.random() < .5 ? `rgba(20,11,5,${big ? .22 : .5})` : `rgba(196,155,112,${big ? .18 : .4})`;
    g.beginPath();
    g.ellipse(rand(0, 256), rand(0, 256), big ? rand(6, 22) : rand(.5, 2.5), big ? rand(4, 14) : rand(.5, 2), rand(0, 3), 0, TAU);
    g.fill();
  }
  return c;
})();

DRAW.slab = (ctx, p) => {
  const rise = Math.min(1, p.age / .22), sink = Math.max(0, p.age - p.life + .6) / .6;
  const top = p.y - p.height * (1 - Math.pow(1 - rise, 3)) * (1 - sink);
  // Jagged crack lines are chosen once so they do not flicker.
  p.cracks ??= Array.from({ length: 3 }, () => {
    let x = rand(-30, 30), y = rand(15, p.height * .7);
    return Array.from({ length: 6 }, () => [x += rand(-16, 16), y += rand(8, 30)]);
  });
  ctx.translate(p.x, top);
  const depth = p.y - top + 40;
  ctx.beginPath();
  ctx.moveTo(-52, depth);
  ctx.lineTo(-46, depth * .55);
  p.top.forEach((o, i) => ctx.lineTo(-40 + i * 20, o));
  ctx.lineTo(46, depth * .4);
  ctx.lineTo(52, depth);
  ctx.closePath();
  ctx.fillStyle = ctx.createPattern(STONE, 'repeat');
  ctx.fill();
  const g = ctx.createLinearGradient(-50, 0, 50, 0);
  g.addColorStop(0, '#ffd7a030');
  g.addColorStop(.35, '#0000');
  g.addColorStop(1, '#000000b0');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  for (const crack of p.cracks) {
    line(ctx, crack, 3.5, '#140a04cc');
    line(ctx, crack.map(([x, y]) => [x + 2, y + 1]), 1, '#c99d7066');
  }
  line(ctx, p.top.map((o, i) => [-40 + i * 20, o + 3]), 5, '#d6ab7c88');
};
