
/* ---- Batch 36: Expansion levels + smaller Holding ---- */
(() => {
  const HR = E.HOUR, T0 = 1e12, X = Expansion, M = E.mechanics;
  const game = () => { const s = E.newGame(T0); s.cash = 1e16; s.slotsBought = 12; s.events = { list: [], slot: 1e9 }; return s; };
  const full = (s, t = T0) => { const c = E.startCompany(s, 'shop', 'large', t); c.level = 10; return c; };
  const run = (s, c, n, t = T0) => { for (let i = 0; i < n; i++) { X.start(s, c, t); E.timers(c, t).find(x => x.key === 'expand').set(t + 1); E.advance(s, t += 2); } return t; };
  {
    const who = D.businessTypes.filter(x => X.can({ type: x.id })).map(x => x.id), core = D.businessTypes.filter(x => !x.merger).map(x => x.id);
    check('expansion: 21 core businesses and 5 mergers', core.length === 21 && who.length === 26 && core.every(id => who.includes(id)) && ['clothing', 'foodgiant', 'ridehail', 'carmaker', 'space'].every(id => who.includes(id)));
    const sum = ty => [0, 1, 2].reduce((a, i) => a + X.stepOf(ty, i).income, 0);
    check('expansion: all three steps bring more for a bigger group', [['shop', 13.1e9], ['factory', 17.65e9], ['mining', 22.2e9], ['power', 28.3e9], ['oil', 33e9]].every(([ty, x]) => near(sum(ty), x)));
    check('expansion: every business is in exactly one group', who.every(id => D.expansion.groups.filter(g => g.types.includes(id)).length === 1) && D.expansion.groups.reduce((a, g) => a + g.types.length, 0) === 26);
    const hours = { shop: [50, 60, 70], shipping: [47, 56, 65], taxi: [47, 56, 65], construction: [47, 56, 65], mining: [45, 53, 62], power: [40, 50, 60], oil: [36, 46, 55] };
    check('expansion: pays back in the agreed hours', Object.entries(hours).every(([ty, h]) => h.every((x, i) => Math.round(X.stepOf(ty, i).price / X.stepOf(ty, i).income) === x)));
  }
  {
    // The five mergers: what "fully built" means can really be reached.
    const s = game(), by = {}; s.slotsBought = 30;
    for (const ty of ['clothing', 'foodgiant', 'ridehail', 'carmaker', 'space']) by[ty] = E.startCompany(s, ty, null, T0);
    check('expansion: a new merger is not fully built', Object.values(by).every(c => c && !X.isFull(c) && X.blocker(s, c, T0) === 'size'));
    check('expansion: 6 regions, 12 cities, 6 lines, 12 stages exist', D.foodgiant.regions.length === 6 && D.ridehail.cities.length === 12 && D.carmaker.startLines + D.carmaker.linePrices.length === 6 && M.programme.count(by.space) === 12);
    by.clothing.launches = 10; by.foodgiant.regions = Array(6).fill({ spots: [] }); by.foodgiant.brands = Array(6).fill({}); by.ridehail.cities = Array(12).fill({}); by.carmaker.lines = Array(6).fill({}); by.space.stage = 12;
    check('expansion: all five can expand when built', Object.values(by).every(c => X.blocker(s, c, T0) === ''));
  }
  {
    const s = game(), c = E.startCompany(s, 'shop', 'large', T0);
    check('expansion: only when fully built', X.blocker(s, c, T0) === 'size' && !X.start(s, c, T0) && !X.waiting(s, T0));
    c.level = 10; const plain = E.incomePerHr(c, T0, s), inv = E.invested(c);
    check('expansion: on Today when affordable', Todo.list(s, T0).some(x => x.kind === 'expand' && x.uid === c.uid));
    s.cash = 4e9; check('expansion: not on Today without the cash', !Todo.list(s, T0).some(x => x.kind === 'expand') && !X.start(s, c, T0)); s.cash = 1e16; const worth = E.netWorth(s, T0);
    check('expansion: starts, costs $5B, net worth stays', X.start(s, c, T0) && near(s.cash, 1e16 - 5e9) && Math.abs(E.netWorth(s, T0) - worth) < 10 && near(E.invested(c), inv + 5e9));
    check('expansion: one step at a time, nothing extra yet', X.blocker(s, c, T0) === 'busy' && !X.start(s, c, T0) && near(E.incomePerHr(c, T0, s), plain));
    E.advance(s, T0 + 20 * HR);
    check('expansion: after 12 hours +$100M/hr, to the second', X.done(c) === 1 && near(E.incomePerHr(c, T0 + 20 * HR, s), plain + 100e6) && near(c.earned, plain * 20 + 100e6 * 8) && near(c.expand.earned, 100e6 * 8));
    check('expansion: taxed like other income', near(c.taxDebt, plain * 12 * E.taxRate(plain) + (plain + 100e6) * 8 * E.taxRate(plain + 100e6)));
    check('expansion: in the company history', s.story.log.some(e => e.k === 'expand' && e.step === 0));
    s.boosts.push({ uid: c.uid, pct: 0.5, endsAt: 1e15 }); check('expansion: boosts count for it', near(E.incomePerHr(c, T0 + 20 * HR, s), (plain + 100e6) * 1.5));
    const other = full(s, T0 + 20 * HR); check('expansion: one company per type', X.blocker(s, other, T0 + 20 * HR) === 'other' && !X.start(s, other, T0 + 20 * HR));
    const t = run(s, c, 2, T0 + 20 * HR); check('expansion: Stars finish it; three steps at most', X.done(c) === 3 && near(X.income(c), 13.1e9) && X.next(c) === null && X.blocker(s, c, t) === 'max');
    E.advance(s, t + 100 * HR); check('expansion: stops with overdue tax', E.isFrozen(c, t + 100 * HR) && E.incomePerHr(c, t + 100 * HR, s) === 0);
  }
  {
    const s = game(), c = full(s); X.start(s, c, T0); const end = c.expand.until; E.shiftTime(s, 5 * HR);
    check('expansion: fast-forward moves the timer', c.expand.until === end - 5 * HR);
    const m = game(), d = full(m); run(m, d, 1); Managers.hire(d, T0); const e = d.earned, p = d.manager.paid; E.advance(m, T0 + 10 * HR);
    check('expansion: the manager takes its share', near(d.manager.paid - p, (d.earned - e) * Managers.share(d, m)));
    const seat = game(), x = full(seat); x.upCost = 0.92; check('expansion: a director makes it cheaper, shown = paid', near(X.next(x).price, 5e9 * 0.92) && X.start(seat, x, T0) && near(1e16 - seat.cash - (1e16 - seat.cash - x.expand.paid), 5e9 * 0.92));
  }
  {
    // A business that only sells: its extra income arrives every hour and doesn't blur its average.
    const s = game(), c = E.startCompany(s, 'construction', null, T0); c.expand = { n: 1, until: 0, paid: 12e9, earned: 0 }; c.earned = 24e6;
    E.advance(s, T0 + 10 * HR);
    check('expansion: a selling business earns by the hour too', near(c.earned - 24e6, 1.5e9) && near(E.soldPerHr(c, T0 + 10 * HR), 1e6) && near(E.usualPerHr(c, T0 + 10 * HR, s), 151e6));
    check('expansion: the rival counts it once', near(Rival.pace(s, T0 + 10 * HR), 151e6));
  }
  {
    // Used up in a merger: the steps wait for the next one.
    const s = game(), a = full(s), t = run(s, a, 1); X.start(s, a, t); const paid = a.expand.paid, before = E.netWorth(s, t);
    X.keep(s, a); check('expansion: kept, the running step too, and still in net worth', s.expanded.shop.n === 2 && s.expanded.shop.paid === paid && !a.expand && Math.abs(E.netWorth(s, t) - before) < 10);
    s.companies = []; const b = E.startCompany(s, 'shop', 'large', t); E.advance(s, t + HR); check('expansion: not before the next one is fully built', !b.expand && !!s.expanded.shop);
    b.level = 10; const cash = s.cash; E.advance(s, t + HR + 1);
    check('expansion: then it gets them back for free', X.done(b) === 2 && !s.expanded.shop && s.cash >= cash && near(X.income(b), 1.1e9));
    E.advance(s, t + 2 * HR); check('expansion: only once', X.done(b) === 2 && !Object.keys(s.expanded).length);
    const old = JSON.parse(JSON.stringify(s)); delete old.expanded; const back = Save.readFile(JSON.stringify(old)).game;
    check('expansion: an older save gets the empty list, nothing else changes', !!back && JSON.stringify(back.expanded) === '{}' && back.cash === s.cash && back.companies.length === s.companies.length);
  }
  {
    // The real thing: a merger through Mergers.merge with an expanded bank.
    const s = game(), add = ty => E.startCompany(s, ty, null, T0), ins = add('insurance'), bank = add('bank'), it = add('it');
    ins.earned = 10e9; it.earned = 2e9; bank.level = D.bank.levels; bank.vault = 20e9; bank.expand = { n: 3, until: 0, paid: 912e9, earned: 5 };
    const worth = E.netWorth(s, T0), c = Mergers.merge(s, 'payments', T0);
    check('expansion: a real merger keeps it and moves no money', !!c && s.expanded.bank.n === 3 && c.invested < 912e9 && Math.abs(E.netWorth(s, T0) - worth) < 1e3);
  }
  {
    const s = game(), c = E.startCompany(s, 'holding', null, T0), P = M.programme; let cost = 0; for (let k = 0; k < 12; k++) cost += P.stage(c, k).cost;
    check('holding: $60B/hr at first, about $800B/hr and $35T in the end', P.incomeWith(c, 0) === 60e9 && P.incomeWith(c, 12) > 770e9 && P.incomeWith(c, 12) < 830e9 && cost > 34e12 && cost < 36e12);
    check('holding: can\'t expand', X.blocker(s, c, T0) === 'type');
  }
  {
    // Batch 38: a save with steps bought at the old prices gets the difference back, once.
    const load = s => Save.readFile(JSON.stringify(s)).game;
    const old = (ty, expand, waiting) => { const s = game(); s.cash = 1e12; if (expand) E.startCompany(s, ty, null, T0).expand = expand; if (waiting) s.expanded = waiting; s.cash = 1e12; delete s.expandRefund; return s; };
    const back = s => { const g = load(s); return g.cash - 1e12; };
    const s = old('restaurant', { n: 3, until: 0, paid: 1662e9, earned: 7 }), worth = E.netWorth(s, T0), g = load(s);
    check('refund: a small business gets $757B back, net worth stays', near(g.cash - 1e12, 757e9) && near(g.companies[0].expand.paid, 905e9) && g.companies[0].expand.earned === 7 && Math.abs(E.netWorth(g, T0) - worth) < 1e3);
    check('refund: only once', load(g).cash === g.cash);
    check('refund: a running step counts too', near(back(old('restaurant', { n: 1, until: T0 + HR, paid: 162e9, earned: 0 })), 97e9));
    check('refund: steps waiting for a new company too', near(back(old('', null, { restaurant: { n: 2, paid: 162e9, earned: 0 } })), 97e9));
    check('refund: nothing for the same or a higher price', back(old('power', { n: 3, until: 0, paid: 1662e9, earned: 0 })) === 0 && back(old('bank', { n: 3, until: 0, paid: 912e9, earned: 0 })) === 0);
    check('refund: a discount pays back the same share', near(back(old('restaurant', { n: 1, until: 0, paid: 12e9 * 0.92, earned: 0 })), 7e9 * 0.92));
    const n = game(), c = full(n); X.start(n, c, T0); check('refund: nothing in a new game', load(n).cash === n.cash);
  }
})();
