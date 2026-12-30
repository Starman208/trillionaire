// One line per system: how a sensible player uses it (for tools/pacing.js).
plays.push(['loans', (s, t) => { for (const c of s.companies) { const m = Loans.limit(s, c, t); if (m) Loans.borrow(s, c.uid, m, 7, t); } }]);
plays.push(['research', (s, t) => { const x = Research.next(s); if (x && x.price < s.cash * 0.3) Research.start(s, x.id, t); }]);
plays.push(['disasters', (s, t) => { if (s.companies.length > 2 && !s.disasters.all) Disasters.setCover(s, 0, 2); }]);
plays.push(['reputation', (s, t) => { for (const id of ['customers', 'staff', 'regulators']) if (Reputation.score(s, id) < 70 && s.companies.length > 2) Reputation.advertise(s, id, t); if (s.reputation.now) Reputation.answer(s, 'own', t); }]);
plays.push(['government', (s, t) => { const b = s.gov && s.gov.bill; if (b && !b.effort && Government.stake(s, t) * 0.2 > Government.effortCost(s, 0, t)) Government.lobby(s, 0, t); }]);
plays.push(['countries', (s, t) => { for (const c of Abroad.sectors(s).length ? D.abroad.countries : []) { const x = Abroad.at(s, c.id); if (!x) { if (c.price < s.cash * 0.3) Abroad.open(s, c.id, (Abroad.sectors(s).find(y => c.best.includes(y.id)) || Abroad.sectors(s)[0]).id, t); } else if (Abroad.stepPrice(x) < s.cash * 0.3) Abroad.grow(s, c.id, t); } }]);
