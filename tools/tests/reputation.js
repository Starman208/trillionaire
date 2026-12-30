/* ---- Reputation ---- */
(() => {
  const T0 = 1e12, DAY = 24 * H, K = D.reputation, R = Reputation, none = () => ({ events: [] });
  const start = (n = 3) => { const s = E.newGame(T0); s.cash = 1e12; s.sharesSeed = 5; s.events = { list: [], slot: 1e9 }; for (let i = 0; i < n; i++) E.startCompany(s, 'shop', 'large', T0); return s; };
  { const s = start(), c = s.companies[0], base = E.incomePerHr(c, T0, s), tax = E.taxPerk(s, c);
    check('reputation: neutral changes nothing', R.income(s) === 1 && R.tax(s) === 1 && R.time(s) === 1 && R.strikes(s) === 1);
    s.reputation.customers = 100; s.reputation.regulators = 100; s.reputation.staff = 100;
    check('reputation: loved', near(E.incomePerHr(c, T0, s), base * 1.06) && near(E.taxPerk(s, c), tax * 0.9) && near(R.strikes(s), 0.4) && near(Research.hours(s, Research.node('retail:lean')), 6 * 0.8));
    s.reputation.customers = 0; check('reputation: hated', near(E.incomePerHr(c, T0, s), base * 0.94)); }
  { const s = start(); E.advance(s, T0 + 1); const cost = R.adCost(s, 'customers', T0 + 1), cash = s.cash;
    check('reputation: a campaign costs an hour of income', near(cost, Sectors.tidy(Sectors.pace(s, T0 + 1))) && R.advertise(s, 'customers', T0 + 1) && near(cash - s.cash, cost) && R.score(s, 'customers') === 58 && s.books.sum.ads === cost);
    check('reputation: one a day per group', !R.advertise(s, 'customers', T0 + 2) && R.advertise(s, 'staff', T0 + 2) && R.adReady(s, 'customers', T0 + 1 + DAY));
    E.advance(s, T0 + DAY + 2); check('reputation: it drifts back to 50', near(R.score(s, 'customers'), 50 + 8 * 0.96));
    R.change(s, 1000, T0); check('reputation: never above 100', K.groups.every(g => R.score(s, g.id) <= 100)); R.change(s, -5000, T0); check('reputation: never below 0', K.groups.every(g => R.score(s, g.id) >= 0)); }
  { const s = start(), pace = Sectors.pace(s, T0); R.gave(s, pace * 6, T0); check('reputation: charity helps', near(R.score(s, 'customers'), 55) && near(R.score(s, 'staff'), 55) && R.score(s, 'regulators') === 50);
    R.gave(s, pace * 1000, T0); check('reputation: at most 10 points a day', R.score(s, 'customers') < 60.1 && s.reputation.gift === 10); }
  { const s = start(), r = s.reputation; r.n = 0; s.createdAt = T0 - 10 * DAY; const open = () => { r.now = null; for (const g of K.groups) r[g.id] = 50; R.begin(s, T0, none()); return R.story(r.now.id).who; };
    let who = open(); check('reputation: a scandal asks for an answer', !!r.now && Todo.list(s, T0).some(x => x.kind === 'scandal'));
    const cost = R.ownUpCost(s, T0), cash = s.cash; check('reputation: owning up costs money and 3 points', R.answer(s, 'own', T0).points === -3 && near(cash - s.cash, cost) && R.score(s, who) === 47 && !r.now);
    who = open(); R.answer(s, 'quiet', T0); check('reputation: silence costs 9', R.score(s, who) === 41);
    let lies = 0; for (let i = 0; i < 200; i++) { open(); if (R.answer(s, 'deny', T0).caught) lies++; } check(`reputation: denying is a coin toss at 50 (${lies} of 200 caught)`, lies > 75 && lies < 125);
    who = open(); s.lastTick = T0; r.day = T0 + 10 * DAY; r.next = T0 + 20 * DAY; const before = R.score(s, who); E.advance(s, T0 + DAY); check('reputation: no answer counts as silence', !r.now && R.score(s, who) < before && s.story.log.some(x => x.k === 'scandal')); }
  { const s = start(), c = s.companies[0]; E.advance(s, T0 + 5 * DAY); check('reputation: overdue tax annoys regulators', E.isFrozen(c, T0 + 5 * DAY) && R.score(s, 'regulators') < 48);
    const two = start(2); for (let d = 1; d <= 60; d++) { E.advance(two, T0 + d * DAY); E.payAllTaxes(two, T0 + d * DAY); } check('reputation: no scandals with two companies', !two.story.log.some(x => x.k === 'scandal'));
    const day = s.reputation.day, next = s.reputation.next; E.shiftTime(s, H); check('reputation: fast-forward moves it', s.reputation.day === day - H && s.reputation.next === next - H);
    const old = JSON.parse(JSON.stringify(start())); delete old.reputation; check('reputation: an older save starts neutral', Save.importCode(Save.exportCode(old)).reputation.staff === 50); }
})();
