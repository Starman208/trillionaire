// One line per system: how a sensible player uses it (for tools/pacing.js).
plays.push(['loans', (s, t) => { for (const c of s.companies) { const m = Loans.limit(s, c, t); if (m) Loans.borrow(s, c.uid, m, 7, t); } }]);
plays.push(['research', (s, t) => { const x = Research.next(s); if (x && x.price < s.cash * 0.3) Research.start(s, x.id, t); }]);
