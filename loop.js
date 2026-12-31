// Leaves and wind streaks swirl around the mouse.
function steer(p, dt) {
  if (p.type === 'koi') {
    // Koi swim away from the mouse.
    const dy = p.y - mouse.y, d = Math.hypot(p.x - mouse.x, dy);
    p.vy = d < 170 ? p.vy + dy / (d || 1) * 260 * dt : p.vy * (1 - dt);
    return;
  }
  if (p.type !== 'leaf' && p.type !== 'petal' && !(current?.mode === 5 && p.type === 'spark')) return;
  const dx = p.x - mouse.x, dy = p.y - mouse.y, r = Math.hypot(dx, dy) || 1;
  if (r >= 230) return;
  const f = (1 - r / 230) * dt * 2600;
  p.vx = (p.vx + (-dy - dx * .45) / r * f) * (1 - dt);
  p.vy = (p.vy + (dx - dy * .45) / r * f) * (1 - dt);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min((now - last) / 1000, .05));
  last = now;
  time += dt;
  fade = Math.min(1, fade + dt * 1.6);
  flash[2] *= Math.exp(-dt * 7);
  for (let i = 2; i < 30; i += 3) impacts[i] += dt;
  // Fewer particles on small screens.
  (current ?? ZENKAI).idle(dt * Math.min(1, Math.max(.45, W / 1300)));

  background?.({ mouse: toShader(mouse.x, mouse.y), time, mode: current?.mode ?? 0, charge: 0, fade, imp: impacts, flash });

  for (const c of [ctx, topCtx]) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.lineCap = c.lineJoin = 'round';
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    const slow = Math.exp(-p.drag * dt);
    p.vx *= slow;
    p.vy = p.vy * slow + p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    steer(p, dt);
    const layer = p.top ? topCtx : ctx;
    layer.save();
    layer.globalCompositeOperation = SOLID.has(p.type) ? 'source-over' : 'lighter';
    DRAW[p.type](layer, p, 1 - p.age / p.life);
    layer.restore();
  }
}

resize();
mouse.x = W * .66;
mouse.y = H * .45;
clearImpacts();
requestAnimationFrame(frame);
