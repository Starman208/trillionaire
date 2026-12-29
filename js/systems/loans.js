/* =====================================================================
   systems/loans.js — RULES FOR LOANS AND YOUR CREDIT RATING
   ---------------------------------------------------------------------
   You borrow against one company and pay back in equal parts, one a day,
   plus interest on what is left. Your credit rating (300 to 850) decides
   how much you can borrow and what it costs. Paying on time raises it;
   missing a day lowers it, adds a fee, and three days in a row make the
   company bankrupt: the bank sells it. Your last company is never taken:
   then the bank spreads the debt over a week instead.

   Saved in s.loans:
     score   your payment history as a number (the rating is this, less
             some points while you borrow a lot)
     auto    true = instalments are paid by themselves when they are due
     list    [{ id, uid, name, sum, left, n, rate, nextAt, misses, late, latePart, size }]
             late = missed instalments and fees; latePart = the part of that
             which is the loan itself
             uid 0 = its company was closed or merged: the group pays on
     paid, missed, bankrupt   how often, for the screen
   ===================================================================== */
const Loans = (() => {
  const E = Economy, K = E.D.loans, HOUR = E.HOUR, DAY = 24 * HOUR;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  const bandOf = score => K.bands.find(b => score >= b.from);
  const loanOf = (s, uid) => s.loans.list.find(x => x.uid === uid) || null;
  const debt = s => s.loans.list.reduce((a, x) => a + x.left + x.late, 0);

  // The most a company could borrow with this band (the loan it has counts).
  function room(s, c, t, band) {
    if (E.isFrozen(c, t)) return 0;
    return Math.max(0, Math.min(E.usualPerHr(c, t) * band.hours, E.value(c, t) * band.part));
  }
  // How much of everything you could borrow is borrowed now: 0 … 1 (or more).
  function usage(s, t) {
    const owed = debt(s);
    if (!owed) return 0;
    const band = bandOf(s.loans.score), all = s.companies.reduce((a, c) => a + room(s, c, t, band), 0);
    return all > 0 ? owed / all : 1;
  }
  function rating(s, t) {
    const over = clamp((usage(s, t) - K.usage.from) / (1 - K.usage.from), 0, 1);
    return Math.round(clamp(s.loans.score - over * K.usage.points, K.min, K.max));
  }
  const band = (s, t) => bandOf(rating(s, t));
  // What you can borrow against company c now. One loan per company at a time.
  function limit(s, c, t) {
    if (loanOf(s, c.uid)) return 0;
    const x = Sectors.tidy(room(s, c, t, band(s, t)));
    return x >= K.smallest ? x : 0;
  }

  const points = (s, n) => { s.loans.score = clamp(s.loans.score + n, K.min, K.max); };

  // The next instalment: a part of the loan, a day's interest, and anything late.
  const interest = x => x.left * x.rate;
  const instalment = x => x.left / x.n + interest(x) + x.late;
  // What a new loan would cost: { first, interest } (first = the first and biggest instalment).
  function quote(sum, days, rate) {
    return { first: sum / days + sum * rate, interest: sum * rate * (days + 1) / 2 };
  }

  function borrow(s, uid, sum, days, t) {
    const c = E.byUid(s, uid);
    if (!c || !K.terms.includes(days) || !(sum >= K.smallest) || sum > limit(s, c, t)) return null;
    const max = limit(s, c, t), x = {
      id: ++s.loans.n, uid, name: c.name, sum, left: sum, n: days, rate: band(s, t).rate, nextAt: t + DAY, misses: 0, late: 0, latePart: 0,
      size: Math.min(1, sum / max / K.fullSize),          // tiny loans barely build a history
    };
    s.loans.list.push(x);
    s.cash += sum;
    E.book(s, 'borrowed', sum);
    return x;
  }

  // For the quarterly report: which part of a payment was the loan itself.
  function settle(s, amount, part) {
    E.book(s, 'repaid', part);
    E.book(s, 'interest', amount - part);
  }
  // Pays one instalment. early = you tapped it before it was due.
  function pay(s, x, t) {
    const due = instalment(x);
    if (s.cash < due) return false;
    const part = x.left / x.n;
    s.cash -= due;
    settle(s, due, part + x.latePart);
    x.left -= part;
    x.n--;
    x.late = x.latePart = 0;
    x.misses = 0;
    x.nextAt += DAY;
    s.loans.paid++;
    points(s, K.points.paid * x.size);
    if (x.n <= 0) finish(s, x);
    return true;
  }
  function finish(s, x) {
    points(s, K.points.done * x.size);
    s.loans.list = s.loans.list.filter(y => y !== x);
  }
  // Everything at once: what is left, plus interest for the part of the day that has gone.
  const payoffCost = (x, t) => x.left + x.late + interest(x) * clamp(1 - (x.nextAt - t) / DAY, 0, 1);
  function payOff(s, id, t) {
    const x = s.loans.list.find(y => y.id === id);
    if (!x || s.cash < payoffCost(x, t)) return false;
    const cost = payoffCost(x, t);
    s.cash -= cost;
    settle(s, cost, x.left + x.latePart);
    s.loans.paid++;
    finish(s, x);
    return true;
  }
  function payNext(s, id, t) {
    const x = s.loans.list.find(y => y.id === id);
    return !!x && pay(s, x, t);
  }

  /* ---------- Not paying ---------- */

  function miss(s, x, t, report) {
    const due = instalment(x), whose = x.uid ? x.name : 'Group loan';
    // The part that should have been paid is late now, with a fee on top.
    const part = x.left / x.n;
    x.left -= part;
    x.n--;
    x.late = due * (1 + K.lateFee);
    x.latePart += part;
    x.misses++;
    x.nextAt += DAY;
    s.loans.missed++;
    points(s, K.points.missed);
    if (typeof Reputation !== 'undefined') Reputation.change(s, -2, t);
    if (x.misses >= K.misses) return bankrupt(s, x, t, report);
    if (x.n <= 0) x.n = 1;                  // the last one stays open until it is paid
    report.events.push({ icon: 'alert', warn: true, text: `${whose}: loan payment missed`, sub: 'Your credit rating fell' });
  }

  // Which company the bank takes: the borrower, or for a group loan the
  // smallest one that covers the debt (else the most valuable one).
  function target(s, x, t) {
    const own = x.uid && E.byUid(s, x.uid);
    if (own) return own;
    const list = s.companies.slice().sort((a, b) => E.value(a, t) - E.value(b, t));
    return list.find(c => E.closeValue(s, c, t) >= x.left + x.late) || list[list.length - 1] || null;
  }
  function bankrupt(s, x, t, report) {
    const c = target(s, x, t), owed = x.left + x.late;
    points(s, K.points.bankrupt);
    // Never your last company that earns something.
    if (!c || !s.companies.some(y => y !== c && E.usualPerHr(y, t) > 0)) {
      Object.assign(x, { left: owed, sum: owed, late: 0, latePart: 0, misses: 0, n: 7, rate: bandOf(0).rate, nextAt: t + DAY });
      report.events.push({ icon: 'bank', warn: true, text: 'The bank gave you more time', sub: 'Your debt is spread over 7 days, at a high rate' });
      return;
    }
    s.loans.list = s.loans.list.filter(y => y !== x);
    const before = s.cash;
    E.closeCompany(s, c.uid, t);
    const taken = Math.min(s.cash - before, owed);
    s.cash -= taken;
    E.book(s, 'repaid', taken);
    s.loans.bankrupt++;
    if (typeof Reputation !== 'undefined') Reputation.change(s, -10, t);
    E.note(s, t, { k: 'bankrupt', name: c.name, type: c.type, owed });
    report.events.push({ icon: 'alert', warn: true, text: `${c.name} went bankrupt`, sub: 'The bank sold it to cover its loan' });
  }

  function apply(s, t, report) {
    for (const x of s.loans.list.slice()) {
      if (x.nextAt > t) continue;
      if (!(s.loans.auto && pay(s, x, t))) miss(s, x, t, report);
    }
  }

  E.registerSystem({
    worth: s => -debt(s),
    nextEvent: s => s.loans.list.reduce((a, x) => Math.min(a, x.nextAt), Infinity),
    apply,
    todo(s, t) {
      const bad = s.loans.list.filter(x => x.misses > 0 || (x.nextAt - t < 12 * HOUR && s.cash < instalment(x)));
      return bad.length ? [{ kind: 'loan', urgent: true, n: bad.length, missed: bad.some(x => x.misses > 0), need: bad.reduce((a, x) => a + instalment(x), 0), uids: bad.map(x => x.uid).filter(Boolean) }] : [];
    },
  });
  E.registerExtra({
    // A company that was closed or merged leaves its loan to the group.
    update(s) { for (const x of s.loans.list) if (x.uid && !E.byUid(s, x.uid)) x.uid = 0; },
    shift(s, back) { for (const x of s.loans.list) x.nextAt = back(x.nextAt); },
  });

  return { bandOf, loanOf, debt, usage, rating, band, limit, instalment, interest, quote, borrow, payNext, payoffCost, payOff };
})();
if (typeof module !== 'undefined') module.exports = Loans;
