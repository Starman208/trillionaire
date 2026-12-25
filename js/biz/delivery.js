/* =====================================================================
   biz/delivery.js — RULES FOR THE DELIVERY GIANT (a merger)
   ---------------------------------------------------------------------
   Build warehouses in 12 places around the world, and promise shoppers
   in each place 3-day, next-day or same-day delivery. Faster pays more
   but needs more warehouses. Orders change every 12 hours: when it's
   busy, the same promise needs more warehouses. A broken promise pays
   less than the slowest one. With one warehouse 3-day always works.
   December is busier and pays better. Numbers are in data/delivery.js.

   The company stores:
     seed     makes its orders different from another company's
     houses   { place: number of finished warehouses }
     promise  { place: 0, 1 or 2 }  3-day, next-day, same-day
     work     [{ id, endsAt }]      warehouses being built
     set      the last round you changed a promise (for the daily goal)
     told     "a promise is wrong" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.delivery, HOUR = E.HOUR, ROUND = K.roundHours * HOUR;

  const place = id => K.places.find(p => p.id === id);
  const houses = (c, id) => c.houses[id] || 0;
  const promised = (c, id) => c.promise[id] || 0;
  const mine = c => K.places.filter(p => houses(c, p.id));

  /* ---------- Orders ---------- */

  const round = (c, t) => Math.floor((t - c.createdAt) / ROUND);
  const nextRoundAt = (c, t) => c.createdAt + (round(c, t) + 1) * ROUND;
  // Looked at when a round starts, so nothing changes in the middle of one.
  const isDecember = (c, t) => new Date(c.createdAt + round(c, t) * ROUND).getMonth() === 11;
  const orders = (c, id, t) => K.orders[Math.floor(E.mix(c.seed, round(c, t) + 1, K.places.indexOf(place(id)) + 1) * K.orders.length)];

  // Warehouses needed for promise n when there are `mult` times the usual orders.
  // (The tiny bit less keeps rounding errors from asking for one too many.)
  const needAt = (n, mult) => (n ? Math.ceil(K.promises[n].need * mult - 1e-9) : 1);
  const need = (c, id, n, t) => needAt(n, orders(c, id, t).mult * (isDecember(c, t) ? K.december.orders : 1));
  const keeps = (c, id, n, t) => houses(c, id) >= need(c, id, n, t);
  // The fastest promise `have` warehouses can keep.
  const fastest = (have, mult) => [2, 1, 0].find(n => have >= needAt(n, mult)) || 0;
  const best = (c, id, t) => [2, 1, 0].find(n => keeps(c, id, n, t)) || 0;

  /* ---------- Income ---------- */

  // What a place earns per hour with promise n (yours, if you leave it out).
  function earns(c, id, t, n = promised(c, id)) {
    if (!houses(c, id)) return 0;
    const dec = isDecember(c, t) ? K.december.orders * K.december.pay : 1;
    return K.perSize * place(id).size * orders(c, id, t).mult * dec * (keeps(c, id, n, t) ? K.promises[n].pay : K.broken);
  }
  const income = (c, t) => mine(c).reduce((a, p) => a + earns(c, p.id, t), K.base);
  const bestIncome = (c, t) => mine(c).reduce((a, p) => a + earns(c, p.id, t, best(c, p.id, t)), K.base);
  const kept = (c, t) => income(c, t) / bestIncome(c, t);

  function setPromise(s, c, id, n, t) {
    if (!houses(c, id) || !K.promises[n] || n === promised(c, id)) return false;
    c.promise[id] = n;
    c.told = false;
    if (c.set !== round(c, t)) { c.set = round(c, t); E.did(s, 'promise', 1, t); }
    return true;
  }
  // The manager's job. Returns how many promises changed.
  function setBest(c, t) {
    let n = 0;
    for (const p of mine(c)) { const b = best(c, p.id, t); if (b !== promised(c, p.id)) { c.promise[p.id] = b; n++; } }
    if (n) c.told = false;
    return n;
  }

  /* ---------- Warehouses ---------- */

  const coming = (c, id) => c.work.filter(w => w.id === id).length;
  const priceOf = (id, c) => E.up(c, place(id).size * K.warehouse);
  function buildBlocker(s, c, id) {
    if (!place(id)) return 'none';
    if (houses(c, id) + coming(c, id) >= K.most) return 'max';
    if (c.work.length >= K.teams) return 'teams';
    return s.cash < priceOf(id, c) ? 'cash' : '';
  }
  function build(s, c, id, now) {
    if (buildBlocker(s, c, id)) return false;
    s.cash -= priceOf(id, c);
    c.invested += priceOf(id, c);
    c.work.push({ id, endsAt: now + E.quick(s, K.hours) * HOUR });
    return true;
  }
  // Average pay with `have` warehouses, over quiet, usual, busy and rush.
  const average = have => (have ? K.orders.reduce((a, o) => a + o.mult * K.promises[fastest(have, o.mult)].pay, 0) / K.orders.length : 0);
  // What the manager builds next: where one more adds most for its price.
  // Price and income both grow with the size, so only the number counts;
  // between equal ones the bigger place wins.
  function nextPlace(c) {
    let pick = null;
    for (const p of K.places) {
      const have = houses(c, p.id) + coming(c, p.id);
      if (have >= K.most) continue;
      const more = average(have + 1) - average(have);
      if (!pick || more > pick.more + 1e-9 || (more > pick.more - 1e-9 && p.size > pick.p.size)) pick = { p, more };
    }
    return pick && pick.p;
  }

  E.register('delivery', {
    create: () => ({
      price: K.price, baseName: 'Delivery giant',
      fields: { seed: Math.floor(Math.random() * 1e9), houses: { [K.start]: 1 }, promise: {}, work: [], set: -1, told: false },
    }),
    incomePerHr: income,                             // steady inside one round
    nextEvent: (c, t) => Math.min(nextRoundAt(c, t), ...c.work.filter(w => w.endsAt > t).map(w => w.endsAt)),
    applyEvents(c, t, report, earn, s) {
      const done = c.work.filter(w => w.endsAt <= t);
      if (done.length) {
        c.work = c.work.filter(w => !done.includes(w));
        for (const { id } of done) {
          if (!houses(c, id)) E.note(s, t, { k: 'depot', name: c.name, place: id });
          c.houses[id] = houses(c, id) + 1;
        }
        const names = [...new Set(done.map(w => place(w.id).name))].join(', ');
        report.events.push({ job: 'big', uid: c.uid, icon: 'box', text: `${c.name}: ${done.length === 1 ? 'a new warehouse' : `${done.length} new warehouses`}`, sub: names });
      }
      if (!c.told && kept(c, t) < K.todoAt) {
        c.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'box', text: `${c.name}: your promises need a look`, sub: 'Some are broken, or could be faster' });
      }
    },
    value: c => c.invested,
    timers: c => c.work.map((w, i) => ({ key: `depot-${w.id}-${i}`, label: `Warehouse in ${place(w.id).name}`, rate: 'part', endsAt: w.endsAt, set: t => { w.endsAt = t; } })),
    shift(c, back) { for (const w of c.work) w.endsAt = back(w.endsAt); },   // rounds count from createdAt

    // Extra helpers the screens, managers and goals use:
    place, houses, promised, mine, round, nextRoundAt, isDecember, orders, need, keeps, best, earns, bestIncome, kept,
    setPromise, setBest, coming, priceOf, buildBlocker, build, average, nextPlace,
  });
})();
