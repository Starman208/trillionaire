/* ---- Batch 21: better managers ---- */
(() => {
  const E = Economy, D = E.D, H = E.HOUR, G = Managers, M = E.mechanics;
  const T0 = new Date(2026, 11, 17, 8).getTime(), copy = o => JSON.parse(JSON.stringify(o));
  const open = (type, cash = 1e15) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1;
    const c = E.startCompany(s, type, null, T0); c.seed = 5; G.hire(c, T0);
    return { s, c };
  };
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;

  /* Clothing brand */
  {
    const { s, c } = open('clothing'), seen = {};
    for (let t = T0 + H; t <= T0 + 800 * H; t += H) { E.advance(s, t); for (const x of c.collections) seen[x.start] = x.right; }
    const right = Object.values(seen), avg = right.reduce((a, b) => a + b, 0) / right.length;
    check('clothing: a collection every 8 hours', c.launches >= 98 && c.launches <= 101);
    check('clothing: guesses are decent, not perfect', avg > 2.8 && avg < 3.9 && right.every(n => n >= 2) && right.some(n => n < 4));
    const a = open('clothing'); E.advance(a.s, T0 + 100 * H);
    check('clothing: also while the game is closed', a.c.launches === 13 && !E.isFrozen(a.c, T0 + 100 * H) && G.share(a.c) === 0.1);
    const p = open('clothing', 26e6); p.s.cash = 0; p.s.keepCash = 0; E.advance(p.s, T0 + 20 * H);
    check('clothing: no cash at first, launches once there is some', p.c.launches >= 1 && p.s.cash >= 0);
  }

  /* Ride-hailing app */
  {
    const { s, c } = open('ridehail'), R = M.ridehail; let t = T0;
    E.advance(s, t += 50 * H);
    check('ride-hailing: no new cities until switched on', !c.cities.length && !c.launch);
    G.set(c, { expand: true }); const r = E.advance(s, t += 200 * H);
    check('ride-hailing: launches every city, cheapest first', c.cities.length === D.ridehail.cities.length && c.cities[0].id === 'lisbon' && r.managers[c.uid].did.city === 12);
    check('ride-hailing: promos keep the shares high', (E.advance(s, t += 200 * H), c.cities.every(x => R.shareOf(x, t) >= 78)));
    check('ride-hailing: no messages about jobs already done', !r.events.some(e => /promo over|is live/.test(e.text)));
  }

  /* Car maker */
  {
    const { s, c } = open('carmaker'), C = M.carmaker; let t = T0;
    E.advance(s, t += 24 * H);
    check('car maker: empty lines are left to you', c.lines.every(l => !l.car && !l.dev) && Todo.list(s, t).some(x => x.kind === 'cars' && x.empty === 2));
    const w = C.wants(c, 'students', t);
    C.develop(s, c, 0, { name: 'Nova', group: 'students', ...w, price: 'high', color: '#4fa56b' }, t);
    const r = E.advance(s, t += 65 * H), car = c.lines[0].car;
    check('car maker: a fading car is replaced by its next version', car.name === 'Nova Mk 2' && car.group === 'students' && car.match === 1 && car.price === 'high' && car.color === '#4fa56b');
    check('car maker: quietly, and it isn\'t on the to-do list', !r.events.some(e => /fade|stopped/.test(e.text)) && r.managers[c.uid].did.refresh === 1 && !Todo.list(s, t).some(x => x.fading));
    E.advance(s, t += 1000 * H);
    check('car maker: and again, with a number that counts up', /^Nova Mk \d\d$/.test(c.lines[0].car.name) && !c.lines[1].car && c.lines.length === 2);
    const long = C.refreshed(c, { ...car, name: 'Abcdefghijklmnopqr' }, t).name;
    check('car maker: long names still fit', long.length <= D.carmaker.nameMax && long.endsWith(' Mk 2'));
    C.retire(c, 0); c.lines[0].dev = null; E.advance(s, t += 200 * H);
    check('car maker: a car you retire stays away', !c.lines[0].car && !c.lines[0].dev);

    const b = open('carmaker'); t = T0;
    b.c.lines.forEach((l, i) => C.develop(b.s, b.c, i, { group: D.carmaker.groups[i].id, body: 'suv', engine: 'petrol', price: 'fair' }, t));
    G.set(b.c, { expand: true }); E.advance(b.s, t += 100 * H);
    check('car maker: new lines come with a first car, each for its own buyers', b.c.lines.length === 6 && new Set(b.c.lines.map(l => (l.car || l.dev).group)).size === 6);

    // No money while the car fades and ends: refreshed once there is some.
    const q = open('carmaker'); t = T0;
    C.develop(q.s, q.c, 0, { name: 'Nova', group: 'execs', ...C.wants(q.c, 'execs', t), price: 'high' }, t);
    q.s.cash = 0; q.s.keepCash = 1e14; E.advance(q.s, t += 200 * H);
    check('car maker: no cash = you are told', !q.c.lines[0].car && q.c.manager.short && q.c.lines[0].last.name === 'Nova' && Todo.list(q.s, t).some(x => x.kind === 'short'));
    q.s.keepCash = 0; q.s.cash = 1e12; E.advance(q.s, t += 30 * H);
    check('car maker: …and the ended car comes back', q.c.lines[0].car && q.c.lines[0].car.name === 'Nova Mk 2');
  }

  /* Switch only: Power company, Space agency, Holding company */
  {
    const { s, c } = open('power'), P = M.power; let t = T0;
    E.advance(s, t += 100 * H);
    check('power: tax only for 3% while the switch is off', G.share(c) === 0.03 && near(c.manager.paid, c.earned * 0.03) && !Object.keys(c.builds).length && c.step === 0);
    G.set(c, { expand: true });
    check('power: 10% while it is on', G.share(c) === 0.1);
    E.advance(s, t += 600 * H);
    check('power: builds everything, then goes back to 3% by itself', P.nextGrid(c) === null && !c.manager.expand && G.share(c) === 0.03 && G.finished(c));
    check('power: nearly all demand is met', P.today(c, t).reduce((a, x) => a + x.short, 0) < 0.12 * P.today(c, t).reduce((a, x) => a + x.demand, 0));
    for (const type of ['space', 'holding']) {
      const a = open(type); t = T0; if (type === 'space') G.set(a.c, { launches: false });   // booking launches: tests/launches.js
      E.advance(a.s, t += 50 * H);
      check(type + ': no stage until switched on, 3%', a.c.stage === 0 && !a.c.busyUntil && G.share(a.c) === 0.03);
      G.set(a.c, { invest: true }); const r = E.advance(a.s, t += 30 * H);
      check(type + ': stages follow each other for 10%', a.c.stage >= 3 && r.managers[a.c.uid].did.stage >= 4 && G.share(a.c) === 0.1);
      E.advance(a.s, t += 300 * H);
      check(type + ': all done = back to 3%', M.programme.isDone(a.c) && !a.c.manager.invest && G.share(a.c) === 0.03 && G.finished(a.c));
    }
  }

  /* An older save: hired before these jobs existed (no `job`) */
  for (const type of ['clothing', 'ridehail', 'carmaker']) {
    const { s, c } = open(type); let t = T0;
    delete c.manager.job;
    if (type === 'ridehail') { M.ridehail.launch(s, c, 'lisbon', t); }
    if (type === 'carmaker') M.carmaker.develop(s, c, 0, { name: 'Nova', group: 'students', ...M.carmaker.wants(c, 'students', t), price: 'high' }, t);
    const r = E.advance(s, t += 100 * H);
    check(type + ': an old manager stays tax only at 3%', G.share(c) === 0.03 && !c.launches && !c.promos && c.made !== 2 && c.manager.spent === 0 && near(c.manager.paid, c.earned * 0.03) && !E.isFrozen(c, t));
    if (type === 'carmaker') check('…and you still hear about fading cars', r.events.some(e => /fade/.test(e.text)) && Todo.list(s, t).some(x => x.fading === 1));
    G.set(c, { job: true }); E.advance(s, t += 60 * H);
    check(type + ': …until switched to the new job', G.share(c) === 0.1 && c.manager.spent > 0);
    delete c.manager.job; G.letGo(c); G.hire(c, t);
    check(type + ': hired again = the real job', G.works(c));
  }

  /* Away once or checking in every half hour gives the same result */
  {
    const s = E.newGame(T0); s.cash = 1e15; s.slotsBought = 12; s.sharesSeed = 1;
    for (const type of ['clothing', 'ridehail', 'carmaker', 'power', 'space', 'holding']) {
      const c = E.startCompany(s, type, null, T0); c.seed = 9; G.hire(c, T0); G.set(c, { invest: true, expand: true });
      if (type === 'carmaker') c.lines.forEach((l, i) => M.carmaker.develop(s, c, i, { group: D.carmaker.groups[i].id, body: 'suv', engine: 'petrol', price: 'high' }, T0));
    }
    const a = copy(s), b = copy(s), t = T0 + 150 * H;
    E.advance(a, t); for (let k = 1; k <= 300; k++) E.advance(b, T0 + k * H / 2);
    check('one long absence = many short ones (batch 21 jobs)', near(E.netWorth(a, t), E.netWorth(b, t), 0.001) && a.companies.every((c, i) => near(c.earned, b.companies[i].earned, 0.001)));
    const z = copy(a); E.shiftTime(z, 5 * H); E.advance(z, t + H);
    check('fast-forward keeps working', z.companies.every(c => isFinite(c.earned)) && isFinite(z.cash));
  }
})();
