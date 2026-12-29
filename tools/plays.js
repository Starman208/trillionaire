// One line per system: how a sensible player uses it (for tools/pacing.js).
plays.push(['loans', (s, t) => { for (const c of s.companies) { const m = Loans.limit(s, c, t); if (m) Loans.borrow(s, c.uid, m, 7, t); } }]);
