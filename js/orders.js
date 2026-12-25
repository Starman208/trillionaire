/* =====================================================================
   orders.js — RULES FOR BIG ORDERS
   ---------------------------------------------------------------------
   About every 2 days a customer asks for something that takes 2 or 3 of
   your companies together. You have 48 hours to send them all. A company
   you send works on it for 6 hours and earns 25% less meanwhile. The
   customer pays when the last one is sent. Ignoring an order costs
   nothing. Stories and numbers: js/data/orders.js.
   Saved in s.orders:
     next   when the next order comes (0 = you own too few companies yet)
     n      orders so far (makes each one's dice rolls different)
     done   orders completed
     now    the open order, or null: { n, id, at, until, cash, cost,
            team: [{ uid, sent }] }   cost = what the work has cost so far
     last   the last few stories, so they don't repeat too soon
   A company at work stores  orderEnds  (when it is finished).
   Economy.boostFor asks slow() below. The screen: js/screens/orders.js.
   ===================================================================== */

const Orders = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.orders, HOUR = E.HOUR;

  const story = id => K.stories.find(x => x.id === id);
  const roll = (s, n, k) => E.mix(s.sharesSeed, 8800 + k, n);

  /* ---------- Companies at work ---------- */
  const busy = (c, t) => (c.orderEnds || 0) > t;
  const slow = (c, t) => (busy(c, t) ? 1 - K.slow : 1);
  // Income changes the moment the work is finished.
  const nextEvent = (s, t) => Math.min(Infinity, ...s.companies.map(c => c.orderEnds || 0).filter(x => x > t));

  /* ---------- Money ---------- */
  // How long the work takes: half as long with the Robotaxi company's perk.
  const workHours = s => K.workHours * (E.perk(s, 'robotaxi').orderTime || 1);
  // One company's income per hour (an average for the ones that only sell).
  const hourly = (s, c, t) => Calls.hourly(s, c, t);
  const empire = (s, t) => s.companies.reduce((a, c) => a + hourly(s, c, t), 0) + E.portfolioIncome(s, t);
  // What sending this company costs you: 25% of 6 hours.
  const workCost = (s, c, t) => hourly(s, c, t) * K.slow * workHours(s);
  // What the order pays. Set when it came in, but if your companies grew a
  // lot since then, it still pays at least twice what the work costs.
  function pay(s, x, t) {
    const toCome = x.team.filter(m => !m.sent).reduce((a, m) => a + workCost(s, E.byUid(s, m.uid), t), 0);
    return Math.max(x.cash, Math.round(K.atLeast * (x.cost + toCome)));
  }

  /* ---------- New orders ---------- */

  // Picks a story and the companies for it. null = nobody can work now.
  function pick(s, n, t) {
    const able = s.companies.filter(c => hourly(s, c, t) >= 1);
    if (able.length < 2) return null;
    const fits = K.stories.filter(x => x.needs && x.needs.every(ty => able.some(c => c.type === ty)) && !s.orders.last.includes(x.id));
    const any = K.stories.filter(x => !x.needs), fresh = any.filter(x => !s.orders.last.includes(x.id));
    const from = fits.length && roll(s, n, 1) >= K.anyChance ? fits : fresh.length ? fresh : any;
    const x = from[Math.floor(roll(s, n, 2) * from.length)];
    const team = [], take = list => { const c = list[Math.floor(roll(s, n, 10 + team.length) * list.length)]; team.push(c); };
    if (x.needs) for (const ty of x.needs) take(able.filter(c => c.type === ty));
    else {
      const size = Math.min(able.length, 2 + Math.floor(roll(s, n, 3) * 2));
      while (team.length < size) take(able.filter(c => !team.includes(c)));
    }
    return { id: x.id, team: team.map(c => ({ uid: c.uid, sent: false })) };
  }

  // An order comes in at time `at` (looked at now, at t).
  function arrive(s, at, t) {
    const st = s.orders, n = ++st.n, until = at + K.waitHours * HOUR;
    if (until <= t || s.companies.length < K.minCompanies) return;
    const x = pick(s, n, t);
    if (!x) return;
    st.last = [...st.last, x.id].slice(-4);
    st.now = { n, ...x, at, until, cash: Math.round(empire(s, t) * K.payHours), cost: 0 };
  }

  // Called all the time: new orders come in, old ones go.
  function update(s, t) {
    const st = s.orders, x = st.now;
    // Too late, or a company it still needs is gone (closed or merged).
    if (x && (x.until <= t || x.team.some(m => !m.sent && !E.byUid(s, m.uid)))) st.now = null;
    for (const c of s.companies) if (c.orderEnds && c.orderEnds <= t) delete c.orderEnds;
    if (!st.next) {
      if (s.companies.length < K.minCompanies) return;
      st.next = t + K.firstHours * HOUR;
    }
    while (st.next <= t) {
      const at = st.next, [a, b] = K.every;
      arrive(s, at, t);
      st.next = at + (a + roll(s, st.n, 4) * (b - a)) * HOUR;
    }
  }

  // The open order, or null.
  function open(s, t) {
    const x = s.orders.now;
    return x && x.until > t && x.team.every(m => m.sent || E.byUid(s, m.uid)) ? x : null;
  }

  /* ---------- What you can do ---------- */

  // Why can't this company be sent? '' = it can.
  function blocker(s, uid, t) {
    const x = open(s, t), m = x && x.team.find(y => y.uid === uid);
    if (!m) return 'gone';
    if (m.sent) return 'sent';
    const c = E.byUid(s, uid);
    return E.isFrozen(c, t) ? 'tax' : busy(c, t) ? 'busy' : '';
  }
  // Sends one company. Returns null, or { paid } (0 = others are still needed).
  function send(s, uid, t) {
    if (blocker(s, uid, t)) return null;
    const x = open(s, t), c = E.byUid(s, uid), cash = pay(s, x, t);
    x.cost += workCost(s, c, t);
    c.orderEnds = t + workHours(s) * HOUR;
    x.team.find(m => m.uid === uid).sent = true;
    if (x.team.some(m => !m.sent)) return { paid: 0 };
    // That was the last one: the customer pays. It's a prize, not a
    // company's income, so there's no tax and nobody's average changes.
    s.cash += cash;
    s.prizes = (s.prizes || 0) + cash;
    s.orders.done++;
    s.orders.now = null;
    E.deal(s, `Big order: ${story(x.id).title}`, cash);
    return { paid: cash };
  }
  // "No thanks". Only before you have sent anyone.
  function decline(s, t) {
    const x = open(s, t);
    if (!x || x.team.some(m => m.sent)) return false;
    s.orders.now = null;
    return true;
  }

  // Orders follow the real day, like phone calls: a time skip bought with
  // Stars doesn't bring extra ones. But the work does get done sooner.
  function shift(s, back, keep) {
    for (const c of s.companies) if (c.orderEnds) c.orderEnds = back(c.orderEnds);
    if (keep) return;
    const st = s.orders;
    st.next = back(st.next);
    if (st.now) { st.now.at = back(st.now.at); st.now.until = back(st.now.until); }
  }

  E.registerOrders({ slow, nextEvent });
  E.registerExtra({ update, shift });

  return { story, busy, slow, workHours, empire, workCost, pay, update, open, blocker, send, decline };
})();

if (typeof module !== 'undefined') module.exports = Orders;
