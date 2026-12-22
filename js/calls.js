/* =====================================================================
   calls.js — PHONE CALLS
   ---------------------------------------------------------------------
   Twice a day someone rings about one of your companies and offers a
   choice: cash now, or +10% income for 24 hours. Never a penalty, and a
   missed call costs nothing. Stories and numbers: js/data/office.js.
   Saved in s.calls:
     next   when the phone rings next
     n      calls so far (makes each one's dice rolls different)
     list   waiting: [{ n, id, uid, at, until, cash, pct, stars }]
     last   the last few stories, so they don't repeat too soon
   The card and the sheet are in js/screens/calls.js.
   ===================================================================== */

const Calls = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.calls, HOUR = E.HOUR;

  const story = id => K.stories.find(x => x.id === id);
  const roll = (s, n, k) => E.mix(s.sharesSeed, 7700 + k, n);

  // The first ring after `at`: each day has two, at times that only depend on the date.
  function ringAfter(s, at) {
    for (let add = 0; ; add++) {
      const d = new Date(at);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + add);
      const day = d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
      for (let i = 0; i < K.ring.length; i++) {
        const [a, b] = K.ring[i], x = new Date(d);
        x.setHours(a, Math.floor(roll(s, day, i) * (b - a) * 60));
        if (x.getTime() > at) return x.getTime();
      }
    }
  }

  // What a company makes in an hour. Some only earn when they sell
  // something (Farm, IT…): for those it's the average since they opened.
  function hourly(s, c, t) {
    if (E.isFrozen(c, t)) return 0;
    return E.incomePerHr(c, t, s) || c.earned / Math.max(24, (t - c.createdAt) / HOUR);
  }

  // Someone rings at time `at` (looked at now, at t).
  function ring(s, at, t) {
    const st = s.calls, n = ++st.n;
    if (s.companies.length < K.minCompanies || at + K.waitHours * HOUR <= t) return;
    let pool = s.companies.filter(c => hourly(s, c, t) >= 1);
    // Rather not the company that already has a call waiting.
    const fresh = pool.filter(c => !st.list.some(x => x.uid === c.uid));
    if (fresh.length) pool = fresh;
    if (!pool.length) return;
    const c = pool[Math.floor(roll(s, n, 11) * pool.length)];
    const fits = K.stories.filter(x => !x.types || x.types.includes(c.type));
    const unused = fits.filter(x => !st.last.includes(x.id)), from = unused.length ? unused : fits;
    const x = from[Math.floor(roll(s, n, 12) * from.length)];
    st.last = [...st.last, x.id].slice(-4);
    st.list.push({ n, id: x.id, uid: c.uid, at, until: at + K.waitHours * HOUR, cash: Math.round(hourly(s, c, t) * K.cashHours * E.callBonus(s)), pct: K.pct * E.callBonus(s),
      stars: s.dev || roll(s, n, 13) >= K.starsChance ? 0 : K.stars });
  }

  // Called all the time: new calls ring, old ones and those about a company you no longer own go.
  function update(s, t) {
    const st = s.calls;
    if (!st.next) st.next = ringAfter(s, t);
    if (st.next < t - 48 * HOUR) st.next = ringAfter(s, t - 48 * HOUR);   // long away: those are missed anyway
    while (st.next <= t) {
      const at = st.next;
      ring(s, at, t);
      st.next = ringAfter(s, at);
    }
    if (st.list.some(x => x.until <= t || !E.byUid(s, x.uid))) st.list = st.list.filter(x => x.until > t && E.byUid(s, x.uid));
  }

  const waiting = (s, t) => s.calls.list.filter(x => x.until > t && E.byUid(s, x.uid));

  // choice: 'now' = the cash or Stars, 'later' = +10% income. Returns the call, or null.
  function answer(s, n, choice, t) {
    const x = waiting(s, t).find(y => y.n === n);
    if (!x) return null;
    const c = E.byUid(s, x.uid);
    if (choice === 'later') s.boosts.push({ uid: c.uid, pct: x.pct || K.pct, endsAt: t + K.hours * HOUR });
    else if (x.stars) { s.stars += x.stars; s.starsEarned += x.stars; }
    else E.gift(s, c, x.cash, t);
    s.calls.list = s.calls.list.filter(y => y !== x);
    return x;
  }

  // Calls follow the real day, like daily goals: a time skip bought with
  // Stars doesn't bring extra ones. Developer fast-forward does.
  function shift(s, back, keep) {
    if (keep) return;
    s.calls.next = back(s.calls.next);
    for (const x of s.calls.list) { x.at = back(x.at); x.until = back(x.until); }
  }

  E.registerExtra({ update, shift });

  return { story, ringAfter, hourly, update, waiting, answer };
})();

if (typeof module !== 'undefined') module.exports = Calls;
