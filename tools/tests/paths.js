/* ---- Batch 32: Two paths ---- */
(() => {
  const HR = E.HOUR, T0 = 1e12, K = D.paths, M = E.mechanics;
  const game = () => { const s = E.newGame(T0); s.cash = 1e15; s.slotsBought = 12; s.events = { list: [], slot: 1e9 }; return s; };
  const full = (s, ty = 'shop') => { const c = E.startCompany(s, ty, 'large', T0); c.level = ty === 'shop' ? 10 : 50; return c; };
  check('paths: every business that isn\'t a merger has a rule, and only those', D.businessTypes.every(x => !!Paths.FULL[x.id] === !x.merger));
  {
    const s = game(); s.cash = 1e16;
    const list = D.businessTypes.filter(x => !x.merger).map(x => { s.slotsBought = 40; return E.startCompany(s, x.id, ['shop', 'factory'].includes(x.id) ? 'large' : null, T0); });
    check('paths: a new company is never fully built', list.every(c => c && Paths.steps(c).length && !Paths.isFull(c)) && !Paths.waiting(s, T0));
    const by = Object.fromEntries(list.map(c => [c.type, c]));
    // Everything the player can buy, by hand or through the real rules.
    by.shop.level = 10; by.factory.level = 50; by.bank.level = 35; by.taxi.capacity = 500; by.shipping.capacity = 1000; by.restaurant.open = D.restaurant.branches.length;
    for (const [c, F] of [[by.farm, M.farm]]) { while (F.buyField(s, c)); c.siloLevel = 3; c.irrigation = c.tractors = true; }
    for (const b of D.construction.buildings) by.construction.built[b.id] = 99;
    Object.assign(by.dealership, { bayLevel: 3, showLevel: 3, lotLevel: 4 }); by.it.seats = 4990;
    for (let i = 0; i < 80; i++) { const x = M.themepark.nextStep(by.themepark); if (!x) break; if (x.ride) M.themepark.build(s, by.themepark, x.ride.id, T0); else M.themepark.buyLand(s, by.themepark); }
    for (const d of D.hospital.depts) M.hospital.openDept(s, by.hospital, d.id, T0); by.hospital.doctors = 200;
    by.oil.done = M.oil.CONTRACTS.length; while (M.mining.buyCrew(s, by.mining)); for (const l of D.insurance.lines) by.insurance.lines[l.id] = 0;
    while (M.tvnet.buyChannel(s, by.tvnet, T0)); by.power.step = D.power.grid.length - 1; while (M.chips.buyLine(s, by.chips)); by.chips.node = 5;
    by.airline.flights = M.airline.FLIGHTS.map(f => ({ id: f.id, readyAt: 0 })); by.railway.tracks = D.railway.tracks.map((_, i) => i);
    const tel = by.telecom; for (let h = 0; h < 400; h++) { const x = M.telecom.nextStep(tel); if (x) { if (x.licence) M.telecom.buyLicence(s, tel, T0); else M.telecom.build(s, tel, x.i, x.g, T0); } for (const y of Object.values(tel.towers)) if (y.next) { y.g = y.next; y.next = 0; y.until = 0; } if (!x) break; }
    const not = list.filter(c => !Paths.isFull(c)).map(c => `${c.type} ${JSON.stringify(Paths.steps(c))}`);
    check('paths: every business can be fully built' + (not.length ? ': ' + not.join(' ') : ''), !not.length);
    check('paths: every one of them can choose', list.every(c => Paths.choose(s, c, 'luxury', T0)));
  }
  {
    const s = game(), c = full(s), plain = E.incomePerHr(c, T0, s);
    check('paths: on Today', Todo.list(s, T0).some(x => x.kind === 'path' && x.uid === c.uid));
    check('paths: no made-up path', !Paths.choose(s, c, 'leastHours', T0) && !Paths.choose(s, c, 'x', T0));
    check('paths: Luxury earns 20% more, tax due in 48 hours', Paths.choose(s, c, 'luxury', T0) && near(E.incomePerHr(c, T0, s), plain * 1.2) && E.taxHours(c) === 48 && s.story.log.some(e => e.k === 'path'));
    check('paths: chosen for good', !Paths.choose(s, c, 'easy', T0) && c.path === 'luxury' && !Todo.list(s, T0).some(x => x.kind === 'path'));
    E.advance(s, T0 + 47 * HR); check('paths: still earning after 47 hours', !E.isFrozen(c, T0 + 47 * HR));
    E.advance(s, T0 + 60 * HR); check('paths: stopped after 48', E.isFrozen(c, T0 + 60 * HR) && near(c.earned, plain * 1.2 * 48));
  }
  {
    const s = game(), c = full(s), plain = E.incomePerHr(c, T0, s); Managers.hire(c, T0);
    const share = Managers.share(c, s); Paths.choose(s, c, 'easy', T0);
    check('paths: Easy earns 8% more, a week for tax, half the manager\'s share', near(E.incomePerHr(c, T0, s), plain * 1.08) && E.taxHours(c) === 168 && near(Managers.share(c, s), share / 2));
    E.advance(s, T0 + 400 * HR); check('paths: the manager pays in time', !E.isFrozen(c, T0 + 400 * HR) && near(c.earned, plain * 1.08 * 400));
  }
  {
    const s = game(), c = full(s); E.advance(s, T0 + 70 * HR); const t = T0 + 70 * HR;
    check('paths: a running tax bill is not overdue at once', Paths.choose(s, c, 'luxury', t) && !E.isFrozen(c, t) && near(E.taxDueAt(c) - t, 24 * HR));
    const late = full(s); late.taxDebt = 1; late.taxSince = T0 - 100 * HR; check('paths: not while tax is overdue', Paths.blocker(late, t) === 'tax' && !Paths.choose(s, late, 'easy', t));
    const young = full(s); young.taxDebt = 5; young.taxSince = t - HR; Paths.choose(s, young, 'luxury', t); check('paths: a new bill keeps its time', E.taxDueAt(young) === t + 47 * HR);
  }
  {
    const s = game(), c = E.startCompany(s, 'holding', null, T0); check('paths: never for merged companies', Paths.blocker(c, T0) === 'type' && !Paths.choose(s, c, 'luxury', T0));
    const x = full(s); x.strength = 'relaxed'; Paths.choose(s, x, 'luxury', T0); check('paths: the path\'s tax time counts before a strength', E.taxHours(x) === 48);
    x.strength = 'loyal'; check('paths: a strength\'s income adds up with it', near(E.perkIncome(s, x), 1.2 * 1.15));
  }
})();
