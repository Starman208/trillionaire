/* =====================================================================
   rival.js — RULES FOR THE WEEKLY RIVAL
   ---------------------------------------------------------------------
   Every Monday someone from the rich list challenges you: who grows
   their income by the bigger percentage before Sunday midnight? Winning
   pays 6 hours of income. Losing costs nothing. Numbers: data/rival.js.
   Saved in s.rival:
     from, until   when this race started and ends (until 0 = never looked)
     id            the rival (null = no race yet, the first starts at `until`)
     base          your income per hour at the start
     target        what the rival will reach: 0.12 = +12%
     level         how hard the targets are: up after a win, down after a loss
     hist          how much you grew in the last weeks
     n, wins       races finished, races won
     result        the last race, until you have looked at it:
                   { id, at, won, mine, target, prize }
   The card and the sheet are in js/screens/rival.js.
   ===================================================================== */

const Rival = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.rival, HOUR = E.HOUR;
  const clamp = (x, [lo, hi]) => Math.min(hi, Math.max(lo, x));

  const person = id => E.D.takeovers.people.find(p => p.id === id);

  /* The income that counts. Boosts, world events and big orders are left
     out: they come and go, so a boost on Sunday night doesn't win a race.
     A company stopped by unpaid tax counts as if it were earning, or
     paying the bill would look like growth. */
  function pace(s, t) {
    let sum = E.portfolioBase(s, t);
    for (const c of s.companies) {
      const now = E.mechanics[E.type(c.type).mechanic].incomePerHr(c, t) * E.perkIncome(s, c);
      sum += now || c.earned / Math.max(24, (t - c.createdAt) / HOUR);   // the ones that only sell: their average
    }
    return sum;
  }
  const mine = (s, t) => (s.rival.base > 0 ? pace(s, t) / s.rival.base - 1 : 0);
  // How far the rival is now. They get to the target at the very end, some
  // with a quick start and some with a late sprint.
  function theirs(s, t) {
    const r = s.rival, part = clamp((t - r.from) / (r.until - r.from), [0, 1]);
    return r.target * Math.pow(part, 0.7 + 0.7 * E.mix(s.sharesSeed, 9901, r.n));
  }

  // The end of a race that starts at `at`: midnight after Sunday. If that's
  // too soon (you changed time zones), the Sunday after.
  function endOf(at) {
    const m = Goals.monday(at);
    return m - at < K.minDays * 24 * HOUR ? Goals.monday(m) : m;
  }

  // How much you usually grow in a week. Before the first race the Sunday
  // papers know: what you earned against the week before.
  function usual(s) {
    let list = s.rival.hist;
    if (!list.length) list = (s.weekly ? s.weekly.papers : []).filter(x => x.before > 0).slice(0, K.weeks).map(x => clamp(x.earned / x.before - 1, [0, K.target[1]]));
    return list.length ? list.reduce((a, x) => a + x, 0) / list.length : K.first;
  }

  function begin(s, at, income) {
    const r = s.rival;
    r.from = at;
    r.until = endOf(at);
    r.base = income;
    if (income < 1) { r.id = null; return; }              // nothing to race with yet
    const pool = E.D.takeovers.people.filter(p => p.id !== r.id);
    r.id = pool[Math.floor(E.mix(s.sharesSeed, 9900, r.n) * pool.length)].id;
    r.target = clamp(usual(s) * r.level, K.target);
  }
  function finish(s, at, income) {
    const r = s.rival, grew = income / r.base - 1, won = grew >= r.target;
    const old = r.result ? r.result.prize : 0;            // a prize you hadn't collected yet isn't lost
    r.n++;
    if (won) { r.wins++; E.note(s, at, { k: 'rival', id: r.id, mine: grew, target: r.target }); }
    r.result = { id: r.id, at, won, mine: grew, target: r.target, prize: old + (won ? Math.round(income * K.prizeHours) : 0) };
    r.level = clamp(r.level * (won ? K.won : K.lost), K.level);
    r.hist = [clamp(grew, [0, K.target[1]]), ...r.hist].slice(0, K.weeks);
  }

  // The first look at a save: the first race starts next Monday.
  function start(s, t) {
    if (!s.rival.until) s.rival.until = Goals.monday(t);
  }
  // The game moves from t0 to t1. Does a race end in between? Nothing else
  // changes in such a stretch, so we can read your income at that moment.
  function stretch(s, t0, t1) {
    while (s.rival.until <= t1) {
      const at = Math.max(s.rival.until, t0), income = pace(s, at);
      if (s.rival.id) finish(s, s.rival.until, income);
      begin(s, s.rival.until, income);
    }
  }

  // Takes the result away and pays the prize. Returns the result, or null.
  function collect(s) {
    const x = s.rival.result;
    if (!x) return null;
    s.rival.result = null;
    if (x.prize) {
      s.cash += x.prize;
      s.prizes = (s.prizes || 0) + x.prize;
      E.deal(s, `Prize for beating ${person(x.id).name}`, x.prize);
    }
    return x;
  }

  // Races follow the real week. Only developer fast-forward moves them.
  function shift(s, back, keep) {
    const r = s.rival;
    if (keep) return;
    r.from = back(r.from);
    r.until = back(r.until);
    if (r.result) r.result.at = back(r.result.at);
  }

  E.registerExtra({ start, stretch, shift });

  return { person, pace, mine, theirs, usual, collect };
})();

if (typeof module !== 'undefined') module.exports = Rival;
