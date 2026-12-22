/* ---- Batch 32: Robot maker (a merger) and robot teams ---- */
(() => {
  const R = E.mechanics.robots, K = D.robots, HR = E.HOUR, T0 = 1e12, W = K.team.worth;
  const game = cash => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  const open = (cash = 1e15) => { const s = game(cash), c = E.startCompany(s, 'robots', null, T0); c.seed = 7; return { s, c }; };
  const fill = (c, t) => { for (const k of K.kinds) { c.lines[k.id] = 5; c.stock[k.id] = { n: 0, at: t }; } };
  {
    const { s, c } = open();
    check('robots: about $15B/hr from the start', R.average(c) === 15e9 && E.incomePerHr(c, T0) === K.base);
    const all = open().c; fill(all, T0); check('robots: about $350B/hr fully built', R.average(all) > 335e9 && R.average(all) < 360e9);
    check('robots: the store fills in a day, then stops', near(R.stockOf(c, 'home', T0 + 10 * HR), 50e9) && R.fullAt(c, 'home', T0) === T0 + 24 * HR && R.stockOf(c, 'home', T0 + 90 * HR) === 120e9);
    const r = E.advance(s, T0 + 60 * HR), t = T0 + 60 * HR;
    check('robots: "full" is said once', r.events.filter(e => /store is full/.test(e.text)).length === 1 && R.isFull(c, 'home', t) && Todo.list(s, t).some(x => x.kind === 'robots' && x.n === 1));
    const cash = s.cash, debt = c.taxDebt, price = R.priceOf(c, 'home', t), got = R.sell(s, c, 'home', t);
    check('robots: selling pays the price of now, taxed', near(got, 120e9 * price) && near(s.cash - cash, got) && near(c.taxDebt - debt, got * 0.16) && R.stockOf(c, 'home', t) === 0 && near(c.sales, got));
    check('robots: nothing left to sell, or no such kind', !R.sell(s, c, 'home', t) && !R.sell(s, c, 'space', t) && !R.sell(s, c, 'x', t) && !Todo.list(s, t).some(x => x.kind === 'robots'));
    let lo = 9, hi = 0, sum = 0; for (let i = 0; i < 400; i++) { const p = R.priceOf(c, 'space', T0 + i * 8 * HR); lo = Math.min(lo, p); hi = Math.max(hi, p); sum += p / 400; }
    check('robots: prices move around the usual price', lo >= 0.5 && lo < 0.55 && hi <= 1.5 && hi > 1.45 && Math.abs(sum - 1) < 0.05);
  }
  {
    const { s, c } = open();
    check('robots: a line costs more each time', R.linePrice(c, 'home') === 22 * 5e9 && R.linePrice(c, 'store') === 18 * 8e9);
    check('robots: build three lines at once, not four', R.build(s, c, 'store', T0) && R.build(s, c, 'home', T0) && R.build(s, c, 'home', T0) && R.buildBlocker(s, c, 'home') === 'busy' && near(c.invested, 80e9 + 144e9 + 110e9 + 130e9));
    E.shiftTime(s, HR); check('robots: fast-forward moves lines and stores', c.work[0].endsAt === T0 + 7 * HR && c.stock.home.at === T0 - HR && near(R.stockOf(c, 'home', T0), 5e9));
    const r = E.advance(s, T0 + 7 * HR), t = T0 + 7 * HR;
    check('robots: lines are ready, told once, new kind in the history', c.lines.store === 1 && c.lines.home === 3 && !c.work.length && near(R.stockOf(c, 'home', t), 40e9) && R.stockOf(c, 'store', t) === 0
      && r.events.filter(e => /3 new lines/.test(e.text)).length === 1 && s.story.log.filter(e => e.k === 'robot').length === 1);
    R.build(s, c, 'field', t); E.timers(c, t)[0].set(t + 1); E.advance(s, t + 2); check('robots: Stars finish a line', c.lines.field === 1);
    c.lines.home = 5; check('robots: five lines of a kind at most', R.buildBlocker(s, c, 'home') === 'max' && R.buildBlocker(s, c, 'x') === 'none');
    s.cash = 0; check('robots: no cash, no line', R.buildBlocker(s, c, 'store') === 'cash' && !R.build(s, c, 'store', t));
  }
  {
    const { s, c } = open(), shop = E.startCompany(s, 'shop', 'large', T0), bank = E.startCompany(s, 'bank', null, T0), t = T0 + 24 * HR;
    check('teams: not enough robots yet', !R.staff(s, c, 'home', shop, T0 + HR) && !shop.bots);
    fill(c, T0); s.lastTick = t;
    const before = E.incomePerHr(shop, t, s), stock = R.stockOf(c, 'home', t);
    check('teams: a team adds 2% and uses up robots', R.staff(s, c, 'home', shop, t) && near(E.incomePerHr(shop, t, s), before * 1.02) && near(R.stockOf(c, 'home', t), stock - W));
    for (let i = 0; i < 4; i++) R.staff(s, c, 'space', shop, t);
    check('teams: five in one company at most, +10%', near(E.incomePerHr(shop, t, s), before * 1.1) && Teams.blocker(s, shop, t) === 'max' && !R.staff(s, c, 'space', shop, t));
    check('teams: not in a Robot maker', Teams.blocker(s, c, t) === 'type' && !Teams.places(s).includes(c));
    const more = ['farm', 'mining', 'oil', 'power'].map(ty => E.startCompany(s, ty, null, t));
    for (const x of more.slice(0, 3)) for (let i = 0; i < 5; i++) R.staff(s, c, 'space', x, t);
    check('teams: twenty in total', Teams.total(s, t) === 20 && Teams.blocker(s, more[3], t) === 'total' && Teams.blocker(s, bank, t) === 'total');
    check('teams: they stop the clock when they wear out', Teams.nextEvent(s, t) === t + 14 * 24 * HR);
    E.shiftTime(s, HR); check('teams: fast-forward moves them', shop.bots.every(x => x === t + (14 * 24 - 1) * HR));
    s.companies = [c, shop, bank]; s.lastTick = t; const end = shop.bots[0], r = E.advance(s, end + HR);
    check('teams: worn out after 14 days, told once', Teams.active(shop, end) === 0 && Teams.worn(shop, end) === 5 && near(E.incomePerHr(shop, end + HR, s) || before, before) && r.events.filter(e => /teams wore out/.test(e.text)).length === 1);
    check('teams: on the to-do list while there are robots', Todo.list(s, end + HR).some(x => x.kind === 'teams' && x.n === 5));
    const had = shop.bots.length; R.staff(s, c, 'space', shop, end + HR);
    check('teams: a new team takes the place of a worn-out one', shop.bots.length === had && Teams.active(shop, end + HR) === 1);
    check('teams: clear away the rest', Teams.clear(shop, end + HR) && shop.bots.length === 1 && !Teams.clear(shop, end + HR));
  }
  {
    // Away for 20 days: the income with teams stops at the right moment.
    const { s, c } = open(), taxi = E.startCompany(s, 'bank', null, T0); fill(c, T0 - 24 * HR); Managers.hire(taxi, T0);
    const plain = open(), bank = E.startCompany(plain.s, 'bank', null, T0); Managers.hire(bank, T0);
    taxi.vault = bank.vault = 1e9; taxi.vaultAt = bank.vaultAt = T0;
    for (let i = 0; i < 5; i++) R.staff(s, c, 'space', taxi, T0);
    E.advance(s, T0 + 14 * 24 * HR); E.advance(plain.s, T0 + 14 * 24 * HR); check('teams: 14 days of +10%', near(taxi.earned / bank.earned, 1.1));
    const a = taxi.earned, b = bank.earned; E.advance(s, T0 + 20 * 24 * HR); E.advance(plain.s, T0 + 20 * 24 * HR); check('teams: then the usual income', near(taxi.earned - a, bank.earned - b));
  }
  {
    const { s, c } = open(100e9), shop = E.startCompany(s, 'shop', 'large', T0); Managers.hire(c, T0); fill(c, T0 - 24 * HR);
    for (let i = 0; i < 3; i++) R.staff(s, c, 'space', shop, T0);
    const r = E.advance(s, T0 + 15 * 24 * HR), t = T0 + 15 * 24 * HR;
    check('robots manager: sells, replaces teams, builds nothing by itself', r.managers[c.uid].did.sellrobot > 20 && r.managers[c.uid].did.robotteam === 3 && Teams.active(shop, t) === 3 && !c.work.length && Object.values(c.lines).every(n => n === 5));
    check('robots manager: no messages about what they handle', !r.events.some(e => /store is full|wore out/.test(e.text)));
    const mean = c.earned / (15 * 24); check('robots manager: earns at least the usual prices', mean > R.average(c) * 0.97);
  }
  {
    const { s, c } = open(81e9); Managers.hire(c, T0); Managers.set(c, { expand: true }); let frozen = false;
    for (let h = 8; h <= 60 * 24; h += 8) { E.advance(s, T0 + h * HR); frozen = frozen || E.isFrozen(c, T0 + h * HR); }
    check('robots manager: with the switch it builds everything, tax paid', !frozen && K.kinds.every(k => c.lines[k.id] === 5) && !R.nextLine(c));
  }
  {
    const { s, c } = open(), shop = E.startCompany(s, 'shop', 'large', T0), G = Goals.KINDS;
    check('robots: goals only when you can', G.robots.need(s, T0, 8) === 1 && G.robotteam.need(s, T0, 8) === 0 && G.robotteam.need(s, T0 + 24 * HR, 8) === 1);
    Managers.hire(c, T0); check('robots: no goals for a manager\'s job', G.robots.need(s, T0 + 24 * HR, 8) === 0 && !!shop);
  }
  {
    const s = game(1e14), m = Mergers.byId('robots'), add = (ty, v) => E.startCompany(s, ty, v || null, T0);
    const chips = add('chips'), fac = add('factory', 'large'), mine = add('mining'); chips.node = 2; fac.level = 50; mine.earned = 2e9;
    check('robots merger: 7nm is not enough', Mergers.blocker(s, m, T0) === 'needs'); chips.node = 3;
    const c = Mergers.merge(s, 'robots', T0);
    check('robots merger: uses up three', c && c.type === 'robots' && s.companies.length === 1);
    check('robots perk: Stars finish timers 20% cheaper', E.rushCost(100 * 60e3) === 10 && E.rushCost(100 * 60e3, s) === 8 && E.rushCost(60e3, s) === 1 && E.rushCost(25 * 60e3, s) === 2);
    s.stars = 100; R.build(s, c, 'home', T0); const cost = Math.ceil(480 / 10 * 0.8); check('robots perk: it is what you really pay', E.rushAllCost(c, T0, s) === cost && E.rushAll(s, c, T0) === cost && s.stars === 100 - cost);
  }
})();
