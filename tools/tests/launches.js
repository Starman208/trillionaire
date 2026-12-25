/* ---- Batch 40: rocket launches (Space agency) ---- */
(() => {
  const HR = E.HOUR, P = E.mechanics.programme, L = P.extra({ type: 'space' }), K = D.launches, G = Managers;
  const T0 = new Date(2026, 11, 28, 7).getTime(), copy = o => JSON.parse(JSON.stringify(o));
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const game = (cash = 1e15) => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  // An agency with `stage` stages done, one second later (so the pad is open).
  const agency = (stage, s = game(), type = 'space') => { const c = E.startCompany(s, type, null, T0); c.stage = stage; E.advance(s, T0 + 1000); return { s, c, t: T0 + 1000 }; };
  // Books the first possible window; `ok` decides how it ends.
  const bookFirst = ({ c, t }, id, n, ok) => {
    const w = L.forecast(c, t).find(x => x.ok), done = L.book(c, id, L.waiting(c, t).slice(0, n).map(x => x.n), w.at, t), x = c.launch.flights.find(y => y.at === w.at);
    if (done) x.chance = ok ? 1 : 0;
    return done && x;
  };

  /* ---- The first pad and the forecast ---- */
  {
    const a = agency(3);
    check('launches: no pad before First rocket', !a.c.launch && !L.free(a.c) && !Todo.list(a.s, a.t).some(x => x.kind === 'launch'));
    P.startStage(a.s, a.c, a.t); E.advance(a.s, a.t = a.c.busyUntil);
    check('launches: First rocket opens a pad, with 2 customers', a.c.stage === 4 && L.pads(a.c) === 1 && L.free(a.c) === 1 && L.waiting(a.c, a.t).length === 2);
    check('launches: they bring small satellites, within 15%', a.c.launch.waiting.every(x => x.cargo === 'smallsat' && x.pay >= 45e6 * 0.85 - 1e6 && x.pay <= 45e6 * 1.15 + 1e6));
    const f = L.forecast(a.c, T0);
    check('launches: four windows, at 0, 6, 12 and 18', f.length === 4 && f.map(w => new Date(w.at).getHours()).sort((x, y) => x - y).join() === '0,6,12,18' && f.every(w => w.at > T0 && w.at <= T0 + 24 * HR));
    const near2 = L.forecast(a.c, T0 + 3.5 * HR);
    check('launches: less than 2 hours away is too soon', !near2[0].ok && near2[1].ok);
    check('launches: the forecast never changes', JSON.stringify(L.forecast(a.c, T0 + HR).map(w => [w.at, w.sky])) === JSON.stringify(f.map(w => [w.at, w.sky])));
    const n = {}; for (let d = 0; d < 1000; d++) for (const w of L.forecast(a.c, T0 + d * 24 * HR)) n[w.sky] = (n[w.sky] || 0) + 1 / 4000;
    check('launches: the weather is as often good as agreed', K.weather.every(w => Math.abs(n[w.id] - w.share) < 0.03) && near(K.weather.reduce((x, w) => x + w.share, 0), 1));
  }

  /* ---- Booking, success and failure ---- */
  {
    const a = agency(4), { s, c } = a, own = P.incomeWith(c, 4), cash = s.cash;
    check('launches: income is the same until you launch', near(E.incomePerHr(c, a.t), own));
    check('launches: the to-do shows a free pad', Todo.list(s, a.t).some(x => x.kind === 'launch' && x.n === 1 && x.waiting === 2));
    const two = L.waiting(c, a.t).map(x => x.n), w = L.forecast(c, a.t).filter(x => x.ok);
    check('launches: what you can\'t book', L.blocker(c, 'small', two, w[0].at, a.t) === 'cargo' && L.blocker(c, 'small', [], w[0].at, a.t) === 'cargo' && L.blocker(c, 'small', [999], w[0].at, a.t) === 'cargo'
      && L.blocker(c, 'medium', two, w[0].at, a.t) === 'rocket' && L.blocker(c, 'small', [two[0]], w[0].at + 1, a.t) === 'window' && !L.book(c, 'medium', two, w[0].at, a.t));
    const x = bookFirst(a, 'small', 1, true), pay = x.load[0].pay;
    check('launches: booking is free and fills the pad', s.cash === cash && L.free(c) === 0 && L.waiting(c, a.t).length === 1 && L.blocker(c, 'small', [L.waiting(c, a.t)[0].n], w[1].at, a.t) === 'pad');
    check('launches: the chance shown is the one from the table', K.rockets[0].chance[x.sky] >= 0.65 && !Todo.list(s, a.t).some(y => y.kind === 'launch'));
    const r = E.advance(s, x.at);
    check('launches: a success pays every hour', near(E.incomePerHr(c, x.at), own + pay) && L.free(c) === 1 && r.events.some(e => /successful/.test(e.text)) && s.rockets.n === 1 && s.rockets.ok === 1);
    const e0 = c.earned; for (const h of [50, 100]) { E.advance(s, x.at + h * HR); E.payTax(s, c.uid, x.at + h * HR); }
    check('launches: …for exactly 3 days', near(c.earned - e0, own * 100 + pay * 72) && near(E.incomePerHr(c, x.at + 100 * HR), own));
    check('launches: the first one is in the history, once', s.story.log.filter(y => y.k === 'launch' && y.first === 'launch').length === 1);

    const b = agency(5), y = bookFirst(b, 'medium', 2, false), load = L.payPerHr(y.load); E.advance(b.s, y.at - 1);
    const had = b.c.earned, debt = b.c.taxDebt, m = b.s.cash, res = E.advance(b.s, y.at);
    check('launches: a failure pays 10% at once', y.load.length === 2 && near(b.c.earned - had, load * 7.2, 1e-4) && near(b.s.cash - m, load * 7.2, 1e-4) && near(b.c.taxDebt - debt, load * 7.2 * 0.16, 1e-3));
    check('launches: …and costs no pad, stage or income', L.pads(b.c) === 1 && L.free(b.c) === 1 && b.c.stage === 5 && near(E.incomePerHr(b.c, y.at), P.incomeWith(b.c, 5)) && res.events.some(e => /failed/.test(e.text)) && b.s.rockets.n === 1 && b.s.rockets.ok === 0);
    check('launches: a failed one isn\'t a first', !b.s.story.log.some(z => z.k === 'launch'));

    const d = agency(4), z = bookFirst(d, 'small', 1, true); d.s.boosts.push({ uid: d.c.uid, pct: 0.5, endsAt: T0 + 999 * HR }); E.advance(d.s, z.at);
    check('launches: boosts count for the cargo too', near(E.incomePerHr(d.c, z.at, d.s), (P.incomeWith(d.c, 4) + z.load[0].pay) * 1.5));
    // The dice are honest: over many launches it works about as often as promised.
    const lots = agency(12); let good = 0; for (let i = 0; i < 4000; i++) good += E.mix(lots.c.launch.seed, i, 99) < 0.8;
    check('launches: 80% means 80%', Math.abs(good / 4000 - 0.8) < 0.03);
  }

  /* ---- Customers come and go ---- */
  {
    const { s, c } = agency(4), from = c.launch.from;
    E.advance(s, from + 8 * HR); check('launches: new customers every 8 hours', L.waiting(c, from + 8 * HR).length === 4);
    E.advance(s, from + 24 * HR); check('launches: they leave after a day', L.waiting(c, from + 24 * HR).length === 6);
    c.stage = 9; E.advance(s, from + 48 * HR);
    const w = L.waiting(c, from + 48 * HR);
    check('launches: later stages bring 4 at a time, with the 3 newest cargos', w.length === 12 && w.every(x => ['telescope', 'tourists', 'supplies'].includes(x.cargo)) && w.every((x, i) => !i || w[i - 1].pay >= x.pay));
    check('launches: a list in the save that stays short', c.launch.waiting.length === 12);
  }

  /* ---- More pads ---- */
  {
    const { s, c, t } = agency(5), put = c.invested;
    check('launches: pad 2 only after stage 6', !L.buyPad(s, c) && L.nextPad(c).price === 5e9);
    c.stage = 6; const cash = s.cash;
    check('launches: pad 2 costs $5B and counts as invested', L.buyPad(s, c) && near(cash - s.cash, 5e9) && near(c.invested - put, 5e9) && L.pads(c) === 2 && !L.padForSale(c));
    c.stage = 9; s.cash = 1e9; check('launches: not without the cash', !L.buyPad(s, c)); s.cash = 1e12;
    c.upCost = 0.92; check('launches: directors change the price of a pad', near(L.nextPad(c).price, 15e9 * 0.92) && L.buyPad(s, c) && near(1e12 - s.cash, 15e9 * 0.92));
    check('launches: three pads at most', L.pads(c) === 3 && !L.nextPad(c) && !L.buyPad(s, c) && L.free(c) === 3 && t > 0);
  }

  /* ---- Long gaps, short visits, Skip time ---- */
  {
    const a = agency(12); L.buyPad(a.s, a.c); L.buyPad(a.s, a.c);
    for (let i = 0; i < 3; i++) { const w = L.forecast(a.c, a.t).filter(x => x.ok)[i]; L.book(a.c, 'heavy', L.waiting(a.c, a.t).slice(0, 1).map(x => x.n), w.at, a.t); }
    const one = copy(a.s), many = copy(a.s), end = a.t + 120 * HR;
    const r = E.advance(one, end); for (let k = 1; k <= 240; k++) E.advance(many, a.t + k * HR / 2);
    const x = one.companies[0], y = many.companies[0];
    check('launches: they fly while the game is closed', r.events.filter(e => /launch (successful|failed)/.test(e.text)).length === 3 && one.rockets.n === 3 && !x.launch.flights.length);
    check('launches: one long absence = many short ones', near(x.earned, y.earned, 1e-4) && JSON.stringify(x.launch.waiting) === JSON.stringify(y.launch.waiting) && one.rockets.ok === many.rockets.ok);

    const b = agency(4), f = bookFirst(b, 'small', 1, true), at = f.at, sky = f.sky, ahead = Math.ceil((at - b.t) / HR);
    b.s.stars = 1e6; b.s.dev = true;                       // the developer game may skip as long as it likes
    E.shiftTime(b.s, 2 * HR); E.advance(b.s, b.t);
    check('launches: Skip time brings a launch closer, with the same weather and chance', b.c.launch.flights[0].at === at - 2 * HR && b.c.launch.flights[0].sky === sky && b.c.launch.flights[0].chance === 1);
    E.shiftTime(b.s, ahead * HR); E.advance(b.s, b.t);
    check('launches: …and flies it once it is due', !b.c.launch.flights.length && b.s.rockets.ok === 1 && L.paying(b.c, b.t).length === 1);
    E.shiftTime(b.s, 72 * HR); E.advance(b.s, b.t);
    check('launches: …its cargo ends on time and new customers came', !L.paying(b.c, b.t).length && L.waiting(b.c, b.t).length === 6 && L.nextRoundAt(b.c) > b.t);
    check('launches: Stars can\'t speed one up', !P.timers || !agency(4).c.busyUntil && !E.mechanics.programme.timers(b.c).length);
  }

  /* ---- Tax overdue: it still flies, the insurance money waits ---- */
  {
    const a = agency(4), x = bookFirst(a, 'small', 1, false); a.c.taxDebt = 5; a.c.taxSince = T0 - 999 * HR;
    E.advance(a.s, x.at); check('launches: insurance money waits while tax is overdue', near(a.c.held, L.insured(x.load)) && a.s.rockets.n === 1);
  }

  /* ---- An existing save ---- */
  {
    const a = agency(7), old = a.s; G.hire(a.c, T0); G.set(a.c, { invest: false });
    delete a.c.launch; delete old.rockets; delete a.c.manager.launches;            // as v3.6.1 saved it
    const fee = G.share(a.c), s = Save.readFile(JSON.stringify(old)).game, c = s.companies[0], before = E.incomePerHr(c, s.lastTick);
    check('launches: an old save loads', !!s && s.rockets.n === 0 && !c.launch && fee === 0.03);
    E.advance(s, s.lastTick + 1000);
    check('launches: its agency gets the pad at once, and nothing is taken away', L.pads(c) === 1 && L.waiting(c, s.lastTick).length === 3 && c.stage === 7 && near(E.incomePerHr(c, s.lastTick), before) && near(c.invested, a.c.invested));
    check('launches: the old manager keeps the same fee and books nothing', G.share(c) === 0.03 && !G.books(c) && !L.byManager(c));
    const e0 = c.earned, own = P.incomeWith(c, 7); E.advance(s, s.lastTick + 200 * HR);
    check('launches: never launching = the income of before', near(c.earned - e0, own * 200) && s.rockets.n === 0 && G.share(c) === 0.03);
    check('launches: that player still sees the to-do and may book', Todo.list(s, s.lastTick).some(x => x.kind === 'launch') && !!bookFirst({ c, t: s.lastTick }, 'heavy', 3, true));
    const r = E.advance(s, s.lastTick + 13 * HR); check('launches: …and hears how it went', r.events.some(e => /launch successful/.test(e.text)));
    G.set(c, { launches: true }); check('launches: switched on = 10%', G.share(c) === 0.1 && L.byManager(c));
    G.letGo(c); delete c.manager.launches; G.hire(c, s.lastTick); check('launches: a newly hired manager books', G.books(c) && c.manager.launches && G.share(c) === 0.1);
    G.set(c, { launches: false }); G.letGo(c); G.hire(c, s.lastTick); check('launches: switched off stays off when hired again', !G.books(c) && G.share(c) === 0.03);
  }

  /* ---- The manager ---- */
  {
    const a = agency(12), { s, c } = a; L.buyPad(s, c); L.buyPad(s, c); G.hire(c, a.t);
    const flights = []; let seen = -1, late = 0;
    for (let t = a.t + 1; t < a.t + 1200 * HR; t += HR) {
      E.advance(s, t);
      for (const x of c.launch.flights) if (x.no > seen) { seen = x.no; flights.push(x); if (x.at < t - HR + 2 * HR) late++; }
    }
    check('launches: a manager keeps to the 80% rule', flights.length > 150 && flights.every(x => x.auto && x.chance >= 0.8) && !late);
    check('launches: …fills the biggest rocket first, never overloaded', flights.filter(x => x.rocket === 'heavy').length > flights.length * 0.4 && flights.every(x => x.load.length <= L.rocket(x.rocket).carries));
    check('launches: …for 10%, without a to-do', G.share(c) === 0.1 && !Todo.list(s, s.lastTick).some(x => x.kind === 'launch'));
    const r = E.advance(s, s.lastTick + 48 * HR);
    check('launches: …and says so when you come back', r.managers[c.uid].did.launch > 3 && !r.events.some(e => /launch (successful|failed)/.test(e.text)));
    check('launches: booked once per group of customers', c.launch.asked === c.launch.round && L.bookAll(c, s.lastTick) === 0);
    G.set(c, { launches: false }); check('launches: both switches off = 3%', G.share(c) === 0.03);
    // "Start the next stages" also buys pads, and goes off when both are done.
    const b = agency(5); G.hire(b.c, b.t); G.set(b.c, { invest: true, launches: false }); E.advance(b.s, b.t + 400 * HR);
    check('launches: "next stages" also buys the pads, then goes off', P.isDone(b.c) && L.pads(b.c) === 3 && !b.c.manager.invest && G.finished(b.c) && G.share(b.c) === 0.03 && b.s.rockets.n === 0);
    const early = agency(0); G.hire(early.c, early.t); check('launches: no pad yet = still 3%', G.share(early.c) === 0.03 && G.books(early.c));
  }

  /* ---- History, goal, statistics ---- */
  {
    const a = agency(12), { s, c } = a; L.buyPad(s, c); let t = a.t;
    check('launches: a goal of 2 rockets', Goals.KINDS.launch.need(s, t, 17) === 2 && Goals.KINDS.launch.need(s, t, 1) === 0 && Goals.KINDS.launch.need(game(), t, 17) === 0);
    s.goals = { list: [{ id: 'launch', need: 2, have: 0, paid: 0 }], until: Goals.midnight(t), swapped: false, bonus: 0, last: [] };
    c.launch.waiting = ['rover', 'probe'].map((x, i) => ({ n: 900 + i, who: 'x', cargo: x, pay: 1e8, until: t + 24 * HR }));
    const w = L.forecast(c, t).find(x => x.ok);
    for (const n of [900, 901]) L.book(c, 'small', [n], w.at, t);
    for (const x of c.launch.flights) x.chance = 1;
    E.advance(s, w.at);
    check('launches: they count for the goal when they fly', s.goals.list[0].have === 2);
    check('launches: first Moon and first Mars cargo', ['launch', 'moon', 'mars'].every(id => s.story.log.filter(x => x.k === 'launch' && x.first === id).length === 1) && s.rockets.n === 2);
    G.hire(c, w.at); E.advance(s, w.at + 9 * HR); check('launches: a manager\'s launches don\'t count, and make no goal', Goals.KINDS.launch.need(s, s.lastTick, 17) === 0);
  }

  /* ---- The Holding company has no part in this ---- */
  {
    const a = agency(8, game(), 'holding'), { s, c } = a;
    G.hire(c, a.t); E.advance(s, a.t + 200 * HR);
    check('launches: the Holding is unaffected', !P.extra(c) && !c.launch && c.manager.launches === undefined && !G.canBook(c) && G.share(c) === 0.03 && near(E.incomePerHr(c, s.lastTick), P.incomeWith(c, 8)) && near(c.earned, P.incomeWith(c, 8) * 200, 1e-3) && s.rockets.n === 0);
    G.set(c, { invest: true }); check('launches: …its switch still means 10%', G.share(c) === 0.1);
    c.stage = 12; E.advance(s, s.lastTick + HR); check('launches: …and still goes off when all is done', !c.manager.invest && G.share(c) === 0.03);
  }
})();
