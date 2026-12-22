/* ---- Batch 26: Resort group, its merger, Oil & Gas in the Space agency, the boost limit ---- */
(() => {
  const R = E.mechanics.resort, K = D.resort, G = Managers, HR = E.HOUR, T0 = new Date(2026, 11, 22, 8).getTime();
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e14) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    s.events = { list: [], slot: 1e9 };          // no world events in the way
    const c = E.startCompany(s, 'resort', null, T0); c.seed = 5;
    return { s, c };
  };
  const grown = () => { const y = open(); for (const p of K.places) y.c.size[p.id] = 3; y.c.planes = 12; y.c.at = {}; return y; };
  {
    const { s, c } = open();
    check('resort: $30B, over $20B/hr from the start', s.cash === 1e14 - 30e9 && E.incomePerHr(c, T0) > 20e9 && c.planes === 2);
    let ok = true; for (let k = 1; k <= 200; k++) { c.seed = k; if (E.incomePerHr(c, T0) < 20e9) ok = false; }
    check('resort: whoever is travelling', ok); c.seed = 5;
    check('resort: Zermatt is full in January, Queenstown in July', R.season(R.place('zermatt'), new Date(2027, 0, 25).getTime()) > 1.7 && R.season(R.place('zermatt'), new Date(2027, 6, 25).getTime()) < 0.3 && R.season(R.place('queenstown'), new Date(2027, 6, 28).getTime()) > 1.7);
    check('resort: the Gold Coast peaks in December', R.season(R.place('goldcoast'), T0) > 1.45);
    let good = true; const seen = {}; for (let b = 0; b < 400; b++) { const g = R.group(c, T0 + b * 8 * HR); seen[g.wants] = 1; if (g.wants === g.not || !R.kind(g.not) || !g.name) good = false; }
    check('resort: every kind of holiday comes up, never wanted and unwanted at once', good && Object.keys(seen).length === 4);
    check('resort: one group stays 8 hours', JSON.stringify(R.group(c, T0)) === JSON.stringify(R.group(c, T0 + 7.9 * HR)) && R.nextGroupAt(c, T0) === T0 + 8 * HR);
  }
  {
    const { s, c } = open(); let t = T0; const cash = s.cash;
    check('resort: building costs its price and takes a day', R.build(s, c, 'zermatt', t) && cash - s.cash === 80e9 && c.work[0].endsAt === t + 24 * HR && c.invested === 110e9);
    check('resort: not twice in the same place', R.blocker(s, c, 'zermatt') === 'busy' && !R.build(s, c, 'zermatt', t));
    check('resort: two building teams', R.build(s, c, 'paris', t) && R.blocker(s, c, 'kruger') === 'teams' && !R.build(s, c, 'kruger', t) && c.work[1].endsAt === t + 36 * HR);
    check('resort: a closed place takes no planes', R.mostFor(c, 'zermatt') === 0 && !R.send(s, c, 'zermatt', 1, t));
    const e = c.work[0].endsAt; E.shiftTime(s, HR); check('resort: fast-forward moves the building sites', c.work[0].endsAt === e - HR);
    const x = E.timers(c, t).find(y => y.key === 'paris'); x.set(t); E.advance(s, t); check('resort: finish now', R.sizeOf(c, 'paris') === 2 && c.work.length === 1);
    const r = E.advance(s, t += 30 * HR);
    check('resort: it opens once, and is told once', R.sizeOf(c, 'zermatt') === 1 && !c.work.length && r.events.filter(y => /Zermatt/.test(y.text)).length === 1 && s.story.log.some(y => y.k === 'resort' && y.id === 'zermatt'));
    s.cash = 5; check('resort: no cash, no building and no plane', R.blocker(s, c, 'kruger') === 'cash' && !R.buyPlane(s, c)); s.cash = 1e14;
    check('resort: twelve planes at most', K.planePrices.every(p => R.planePrice(c) === p && R.buyPlane(s, c)) && !R.buyPlane(s, c) && c.planes === 12);
    c.size.paris = 3; check('resort: nothing above grand', R.blocker(s, c, 'paris') === 'done');
  }
  {
    const { s, c } = grown(); s.goals = { list: [{ id: 'charter', need: 2, have: 0, paid: 0 }], until: T0 + 90 * HR, swapped: false, bonus: 0, last: [] };
    check('resort: a resort takes as many planes as its size', R.mostFor(c, 'paris') === 3 && !R.send(s, c, 'paris', 4, T0) && R.send(s, c, 'paris', 3, T0) && R.waiting(c) === 9);
    R.send(s, c, 'tokyo', 3, T0); R.callBack(c); R.send(s, c, 'paris', 1, T0);
    check('resort: the goal counts once per group', s.goals.list[0].have === 1);
    R.send(s, c, 'paris', 2, T0 + 8 * HR); check('resort: and again for the next group', s.goals.list[0].have === 2);
    const g = R.group(c, T0), p = K.places.find(y => y.kind === g.wants), q = K.places.find(y => y.kind === g.not);
    check('resort: wanted pays double, unwanted half', near(R.perPlane(c, p.id, T0), K.flown * R.season(p, T0) * 2) && near(R.perPlane(c, q.id, T0), K.flown * R.season(q, T0) / 2));
    c.at = {}; R.sendBest(c, T0); let best = true;
    for (const a of K.places) for (const b of K.places) if (R.flying(c, a.id) && R.flying(c, b.id) < 3 && R.perPlane(c, b.id, T0) > R.perPlane(c, a.id, T0) + 1) best = false;
    check('resort: the best routes really are the best', best && R.waiting(c) === 0 && R.gain(c, T0) < 1);
    let low = 0, high = 0, sum = 0; for (let d = 0; d < 365; d++) { const t = T0 + d * 24 * HR; R.sendBest(c, t); const v = E.incomePerHr(c, t); sum += v / 365; low = low ? Math.min(low, v) : v; high = Math.max(high, v); }
    check('resort: fully built about $180B/hr over a whole year', sum > 160e9 && sum < 200e9 && low > 80e9);
    if (typeof VERBOSE !== 'undefined' && VERBOSE) print('resort year', sum / 1e9, low / 1e9, high / 1e9);
  }
  {
    const run = step => { const y = open(1e12); G.hire(y.c, T0); G.set(y.c, { expand: true }); for (let h = step; h <= 240; h += step) E.advance(y.s, T0 + h * HR); return y.c.earned; };
    check('resort: one long absence = many short ones', near(run(240), run(4), 1e-4));
    const { s, c } = grown(); check('resort: to-do when better routes exist', Todo.list(s, T0).some(x => x.kind === 'charters') && Goals.KINDS.charter.need(s, T0, 10) === 1);
    G.hire(c, T0); const r = E.advance(s, T0 + 80 * HR);
    check('resort manager: sends the planes, builds nothing by itself', r.managers[c.uid].did.charter >= 5 && R.gain(c, T0 + 80 * HR) < 1 && !c.work.length && !Todo.list(s, T0 + 80 * HR).some(x => x.kind === 'charters'));
    let frozen = false; const y = open(30e9); G.hire(y.c, T0); G.set(y.c, { expand: true });
    for (let h = 8; h <= 960; h += 8) { E.advance(y.s, T0 + h * HR); frozen = frozen || E.isFrozen(y.c, T0 + h * HR); }
    check('resort manager: with the switch it builds everything and keeps enough for the tax', !frozen && R.rooms(y.c) === 30 && y.c.planes === 12);
  }
  {
    const s = E.newGame(T0); s.cash = 1e13; s.slotsBought = 12; const m = Mergers.byId('resort');
    const park = E.startCompany(s, 'themepark', null, T0), a1 = E.startCompany(s, 'airline', null, T0), a2 = E.startCompany(s, 'airline', null, T0), b = E.startCompany(s, 'construction', null, T0);
    const fly = n => Array.from({ length: n }, (_, i) => ({ id: E.mechanics.airline.FLIGHTS ? E.mechanics.airline.FLIGHTS[i].id : 'LAX-JFK', readyAt: 0 }));
    a1.flights = fly(60); a2.flights = fly(50); b.earned = 5e9; park.plots = 28;
    const done = () => Mergers.progress(s, m, T0).map(x => x.done);
    check('resort merger: checks land and hotel', done().join() === 'false,true,true,false' && Mergers.blocker(s, m, T0) === 'needs');
    park.plots = 32; RealEstate.buy(s, 'barbican', T0); check('resort merger: a flat is not a hotel', !done()[3]);
    RealEstate.buy(s, 'chelsea', T0); const rent = RealEstate.totalRent(s), inc = E.portfolioIncome(s, T0);
    const c = Mergers.merge(s, 'resort', T0);
    check('resort merger: uses up three companies, the smaller airline, and keeps the hotel', c && c.type === 'resort' && s.companies.length === 2 && s.companies.includes(a1) && !!RealEstate.find(s, 'chelsea'));
    check('perk: rent 10% higher, on the list too', near(RealEstate.totalRent(s), rent * 1.1) && near(E.portfolioIncome(s, T0), inc * 1.1) && near(s.props.reduce((x, y) => x + RealEstate.rent(y, s), 0), rent * 1.1));
  }
  {
    const need = Mergers.byId('space').needs.find(x => x.type === 'oil');
    check('space agency: needs an Oil & Gas company', need && need.kind === 'earned' && need.amount === 500e6);
    const types = D.mergers.flatMap(m => m.needs.map(n => n.type));
    // The Restaurant chain waits for the Delivery giant (batch 31): then remove it here.
    check('every business you can start is used in a merger', D.businessTypes.filter(x => !x.merger && x.id !== 'restaurant').every(x => types.includes(x.id)));
  }
  {
    const s = E.newGame(T0); s.cash = 1e9; const a = E.startCompany(s, 'shop', 'local', T0), b = E.startCompany(s, 'taxi', null, T0); s.stars = 1000;
    for (let i = 0; i < 3; i++) E.buyBoost(s, a.uid, 'c1', T0);
    const left = s.stars; check('boosts: a fourth on one company is refused and costs nothing', E.boostsFull(s, a.uid, T0) && !E.buyBoost(s, a.uid, 'c1', T0) && s.stars === left);
    check('boosts: other companies, all-business and Empire boosts still work', E.buyBoost(s, b.uid, 'c1', T0) && [0, 0, 0, 0].every(() => E.buyBoost(s, 0, 'g1', T0)) && [0, 0, 0, 0].every(() => E.buyBoost(s, -1, 'e1', T0)));
    check('boosts: room again once one ends', E.buyBoost(s, a.uid, 'c1', T0 + 4 * HR));
    check('boosts: +50%, +100%, +60%, +125%', D.stars.globalBoosts.map(x => x.pct).join() === '0.5,1' && D.stars.empireBoosts.map(x => x.pct).join() === '0.6,1.25');
  }
})();
