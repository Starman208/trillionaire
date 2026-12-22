/* ---- Batch 29: Restaurant chain ---- */
(() => {
  const R = E.mechanics.restaurant, K = D.restaurant, T0 = R.nextDay(1e12);      // midnight
  const HR = E.HOUR, DAY = 24 * HR;
  const open = (cash = 1e9, seed = 7) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 };
    const c = E.startCompany(s, 'restaurant', null, T0); c.seed = seed; return { s, c };
  };
  {
    const { s, c } = open();
    check('restaurant: $110K, one branch, a full menu that earns', near(1e9 - s.cash, 110e3) && c.open === 1 && c.menu.length === 6 && E.incomePerHr(c, T0) > 10e3);
    check('restaurant: 18 dishes, 12 branches, ids all differ', K.dishes.length === 18 && K.branches.length === 12 && new Set(K.dishes.map(d => d.id)).size === 18 && K.firstMenu.every(R.dish));
    check('restaurant: a 7th dish does not fit', R.toggle(s, c, 'pizza', T0) === 'full' && c.menu.length === 6);
    const was = E.incomePerHr(c, T0);
    check('restaurant: a dish can be taken off, and an empty place earns less', R.toggle(s, c, 'burger', T0) === 'off' && E.incomePerHr(c, T0) < was && R.toggle(s, c, 'pizza', T0) === 'on' && !R.toggle(s, c, 'nothing', T0));
    c.menu = []; check('restaurant: an empty menu earns nothing', E.incomePerHr(c, T0) === 0);
    const slow = R.rate(['lobster', 'steak', 'curry', 'sushi', 'dumplings', 'pizza'].map(id => ({ d: R.dish(id), pop: 90 })));
    check('restaurant: too many slow dishes and the kitchen can\'t keep up', slow.load > 1.2 && near(slow.served, slow.come / slow.load));
  }
  {
    // The quick search finds the same menu as trying everything the plain way.
    const { c } = open(); let top = 0; const n = 18, ids = K.dishes.map(d => d.id);
    for (let m = 0; m < 1 << n; m++) { let k = 0; for (let x = m; x; x &= x - 1) k++; if (k === 6) top = Math.max(top, R.menuRate({ ...c, menu: ids.filter((_, i) => m >> i & 1) }, T0).profit); }
    check('restaurant: best() really is the best menu', near(R.best(c, T0).profit, top) && near(R.menuRate({ ...c, menu: R.best(c, T0).menu }, T0).profit, top));
    let sum = 0; const used = new Set();
    for (let i = 0; i < 60; i++) { const b = R.best(c, T0 + i * DAY); sum += b.profit; b.menu.forEach(x => used.add(x)); }
    const all = sum / 60 * R.guests({ open: 12 });
    check('restaurant: 12 branches earn about $1M an hour', all > 0.8e6 && all < 1.1e6);
    check('restaurant: nearly every dish is worth it on some day', used.size >= 15);
    check('restaurant: tastes last all day and change at midnight', R.popularity(c, R.dish('pizza'), T0) === R.popularity(c, R.dish('pizza'), T0 + DAY - 1)
      && K.dishes.some(d => R.trend(c, d, T0) !== R.trend(c, d, T0 + DAY)) && K.dishes.every(d => Math.abs(R.trend(c, d, T0)) <= K.taste));
  }
  {
    const { s, c } = open();
    check('restaurant: next branch costs $140K and counts as invested', R.openBranch(s, c, T0) && near(c.invested, 250e3) && c.until === T0 + HR && R.branchBlocker(s, c) === 'busy' && !R.openBranch(s, c, T0));
    E.shiftTime(s, 0.5 * HR); check('restaurant: fast-forward moves the building work', c.until === T0 + 0.5 * HR);
    const rep = E.advance(s, T0 + HR);
    check('restaurant: the branch opens, told once, in the history', c.open === 2 && !c.until && rep.events.filter(e => /Market square is open/.test(e.text)).length === 1 && s.story.log.some(e => e.k === 'branch' && e.n === 2));
    R.openBranch(s, c, T0 + HR); E.timers(c, T0 + HR)[0].set(T0 + HR + 1); E.advance(s, T0 + HR + 2);
    check('restaurant: Stars finish a branch', c.open === 3);
    c.open = 12; check('restaurant: 12 is the most', R.branchBlocker(s, c) === 'max' && !R.openBranch(s, c, T0 + 2 * HR) && !E.timers(c, T0).length);
    s.cash = 0; c.open = 2; check('restaurant: no cash, no branch', R.branchBlocker(s, c) === 'cash');
  }
  {
    const { s, c } = open(); c.menu = ['soup'];
    const has = k => Todo.list(s, T0).some(x => x.kind === k);
    check('restaurant: Today speaks up about a weak menu', has('menu'));
    const ev = E.advance(s, T0 + HR).events.filter(e => /tastes/.test(e.text)).length + E.advance(s, T0 + 2 * HR).events.filter(e => /tastes/.test(e.text)).length;
    check('restaurant: …and the message comes once', ev === 1);
    R.setBest(c, T0); check('restaurant: …but not about the best one', !has('menu') && near(R.quality(c, T0), 1) && !R.setBest(c, T0));
    check('restaurant: goals for the menu and the next branch', Goals.KINDS.menu.need(s, T0, 12) === 1 && Goals.KINDS.branch.need(s, T0, 12) === 1);
  }
  {
    const { s, c } = open(200e3); Managers.hire(c, T0);
    E.advance(s, T0 + 5 * DAY);
    check('restaurant: a manager keeps the best menu, opens nothing by itself', near(R.quality(c, T0 + 5 * DAY), 1) && c.open === 1);
    check('restaurant: nothing to do for you then', !Todo.list(s, T0 + 5 * DAY).some(x => x.kind === 'menu') && Goals.KINDS.menu.need(s, T0, 12) === 0);
    Managers.set(c, { expand: true }); E.advance(s, T0 + 30 * DAY);
    check('restaurant: with the switch on it opens all 12 branches', c.open === 12 && !c.until);
  }
  {
    const run = step => { const { s, c } = open(5e6); Managers.hire(c, T0); Managers.set(c, { expand: true }); for (let t = T0 + step; t <= T0 + 60 * HR; t += step) E.advance(s, t); return { s, c }; };
    const a = run(60 * HR), b = run(HR);
    check('restaurant: 60 hours away = checking in every hour', near(a.c.earned, b.c.earned) && near(a.s.cash, b.s.cash) && a.c.open === b.c.open);
  }
})();
