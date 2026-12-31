const bgCanvas = document.getElementById('bg');
const fxCanvas = document.getElementById('fx');
const ctx = fxCanvas.getContext('2d');
// Particles flagged `top` are drawn above the interface.
const topCanvas = document.getElementById('top');
const topCtx = topCanvas.getContext('2d');
const background = createBackground(bgCanvas);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let W, H, dpr, current = null, time = 0, last = performance.now(), fade = 0, shaking = 0;
const mouse = { x: 0, y: 0, moved: 0, downAt: null, charge: 0 };
const impacts = new Float32Array(30);
const flash = new Float32Array(3);
let nextImpact = 0;

const toShader = (x, y) => [(x - W / 2) / H, (H / 2 - y) / H];

function shake(amount) { if (!calm) shaking = Math.max(shaking, amount); }
function flashAt(x, y, strength) { flash.set([...toShader(x, y), strength * (calm ? .2 : 1)]); }
function impact(x, y) {
  impacts.set([...toShader(x, y), 0], nextImpact * 3);
  nextImpact = (nextImpact + 1) % 10;
}
function clearImpacts() { for (let i = 2; i < 30; i += 3) impacts[i] = 100; }

function resize() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);
  fxCanvas.width = topCanvas.width = W * dpr;
  fxCanvas.height = topCanvas.height = H * dpr;
  // The shader is the expensive part, so it renders below screen resolution.
  bgCanvas.width = Math.round(W * Math.min(dpr, 1) * .65);
  bgCanvas.height = Math.round(H * Math.min(dpr, 1) * .65);
}

function select(key) {
  current = ELEMENTS[key] || null;
  localStorage.setItem('zenkai-design', current ? key : '');
  particles.length = 0;
  clearImpacts();
  flash[2] = 0;
  fade = 0;
  mouse.downAt = null;
  mouse.charge = 0;
  document.body.dataset.element = current ? key : 'none';
  for (const b of document.querySelectorAll('#menu button')) b.setAttribute('aria-pressed', b.dataset.el === key);

  const info = document.getElementById('info');
  info.hidden = true;
  document.getElementById('hint').textContent = current ? current.hint : '';
  if (!current) return;
  for (const id of ['kanji', 'name', 'german', 'text']) document.getElementById(id).textContent = current[id];
  document.getElementById('facts').innerHTML = Object.entries(current.facts).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  info.offsetWidth; // restart the entry animation
  info.hidden = false;
}

function point(e) {
  mouse.moved += Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}

addEventListener('pointermove', point);
addEventListener('pointerdown', (e) => {
  if (!current || e.button !== 0 || document.body.dataset.view !== 'jutsu' || e.target.closest('#nav')) return;
  point(e);
  mouse.downAt = time;
  current.strike(mouse.x, mouse.y);
});
addEventListener('pointerup', () => {
  if (current && mouse.downAt !== null && mouse.charge >= .3) current.release(mouse.x, mouse.y, mouse.charge);
  mouse.downAt = null;
});
for (const type of ['pointercancel', 'blur']) addEventListener(type, () => { mouse.downAt = null; });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, dialog')) return;
  if (e.key === 'Escape') select(null);
  const key = Object.keys(ELEMENTS)[e.key - 1];
  if (key) select(key);
});
document.getElementById('menu').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (button) select(button.dataset.el);
});
addEventListener('resize', resize);
