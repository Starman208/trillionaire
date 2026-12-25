/* ---- Batch 34: Board of directors ---- */
(() => {
  const K = D.board, HR = E.HOUR, DAY = 24 * HR, T0 = new Date(2026, 11, 23, 9).getTime(), M = E.mechanics, copy = x => JSON.parse(JSON.stringify(x));
  const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * tol);
  const start = () => { const s = E.newGame(T0); s.cash = 1e14; s.slotsBought = 12; s.sharesSeed = 3; s.events = { list: [], slot: 1e9 }; s.calls.next = 1e15; s.orders.next = 1e15; return s; };
  const base = () => { const s = start(); HQ.open(s, 'london', T0); E.startCompany(s, 'shop', 'large', T0); E.startCompany(s, 'shop', 'local', T0); return s; };
  // Puts people on the board without paying.
  const seat = (s, ...ids) => { s.board.seats = [0, 1, 2].map(i => (ids[i] ? { id: ids[i], at: T0, free: T0, seen: true } : null)); for (const c of s.companies) E.setUp(s, c); return s; };

  check('board: 3 seats and 8 people with one strength and one trade-off', K.seats === 3 && E.newGame(T0).board.seats.length === 3 && K.directors.length === 8 && new Set(K.directors.map(d => d.name)).size === 8 && K.directors.every(d => d.good && d.bad));
  {
    const s = base(), t = T0, pay = Rival.pace(s, t) * 12, cash = s.cash;
    check('board: needs a headquarters and income', Board.seatBlocker({ ...copy(s), hq: null }, 0, t) === 'hq' && Board.seatBlocker({ ...copy(s), companies: [] }, 0, t) === 'income');
    check('board: too poor', Board.seatBlocker({ ...copy(s), cash: pay - 1 }, 0, t) === 'cash' && !Board.hire({ ...copy(s), cash: pay - 1 }, 0, 'growth', t));
    check('board: hiring costs 12 hours of income', Board.hire(s, 0, 'growth', t) && near(cash - s.cash, pay));
    check('board: nobody sits on two seats, no fourth seat', !Board.hire(s, 1, 'growth', t) && !Board.hire(s, 3, 'finance', t) && !Board.hire(s, 1, 'nobody', t));
    check('board: a seat is fixed for 7 days', Board.seatBlocker(s, 0, t + 7 * DAY - 1) === 'wait' && !Board.hire(s, 0, 'finance', t + DAY) && Board.seatBlocker(s, 1, t) === '');
    check('board: news when it may be swapped, once', !Board.news(s, t + DAY).length && Todo.list(s, t).find(x => x.kind === 'board').empty === 2 && Board.news(s, t + 7 * DAY).length === 1);
    Board.look(s, t + 7 * DAY); check('board: …seen', !Board.news(s, t + 7 * DAY).length);
    check('board: swapping costs again, and they may come back', Board.hire(s, 0, 'finance', t + 7 * DAY) && Board.hire(s, 1, 'growth', t + 7 * DAY));
    check('board: in the history', s.story.log.filter(x => x.k === 'director').map(x => x.id + ':' + x.old).join() === 'growth:null,finance:growth,growth:null');
    const free = s.board.seats[0].free; E.shiftTime(s, 5 * HR); check('board: fast-forward moves the wait', s.board.seats[0].free === free - 5 * HR);
    const old = copy(s); delete old.board; check('board: an old save gets an empty board', Save.readFile(JSON.stringify(old)).game.board.seats.every(x => x === null));
  }
  {
    // Every effect, compared with the same save without a board.
    const s = base(), c = s.companies[0], on = (...ids) => seat(copy(s), ...ids), inc = g => E.incomePerHr(g.companies[0], T0, g);
    check('board: income +6%, −2%, and together', near(inc(on('growth')), inc(s) * 1.06) && near(inc(on('builder')), inc(s) * 0.98) && near(inc(on('growth', 'investor', 'thrifty')), inc(s) * 1.06 * 0.98 * 0.98));
    check('board: tax', near(E.taxPerk(on('finance')), 0.85) && near(E.taxPerk(on('growth')), 1.1) && near(E.taxPerk(on('dealer')), 1.05));
    { const a = on(), b = on('finance'); E.advance(a, T0 + 5 * HR); E.advance(b, T0 + 5 * HR); check('board: a smaller bill for the same income', near(b.companies[0].taxDebt, a.companies[0].taxDebt * 0.85) && near(a.cash, b.cash)); }
    check('board: timers', near(E.quick(on('builder'), 10), 9) && near(E.quick(on('people'), 10), 10.5));
    { const g = on('people'), x = g.companies[0]; Managers.hire(g, x, T0); check('board: managers take 8%', near(Managers.share(x, g), 0.08) && near(Managers.share(x, s), 0.1)); }
    { const g = on('growth'); g.boosts.push({ uid: 0, pct: 0.5, endsAt: T0 + DAY }); check('board: no boost, multiplies with one', near(inc(g), inc(s) * 1.5 * 1.06) && !E.boostsFull(g, c.uid, T0)); }
  }
  {
    const s = base(), id = RealEstate.all()[0].id; RealEstate.buy(s, id, T0);
    const rent = E.portfolioIncome(s, T0), g = seat(copy(s), 'investor'), h = seat(copy(s), 'growth');
    check('board: rent +15%, and +6% with Growth', rent > 0 && near(E.portfolioIncome(g, T0), rent * 1.15) && near(E.portfolioIncome(h, T0), rent * 1.06) && near(E.portfolioBase(g, T0), rent * 1.15));
    const a = copy(g); a.companies = []; const cash = a.cash; E.advance(a, T0 + 10 * HR); check('board: the rent really arrives', near(a.cash - cash, rent * 11.5, 1e-3));
  }
  {
    const s = base(), ev = D.worldEvents.find(e => e.bonus.shop), c = s.companies[0];
    s.events = { list: [{ id: ev.id, from: T0, to: T0 + DAY, logged: true }], slot: 1e9 };
    check('board: events 25% stronger', near(Events.pct(seat(copy(s), 'events'), c, T0), ev.bonus.shop * 1.25));
  }
  {
    // Every upgrade: the price shown and the price paid are the list price x the board's multiplier.
    const list = {
      leveled: ['shop', c => M.leveled.priceOf(c), (s, c) => M.leveled.upgrade(s, c, T0)], bank: ['bank', c => M.bank.upgradeCost(c), (s, c) => M.bank.upgrade(s, c, T0)],
      fleet: ['taxi', c => M.fleet.packs(c)[0].price, (s, c) => M.fleet.expand(s, c, 0, T0)], dealership: ['dealership', c => M.dealership.nextUpgrade(c, 'bay').price, (s, c) => M.dealership.upgrade(s, c, 'bay', T0)],
      field: ['farm', c => M.farm.nextFieldPrice(c), (s, c) => M.farm.buyField(s, c)], silo: ['farm', c => M.farm.nextSiloPrice(c), (s, c) => M.farm.buySilo(s, c)],
      irrigation: ['farm', c => E.up(c, D.farm.irrigation.price), (s, c) => M.farm.buyIrrigation(s, c)], tractors: ['farm', c => E.up(c, D.farm.tractors.price), (s, c) => M.farm.buyTractors(s, c)],
      tvnet: ['tvnet', c => M.tvnet.nextChannel(c).price, (s, c) => M.tvnet.buyChannel(s, c, T0)], insurance: ['insurance', c => M.insurance.nextLine(c).price, (s, c) => M.insurance.openLine(s, c, T0)],
      mining: ['mining', c => M.mining.nextCrewPrice(c), (s, c) => M.mining.buyCrew(s, c)], chipline: ['chips', c => M.chips.nextLinePrice(c), (s, c) => M.chips.buyLine(s, c)],
      chipres: ['chips', c => M.chips.nextStep(c).cost, (s, c) => M.chips.startResearch(s, c, T0)], delivery: ['delivery', c => M.delivery.priceOf(M.delivery.nextPlace(c).id, c), (s, c) => M.delivery.build(s, c, M.delivery.nextPlace(c).id, T0)],
      telecom: ['telecom', c => M.telecom.nextLicence(c).licence, (s, c) => M.telecom.buyLicence(s, c, T0)], power: ['power', c => M.power.gridCost(c), (s, c) => M.power.grow(s, c, T0)],
      ridehail: ['ridehail', c => M.ridehail.launchCost(city(c), c), (s, c) => M.ridehail.launch(s, c, city(c), T0)], pharma: ['pharma', c => M.pharma.labPrice(c), (s, c) => M.pharma.buyLab(s, c)],
      payments: ['payments', c => M.payments.nextShop(c).price, (s, c) => M.payments.signUp(s, c, T0)], restaurant: ['restaurant', c => M.restaurant.nextBranch(c).price, (s, c) => M.restaurant.openBranch(s, c, T0)],
      mediagroup: ['mediagroup', c => M.mediagroup.roomPrice(c), (s, c) => M.mediagroup.buyRoom(s, c)], robots: ['robots', c => M.robots.linePrice(c, M.robots.nextLine(c).id), (s, c) => M.robots.build(s, c, M.robots.nextLine(c).id, T0)],
      themepark: ['themepark', c => M.themepark.landPrice(c), (s, c) => M.themepark.buyLand(s, c)], resort: ['resort', c => M.resort.nextStep(c).price, (s, c) => M.resort.build(s, c, M.resort.nextStep(c).id, T0)],
      hospital: ['hospital', c => M.hospital.nextDept(c).price, (s, c) => M.hospital.openDept(s, c, M.hospital.nextDept(c).id, T0)], foodgiant: ['foodgiant', c => M.foodgiant.nextRegion(c).fee, (s, c) => M.foodgiant.enter(s, c, M.foodgiant.nextRegion(c).id, T0)],
      carmaker: ['carmaker', c => M.carmaker.nextLinePrice(c), (s, c) => M.carmaker.buyLine(s, c)], it: ['it', c => M.it.packs(c)[0].price, (s, c) => M.it.expand(s, c, 0, T0)],
      ailab: ['ailab', c => M.ailab.centreCost(c), (s, c) => M.ailab.build(s, c, T0)], airline: ['airline', c => M.airline.licencePrice(c, region(c)), (s, c) => M.airline.buyLicence(s, c, region(c))],
      railway: ['railway', c => M.railway.nextTrack(c).price, (s, c) => M.railway.build(s, c, M.railway.nextTrack(c).i, T0)],
      megastore: ['megastore', c => M.megastore.priceOf(c, 'home'), (s, c) => M.megastore.build(s, c, 'home', T0)], robocars: ['robotaxi', c => M.robotaxi.carsPrice(c, 'lisbon'), (s, c) => M.robotaxi.buyCars(s, c, 'lisbon')],
      software: ['robotaxi', c => M.robotaxi.softPrice(c), (s, c) => M.robotaxi.buySoftware(s, c)],
      programme: [D.businessTypes.find(x => x.mechanic === 'programme').id, c => M.programme.next(c).cost, (s, c) => M.programme.startStage(s, c, T0)],
    };
    const city = c => D.ridehail.cities.find(y => !M.ridehail.find(c, y.id)).id, region = c => D.airline.regions.find(r => !M.airline.hasLicence(c, r.id)).id;
    const bad = [];
    for (const k in list) {
      const [type, price, buy] = list[k], s = start(), c = E.startCompany(s, type, null, T0);
      if (!c) { bad.push(k + ' (not opened)'); continue; }
      const usual = price(c); seat(s, 'thrifty'); const less = price(c), cash = s.cash, put = c.invested;
      if (!(usual > 0) || !near(less, usual * 0.92)) bad.push(k + ' (price)');
      else if (!buy(s, c) || !near(cash - s.cash, less, 1e-6) || !near(c.invested - put, less, 1e-6)) bad.push(k + ' (paid)');
    }
    check('board: every upgrade 8% cheaper, shown = paid' + (bad.length ? ': ' + bad.join(', ') : ''), !bad.length);
    const s = seat(start(), 'finance', 'events'), c = E.startCompany(s, 'shop', 'local', T0);
    check('board: a new company knows the prices too', near(M.leveled.priceOf(c), M.leveled.upgradeCost(M.leveled.variant(c), 1) * 1.05 * 1.05));
    seat(s); check('board: …and forgets them', !('upCost' in c));
    const v = E.startCompany(seat(s, 'thrifty'), 'taxi', null, T0), m = D.fleet.taxi.models[0]; check('board: vehicles keep their price', M.fleet.priceOf(s, m) === m.price && !!v);
  }
  {
    // Merger fees and takeovers.
    const m = Mergers.byId('payments');
    const run = ids => {
      const s = start(), add = ty => E.startCompany(s, ty, null, T0), ins = add('insurance'), bank = add('bank'), it = add('it');
      ins.earned = 10e9; it.earned = 2e9; bank.level = D.bank.levels; bank.vault = 20e9; seat(s, ...ids);
      const cost = s.cash = Mergers.cost(s, m, T0), c = Mergers.merge(s, 'payments', T0);
      return { cost, left: s.cash, c };
    };
    const a = run([]), b = run(['dealer']);
    check('board: a merger fee 10% cheaper, to the dollar', a.cost === m.fee && near(b.cost, m.fee * 0.9) && !!b.c && Math.abs(b.left) < 0.01 && near(a.c.invested - b.c.invested, m.fee * 0.1));
    const s = start(); E.advance(s, T0 + 1); const id = Object.keys(s.takeovers.people)[0], d = Takeovers.dealOf(s, id, s.lastTick); seat(s, 'dealer');
    const cash = s.cash, price = d.price, c = Takeovers.accept(s, id, s.lastTick);
    check('board: a takeover 10% cheaper', !!c && near(cash - s.cash, Math.round(price * 0.9)) && near(E.invested(c), Math.round(price * 0.9)));
  }
  { const a = seat(base(), 'growth', 'finance', 'events'), b = copy(a); E.advance(a, T0 + 40 * HR); for (let h = 1; h <= 40; h++) E.advance(b, T0 + h * HR); check('board: the same after being away', near(a.cash, b.cash, 1e-9)); }
})();
