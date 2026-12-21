/* =====================================================================
   weekly.js — THE WEEKLY REPORT (Sunday's newspaper) AND THE RICH LIST
   ---------------------------------------------------------------------
   At the start of a week we write down how much you had earned so far.
   On Sunday at 9:00 we look again: the difference is this week's news.
   Saved in s.weekly (null until the first look):
     from, next   when this week began, when the next paper comes out
     partial      true if we started counting in the middle of a week
     total, by    earned so far at the start: everything, and per company
     worth        net worth at the start
     deal         biggest deal of the week: { text, amount }
     news         biggest event of the week: { k, … } (for the headline)
     papers       the last 8, newest first     seen   the newest one you've read
   The page itself is js/screens/weekly.js.
   ===================================================================== */

const Weekly = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.weekly, HOUR = E.HOUR;

  // The first Sunday at 9:00 after t, on the phone's own clock.
  function sundayAfter(t) {
    const d = new Date(t);
    d.setHours(K.hour, 0, 0, 0);
    d.setDate(d.getDate() + (7 - d.getDay()) % 7);
    if (d.getTime() <= t) d.setDate(d.getDate() + 7);
    return d.getTime();
  }

  /* Your place on an imaginary world rich list. Roughly how many people
     in the real world have more than a given fortune (a rough guide,
     not real data): about 60 million have $1M, about 2,800 have $1B,
     and nobody has much over $400B. In between we draw a smooth line
     (on a log scale) through these points. */
  const RICH = [[1e3, 3e9], [1e5, 3e8], [1e6, 6e7], [1e7, 2.5e6], [1e8, 1e5], [1e9, 2800], [1e10, 400], [1e11, 15], [4e11, 0]];
  function richRank(w) {
    if (w <= RICH[0][0]) return Math.round(RICH[0][1]);
    for (let i = 1; i < RICH.length; i++) {
      const [w0, n0] = RICH[i - 1], [w1, n1] = RICH[i];
      if (w <= w1) {
        const f = Math.log(w / w0) / Math.log(w1 / w0);
        const n = n1 === 0 ? n0 * (1 - f) : Math.exp(Math.log(n0) + f * (Math.log(n1) - Math.log(n0)));
        return Math.max(1, Math.round(n) + 1);
      }
    }
    return 1;
  }

  // Everything ever earned: companies, rent and dividends.
  const total = s => s.totalEarned + (s.rentEarned || 0) + (s.dividends || 0);

  // A new week starts counting. now = the totals at that moment.
  function begin(s, at, now, partial) {
    const old = s.weekly || { papers: [], seen: 0 };
    s.weekly = { from: at, next: sundayAfter(at), partial, ...now, deal: null, news: null, papers: old.papers, seen: old.seen };
  }
  // The very first look at a save (new or old).
  function start(s, t) {
    if (s.weekly) return;
    begin(s, t, { total: total(s), by: Object.fromEntries(s.companies.map(c => [c.uid, c.earned])), worth: E.netWorth(s, t) }, true);
  }

  /* The game is moving from t0 to t1. If Sunday 9:00 lies in between, we
     work out the totals at that moment WITHOUT stopping the clock there
     (like the net worth chart), so the report never changes your money. */
  function stretch(s, t0, t1, costs) {
    while (s.weekly.next <= t1) publish(s, t0, s.weekly.next, costs);
  }
  function publish(s, t0, q, costs) {
    const w = s.weekly, at = Math.max(q, t0), by = {};
    let sum = total(s) + E.portfolioIncome(s, t0) * ((at - t0) / HOUR), best = null;
    for (const c of s.companies) {
      const more = E.earnedBetween(s, c, t0, at), week = c.earned + more - (w.by[c.uid] || 0);
      by[c.uid] = c.earned + more;
      sum += more;
      if (week > 0 && (!best || week > best.earned)) best = { name: c.name, type: c.type, logo: c.logo ? { ...c.logo } : null, earned: week };
    }
    const worth = E.worthDuring(s, t0, at, costs), earned = sum - w.total, prev = w.papers[0];
    if (earned > 0 || w.deal) {
      w.papers.unshift({
        at: q, from: w.from, partial: w.partial, earned, best, deal: w.deal, news: w.news,
        before: prev && !prev.partial && !w.partial ? prev.earned : null,   // only compare whole weeks
        rank: [richRank(w.worth), richRank(worth)],
      });
      w.papers.length = Math.min(w.papers.length, K.keep);
    }
    begin(s, q, { total: sum, by, worth }, false);
  }

  /* ---------- What happened during the week ---------- */

  // The rest of the rules report every purchase, sale and merger here.
  function deal(s, text, amount) {
    const w = s.weekly;
    if (w && amount > 0 && (!w.deal || amount > w.deal.amount)) w.deal = { text, amount };
  }
  // Things that go in the company history can make the headline.
  const NEWS = { worth: 3, merge: 2, open: 1 };
  function note(s, at, e) {
    const w = s.weekly;
    if (!w || !NEWS[e.k]) return;
    const old = w.news;
    if (old && (NEWS[old.k] > NEWS[e.k] || (e.k === 'worth' && old.goal > e.goal))) return;
    w.news = e.k === 'worth' ? { k: e.k, goal: e.goal } : { k: e.k, name: e.name };
  }

  // Sundays are real Sundays: a time skip bought with Stars leaves them
  // alone. Developer fast-forward moves them, so they can be tested.
  function shift(s, back, keep) {
    const w = s.weekly;
    if (!w || keep) return;
    w.from = back(w.from);
    w.next = back(w.next);
    w.seen = back(w.seen);
    for (const p of w.papers) { p.at = back(p.at); p.from = back(p.from); }
  }

  const papers = s => (s.weekly ? s.weekly.papers : []);
  const unread = s => papers(s).length > 0 && papers(s)[0].at > s.weekly.seen;
  const read = s => { if (unread(s)) s.weekly.seen = papers(s)[0].at; };

  E.registerExtra({ start, stretch, note, deal, shift });

  return { sundayAfter, richRank, papers, unread, read };
})();

if (typeof module !== 'undefined') module.exports = Weekly;
