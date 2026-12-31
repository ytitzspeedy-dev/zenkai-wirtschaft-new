// Tabs, the flying item and the first render.
(() => {
  const { $, el } = Z;

  Z.render = () => {
    Z.save();
    Z.renderInventory();
    Z.renderBill();
    Z.renderArchive();
    Z.renderCraft();
  };

  // A copy of the item picture arcs from the click into the scroll.
  Z.fly = (item, x, y, amount) => {
    Z.burst(x, y, amount > 1 ? 34 : 14);
    if (calm) return;
    const ghost = el('div', { className: 'flyer' }, Z.pic(item), el('b', { textContent: `+${amount}` }));
    document.body.append(ghost);
    const target = $('total').getBoundingClientRect();
    const tx = target.x + target.width / 2, ty = Math.min(innerHeight - 40, target.y + target.height / 2);
    const at = (px, py, scale, turn) => `translate(${px - 32}px, ${py - 32}px) scale(${scale}) rotate(${turn}deg)`;
    ghost.animate(
      [{ transform: at(x, y, 1, 0) }, { transform: at((x + tx) / 2, Math.min(y, ty) - 140, 1.35, 200), offset: .45 }, { transform: at(tx, ty, .3, 360) }],
      { duration: 620, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' },
    ).onfinish = () => { ghost.remove(); Z.burst(tx, ty, 10); };
  };

  function show(view) {
    document.body.dataset.view = view;
    for (const page of document.querySelectorAll('.page')) page.hidden = page.dataset.page !== view;
    for (const tab of document.querySelectorAll('#tabs button')) tab.setAttribute('aria-pressed', tab.dataset.tab === view);
    particles.length = 0;
    scrollTo(0, 0);
  }
  $('tabs').onclick = (e) => {
    const tab = e.target.closest('button');
    if (tab) show(tab.dataset.tab);
  };
  addEventListener('storage', (e) => { if (e.key === 'wirtschaftsrechner') location.reload(); });

  new ResizeObserver(() => document.body.style.setProperty('--nav', `${$('nav').offsetHeight}px`)).observe($('nav'));

  show('wirtschaft');
  Z.render();
  select(localStorage.getItem('zenkai-design') ?? 'raiton');
})();
