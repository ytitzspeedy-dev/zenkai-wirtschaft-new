// Shared data and helpers. Storage keys and format match the previous site,
// so existing invoices and bookings carry over on the same domain.
const Z = {};
Z.$ = (id) => document.getElementById(id);
Z.el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null && c !== false));
  return node;
};
Z.ryo = (n) => `${Math.round(n).toLocaleString('de-DE')} Ryo`;
Z.int = (v, min = 0) => Math.max(min, Math.floor(Number(v)) || 0);
Z.read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
Z.write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { Z.toast('Speichern im Browser nicht möglich.'); }
};

Z.state = (() => {
  const base = [['Chakra-Metall', 50000], ['Eisenbarren', 5000], ['Eisenerz', 1000], ['Exemplare', 250], ['Goldbarren', 5000], ['Goldnugget', 1000], ['Harz', 250], ['Holz', 500], ['Steinsalz', 1000], ['Titanbarren', 5000], ['Titanerz', 1000]];
  const extra = ['Kupferbarren', 'Kohle', 'Fell', 'Fleisch', 'Lachs', 'Lavendel', 'Bambussprosse', 'Nori-Algen', 'Wildhonig'];
  const s = Z.read('wirtschaftsrechner', null) || { items: base.map(([name, price], id) => ({ id, name, price })), cart: {}, budget: 0 };
  if (!s.res2) {
    extra.forEach((name, n) => { if (!s.items.some((i) => i.name === name)) s.items.push({ id: 100 + n, name, price: 0 }); });
    s.res2 = true;
  }
  // The seeded copper entry was renamed; id and price stay, so invoices keep working.
  const copper = s.items.find((i) => i.id === 100 && i.name === 'Kupfer');
  if (copper && !s.items.some((i) => i.name === 'Kupferbarren')) copper.name = 'Kupferbarren';
  return Object.assign(s, { saved: s.saved || [], from: s.from || '', to: s.to || '', eco: s.eco ?? s.budget ?? '' });
})();

Z.item = (id) => Z.state.items.find((i) => i.id == id);
Z.lines = (cart = Z.state.cart) => Object.entries(cart).map(([id, n]) => ({ item: Z.item(id), n })).filter((l) => l.item);
Z.total = () => Z.lines().reduce((sum, l) => sum + l.item.price * l.n, 0);
Z.save = () => {
  Z.state.budget = Number(Z.state.eco) || 0;
  Z.write('wirtschaftsrechner', Z.state);
};

Z.pic = (item) => {
  const src = item.img || (art[item.name] && !item.custom ? artUrl(item.name) : !item.icon || item.icon === '📦' ? artUrl('Schriftrolle') : null);
  return src ? Z.el('img', { className: 'pic', src, alt: '', draggable: false }) : Z.el('span', { className: 'pic', textContent: item.icon });
};

Z.toast = (text) => {
  const node = Z.$('toast');
  node.textContent = text;
  node.className = '';
  node.offsetWidth; // restart the animation
  node.className = 'show';
};
Z.copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    prompt('Bitte manuell kopieren:', text);
    return false;
  }
};

// Animated number roll, used for all money displays.
Z.count = (node, value, format = Z.ryo) => {
  const from = node.value ?? value;
  node.value = value;
  cancelAnimationFrame(node.raf);
  const start = performance.now();
  const step = (now) => {
    const k = calm ? 1 : Math.max(0, Math.min(1, (now - start) / 450));
    node.textContent = format(from + (value - from) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) node.raf = requestAnimationFrame(step);
  };
  step(start);
};

// Small burst above the UI in the style of the selected chakra nature.
Z.burst = (x, y, amount = 18) => {
  if (calm) return;
  const mode = current?.mode ?? 1;
  burst(amount, x, y, 320, () => {
    const extra = { top: true, life: rand(.3, .8), drag: 2.5 };
    if (mode === 2) return { ...extra, type: 'glow', color: 'orange', size: rand(7, 16), g: -300 };
    if (mode === 3) return { ...extra, type: 'drop', size: rand(2, 4), g: 900 };
    if (mode === 4) return { ...extra, ...rock(rand(3, 7)), g: 1200 };
    if (mode === 5) return { ...extra, type: 'leaf', size: rand(5, 9), vr: rand(-12, 12), life: rand(.6, 1.1) };
    return { ...extra, type: 'spark', color: '#bfe3ff', g: 400 };
  });
};
