/* =====================================================================
   biz/robots.js — RULES FOR THE ROBOT MAKER (a merger)
   ---------------------------------------------------------------------
   Production lines build 5 kinds of robot, day and night. They wait in
   a store that holds a day of work of each kind. Every 8 hours the
   prices change: sell a kind when it's dear, or put cheap robots to work
   in your other companies (js/teams.js). Servicing robots pays a steady
   income on top. Numbers are in data/robots.js.

   Robots are counted in dollars at the usual price. The company stores:
     seed    makes its prices different from another company's
     lines   { kind: number of finished lines }
     stock   { kind: { n, at } }   n robots at the moment `at`; since
             then more were built (worked out by stockOf, never saved)
     work    [{ id, endsAt }]      lines being built
     sales   all-time money from selling robots
     told    { kind: true }        "this store is full" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.robots, HOUR = E.HOUR, ROUND = K.priceHours * HOUR;
  const TINY = 1000;             // $1,000 is a rounding error next to billions
  const T = () => (typeof Teams !== 'undefined' ? Teams : require('../teams.js'));

  const kind = id => K.kinds.find(k => k.id === id);
  const lines = (c, id) => c.lines[id] || 0;
  const mine = c => K.kinds.filter(k => lines(c, k.id));

  /* ---------- Prices ---------- */

  const round = (c, t) => Math.floor((t - c.createdAt) / ROUND);
  const nextPricesAt = (c, t) => c.createdAt + (round(c, t) + 1) * ROUND;
  // 1 = the usual price, 1.3 = 30% more.
  const priceOf = (c, id, t) => 1 + kind(id).swing * (2 * E.mix(c.seed, round(c, t) + 1, K.kinds.indexOf(kind(id)) + 1) - 1);

  /* ---------- Building and storing ---------- */

  const rate = (c, id) => lines(c, id) * kind(id).perLine;                 // per hour
  const room = (c, id) => rate(c, id) * K.storeHours;
  function stockOf(c, id, t) {
    const x = c.stock[id];
    return x ? Math.min(room(c, id), x.n + rate(c, id) * Math.max(0, t - x.at) / HOUR) : 0;
  }
  // When the store of this kind is full (Infinity = it is already).
  function fullAt(c, id, t) {
    const left = room(c, id) - stockOf(c, id, t);
    return left > TINY ? t + left / rate(c, id) * HOUR : Infinity;
  }
  const isFull = (c, id, t) => lines(c, id) > 0 && room(c, id) - stockOf(c, id, t) <= TINY;
  function setStock(c, id, n, t) { c.stock[id] = { n, at: t }; c.told[id] = false; }

  // What the whole company makes per hour at the usual prices.
  const average = c => mine(c).reduce((a, k) => a + rate(c, k.id), K.base);
  // What selling a kind brings in right now, before boosts and tax.
  const worth = (c, id, t) => stockOf(c, id, t) * priceOf(c, id, t);

  function sell(s, c, id, t, report = null) {
    const amount = kind(id) ? worth(c, id, t) : 0;
    if (amount < 1) return 0;
    setStock(c, id, 0, t);
    c.sales += amount;
    E.earnLump(s, c, amount, t, report);
    return amount;
  }

  /* ---------- Robot teams ---------- */

  const canStaff = (c, id, t) => stockOf(c, id, t) >= K.team.worth - TINY;
  // The cheapest kind there is enough of: the smartest one to put to work.
  const spare = (c, t) => mine(c).filter(k => canStaff(c, k.id, t)).sort((a, b) => priceOf(c, a.id, t) - priceOf(c, b.id, t))[0] || null;
  function staff(s, c, id, to, t) {
    if (!kind(id) || !canStaff(c, id, t) || !T().add(s, to, t)) return false;
    setStock(c, id, Math.max(0, stockOf(c, id, t) - K.team.worth), t);
    E.did(s, 'robots', 1, t);
    return true;
  }

  /* The manager's job: replace worn-out teams, then sell what is dearer
     than usual, or would overflow before the prices change again. */
  function manage(s, c, t, report) {
    const did = { teams: 0, sold: 0 };
    for (const to of T().wornIn(s, t)) {
      while (T().worn(to, t)) { const k = spare(c, t); if (!k || !staff(s, c, k.id, to, t)) break; did.teams++; }
    }
    const waiting = T().wornIn(s, t).some(to => !T().blocker(s, to, t));     // robots needed first
    for (const k of mine(c)) {
      const full = isFull(c, k.id, t), soon = full || fullAt(c, k.id, t) < nextPricesAt(c, t);
      if ((waiting ? full : soon || priceOf(c, k.id, t) > 1) && stockOf(c, k.id, t) >= rate(c, k.id) && sell(s, c, k.id, t, report)) did.sold++;
    }
    return did;
  }

  /* ---------- Production lines ---------- */

  const coming = (c, id) => c.work.filter(w => w.id === id).length;
  const linePrice = (c, id) => { const x = K.linePrice[lines(c, id) + coming(c, id)]; return x ? E.up(c, x * kind(id).perLine) : null; };
  function buildBlocker(s, c, id) {
    if (!kind(id)) return 'none';
    if (linePrice(c, id) === null) return 'max';
    if (c.work.length >= K.builders) return 'busy';
    return s.cash < linePrice(c, id) ? 'cash' : '';
  }
  function build(s, c, id, now) {
    if (buildBlocker(s, c, id)) return false;
    const price = linePrice(c, id);
    s.cash -= price;
    c.invested += price;
    c.work.push({ id, endsAt: now + E.quick(s, K.lineHours) * HOUR });
    return true;
  }
  // What the manager builds next: the line that pays back fastest (the
  // price in hours is all that counts), the cheapest one between equals.
  const nextLine = c => K.kinds.filter(k => linePrice(c, k.id) !== null)
    .sort((a, b) => linePrice(c, a.id) / a.perLine - linePrice(c, b.id) / b.perLine || a.perLine - b.perLine)[0] || null;

  E.register('robots', {
    create: (typeId, variantId, now) => ({
      price: K.price, baseName: 'Robot maker',
      fields: { seed: Math.floor(Math.random() * 1e9), lines: { [K.start]: 1 }, stock: { [K.start]: { n: 0, at: now || 0 } }, work: [], sales: 0, told: {} },
    }),
    incomePerHr: () => K.base,
    lumpTaxRate: K.lumpTaxRate,
    nextEvent: (c, t) => Math.min(nextPricesAt(c, t), ...c.work.filter(w => w.endsAt > t).map(w => w.endsAt), ...mine(c).map(k => fullAt(c, k.id, t))),
    applyEvents(c, t, report, earn, s) {
      const done = c.work.filter(w => w.endsAt <= t);
      if (done.length) {
        c.work = c.work.filter(w => !done.includes(w));
        for (const { id } of done) {
          if (!lines(c, id)) E.note(s, t, { k: 'robot', name: c.name, robot: id });
          setStock(c, id, stockOf(c, id, t), t);        // count up to now at the old speed
          c.lines[id] = lines(c, id) + 1;
        }
        report.events.push({ job: 'big', uid: c.uid, icon: 'robot', text: `${c.name}: ${done.length === 1 ? 'a new line' : `${done.length} new lines`}`, sub: [...new Set(done.map(w => kind(w.id).name))].join(', ') });
      }
      const full = mine(c).filter(k => !c.told[k.id] && isFull(c, k.id, t));
      if (full.length) {
        for (const k of full) c.told[k.id] = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'robot', text: `${c.name}: the store is full`, sub: full.map(k => k.name).join(', ') });
      }
      // Teams that wore out just now. Only the first Robot maker says so.
      if (s.companies.find(x => x.type === 'robots') !== c) return;
      const gone = s.companies.filter(x => (x.bots || []).includes(t));
      if (gone.length) report.events.push({ job: 'routine', uid: c.uid, icon: 'robot', text: 'Robot teams wore out', sub: `In ${gone.map(x => x.name).join(', ')}` });
    },
    value: c => c.invested,
    timers: c => c.work.map((w, i) => ({ key: `robot-${w.id}-${i}`, label: `Line for ${kind(w.id).name.toLowerCase()}`, rate: 'part', endsAt: w.endsAt, set: t => { w.endsAt = t; } })),
    shift(c, back) {                                    // prices count from createdAt
      for (const w of c.work) w.endsAt = back(w.endsAt);
      for (const id in c.stock) c.stock[id].at = back(c.stock[id].at);
    },

    // Extra helpers the screens, managers and goals use:
    kind, lines, mine, round, nextPricesAt, priceOf, rate, room, stockOf, fullAt, isFull, average, worth, sell, canStaff, spare, staff, manage,
    coming, linePrice, buildBlocker, build, nextLine,
  });
})();
