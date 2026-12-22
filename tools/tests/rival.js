/* ---- Batch 33: the weekly rival ---- */
(() => {
  const K = D.rival, HR = E.HOUR, DAY = 24 * HR, WED = new Date(2026, 11, 23, 9).getTime(), MON = new Date(2026, 11, 28).getTime(), NEXT = new Date(2027, 0, 4).getTime(), copy = x => JSON.parse(JSON.stringify(x));
  const start = () => { const s = E.newGame(WED); s.cash = 1e12; s.slotsBought = 12; s.sharesSeed = 3; s.events = { list: [], slot: 1e9 }; s.calls.next = 1e15; s.orders.next = 1e15; return s; };
  const go = (s, to) => { while (s.lastTick < to) { E.advance(s, Math.min(to, s.lastTick + DAY)); E.payAllTaxes(s, s.lastTick); } };
  const s = start(); E.startCompany(s, 'shop', 'local', WED); E.startCompany(s, 'shop', 'local', WED);
  go(s, MON - 1);
  check('rival: nobody before the first Monday', s.rival.id === null && s.rival.until === MON);
  go(s, MON + HR);
  const r = s.rival, first = r.id;
  check('rival: the race runs from Monday to Sunday midnight', !!Rival.person(first) && r.from === MON && r.until === NEXT);
  check('rival: the first target is +10%', near(r.target, 0.1) && near(r.base, 14400) && near(Rival.mine(s, s.lastTick), 0));
  check('rival: the rival gets to the target at the end', Rival.theirs(s, MON) === 0 && Rival.theirs(s, MON + 3 * DAY) > 0 && Rival.theirs(s, MON + 3 * DAY) < 0.1 && near(Rival.theirs(s, NEXT), 0.1));
  { const g = copy(s); g.boosts.push({ uid: 0, pct: 1, endsAt: NEXT + DAY }); g.companies[0].orderEnds = NEXT; check('rival: boosts and big orders don\'t count', near(Rival.mine(g, s.lastTick), 0)); }
  { const g = copy(s); g.companies[0].taxDebt = 1; g.companies[0].taxSince = MON - 100 * DAY; check('rival: unpaid tax isn\'t a trick', near(Rival.pace(g, s.lastTick), r.base)); }

  const lose = copy(s), win = copy(s), cash = lose.cash;
  go(lose, NEXT + HR);
  check('rival: standing still loses, for free', lose.rival.result && !lose.rival.result.won && lose.rival.result.prize === 0 && lose.rival.wins === 0 && lose.rival.n === 1 && lose.cash > cash - 1e6);
  E.startCompany(win, 'shop', 'local', s.lastTick); go(win, NEXT + HR);
  const res = win.rival.result;
  check('rival: +50% wins 6 hours of income', res.won && near(res.mine, 0.5) && res.prize === 21600 * 6 && win.rival.wins === 1 && win.story.log.some(x => x.k === 'rival' && x.at === NEXT));
  check('rival: someone else comes next', win.rival.id !== first && win.rival.from === NEXT && near(win.rival.base, 21600));
  check('rival: harder after a win, easier after a loss', near(win.rival.level, 1.1) && near(win.rival.target, 0.55) && near(lose.rival.level, 0.85) && lose.rival.target === K.target[0]);
  check('rival: the result counts on the Today tab', Todo.count(win, win.lastTick) === Todo.list(win, win.lastTick).length + 1 + (Weekly.unread(win) ? 1 : 0));

  { const g = copy(win); go(g, NEXT + 8 * DAY); check('rival: a prize you forgot is kept', g.rival.n === 2 && !g.rival.result.won && g.rival.result.prize === res.prize); }
  { const a = copy(s), b = copy(s); E.startCompany(a, 'shop', 'local', s.lastTick); E.startCompany(b, 'shop', 'local', s.lastTick);
    // A month away in one go, with the same tax rules, ends the same as looking every hour.
    E.advance(a, NEXT + 2 * HR); for (let q = s.lastTick + HR; q <= NEXT + 2 * HR; q += HR) E.advance(b, q);
    check('rival: the same result after being away', JSON.stringify(a.rival) === JSON.stringify(b.rival)); }
  { const g = copy(win), before = g.cash, e = g.totalEarned; check('rival: collecting pays once', Rival.collect(g).prize === res.prize && near(g.cash, before + res.prize) && g.prizes === res.prize && g.totalEarned === e && !Rival.collect(g) && !g.rival.result); }
  { const g = copy(s); E.shiftTime(g, 5 * HR, true); check('rival: a time skip leaves the week alone', g.rival.until === NEXT); E.shiftTime(g, 5 * HR); check('rival: fast-forward moves it', g.rival.until === NEXT - 5 * HR); go(g, NEXT); check('rival: …and no race is shorter than 3 days', g.rival.until - g.rival.from >= 3 * DAY); }
  { const g = start(); E.startCompany(g, 'shop', 'local', WED); g.weekly = { from: WED, next: MON + 99 * DAY, total: 0, by: {}, worth: 0, papers: [{ earned: 130, before: 100, at: 1 }, { earned: 110, before: 100, at: 0 }], seen: 1 }; go(g, MON + 1); check('rival: the first target looks at your last papers', near(g.rival.target, 0.2)); }
  { const g = start(); go(g, NEXT + HR); check('rival: no companies, no race', g.rival.id === null && !g.rival.result && g.rival.until > g.lastTick); }
})();
