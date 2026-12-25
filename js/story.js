/* =====================================================================
   story.js — YOUR STORY: NET WORTH OVER TIME + COMPANY HISTORY
   ---------------------------------------------------------------------
   Two records of your game, both kept in s.story:
     pts    [[time, net worth], …]  one point per hour (older ones thinned)
     past   the same, but GUESSED: from before this feature existed.
            Empty for games started after it.
     log    [{ at, k, … }]  things that happened, oldest first
     best   the car (Car maker) that has sold the most so far, or null

   Kinds of log entry (k):
     open   { name, type }          close   { name, type, got }
     merge  { name, type, from }    worth   { goal }   net worth milestone
     badge  { id }                  car     { name, group }  first design
     prop   { id, price }           unprop  { id, got }      (sold)
     item   { cat, id, price }      unitem  { cat, id, got } (sold)
     share  { id, price }           unshare { id, gain }  (all sold)
     hq     { what, city }          headquarters: open, move, or a department at the top
     gift   { cause, i }            a charity project finished
     event  { id }                  a world event began (events.js)

   This file only remembers things; it never changes your money. The
   rest of the rules tell it what happened through Economy.note(). The
   screens are in js/screens/story.js.
   ===================================================================== */

const Story = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D, HOUR = E.HOUR, DAY = 24 * HOUR;

  const MAX_LOG = 500;
  const KEEP = ['merge', 'worth', 'badge', 'hq', 'gift'];        // never dropped from the log
  // These badges say the same as a net worth milestone, so only the
  // milestone is logged (the screen shows the badge's name beside it).
  const WORTH_BADGES = { million: 1e6, billion: 1e9, trillion: 1e12 };

  /* ---------- Chart points ---------- */

  // Points are taken on the hour: the first whole hour after t.
  const nextAt = t => (Math.floor(t / HOUR) + 1) * HOUR;

  function point(s, t, worth) {
    const st = s.story;
    if (!st || (st.pts.length && st.pts[st.pts.length - 1][0] >= t)) return;
    st.pts.push([t, Math.round(worth)]);
    st.pts = thin(st.pts, t);
  }

  /* Older points are thinned out so the save stays small: every hour for
     7 days, every 6 hours for 90 days, then one a day. We cut time into
     blocks of that length and keep the first point of each block. */
  function thin(pts, now) {
    let last = null;
    return pts.filter(([t]) => {
      const age = now - t;
      const size = age <= 7 * DAY ? HOUR : age <= 90 * DAY ? 6 * HOUR : DAY;
      const block = size + ':' + Math.floor(t / size);
      const keep = size === HOUR || block !== last;
      last = block;
      return keep;
    });
  }

  // Every point in order, with the guessed ones first and "now" last.
  function series(s, now) {
    const st = s.story, end = st.pts.length ? st.pts[st.pts.length - 1][0] : 0;
    return [...st.past, ...st.pts, ...(now > end ? [[now, E.netWorth(s, now)]] : [])];
  }
  // From this moment on the chart is real, not guessed.
  const realFrom = s => (s.story.pts.length ? s.story.pts[0][0] : 0);

  /* Net worth at any moment, read between the two nearest points. In the
     guessed part we assume steady PERCENTAGE growth (like $10K → $100K →
     $1M), because that's how the game grows; elsewhere a straight line. */
  function worthAt(s, list, t) {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      const [t1, w1] = list[i];
      if (t > t1) continue;
      const [t0, w0] = list[i - 1], f = (t - t0) / (t1 - t0);
      if (t < realFrom(s) && w0 > 0 && w1 > 0) return w0 * Math.pow(w1 / w0, f);
      return w0 + (w1 - w0) * f;
    }
    return list[list.length - 1][1];
  }

  /* ---------- The log ---------- */

  function log(s, at, entry) {
    const st = s.story;
    if (!st) return;
    if (entry.k === 'badge' && entry.id in WORTH_BADGES) return;
    if (entry.k === 'worth') {
      // Passed while you were away? The chart knows the hour it happened.
      const hit = st.pts.find(([t, w]) => w >= entry.goal && t <= at);
      if (hit) at = hit[0];
      // Several passed at the same moment: only the highest matters.
      const same = st.log.findIndex(x => x.k === 'worth' && x.at === at);
      if (same >= 0) {
        if (st.log[same].goal < entry.goal) st.log[same].goal = entry.goal;
        return;
      }
    }
    // Keep the list in time order (almost always this is just the end).
    let i = st.log.length;
    while (i > 0 && st.log[i - 1].at > at) i--;
    st.log.splice(i, 0, { at, ...entry });
    trim(st);
  }
  // Too long: drop the oldest entry that isn't a merger or a milestone.
  function trim(st) {
    while (st.log.length > MAX_LOG) {
      const i = st.log.findIndex(x => !KEEP.includes(x.k));
      if (i < 0) return;
      st.log.splice(i, 1);
    }
  }

  // A car's sales so far; remembers the best seller of all time.
  function carSales(s, car) {
    const st = s.story;
    if (st && (!st.best || car.sales > st.best.sales)) {
      st.best = { at: car.at, name: car.name, group: car.group, sales: car.sales };
    }
  }

  /* ---------- Games from before this feature ---------- */

  /* Net worth goals an older save has passed: [[time, goal], …]. The
     save only knows when the game NOTICED each one, so several can share
     a time; then only the highest tells us something. */
  function pastGoals(s) {
    const seen = {};                                // goal → earliest time
    const add = (goal, t) => { if (t) seen[goal] = Math.min(t, seen[goal] || Infinity); };
    D.stars.milestones.find(m => m.id === 'networth').steps
      .forEach(([goal], i) => add(goal, s.milestones['networth:' + i]));
    for (const id in WORTH_BADGES) add(WORTH_BADGES[id], s.badges[id]);
    const out = [];
    Object.entries(seen).map(([goal, t]) => [t, Number(goal)])
      .sort((a, b) => a[0] - b[0] || b[1] - a[1])   // by time, highest goal first
      .forEach(x => { if (!out.length || x[1] > out[out.length - 1][1]) out.push(x); });
    return out;
  }

  // Builds the story of an older save from what it still remembers.
  // Anything closed, sold or used up left no date behind.
  function begin(s) {
    const from = s.lastTick || Date.now(), goals = pastGoals(s);
    const st = { past: [], pts: [[from, Math.round(E.netWorth(s, from))]], log: [], best: null };
    if (s.createdAt < from) {
      st.past = [[s.createdAt, D.startingCash], ...goals.filter(([t]) => t > s.createdAt && t < from)];
    }
    const add = (at, e) => st.log.push({ at, ...e });
    for (const [t, goal] of goals) add(t, { k: 'worth', goal });
    for (const id in s.badges) if (!(id in WORTH_BADGES)) add(s.badges[id], { k: 'badge', id });
    for (const c of s.companies) {
      add(c.createdAt, c.mergedFrom ? { k: 'merge', name: c.name, type: c.type, from: c.mergedFrom } : { k: 'open', name: c.name, type: c.type });
      // Only one car designed so far: then we know it was the first.
      const car = c.made === 1 && c.lines && c.lines.map(l => l.car || l.dev).find(Boolean);
      if (car) add(car.at || car.until - E.mechanics.carmaker.devTime(car.group), { k: 'car', name: car.name, group: car.group });
    }
    for (const x of s.props) add(x.at, { k: 'prop', id: x.id, price: D.realEstate.cats.flatMap(c => c.list).find(m => m.id === x.id).price });
    for (const x of s.items) if (Items.logged(x.cat)) add(x.at, { k: 'item', cat: x.cat, id: x.id, price: x.price });
    st.log.sort((a, b) => a.at - b.at);
    trim(st);
    return st;
  }

  // Fast-forward (developer mode) moves every saved time back.
  function shift(s, back) {
    const st = s.story;
    if (!st) return;
    for (const p of [...st.past, ...st.pts]) p[0] = back(p[0]);
    for (const x of st.log) x.at = back(x.at);
    if (st.best) st.best.at = back(st.best.at);
  }

  E.registerStory({ nextAt, point, log, shift, carSales });

  return { WORTH_BADGES, MAX_LOG, thin, series, realFrom, worthAt, begin, pastGoals };
})();

if (typeof module !== 'undefined') module.exports = Story;
