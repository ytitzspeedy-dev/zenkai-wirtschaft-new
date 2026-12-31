// Tabs, the flying item and the first render.
(() => {
  const { $, el } = Z;

  Z.render = () => {
    Z.save();
    Z.renderInventory();
    Z.renderBill();
    Z.renderArchive();
  };

  // A copy of the item picture arcs from the click into the scroll. Shift sends five shadow clones.
  Z.fly = (item, x, y, amount) => {
    Z.burst(x, y, amount > 1 ? 34 : 14);
    Z.hit(x, y, amount);
    if (calm) return;
    const target = $('total').getBoundingClientRect();
    const tx = target.x + target.width / 2, ty = Math.min(innerHeight - 40, target.y + target.height / 2);
    const at = (px, py, scale, turn) => `translate(${px - 32}px, ${py - 32}px) scale(${scale}) rotate(${turn}deg)`;
    const clones = amount > 1 ? 5 : 1;
    for (let n = 0; n < clones; n++) {
      const spread = (n - (clones - 1) / 2) * 90;
      const ghost = el('div', { className: 'flyer' }, Z.pic(item), n === Math.floor(clones / 2) && el('b', { textContent: `+${amount}` }));
      document.body.append(ghost);
      ghost.animate(
        [{ transform: at(x, y, 1, 0) }, { transform: at((x + tx) / 2 + spread, Math.min(y, ty) - 140 + Math.abs(spread) * .4, 1.35, 200), offset: .45 }, { transform: at(tx, ty, .3, 360) }],
        { duration: 620, delay: n * 60, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' },
      ).onfinish = () => { ghost.remove(); Z.burst(tx, ty, 10); };
    }
  };

  function show(view) {
    for (const page of document.querySelectorAll('.page')) page.hidden = page.dataset.page !== view;
    for (const tab of document.querySelectorAll('#tabs button')) tab.setAttribute('aria-pressed', tab.dataset.tab === view);
    particles.length = 0;
    $('footSum').hidden = view !== 'wirtschaft';
    if (view !== 'training') Z.mudraStop();
    scrollTo(0, 0);
  }
  $('footSum').onclick = () => $('scroll').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  $('tabs').onclick = (e) => {
    const tab = e.target.closest('button');
    if (tab) show(tab.dataset.tab);
  };
  addEventListener('storage', (e) => { if (e.key === 'wirtschaftsrechner') location.reload(); });

  show('wirtschaft');
  Z.render();
  select(localStorage.getItem('zenkai-design') ?? 'raiton');
})();
