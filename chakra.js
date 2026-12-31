// Ambient background effects, one set per chakra nature. idle runs every frame.
const ELEMENTS = {
  raiton: { mode: 1, idle(dt) {
    if (Math.random() > dt * .7) return;
    const x = rand(0, W), y = rand(H * .25, H * .7);
    bolt(x + rand(-150, 150), -20, x, y, .7);
    flashAt(x, y * .4, .5);
  } },
  katon: { mode: 2, idle(dt) {
    if (Math.random() < dt * 28) add({ type: 'spark', color: '#ffb347', x: rand(0, W), y: H + 10, vx: rand(-40, 40), vy: rand(-280, -90), life: rand(1, 3.5) });
  } },
  suiton: { mode: 3, idle(dt) {
    if (Math.random() < dt * 8) add({ type: 'bubble', x: rand(0, W), y: H + 10, vy: rand(-110, -40), size: rand(2, 8), life: rand(3, 7) });
    if (Math.random() < dt * .8) impact(rand(0, W), rand(0, H));
  } },
  doton: { mode: 4, idle(dt) {
    if (Math.random() < dt * 12) add({ type: 'glow', color: 'dust', x: rand(0, W), y: rand(0, H), vx: rand(-12, 12), vy: rand(5, 25), size: rand(2, 5), life: rand(2, 5) });
  } },
  futon: { mode: 5, idle(dt) {
    if (Math.random() < dt * 7) add({ type: 'leaf', x: -30, y: rand(0, H), vx: rand(150, 380), vy: rand(-40, 40), size: rand(7, 15), vr: rand(-6, 6), life: rand(4, 9) });
    if (Math.random() < dt * 18) add({ type: 'spark', color: '#d9fff0', x: rand(-100, W), y: rand(0, H), vx: rand(600, 1100), life: rand(.15, .4) });
  } },
};
