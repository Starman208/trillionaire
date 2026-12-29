/* ---- Loans and credit rating ---- */
(() => {
  const K = D.loans, T0 = 1e12, DAY = 24 * H;
  const start = () => { const s = E.newGame(T0); s.cash = 1e6; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  const s = start(), a = E.startCompany(s, 'shop', 'local', T0), b = E.startCompany(s, 'shop', 'large', T0);
  const worth = E.netWorth(s, T0), max = Loans.limit(s, b, T0);
  check('loans: a new game has a fair rating', Loans.band(s, T0).name === 'Fair' && Loans.rating(s, T0) === K.start);
  check('loans: the limit follows value and income', max > 0 && max <= E.value(b, T0) * 0.6 * 1.05 && max <= E.usualPerHr(b, T0) * 8 * 1.05);
  check('loans: too much, odd terms or a second loan are refused', !Loans.borrow(s, b.uid, max * 1.1, 7, T0) && !Loans.borrow(s, b.uid, max, 5, T0));
  const x = Loans.borrow(s, b.uid, max, 7, T0);
  check('loans: the money arrives and net worth stays the same', x && near(E.netWorth(s, T0), worth) && Loans.limit(s, b, T0) === 0 && !Loans.borrow(s, b.uid, 1000, 7, T0));
  check('loans: borrowing a lot lowers the rating', Loans.rating(s, T0) < K.start);
  const before = s.cash, earned0 = s.totalEarned;
  E.advance(s, T0 + DAY);
  check('loans: a payment a day, taken by itself', x.n === 6 && near(s.cash - before - (s.totalEarned - earned0), -(max / 7 + max * 0.065)) && s.loans.paid === 1);
  E.payAllTaxes(s, T0 + DAY); E.advance(s, T0 + 7 * DAY);
  check('loans: paid off after 7 days, rating up', !s.loans.list.length && s.loans.score > K.start && Loans.debt(s) === 0);
  check('loans: the books add up', near(s.books.sum.repaid, max) && near(s.books.sum.interest, Loans.quote(max, 7, 0.065).interest));

  { // Missing three days in a row.
    const g = start(), c = E.startCompany(g, 'shop', 'local', T0), d = E.startCompany(g, 'shop', 'large', T0);
    g.loans.auto = false; const l = Loans.borrow(g, d.uid, Loans.limit(g, d, T0), 7, T0);
    E.advance(g, T0 + DAY); check('loans: a missed payment costs points and a fee', l.misses === 1 && l.late > l.sum / 7 && g.loans.score === K.start - 55 && Todo.list(g, T0 + DAY).some(y => y.kind === 'loan' && y.missed));
    check('loans: paying catches up with everything', Loans.payNext(g, l.id, T0 + DAY + H) && l.misses === 0 && l.late === 0);
    g.companies.forEach(y => { y.taxDebt = 0; }); E.advance(g, T0 + 5 * DAY + H);
    check('loans: three in a row = bankrupt', !E.byUid(g, d.uid) && E.byUid(g, c.uid) && !g.loans.list.length && g.loans.bankrupt === 1 && g.story.log.some(y => y.k === 'bankrupt'));
  }
  { // Your last company is safe.
    const g = start(), c = E.startCompany(g, 'shop', 'large', T0); g.loans.auto = false;
    const l = Loans.borrow(g, c.uid, Loans.limit(g, c, T0), 3, T0); E.advance(g, T0 + 3 * DAY);
    check('loans: the last company is kept, the debt spread out', g.companies.length === 1 && l.n === 7 && l.misses === 0 && l.left > 0);
    E.closeCompany(g, c.uid, T0 + 3 * DAY); E.advance(g, T0 + 3 * DAY + H); check('loans: closing the company leaves a group loan', l.uid === 0);
    const at = l.nextAt; E.shiftTime(g, 5 * H); check('loans: fast-forward moves the due time', l.nextAt === at - 5 * H);
  }
  { const g = start(), c = E.startCompany(g, 'shop', 'large', T0), m = Loans.limit(g, c, T0); const l = Loans.borrow(g, c.uid, m, 14, T0);
    const cash = g.cash; check('loans: paying off early costs less interest', near(Loans.payoffCost(l, T0), m) && Loans.payOff(g, l.id, T0) && near(cash - g.cash, m) && !g.loans.list.length); }
  { const one = start(), many = start(); for (const g of [one, many]) { const c = E.startCompany(g, 'shop', 'large', T0); Loans.borrow(g, c.uid, Loans.limit(g, c, T0), 7, T0); }
    E.advance(one, T0 + 60 * H); for (let h = 1; h <= 60; h++) E.advance(many, T0 + h * H);
    check('loans: 60 hours away = checking in every hour', near(one.cash, many.cash) && near(one.loans.score, many.loans.score)); }
  { const old = JSON.parse(JSON.stringify(start())); delete old.loans; delete old.books; const g = Save.importCode(Save.exportCode(old)); check('loans: an older save gets a clean start', g.loans.score === K.start && g.loans.list.length === 0 && !!g.books.sum); }
})();
