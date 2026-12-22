/* ---- Batch 22: Theme park ---- */
(() => {
  const P = E.mechanics.themepark, K = D.themepark, G = Managers, HR = E.HOUR;
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const MON = new Date(2026, 11, 14, 8).getTime(), SAT = new Date(2026, 11, 19, 8).getTime();
  const open = (T = MON, cash = 1e12) => {
    const s = E.newGame(T); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    return { s, c: E.startCompany(s, 'themepark', null, T) };
  };
  {
    const { s, c } = open(); let t = MON;
    check('park: costs $10M, 8 plots, no income without rides', s.cash === 1e12 - 10e6 && P.free(c) === 8 && E.incomePerHr(c, t) === 0);
    check('park: an empty park is on the to-do list', Todo.list(s, t).some(x => x.kind === 'park' && x.empty));
    check('park: building costs money and takes land', P.build(s, c, 'land', t) && P.free(c) === 2 && c.invested === 70e6);
    check('park: no room, no ride', !P.build(s, c, 'coaster', t) && P.buildBlocker(s, c, 'coaster') === 'land');
    const r1 = E.advance(s, t += 23 * HR);
    check('park: nothing before it opens', c.earned === 0 && !r1.events.length);
    const r2 = E.advance(s, t += HR);
    check('park: opens after 24h, said once', E.incomePerHr(c, t) === 3.4e6 && r2.events.filter(e => /themed land open/.test(e.text)).length === 1);
    s.events = { list: [], slot: 1e9 };   // no world event in the way
    const before = c.earned; E.advance(s, t + 24 * HR);
    check('park: income slides in a straight line', near(c.earned - before, 3.4e6 * 24 * (1 + 0.95) / 2, 1e-4));
    t += 24 * HR;
    check('park: too new to refresh above 95%', P.refreshBlocker(s, c.rides[0], t - HR) === 'new' && P.refreshBlocker(s, c.rides[0], t) === '');
    E.payTax(s, c.uid, t);
    const r3 = E.advance(s, t += 72 * HR);
    check('park: losing novelty is said once, and on the to-do list', r3.events.filter(e => /novelty/.test(e.text)).length === 1 && Todo.list(s, t).some(x => x.kind === 'park' && x.tired === 1));
    s.cash = 1; check('park: no cash, no refresh', !P.refresh(s, c, c.rides[0].id, t)); s.cash = 1e12;
    check('park: refresh costs 15%', P.refresh(s, c, c.rides[0].id, t) && s.cash === 1e12 - 9e6 && E.incomePerHr(c, t) === 0 && c.invested === 70e6);
    E.advance(s, t += 2 * HR);
    check('park: as good as new after 2 hours', P.novelty(c.rides[0], t) === 1);
    check('park: novelty stops at half', P.novelty(c.rides[0], t + 5000 * HR) === 0.5);
    const got = P.remove(s, c, c.rides[0].id);
    check('park: taking a ride down gives 30% and the land back', got === 18e6 && P.free(c) === 8 && c.invested === 10e6);
    for (let i = 0; i < 4; i++) P.build(s, c, 'carousel', t);
    check('park: at most 3 of each', P.count(c, 'carousel') === 3);
    let n = 0; while (P.buyLand(s, c)) n++;
    check('park: land stops at 32 plots', n === 6 && c.plots === 32 && c.invested === 13e6 + 200e6);
    const x = E.mechanics.themepark.timers(c)[0]; x.set(t); E.advance(s, t + 1);
    check('park: Stars can finish a ride', c.rides[0].until === 0);
    const at = c.rides[0].at, until = c.rides[1].until; E.shiftTime(s, 5 * HR);
    check('park: fast-forward moves every ride', c.rides[0].at === at - 5 * HR && c.rides[1].until === until - 5 * HR);
  }
  {
    const { c } = open();
    check('park: ticket prices', P.ticketMult('high', SAT) === 1.25 && P.ticketMult('high', MON) === 0.8 && P.bestTicket(SAT) === 'high' && P.bestTicket(MON) === 'normal');
    check('park: unknown price refused', !P.setTicket(c, 'x') && P.setTicket(c, 'high') && !P.setTicket(c, 'high'));
    check('park: the weekend ends at midnight', P.isWeekend(P.nextDay(SAT)) && !P.isWeekend(P.nextDay(P.nextDay(SAT))));
  }
  {
    // The same time in one go or in many steps must pay the same.
    const run = step => { const { s, c } = open(); P.build(s, c, 'ferris', MON); P.build(s, c, 'coaster', MON);
      for (let h = step; h <= 60; h += step) E.advance(s, MON + h * HR); return c.earned; };
    check('park: one long absence = many short ones', near(run(60), run(1)));
  }
  {
    const { s, c } = open(); G.hire(c, MON); P.build(s, c, 'land', MON); let t = MON;
    const r = E.advance(s, t += 30 * 24 * HR);
    check('park manager: keeps rides new and the price right', r.managers[c.uid].did.freshen >= 6 && r.managers[c.uid].did.ticket >= 8 && P.novelty(c.rides[0], t) >= 0.8 - 1e-9 && c.ticket === P.bestTicket(t));
    check('park manager: quiet, and nothing to do for you', !r.events.some(e => /novelty|again/.test(e.text)) && !Todo.list(s, t).some(x => x.kind === 'park') && c.rides.length === 1);
    G.set(c, { expand: true }); E.advance(s, t += 72 * HR);
    check('park manager: builds the full park', c.plots === 32 && P.free(c) === 0 && P.count(c, 'land') === 3 && P.count(c, 'coaster') === 3 && P.nextStep(c) === null);
    check('park: about $15M/hr for about $465M', near(c.rides.reduce((a, x) => a + P.kind(x.kind).income, 0), 15e6, 0.02) && near(c.invested, 465e6, 0.02));
    const o = open(); for (let i = 0; i < 3; i++) P.build(o.s, o.c, 'carousel', MON); G.hire(o.c, MON); G.set(o.c, { expand: true });
    E.advance(o.s, MON + 24 * HR);
    check('park manager: fits its plan around your own rides', o.c.plots === 32 && P.nextStep(o.c) === null && P.count(o.c, 'carousel') === 3);
  }
  {
    const { s, c } = open();
    check('park goals: build when there is room, refresh when old enough', Goals.KINDS.ride.need(s, MON, 10) === 1 && Goals.KINDS.freshen.need(s, MON, 10) === 0);
    P.build(s, c, 'carousel', MON); E.advance(s, MON + 40 * HR);
    check('park goals: refresh possible later', Goals.KINDS.freshen.need(s, MON + 40 * HR, 10) === 1);
    check('park: history remembers the first of each ride', s.story.log.filter(x => x.k === 'ride').length === 1);
  }
})();
