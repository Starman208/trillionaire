/* =====================================================================
   biz/clothing.js — RULES FOR THE CLOTHING BRAND (a merged company)
   ---------------------------------------------------------------------
   The brand earns a steady base income. On top of that you launch
   clothing COLLECTIONS:
     - Every 12 hours three new fashion trends appear.
     - Pick a trend, then choose style, quality, audience and price,
       and how much to invest.
     - The more of your 4 choices match the trend, the more the
       collection pays back (0 right: half your money back, 4 right:
       nearly double), spread over the next 48 hours as extra income.
     - One launch every 8 hours.
   Trends are worked out from the clock and a seed stored in the save,
   so the same save always shows the same trends (no saving needed).
   Numbers and the trend list are in data.js → clothing.
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D, C = D.clothing, HOUR = E.HOUR;
  const KEYS = Object.keys(C.choices);       // ['style', 'quality', 'audience', 'price']

  // A tiny random-number generator: the same seed always gives the
  // same sequence of numbers between 0 and 1.
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  const period = t => Math.floor(t / (C.trendHours * HOUR));   // which 12-hour block
  const nextTrendsAt = t => (period(t) + 1) * C.trendHours * HOUR;

  // The three trends showing at time t. Each has an id (so a trend can
  // only be launched once), its money range and the analyst's 2 hints.
  function trends(c, t) {
    const k = period(t), r = rng(c.seed * 31 + k * 7919);
    const pool = C.trends.map((x, i) => i), out = [];
    for (let n = 0; n < 3; n++) {
      const idx = pool.splice(Math.floor(r() * pool.length), 1)[0];
      const tr = C.trends[idx];
      const keys = KEYS.slice();
      const hints = [keys.splice(Math.floor(r() * 4), 1)[0], keys.splice(Math.floor(r() * 3), 1)[0]];
      out.push({ id: k + ':' + idx, idx, name: tr.name, desc: tr.desc, a: tr.a,
        min: tr.min * C.base, max: tr.max * C.base, hints });
    }
    return out;
  }

  // How many of the 4 picks (option numbers) match the trend.
  const correct = (tr, picks) => KEYS.reduce((a, key, i) => a + (picks[key] === tr.a[i] ? 1 : 0), 0);

  const active = (c, t) => c.collections.filter(x => x.start <= t && t < x.endsAt);
  const extraPerHr = x => x.invest * x.mult / C.sellHours;
  const launched = (c, id) => c.collections.some(x => x.trendId === id);

  // Why you can't launch right now ('' = you can).
  function blocker(s, c, tr, invest, t) {
    if (c.nextLaunch > t) return 'cooldown';
    if (launched(c, tr.id)) return 'done';
    if (invest < tr.min || invest > tr.max) return 'amount';
    if (s.cash < invest) return 'cash';
    return '';
  }

  function launch(s, c, trendId, picks, invest, now) {
    const tr = trends(c, now).find(x => x.id === trendId);
    if (!tr || blocker(s, c, tr, invest, now)) return null;
    if (KEYS.some(k => picks[k] === undefined)) return null;
    const right = correct(tr, picks);
    const x = { trendId, name: tr.name, invest, right, mult: C.mult[right], start: now, endsAt: now + C.sellHours * HOUR };
    s.cash -= invest;
    c.spent = (c.spent || 0) + invest;
    c.collections.push(x);
    c.launches = (c.launches || 0) + 1;
    c.nextLaunch = now + C.cooldownHours * HOUR;
    return x;
  }

  E.register('clothing', {
    putIn: c => c.spent || 0,                // collections count as "Invested" (display only)
    create: (typeId, variantId, now) => ({
      price: E.type('clothing').from,
      baseName: 'Clothing brand',
      fields: { seed: Math.floor(Math.random() * 1e9), collections: [], nextLaunch: 0, launches: 0, spent: 0 },
    }),
    incomePerHr: (c, t) => C.base + active(c, t).reduce((a, x) => a + extraPerHr(x), 0),
    nextEvent(c, t) {
      let n = Infinity;
      for (const x of c.collections) if (x.endsAt > t && x.endsAt < n) n = x.endsAt;
      return n;
    },
    applyEvents(c, t, report) {
      for (const x of c.collections.filter(y => y.endsAt <= t)) {
        report.events.push({ job: 'routine', uid: c.uid, icon: 'shirt', text: `${c.name}: "${x.name}" collection sold out`, sub: `${x.right}/4 right` });
      }
      c.collections = c.collections.filter(y => y.endsAt > t);
    },
    value: c => c.invested,
    timers: c => (c.nextLaunch ? [{ key: 'launch', label: 'Wait before the next collection', endsAt: c.nextLaunch, set: t => { c.nextLaunch = t; } }] : []),
    shift(c, back) {
      c.nextLaunch = back(c.nextLaunch);
      for (const x of c.collections) { x.start = back(x.start); x.endsAt = back(x.endsAt); }
    },

    // Extra helpers the screens use:
    KEYS, trends, nextTrendsAt, correct, active, extraPerHr, launched, blocker, launch,
  });
})();
