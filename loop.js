// Behaviour of the particles that move along a path or react to the mouse.
function steer(p, dt) {
  if (p.type === 'fireball') {
    const k = Math.min(1, p.age / p.life), e = k * k;
    p.x = p.sx + (p.tx - p.sx) * e;
    p.y = p.sy + (p.ty - p.sy) * e;
    for (let i = 0; i < 3; i++) add(flame(p.x + rand(-25, 25), p.y + rand(-10, 30), rand(14, 34), { vy: rand(-40, 120), life: rand(.2, .5) }));
    if (p.age + dt >= p.life) {
      burst(110, p.tx, p.ty, 620, () => flame(p.tx, p.ty, rand(20, 65), { life: rand(.4, 1.3), drag: 2.2, g: -220 }));
      burst(60, p.tx, p.ty, 950, () => ({ type: 'spark', color: '#ffd27a', life: rand(.5, 1.5), g: 500, drag: 1.3 }));
      burst(12, p.tx, p.ty, 200, () => ({ type: 'smoke', size: rand(50, 90), life: rand(1, 2.2), drag: 1.5, g: -80 }));
      impact(p.tx, p.ty);
      flashAt(p.tx, p.ty, 1);
      shake(24);
    }
  } else if (p.type === 'dragon') {
    const t = p.age / .9;
    if (t <= 1) {
      const u = 1 - t, c1y = p.ty - H * .45, c2x = p.tx + (p.tx - p.sx) * .55, c2y = p.ty - H * .2;
      const x = u * u * u * p.sx + 3 * u * u * t * p.sx + 3 * u * t * t * c2x + t * t * t * p.tx;
      const y = u * u * u * p.sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p.ty;
      p.trail.push([x + Math.sin(t * 22) * 28 * u, y + Math.cos(t * 22) * 28 * u]);
      if (p.trail.length > 36) p.trail.shift();
      add({ type: 'drop', x, y, vx: rand(-120, 120), vy: rand(-120, 120), g: 900, size: rand(2, 5), life: .6 });
    } else {
      p.trail.shift();
      if (!p.hit) {
        p.hit = true;
        ELEMENTS.suiton.strike(p.tx, p.ty);
        burst(110, p.tx, p.ty, 850, () => ({ type: 'drop', size: rand(3, 9), life: rand(.6, 1.6), g: 1200 }));
        add({ type: 'ring', x: p.tx, y: p.ty, color: '#e8fcff', grow: 850, life: .7 });
        shake(20);
      }
    }
  } else if (p.type === 'leaf' || (current?.mode === 5 && p.type === 'spark')) {
    const dx = p.x - mouse.x, dy = p.y - mouse.y, r = Math.hypot(dx, dy) || 1;
    if (r < 230) {
      const f = (1 - r / 230) * dt * (mouse.downAt === null ? 2600 : 6000);
      p.vx = (p.vx + (-dy - dx * .45) / r * f) * (1 - dt);
      p.vy = (p.vy + (dx - dy * .45) / r * f) * (1 - dt);
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min((now - last) / 1000, .05));
  last = now;
  time += dt;
  fade = Math.min(1, fade + dt * 1.6);
  flash[2] *= Math.exp(-dt * 7);
  for (let i = 2; i < 30; i += 3) impacts[i] += dt;

  if (current) {
    // A short press stays a click; charging starts after 180 ms.
    mouse.charge = mouse.downAt === null ? 0 : Math.max(0, Math.min(1, (time - mouse.downAt - .18) / 1.2));
    // While working, cursor effects stay off screen so they do not cover the interface.
    current.idle(dt, document.body.dataset.view === 'jutsu' ? mouse : { x: -999, y: -999, moved: 0 });
    if (mouse.charge > 0) current.hold(dt, mouse, mouse.charge);
  }

  background?.({ mouse: toShader(mouse.x, mouse.y), time, mode: current?.mode ?? 0, charge: mouse.charge, fade, imp: impacts, flash });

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

  shaking *= Math.exp(-dt * 9);
  const t = shaking > .3 ? `translate(${rand(-shaking, shaking)}px, ${rand(-shaking, shaking)}px) scale(${1 + shaking / 300})` : '';
  bgCanvas.style.transform = fxCanvas.style.transform = t;
}

resize();
mouse.x = W * .66;
mouse.y = H * .45;
clearImpacts();
requestAnimationFrame(frame);
