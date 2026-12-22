/* ---- Batch 33: Big orders ---- */
(() => {
  const O = Orders, K = D.orders, T0 = new Date(2026, 11, 21, 9).getTime(), HR = E.HOUR, copy = x => JSON.parse(JSON.stringify(x));
  const start = seed => { const s = E.newGame(T0); s.cash = 1e13; s.slotsBought = 12; s.sharesSeed = seed || 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  const add = (s, ty, v = null) => { const c = E.startCompany(s, ty, v, T0); c.seed = 5; return c; };
  // A save with an open order (three shops, so it's one without needs).
  const withOrder = seed => { const s = start(seed); add(s, 'shop', 'local'); add(s, 'shop', 'large'); add(s, 'shop', 'local'); E.advance(s, T0 + 1); E.advance(s, T0 + 1 + HR); return s; };
  const T1 = T0 + 1 + HR;

  check('orders: every story is complete and uses real businesses', K.stories.every(x => x.who && x.title && x.text.includes('{co}') && (!x.needs || (x.needs.length >= 2 && x.needs.length <= 3 && x.needs.every(id => D.businessTypes.some(b => b.id === id))))) && new Set(K.stories.map(x => x.id)).size === K.stories.length);
  check('orders: work always costs less than half the pay', K.slow * K.workHours * 2 < K.payHours);
  check('orders: only one is open at a time', K.every[0] >= K.waitHours);

  const few = start(); add(few, 'shop', 'local'); add(few, 'shop', 'local'); E.advance(few, T0 + 200 * HR);
  check('orders: none with 2 companies', !few.orders.now && !few.orders.next);

  const s = withOrder(), x = O.open(s, T1);
  check('orders: the first comes an hour after the third company', !!x && x.until === T0 + 1 + 49 * HR && x.team.length >= 2 && x.team.length <= 3);
  check('orders: pays 4 hours of the whole empire', near(x.cash, Math.round(4 * s.companies.reduce((a, c) => a + E.incomePerHr(c, T1, s), 0))));
  check('orders: counts on the Today tab', Todo.count(s, T1) === Todo.list(s, T1).length + Calls.waiting(s, T1).length + 1);

  const c = E.byUid(s, x.team[0].uid), before = E.incomePerHr(c, T1, s), cash0 = s.cash;
  check('orders: the first company sent pays nothing yet', O.send(s, c.uid, T1).paid === 0 && s.cash === cash0 && !O.send(s, c.uid, T1));
  check('orders: it earns 25% less', near(E.incomePerHr(c, T1, s), before * 0.75));
  s.boosts.push({ uid: c.uid, pct: 1, endsAt: T1 + 99 * HR });
  check('orders: also with a boost on it', near(E.incomePerHr(c, T1, s), before * 2 * 0.75) && near(E.bonusFor(s, c, T1), 1));
  s.boosts = [];
  check('orders: you can\'t say no any more', !O.decline(s, T1));
  { const g = copy(s), d = g.companies.find(y => y.uid === c.uid), had = d.earned; E.advance(g, T1 + 10 * HR);
    check('orders: exactly 6 hours of 25% less, also while away', near(d.earned - had, before * (6 * 0.75 + 4)) && !('orderEnds' in d)); }
  { const g = copy(s), next = g.orders.next; E.shiftTime(g, 2 * HR, true);
    check('orders: a time skip speeds up the work, not the orders', near(E.byUid(g, c.uid).orderEnds, T1 + 4 * HR) && g.orders.next === next && g.orders.now.until === x.until);
    E.shiftTime(g, 2 * HR); check('orders: fast-forward moves both', g.orders.next === next - 2 * HR && g.orders.now.until === x.until - 2 * HR); }
  const rest = x.team.slice(1), pay = O.pay(s, x, T1), earned = s.totalEarned;
  const got = rest.map(m => O.send(s, m.uid, T1)).pop();
  check('orders: the last one sent brings the money', got.paid === pay && near(s.cash, cash0 + pay) && s.prizes === pay && s.orders.done === 1 && !s.orders.now && s.totalEarned === earned);
  check('orders: …which is clearly more than the work costs', pay > 2 * x.cost);
  E.advance(s, s.orders.next); check('orders: another comes about 2 days later', !!O.open(s, s.lastTick) && s.lastTick - T1 >= 48 * HR - 1 && s.lastTick - T1 <= 54 * HR);

  { const g = withOrder(2), cash = g.cash; check('orders: saying no costs nothing', O.decline(g, T1) && !O.open(g, T1) && g.cash === cash); }
  { const g = withOrder(3), y = g.orders.now; check('orders: too late is too late', !O.open(g, y.until) && !O.send(g, y.team[0].uid, y.until)); E.advance(g, y.until); check('orders: …and it is cleared away', g.orders.now !== y); }
  { const g = withOrder(4), uid = g.orders.now.team[0].uid; E.closeCompany(g, uid, T1); check('orders: closing a company it needs ends it', !O.open(g, T1)); E.advance(g, T1 + 1); check('orders: …for good', !g.orders.now); }
  { const g = withOrder(5), y = g.orders.now, d = E.byUid(g, y.team[0].uid); d.taxDebt = 100; d.taxSince = T1 - 80 * HR; check('orders: pay the tax first', O.blocker(g, d.uid, T1) === 'tax' && !O.send(g, d.uid, T1)); }
  { const g = withOrder(6), y = g.orders.now, d = E.byUid(g, y.team[0].uid); d.orderEnds = T1 + HR; check('orders: a company still at work can\'t start another', O.blocker(g, d.uid, T1) === 'busy'); }
  { const g = withOrder(7), y = g.orders.now; y.cash = 1; check('orders: an empire that grew is still paid twice the work', near(O.pay(g, y, T1), Math.round(2 * y.team.reduce((a, m) => a + O.workCost(g, E.byUid(g, m.uid), T1), 0)))); }

  { // Stories follow what you own, and don't repeat at once.
    const g = start(9); ['restaurant', 'farm', 'shipping', 'oil', 'construction', 'hospital'].forEach(ty => add(g, ty)); E.mechanics.fleet.buy(g, g.companies[2], 'transit', 2, T0);
    for (const y of g.companies) y.earned = 1e6;
    const seen = []; let fine = true;
    for (let d = 0; d < 60; d++) { E.advance(g, g.lastTick + 24 * HR); E.payAllTaxes(g, g.lastTick); const y = g.orders.now; if (!y || seen[seen.length - 1] === y.id) continue; seen.push(y.id); const n = O.story(y.id).needs; fine = fine && (!n || n.every((ty, i) => E.byUid(g, y.team[i].uid).type === ty)) && new Set(y.team.map(m => m.uid)).size === y.team.length; }
    check('orders: the right companies are asked', fine && seen.length > 15);
    check('orders: stories vary', new Set(seen).size >= 5 && seen.every((id, i) => i < 1 || id !== seen[i - 1]));
  }
  { const old = withOrder(); delete old.orders; delete old.rival; delete old.prizes; const g = Object.assign(E.newGame(T0), old); E.advance(g, T1 + 2 * HR); E.advance(g, T1 + 4 * HR); check('orders: an older save just starts getting them', !!g.orders.now); }
})();
