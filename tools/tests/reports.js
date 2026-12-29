/* ---- Quarterly reports ---- */
(() => {
  const T0 = 1e12, DAY = 24 * H, start = () => { const s = E.newGame(T0); s.cash = 1e7; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  const s = start(), a = E.startCompany(s, 'shop', 'large', T0), f = E.startCompany(s, 'factory', 'small', T0);
  E.advance(s, T0 + H); Loans.borrow(s, f.uid, Loans.limit(s, f, T0 + H), 14, T0 + H);
  L.upgrade(s, a, T0 + H); E.advance(s, T0 + 2 * DAY); E.payAllTaxes(s, T0 + 2 * DAY);
  const cash = s.cash; const live = Reports.make(s, T0 + 2 * DAY); check('reports: looking at a quarter changes nothing', s.cash === cash && s.reports.list.length === 0 && live.earned > 0);
  E.advance(s, T0 + 3 * DAY + H);
  const q = s.reports.list[0];
  check('reports: one comes out after 3 days', s.reports.n === 1 && q.at === T0 + 3 * DAY && Reports.unread(s) && Todo.list(s, T0 + 3 * DAY + H).some(x => x.kind === 'report'));
  check('reports: the cash flow adds up', near(q.cash.start + q.cash.work + q.cash.loans + q.cash.bought, q.cash.end));
  check('reports: what you bought shows up', q.cash.bought < 0 && q.cash.loans > 0);
  check('reports: profit = earned - costs - tax', near(q.profit, q.earned + q.rent + q.dividends + q.prizes + q.abroad - q.costs.reduce((x, y) => x + y[1], 0) - q.tax) && q.sales > q.earned && q.tax > 0);
  const b = q.sheet; check('reports: the balance sheet is your net worth', near(b.cash + b.companies + b.property + b.shares + b.hq + b.abroad + b.items - b.loans, q.worth[1]));
  Reports.read(s); check('reports: read', !Reports.unread(s));
  for (let d = 4; d <= 13; d++) { E.advance(s, T0 + d * DAY); E.payAllTaxes(s, T0 + d * DAY); }
  check('reports: a letter after four quarters', s.reports.letters.length === 1 && s.reports.letters[0].year === 1 && near(s.reports.letters[0].profit, s.reports.list.slice(0, 4).reduce((x, y) => x + y.profit, 0)));
  check('reports: no gap between quarters', s.reports.list.every((x, i, l) => !l[i + 1] || (l[i + 1].at === x.from && near(l[i + 1].worth[1], x.worth[0]))));
  const at = s.reports.next; E.shiftTime(s, H); check('reports: fast-forward moves the quarter', s.reports.next === at - H);
  E.advance(s, T0 + 300 * DAY); check('reports: a long absence keeps only the newest', s.reports.list.length === D.reports.keep && s.reports.letters.length === D.reports.keepLetters && Save.exportCode(s).length < 2e5);
})();
