// One line per system: how a sensible player uses it (for tools/pacing.js).
plays.push(['loans', (s, t) => { for (const c of s.companies) { const m = Loans.limit(s, c, t); if (m) Loans.borrow(s, c.uid, m, 7, t); } }]);
plays.push(['research', (s, t) => { const x = Research.next(s); if (x && x.price < s.cash * 0.3) Research.start(s, x.id, t); }]);
plays.push(['disasters', (s, t) => { if (s.companies.length > 2 && !s.disasters.all) Disasters.setCover(s, 0, 2); }]);
