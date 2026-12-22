/* =====================================================================
   biz/resort.js — RULES FOR THE RESORT GROUP (a merger)
   ---------------------------------------------------------------------
   Build resorts in real places and fly holidaymakers there with your
   charter planes. Every 8 hours a new group wants one kind of holiday
   (pays double) and doesn't want another (pays half). Each place also
   has a season that follows the real calendar: Zermatt is full in
   January, Queenstown in July.
   Planes keep flying where you last sent them, so forgetting a round
   means less profit, never a loss. Numbers are in data/resort.js.

   The company stores:
     seed      makes its travellers different from another group's
     size      { placeId: 1…3 }   resorts that are open
     work      [{ id, endsAt }]   being built, or being made bigger
     planes    how many charter planes you have
     at        { placeId: planes } where they fly
     sent      the last group you sent planes for (for the daily goal)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.resort, HOUR = E.HOUR, BLOCK = K.groupHours * HOUR;

  const place = id => K.places.find(p => p.id === id);
  const kind = id => K.kinds.find(k => k.id === id);
  const sizeOf = (c, id) => c.size[id] || 0;
  const open = c => K.places.filter(p => sizeOf(c, p.id));
  const flying = (c, id) => c.at[id] || 0;
  const waiting = c => c.planes - Object.values(c.at).reduce((a, n) => a + n, 0);

  /* ---------- Travellers and seasons ---------- */

  // Which 8-hour block we're in, counted from when the group was opened.
  const block = (c, t) => Math.floor((t - c.createdAt) / BLOCK);
  const nextGroupAt = (c, t) => c.createdAt + (block(c, t) + 1) * BLOCK;
  // Same company, same block → same travellers (E.mix), so it needn't be saved.
  function group(c, t) {
    const b = block(c, t) + 1, pick = (list, n) => list[Math.floor(E.mix(c.seed, n, b) * list.length)];
    const wants = pick(K.kinds, 1);
    return { name: pick(K.groups, 3), wants: wants.id, not: pick(K.kinds.filter(k => k !== wants), 2).id };
  }
  // How busy a place is at this time of year: 1 = normal.
  function season(p, t) {
    const d = new Date(t), day = (d - new Date(d.getFullYear(), 0, 1)) / (24 * HOUR);
    return 1 + p.swing * Math.cos((day - p.peak) / 365 * 2 * Math.PI);
  }
  // Read once per group, so income is steady for the whole 8 hours.
  const seasonNow = (c, p, t) => season(p, c.createdAt + block(c, t) * BLOCK);

  /* ---------- Income ---------- */

  function perPlane(c, id, t) {                  // one planeload of this group in this place
    const p = place(id), g = group(c, t);
    return K.flown * seasonNow(c, p, t) * K.wish[p.kind === g.wants ? 'wanted' : p.kind === g.not ? 'unwanted' : 'other'];
  }
  const placeIncome = (c, id, t, n = flying(c, id)) => K.local * sizeOf(c, id) * seasonNow(c, place(id), t) + n * perPlane(c, id, t);
  const incomeOf = (c, at, t) => K.base + open(c).reduce((a, p) => a + placeIncome(c, p.id, t, at[p.id] || 0), 0);
  const income = (c, t) => incomeOf(c, c.at, t);

  /* ---------- Sending the planes ---------- */

  // The best-paying places first, each filled up.
  function bestRoutes(c, t) {
    const at = {};
    let left = c.planes;
    const pay = Object.fromEntries(open(c).map(p => [p.id, perPlane(c, p.id, t)]));
    for (const p of open(c).sort((a, b) => pay[b.id] - pay[a.id])) {
      const n = Math.min(left, sizeOf(c, p.id));
      if (n) at[p.id] = n;
      left -= n;
    }
    return at;
  }
  // How much more the best routes would earn per hour than today's.
  const gain = (c, t) => Math.max(0, incomeOf(c, bestRoutes(c, t), t) - income(c, t));
  // Once per group of travellers this counts for the daily goal.
  function counted(s, c, t) {
    if (c.sent === block(c, t)) return;
    c.sent = block(c, t);
    E.did(s, 'charter', 1, t);
  }
  const mostFor = (c, id) => Math.min(sizeOf(c, id), flying(c, id) + waiting(c));
  function send(s, c, id, n, t) {
    if (!place(id) || !Number.isInteger(n) || n < 0 || n > mostFor(c, id) || n === flying(c, id)) return false;
    if (n > flying(c, id)) counted(s, c, t);
    if (n) c.at[id] = n; else delete c.at[id];
    return true;
  }
  const callBack = c => { c.at = {}; };
  function sendBest(c, t) {                      // the manager's job
    if (gain(c, t) < 1) return false;
    c.at = bestRoutes(c, t);
    return true;
  }

  /* ---------- Growing ---------- */

  const building = (c, id) => c.work.find(w => w.id === id);
  // The next size of a place: { size, price, hours }, or null at the top.
  function step(c, id) {
    const n = sizeOf(c, id), z = K.sizes[n];
    return z ? { size: n + 1, price: E.up(c, (n ? Math.max(K.leastPrice, place(id).price) : place(id).price) * z.price), hours: z.hours } : null;
  }
  // Why you can't build here now (null = you can).
  function blocker(s, c, id) {
    if (building(c, id)) return 'busy';
    const x = step(c, id);
    if (!x) return 'done';
    if (c.work.length >= K.teams) return 'teams';
    return s.cash < x.price ? 'cash' : null;
  }
  function build(s, c, id, now) {
    if (!place(id) || blocker(s, c, id)) return false;
    const x = step(c, id);
    s.cash -= x.price;
    c.invested += x.price;
    c.work.push({ id, endsAt: now + E.quick(s, x.hours) * HOUR });
    return true;
  }
  // The cheapest place to open or make bigger (for the manager).
  const nextStep = c => K.places.filter(p => step(c, p.id) && !building(c, p.id))
    .map(p => ({ id: p.id, ...step(c, p.id) })).sort((a, b) => a.price - b.price)[0] || null;

  const rooms = c => open(c).reduce((a, p) => a + sizeOf(c, p.id), 0);       // planeloads all resorts can take
  const planePrice = c => K.planePrices[c.planes - K.startPlanes] ?? null;   // null = you have them all
  function buyPlane(s, c) {
    const price = planePrice(c);
    if (price === null || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    c.planes++;
    return true;
  }

  E.register('resort', {
    create: () => ({
      price: K.price, baseName: 'Resort group',
      fields: { seed: Math.floor(Math.random() * 1e9), size: { [K.places[0].id]: 1 }, work: [], planes: K.startPlanes, at: { [K.places[0].id]: 1 }, sent: -1 },
    }),
    incomePerHr: income,                         // steady inside one 8-hour block
    nextEvent: (c, t) => Math.min(nextGroupAt(c, t), ...c.work.map(w => w.endsAt)),
    applyEvents(c, t, report, earn, s) {
      for (const w of c.work.filter(x => x.endsAt <= t)) {
        const p = place(w.id), n = sizeOf(c, w.id) + 1;
        c.size[w.id] = n;
        if (n === 1) E.note(s, w.endsAt, { k: 'resort', id: w.id, name: c.name });
        report.events.push({ uid: c.uid, icon: kind(p.kind).icon, text: n === 1 ? `Your resort in ${p.name} is open` : `${p.name} is bigger now`, sub: `Room for ${n} planeload${n > 1 ? 's' : ''} of guests` });
      }
      c.work = c.work.filter(x => x.endsAt > t);
    },
    value: c => c.invested,
    timers: c => c.work.map(w => ({ key: w.id, label: `${place(w.id).name}: ${K.sizes[sizeOf(c, w.id)].name.toLowerCase()} resort`, endsAt: w.endsAt, set: t => { w.endsAt = t; } })),
    shift(c, back) { for (const w of c.work) w.endsAt = back(w.endsAt); },   // the rest counts from createdAt

    // Extra helpers the screens, managers and goals use:
    place, kind, sizeOf, open, flying, waiting, block, nextGroupAt, group, season, seasonNow, perPlane, placeIncome, bestRoutes, gain,
    mostFor, send, callBack, sendBest, building, step, blocker, build, nextStep, rooms, planePrice, buyPlane,
  });
})();
