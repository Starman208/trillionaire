/* ---- Batch 42: the Robotaxi company ---- */
(() => {
  const R = E.mechanics.robotaxi, K = D.robotaxi, HR = E.HOUR, T0 = 1e12;
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e16, cities = K.cities.map(m => m.id)) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 20; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e15 };
    const c = E.startCompany(s, 'robotaxi', null, T0); c.seed = 77; for (const id of cities) R.buyCars(s, c, id);
    return { s, c };
  };
  // A seed where the next tests in a city go the way we want: 'ok ok no' → [1, 1, 0].
  const seedFor = (c, s, id, want) => { for (let k = 1; k < 50000; k++) { c.seed = k; const i = K.cities.findIndex(m => m.id === id) + 1; if (want.every((w, j) => (E.mix(k, i, c.cities[id].n + j + 1, 1) < R.chance(s, c, id, j + 1)) === !!w)) return true; } return false; };
  {
    const { s, c } = open(1e16, []); const cash = s.cash;
    check('robotaxi: $4B/hr with human drivers', near(E.incomePerHr(c, T0), 4e9) && near(1e16 - cash, 15e9));
    check('robotaxi: cars cost their price, once per city', R.buyCars(s, c, 'lisbon') && near(cash - s.cash, 7e9) && near(c.invested, 22e9) && !R.buyCars(s, c, 'lisbon') && !R.buyCars(s, c, 'atlantis'));
    check('robotaxi: no licence yet, no driverless income', near(E.incomePerHr(c, T0), 4e9) && R.blocker(c, 'paris') === 'cars' && !R.begin(s, c, 'paris', T0));
    check('robotaxi: the 12 cities of the Ride-hailing app', K.cities.map(m => m.id).join() === D.ridehail.cities.map(m => m.id).join() && near(K.cities.reduce((a, m) => a + m.perHr, 0), 79e9));
  }
  {
    const { s, c } = open(); let t = T0; seedFor(c, s, 'lisbon', [1, 1, 1, 0]);
    check('robotaxi: 3 teams, one city each', R.begin(s, c, 'lisbon', t) && !R.begin(s, c, 'lisbon', t) && R.begin(s, c, 'paris', t) && R.begin(s, c, 'tokyo', t) && R.blocker(c, 'london') === 'teams' && !R.begin(s, c, 'london', t));
    check('robotaxi: not to be sped up with Stars', E.timers(c, t).length === 0 && !R.take(s, c, 'lisbon', t) && !R.driveOn(s, c, 'lisbon', t));
    const r = E.advance(s, t += 8 * HR), x = R.testOf(c, 'lisbon');
    check('robotaxi: the first grade always works; it waits for your call', c.tests.every(y => y.grade === 1 && R.waits(y)) && r.events.length === 3 && near(E.incomePerHr(c, t), 4e9));
    E.advance(s, t += 100 * HR); check('robotaxi: it keeps waiting, nothing is lost', x.grade === 1 && R.waits(x) && c.cities.lisbon.n === 1); E.payTax(s, c.uid, t);
    R.driveOn(s, c, 'lisbon', t); E.advance(s, t += 8 * HR); check('robotaxi: driving on: grade 2', x.grade === 2 && R.canGoOn(x)); R.driveOn(s, c, 'lisbon', t); E.advance(s, t += 8 * HR); check('robotaxi: grade 3', x.grade === 3);
    R.driveOn(s, c, 'lisbon', t); E.advance(s, t += 8 * HR); check('robotaxi: an incident ends the test and costs two grades', x.over && x.grade === 1 && !R.canGoOn(x) && !R.driveOn(s, c, 'lisbon', t) && K.incidents[x.how].length > 5);
    check('robotaxi: the licence: 70% for 10 days, a history line', R.take(s, c, 'lisbon', t) && near(E.incomePerHr(c, t), 4e9 + 490e6) && c.cities.lisbon.until === t + 240 * HR && R.freeTeams(c) === 1 && s.story.log.some(y => y.k === 'driverless'));
  }
  {
    const { s, c } = open(); const ch = (id, g) => R.chance(s, c, id, g);
    check('robotaxi: easy +10, busy −10, never above 100%', near(ch('paris', 4), 0.72) && near(ch('lisbon', 4), 0.82) && near(ch('london', 4), 0.62) && ch('lisbon', 2) === 1 && ch('london', 1) === 1);
    check('robotaxi: software: 2 points a level, 5 levels', K.software.prices.every(p => R.softPrice(c) === p && R.buySoftware(s, c)) && R.softPrice(c) === null && !R.buySoftware(s, c) && near(ch('paris', 4), 0.82));
    E.startCompany(s, 'ailab', null, T0); check('robotaxi: an AI lab adds 5', near(ch('paris', 4), 0.87));
    // The dice really follow the chances.
    let n = 0; for (let k = 1; k <= 4000; k++) if (E.mix(k * 31, 8, k % 40 + 1) < 0.72) n++; check('robotaxi: 72% means 72%', Math.abs(n / 4000 - 0.72) < 0.03);
  }
  {
    // Reopening the game, or loading a backup, can't change a result.
    const { s, c } = open(); for (const id of ['paris', 'london', 'tokyo']) R.begin(s, c, id, T0); E.advance(s, T0 + 8 * HR); for (const id of ['paris', 'london', 'tokyo']) R.driveOn(s, c, id, T0 + 8 * HR);
    const code = JSON.stringify(s), play = (order, late) => { const g = Save.readFile(code).game, d = g.companies[0]; E.advance(g, T0 + late * HR); return order.map(id => { const x = d.tests.find(y => y.id === id); return id + x.grade + x.over; }).sort().join(); };
    check('robotaxi: the same result every time', play(['paris', 'london', 'tokyo'], 16) === play(['tokyo', 'paris', 'london'], 200));
  }
  {
    const { s, c } = open(1e16, ['paris']); const m = c.cities.paris; let t = T0; Object.assign(m, { grade: 4, until: t + 240 * HR }); E.advance(s, t += 1);
    const pay = g => 4e9 + 6.2e9 * K.grades[g - 1].pay; check('robotaxi: grade 4 earns 135%', near(E.incomePerHr(c, t), pay(4)));
    const todo = at => Todo.list(s, at).filter(x => ['licence', 'testdone'].includes(x.kind)).map(x => x.kind).join();
    check('robotaxi: no to-do while the licence runs', todo(t) === '' && todo(T0 + 215 * HR) === ''); check('robotaxi: "A licence ends within a day"', todo(T0 + 217 * HR) === 'licence' && Todo.uids(s, T0 + 217 * HR).includes(c.uid));
    E.advance(s, t = T0 + 217 * HR); E.payTax(s, c.uid, t); seedFor(c, s, 'paris', [1, 1]); R.begin(s, c, 'paris', t); E.advance(s, t += 8 * HR);
    check('robotaxi: an early test leaves the old licence alone', m.grade === 4 && near(E.incomePerHr(c, t), pay(4)) && todo(t) === 'testdone');
    const e = c.earned; E.advance(s, T0 + 250 * HR); check('robotaxi: it ends at grade 1, to the second, never at zero', m.grade === 1 && m.until === 0 && near(c.earned - e, pay(4) * 15 + pay(1) * 10));
    t = T0 + 250 * HR; R.driveOn(s, c, 'paris', t); E.advance(s, t += 8 * HR); R.take(s, c, 'paris', t); check('robotaxi: the new licence starts when you take it', m.grade === 2 && m.until === t + 240 * HR && !c.tests.length);
    // Worse than the one still running: no nagging until that one ends.
    m.grade = 5; c.tests = [{ id: 'paris', grade: 1, chance: 0.9, until: 0, over: true, how: 0 }]; check('robotaxi: a worse result may wait', todo(t) === ''); E.advance(s, t += 241 * HR); check('robotaxi: until the old one is over', todo(t) === 'testdone' && m.grade === 1);
    c.tests = []; check('robotaxi: a city without a licence is on the list too', todo(t) === 'licence');
  }
  {
    const { s, c } = open(1e16, ['lisbon', 'paris']); R.begin(s, c, 'lisbon', T0); c.cities.paris = { grade: 3, until: T0 + 50 * HR, n: 3 }; E.shiftTime(s, 3 * HR);
    check('robotaxi: fast-forward moves tests and licences', c.tests[0].until === T0 + 5 * HR && c.cities.paris.until === T0 + 47 * HR && c.cities.lisbon.until === 0);
    s.stars = 999; E.skip(s, 12, T0); E.advance(s, T0); check('robotaxi: skipping time finishes a test, and it waits', R.waits(c.tests[0]) && c.tests[0].grade === 1);
    s.goals = { list: [{ id: 'testdrive', need: 1, have: 0, paid: 0 }], until: T0 + 90 * HR, swapped: false, bonus: 0, last: [] };
    check('robotaxi: the daily goal', Goals.KINDS.testdrive.need(s, T0, 10) === 1 && R.begin(s, c, 'paris', T0) && s.goals.list[0].have === 1);
    Round.start(s, T0); const keys = Todo.list(s, T0).map(x => x.kind); check('robotaxi: in "Go through all"', keys.includes('testdone') && Round.on()); Round.stop();
  }
  {
    const run = (step, cash, grow, days = 60) => { const y = open(cash, grow ? [] : undefined); Managers.hire(y.c, T0); if (grow) Managers.set(y.c, { expand: true }); let late = false, top = 0; for (let h = step; h <= days * 24; h += step) { E.advance(y.s, T0 + h * HR); late = late || E.isFrozen(y.c, T0 + h * HR); top = Math.max(top, ...Object.values(y.c.cities).map(x => x.grade)); } return { ...y, late, top }; };
    const a = run(1440, 1e16), b = run(4, 1e16);
    check('robotaxi manager: one long absence = many short ones', near(a.c.earned, b.c.earned, 1e-6) && JSON.stringify(a.c.cities) === JSON.stringify(b.c.cities));
    check('robotaxi manager: stops at grade 3, buys nothing by itself', b.top === 3 && a.c.level === 0 && Object.values(b.c.cities).every(x => x.grade > 0 && x.until > 0));
    check('robotaxi manager: tests again before a licence ends', a.c.cities.lisbon.n >= 12 && !Todo.list(a.s, T0 + 1440 * HR).some(x => ['licence', 'testdone'].includes(x.kind)));
    const g = run(8, 25e9, true, 90); check('robotaxi manager: with the switch: every city, then the software, tax always paid', Object.keys(g.c.cities).length === 12 && g.c.level === 5 && !g.late);
    // Your own grade 5 licence isn't thrown away for a grade 3.
    const y = open(1e16, ['paris']); y.c.cities.paris = { grade: 5, until: T0 + 47 * HR, n: 0 }; seedFor(y.c, y.s, 'paris', [1, 1, 1]); Managers.hire(y.c, T0); E.advance(y.s, T0 + 40 * HR); const kept = y.c.cities.paris.grade; E.advance(y.s, T0 + 48 * HR);
    check('robotaxi manager: a better licence runs out first', kept === 5 && y.c.cities.paris.grade === 3);
  }
  {
    // The perk: half the time on a big order.
    const s = E.newGame(T0); s.cash = 1e12; const a = E.startCompany(s, 'shop', 'large', T0), b = E.startCompany(s, 'shop', 'large', T0), c = E.startCompany(s, 'shop', 'large', T0);
    const order = () => { s.orders = { next: T0 + 900 * HR, n: 1, done: 0, last: [], now: { n: 1, id: D.orders.stories.find(x => !x.needs).id, at: T0, until: T0 + 48 * HR, cash: 1e6, cost: 0, team: [{ uid: a.uid, sent: false }, { uid: b.uid, sent: false }] } }; };
    order(); const cost = Orders.workCost(s, a, T0); Orders.send(s, a.uid, T0); const six = a.orderEnds; delete a.orderEnds; E.givePerk(s, 'robotaxi', T0); order(); const less = Orders.workCost(s, a, T0); Orders.send(s, a.uid, T0);
    check('perk: back after 3 hours instead of 6', six === T0 + 6 * HR && a.orderEnds === T0 + 3 * HR && near(less, cost / 2) && c.type === 'shop');
  }
})();
