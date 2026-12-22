/* ---- Batch 29: Suppliers, and slots 31 to 36 ---- */
(() => {
  const S = Suppliers, K = D.suppliers, T0 = 1e12, HR = E.HOUR, DAY = 24 * HR;
  const start = () => { const s = E.newGame(T0); s.cash = 1e14; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  check('suppliers: every business in the list exists', Object.entries(K.supplies).every(([a, l]) => E.type(a) && l.length === 3 && l.every(b => E.type(b))));

  const s = start(), add = (ty, v = null) => { const c = E.startCompany(s, ty, v, T0); c.seed = 5; return c; };
  const farm = add('farm'), r1 = add('restaurant'), r2 = add('restaurant'), r3 = add('restaurant'), shop = add('shop', 'local');
  const before = E.incomePerHr(r1, T0, s);
  check('suppliers: Today points out a free link', Todo.list(s, T0).some(x => x.kind === 'supply' && x.uid === farm.uid && x.to === r1.uid));
  check('suppliers: only the right kinds of company', S.blocker(s, farm, shop, T0) === 'type' && !S.link(s, farm, shop, T0) && S.options(s, farm).length === 3 && !S.isSupplier(shop));
  check('suppliers: a small supplier gives +5%', S.link(s, farm, r1, T0) && near(E.incomePerHr(r1, T0, s), before * 1.05) && near(E.incomePerHr(r2, T0, s), E.incomePerHr(r2, T0)));
  farm.earned = 24 * 0.11 * E.incomePerHr(r1, T0);
  check('suppliers: a tenth of the customer\'s income gives +10%', near(E.incomePerHr(r1, T0, s), before * 1.1));
  farm.earned = 24 * 0.09 * E.incomePerHr(r1, T0);
  check('suppliers: …just under it is +5% again', near(S.pct(s, r1, T0), 0.05));
  check('suppliers: two customers at most', S.link(s, farm, r2, T0) && S.blocker(s, farm, r3, T0) === 'full' && !S.link(s, farm, r3, T0) && S.blocker(s, farm, r1, T0) === 'already');
  check('suppliers: then Today is quiet about it', !Todo.list(s, T0).some(x => x.kind === 'supply'));

  const farm2 = add('farm');
  check('suppliers: a link stays for a day', !S.unlink(s, r1, T0 + DAY - 1) && S.blocker(s, farm2, r1, T0 + DAY - 1) === 'wait');
  check('suppliers: after a day another farm can take over', S.link(s, farm2, r1, T0 + DAY) && S.supplierOf(s, r1) === farm2 && S.customersOf(s, farm).length === 1);
  check('suppliers: …or you stop it', S.unlink(s, r2, T0 + DAY) && !S.supplierOf(s, r2) && S.pct(s, r2, T0) === 0 && !S.unlink(s, r2, T0 + DAY));
  const at = r1.supply.at; E.shiftTime(s, 5 * HR); check('suppliers: fast-forward moves the link', r1.supply.at === at - 5 * HR);
  E.closeCompany(s, farm2.uid, T0);
  check('suppliers: closing the supplier ends it', S.pct(s, r1, T0) === 0 && !S.lockedUntil(s, r1, T0));
  E.advance(s, T0 + HR); check('suppliers: …and it is forgotten', !('supply' in r1));
  S.link(s, farm, r3, T0 + HR); E.closeCompany(s, r3.uid, T0 + HR); check('suppliers: closing the customer frees the place', S.customersOf(s, farm).length === 0);

  {
    const g = start(), f = E.startCompany(g, 'farm', null, T0), r = E.startCompany(g, 'restaurant', null, T0); r.seed = 5; S.link(g, f, r, T0);
    const base = E.earnedBetween(g, r, T0, T0 + HR) / 1.05, cash = g.cash; E.advance(g, T0 + HR);
    check('suppliers: the bonus is really paid', near(g.cash - cash, base * 1.05));
    const copy = JSON.parse(JSON.stringify(g)); check('suppliers: a saved link still works', near(S.pct(copy, copy.companies[1], T0), 0.05));
    const old = JSON.parse(JSON.stringify(g)); delete old.companies[1].supply; check('suppliers: an older save has no links', S.pct(old, old.companies[1], T0) === 0 && E.advance(old, T0 + 2 * HR).earned > 0);
    // Using a supplier up in a merger ends the link too.
    const sh = E.startCompany(g, 'shop', 'large', T0), tr = E.startCompany(g, 'shipping', null, T0), t = T0 + HR;
    sh.level = 10; tr.capacity = 20; E.mechanics.fleet.buy(g, tr, 'transit', 20, t); E.mechanics.farm.buyField(g, f); E.mechanics.farm.buyField(g, f);
    check('suppliers: merging the supplier ends the link', !!Mergers.merge(g, 'foodgiant', t) && S.pct(g, r, t) === 0);
    E.advance(g, t + HR); check('suppliers: …for good', !('supply' in r));
  }
  {
    const g = start(); g.slotsBought = 0; let n = 0, last = 0, up = true; g.cash = 1e22;
    for (let p = E.nextSlotPrice(g); p !== null; p = E.nextSlotPrice(g)) { up = up && p > last; last = p; E.buySlot(g); n++; }
    check('slots: 36 at most, each dearer than the last', E.slotsTotal(g) === 36 && n === 28 && up);
  }
})();
