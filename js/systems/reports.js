/* =====================================================================
   systems/reports.js — QUARTERLY REPORTS AND THE YEARLY LETTER
   ---------------------------------------------------------------------
   At the start of a quarter we write down every running total (earned so
   far, tax paid so far…). At the end we look again: the difference is the
   quarter. Three statements come out of it:
     profit and loss   what you earned, minus what it cost
     cash flow         why your cash went up or down
     balance sheet     what you own, minus what you owe
   Every 4th quarter also gives a letter to shareholders.

   Saved in s.reports (null until the first look):
     n, from, next    quarters finished, start and end of this one
     open             the totals at its start (see snap)
     list, letters    finished ones, newest first
     seen             the newest quarter you have looked at
   ===================================================================== */
const Reports = (() => {
  const E = Economy, K = E.D.reports, LONG = K.days * 24 * E.HOUR;

  // Every running total at this moment.
  function snap(s, t) {
    return {
      cash: s.cash, earned: s.totalEarned, by: { ...s.earnedBy }, rent: s.rentEarned || 0, dividends: s.dividends || 0,
      prizes: s.prizes || 0, taxPaid: s.totalTaxPaid, taxDebt: E.totalTaxDebt(s), books: { ...s.books.sum }, worth: E.netWorth(s, t),
      co: Object.fromEntries(s.companies.map(c => [c.uid, c.earned])),
    };
  }
  function start(s, t) {
    if (!s.reports) s.reports = { n: 0, from: t, next: t + LONG, open: snap(s, t), list: [], letters: [], seen: 0 };
  }

  // The report from the start of this quarter until t.
  function make(s, t) {
    const r = s.reports, a = r.open, b = snap(s, t), d = k => b[k] - a[k], booked = k => (b.books[k] || 0) - (a.books[k] || 0);
    // Sales are what customers paid; what a company "earns" is after its costs.
    let sales = 0;
    for (const id in b.by) sales += (b.by[id] - (a.by[id] || 0)) / (1 - Sectors.costShare(id));
    const earned = d('earned'), abroad = booked('abroad'), other = d('rent') + d('dividends') + abroad + d('prizes');
    const costs = K.costs.map(x => [x.id, booked(x.id)]).filter(x => x[1] > 0), spent = costs.reduce((x, y) => x + y[1], 0);
    const tax = d('taxPaid') + d('taxDebt');              // paid now or owed for later: it belongs to this quarter
    const profit = earned + other - spent - tax;
    // Cash flow. What we can't name is what you bought minus what you sold.
    const work = earned + other - spent - d('taxPaid'), loans = booked('borrowed') - booked('repaid');
    let best = null;
    for (const c of s.companies) {
      const x = c.earned - (a.co[c.uid] || 0);
      if (x > 0 && (!best || x > best.earned)) best = { name: c.name, type: c.type, earned: x };
    }
    return {
      n: r.n + 1, from: r.from, at: t, sales, earned, rent: d('rent'), dividends: d('dividends'), abroad, prizes: d('prizes'), costs, tax, profit,
      cash: { start: a.cash, work, loans, bought: b.cash - a.cash - work - loans, end: b.cash },
      sheet: {
        cash: b.cash, companies: E.businessValue(s, t), property: E.portfolioValue(s, 'realestate', t), shares: E.portfolioValue(s, 'shares', t), hq: E.portfolioValue(s, 'hq', t),
        abroad: E.portfolioValue(s, 'abroad', t), items: E.itemsValue(s), loans: Loans.debt(s), tax: b.taxDebt,
      },
      worth: [a.worth, b.worth], best, count: s.companies.length,
    };
  }

  const quarterOf = n => (n - 1) % K.perYear + 1;
  const yearOf = n => Math.floor((n - 1) / K.perYear) + 1;

  // Four quarters added up, for the letter.
  function letter(s, t) {
    const four = s.reports.list.slice(0, K.perYear), sum = k => four.reduce((a, x) => a + x[k], 0), last = s.reports.letters[0];
    const best = {};
    for (const x of four) if (x.best) best[x.best.name] = (best[x.best.name] || 0) + x.best.earned;
    const top = Object.entries(best).sort((a, b) => b[1] - a[1])[0];
    return {
      year: yearOf(s.reports.n), at: t, sales: sum('sales'), profit: sum('profit'), tax: sum('tax'), worth: [four[four.length - 1].worth[0], four[0].worth[1]],
      star: top ? top[0] : null, before: last ? last.profit : null, count: four[0].count, was: four[four.length - 1].count,
      loans: four[0].sheet.loans, rating: Loans.rating(s, t), given: four.reduce((a, x) => a + (x.costs.find(y => y[0] === 'charity') || [0, 0])[1], 0),
      lost: s.story.log.filter(x => x.k === 'bankrupt' && x.at > four[four.length - 1].from).length,
    };
  }

  function apply(s, t, report) {
    const r = s.reports;
    if (!r || r.next > t) return;
    const q = make(s, t);
    r.list.unshift(q);
    r.list.length = Math.min(r.list.length, K.keep);
    r.n++;
    if (r.n % K.perYear === 0) {
      r.letters.unshift(letter(s, t));
      r.letters.length = Math.min(r.letters.length, K.keepLetters);
      E.note(s, t, { k: 'quarter', year: yearOf(r.n), profit: r.letters[0].profit });
    }
    r.from = t;
    r.next = t + LONG;
    r.open = snap(s, t);
    report.events.push({ icon: 'bar-chart', text: `The report for quarter ${quarterOf(r.n)} is ready` });
  }

  const unread = s => !!s.reports && s.reports.n > s.reports.seen;
  const read = s => { if (s.reports) s.reports.seen = s.reports.n; };

  E.registerSystem({
    nextEvent: s => (s.reports ? s.reports.next : Infinity),
    apply,
    todo: s => (unread(s) ? [{ kind: 'report', n: s.reports.n }] : []),
  });
  E.registerExtra({
    start,
    shift(s, back) {
      const r = s.reports;
      if (!r) return;
      r.from = back(r.from); r.next = back(r.next);
      for (const x of r.list) { x.from = back(x.from); x.at = back(x.at); }
      for (const x of r.letters) x.at = back(x.at);
    },
  });

  return { make, quarterOf, yearOf, unread, read };
})();
if (typeof module !== 'undefined') module.exports = Reports;
