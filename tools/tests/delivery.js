/* ---- Batch 31: Delivery giant (a merger) ---- */
(() => {
  const G = E.mechanics.delivery, K = D.delivery, HR = E.HOUR, JUNE = new Date(2026, 5, 10, 9).getTime(), DEC = new Date(2026, 11, 5, 9).getTime();
  const game = (cash, t) => { const s = E.newGame(t); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  const open = (cash = 1e15, t = JUNE) => { const s = game(cash, t), c = E.startCompany(s, 'delivery', null, t); c.seed = 7; return { s, c }; };
  // The first round from t in which `id` has the orders called `name`.
  const when = (c, id, name, t) => { while (G.orders(c, id, t).name !== name) t += 12 * HR; return t; };
  {
    const { s, c } = open(), t = when(c, 'london', 'Usual', JUNE), full = K.perSize * 10;
    check('delivery: one warehouse in London, 3-day', near(E.incomePerHr(c, t), K.base + full * 0.25) && G.best(c, 'london', t) === 0);
    check('delivery: about $15B/hr from the start', K.base + full * 0.25 > 14.5e9 && K.base + full * 0.25 < 16e9);
    check('delivery: a broken promise pays less than 3-day', G.setPromise(s, c, 'london', 2, t) && near(E.incomePerHr(c, t), K.base + full * 0.2) && !G.keeps(c, 'london', 2, t));
    check('delivery: no promise without a warehouse, or that doesn\'t exist', !G.setPromise(s, c, 'tokyo', 1, t) && !G.setPromise(s, c, 'london', 3, t) && !G.setPromise(s, c, 'london', 2, t));
    c.houses.london = 5; check('delivery: five warehouses keep same-day on a usual day…', near(E.incomePerHr(c, t), K.base + full));
    const busy = when(c, 'london', 'Busy', JUNE);
    check('delivery: …but not when it\'s busy', G.need(c, 'london', 2, busy) === 7 && !G.keeps(c, 'london', 2, busy) && G.best(c, 'london', busy) === 1 && Todo.list(s, busy).some(x => x.kind === 'promise'));
    check('delivery: needs on quiet and rush days', G.need(c, 'london', 2, when(c, 'london', 'Quiet', JUNE)) === 4 && G.need(c, 'london', 2, when(c, 'london', 'Rush', JUNE)) === 8 && G.need(c, 'london', 0, when(c, 'london', 'Rush', JUNE)) === 1);
    check('delivery: the goal, once per round', Goals.KINDS.promise.need(s, t, 2) === 0 && Goals.KINDS.promise.need(s, t + 12 * HR, 2) === 1);
  }
  {
    const { c } = open(1e15, DEC), u = when(c, 'london', 'Busy', DEC), full = K.perSize * 10 * 1.25;
    c.houses.london = 5; c.promise.london = 1;
    check('delivery: December has 20% more orders, which pay 25% more', G.isDecember(c, u) && G.need(c, 'london', 2, u) === 8 && near(E.incomePerHr(c, u), K.base + full * 1.2 * 1.25 * 0.55));
    check('delivery: December is over in January', !G.isDecember(c, DEC + 40 * 24 * HR));
    const mean = t0 => { const g = open(1e15, t0).c; for (const p of K.places) g.houses[p.id] = K.most; let sum = 0; for (let r = 0; r < 60; r++) sum += G.bestIncome(g, t0 + r * 12 * HR); return sum / 60; };
    const june = mean(JUNE), dec = mean(new Date(2026, 11, 1, 9).getTime());
    check('delivery: about $250B/hr with everything built, more in December', june > 235e9 && june < 265e9 && dec > june);
  }
  {
    const { s, c } = open();
    check('delivery: a warehouse in Tokyo', G.build(s, c, 'tokyo', JUNE) && near(c.invested, K.price + 8 * K.warehouse) && c.work[0].endsAt === JUNE + 8 * HR);
    for (let i = 0; i < 3; i++) G.build(s, c, 'london', JUNE); check('delivery: four teams', c.work.length === 4 && G.buildBlocker(s, c, 'dubai') === 'teams');
    E.shiftTime(s, HR); check('delivery: fast-forward moves the work', c.work[0].endsAt === JUNE + 7 * HR);
    const r = E.advance(s, JUNE + 7 * HR);
    check('delivery: finished, told once, new places in the history', c.houses.tokyo === 1 && c.houses.london === 4 && !c.work.length && r.events.filter(e => /4 new warehouses/.test(e.text)).length === 1 && s.story.log.filter(e => e.k === 'depot').length === 1);
    G.build(s, c, 'dubai', JUNE + 7 * HR); E.timers(c, JUNE + 7 * HR)[0].set(JUNE + 7 * HR + 1); E.advance(s, JUNE + 7 * HR + 2); check('delivery: Stars finish it', c.houses.dubai === 1);
    G.build(s, c, 'london', JUNE + 8 * HR); check('delivery: five in one place at most, counting the one being built', G.buildBlocker(s, c, 'london') === 'max' && G.buildBlocker(s, c, 'moon') === 'none');
    let ok = true; for (let n = 1; n <= K.most; n++) ok = ok && G.average(n) > G.average(n - 1); check('delivery: every warehouse is worth something', ok);
  }
  {
    const g = open().c; for (const p of K.places) { g.houses[p.id] = K.most; g.promise[p.id] = 2; }
    let kept = 0; for (let r = 0; r < 60; r++) kept += G.kept(g, JUNE + r * 12 * HR) / 60;
    check('delivery: fully built, never looking still costs almost a third', kept > 0.65 && kept < 0.8);
  }
  {
    const { s, c } = open(61e9); Managers.hire(c, JUNE); c.houses.london = 4; const r = E.advance(s, JUNE + 80 * HR);
    check('delivery manager: the best promises, builds nothing by itself', near(G.kept(c, JUNE + 80 * HR), 1) && r.managers[c.uid].did.promise >= 3 && !c.work.length && Object.keys(c.houses).length === 1);
    Managers.set(c, { expand: true }); let frozen = false;
    for (let h = 88; h <= 60 * 24; h += 8) { E.advance(s, JUNE + h * HR); frozen = frozen || E.isFrozen(c, JUNE + h * HR); }
    check('delivery manager: with the switch it builds everything, tax paid', !frozen && K.places.every(p => c.houses[p.id] === K.most) && !G.nextPlace(c));
    const run = step => { const g = open(1e12); Managers.hire(g.c, JUNE); Managers.set(g.c, { expand: true }); for (let t = JUNE + step; t <= JUNE + 60 * HR; t += step) E.advance(g.s, t); return g; };
    const a = run(60 * HR), b = run(HR); 
    // The manager buys a few minutes earlier or later (it estimates when the cash is there), so not to the dollar.
    check('delivery: 60 hours away = checking in every hour', Math.abs(a.c.earned / b.c.earned - 1) < 1e-3 && JSON.stringify(a.c.houses) === JSON.stringify(b.c.houses));
  }
  {
    const s = game(1e14, JUNE), m = Mergers.byId('delivery'), add = ty => E.startCompany(s, ty, null, JUNE);
    const food = add('restaurant'), rail = add('railway'), ship = add('shipping'), farm = add('farm'), spare = add('railway');
    for (const x of [rail, spare]) x.tracks = [0, 1, 2, 3, 9, 10, 11, 12, 13]; spare.tracks.push(4, 5, 6);
    food.open = 9; ship.capacity = 600; ship.level = 9;
    const truck = D.fleet.shipping.models[0].id; E.mechanics.fleet.buy(s, ship, truck, 500, JUNE);
    const have = () => Mergers.progress(s, m, JUNE).map(x => x.have).join();
    check('delivery merger: 9 branches are not enough', have() === '9,10,500' && Mergers.blocker(s, m, JUNE) === 'needs'); food.open = 10;
    const pop = add('restaurant'), park = add('themepark');
    check('suppliers: two customers before the merger', Suppliers.most(s) === 2);
    const c = Mergers.merge(s, 'delivery', JUNE);
    check('delivery merger: uses up three, keeps the bigger railway', c && c.type === 'delivery' && !s.companies.includes(food) && !s.companies.includes(rail) && !s.companies.includes(ship) && s.companies.includes(spare));
    const pop2 = add('restaurant'), pop3 = add('restaurant');
    check('delivery perk: three customers, not four', Suppliers.most(s) === 3 && [pop, park, pop2].every(x => Suppliers.link(s, farm, x, JUNE)) && Suppliers.blocker(s, farm, pop3, JUNE) === 'full');
    check('delivery merger: earns more than the biggest railway', K.base > E.mechanics.railway.full({ tracks: D.railway.tracks.map((_, i) => i) }));
  }
})();
