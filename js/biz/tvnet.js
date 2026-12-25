/* =====================================================================
   biz/tvnet.js — RULES FOR THE TV NETWORK
   ---------------------------------------------------------------------
   Every channel has three slots: morning, evening and night. Put a show
   in each. What a slot earns per hour:
     channel × slot × how well the kind fits × flop/ordinary/hit × how
     fresh it is × less if another channel has the same kind there
   A new show is a gamble: you see how it does once it airs. Shows go
   stale in 8 days; a new season is half the price and makes it fresh,
   but sometimes a bit worse. While one is being made, the old one stays
   on air. Numbers are in data/tvnet.js.

   The company stores:
     seed       decides the luck, together with a show's id and season
     nextId     number for the next show
     showSpent  paid for shows and seasons
     channels   [{ id, slots: [{ show, next }, …3] }]
                show  { id, kind, name, rating, season, at, told } or null
                next  the show or season being made, with `until`, or null
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.tvnet, HOUR = E.HOUR, F = K.fresh, OLD = F.days * 24 * HOUR;

  const kind = id => K.kinds.find(x => x.id === id);
  const rating = id => K.ratings.find(x => x.id === id);
  const channel = id => K.channels.find(x => x.id === id);
  // Every slot you have: [{ ch, i, x }]  (channel, slot number, the slot)
  const all = c => c.channels.flatMap(ch => ch.slots.map((x, i) => ({ ch, i, x })));
  const find = (c, chId, i) => { const ch = c.channels.find(y => y.id === chId); return (ch && ch.slots[i]) || null; };

  /* ---------- Income ---------- */

  const fresh = (show, t) => 1 - (1 - F.low) * Math.min(1, Math.max(0, t - show.at) / OLD);
  const reaches = (show, level) => show.at + (1 - level) / (1 - F.low) * OLD;
  const isStale = (show, t) => fresh(show, t) <= F.stale + 1e-9;
  // What the slot would earn with an ordinary, new show that fits.
  const slotBase = (chId, i) => channel(chId).income * K.slots[i].part;
  // Less when other channels show the same kind at the same time.
  function sharing(c, chId, i, kindId) {
    const n = c.channels.filter(ch => ch.id !== chId && ch.slots[i].show && ch.slots[i].show.kind === kindId).length;
    return Math.max(0, 1 - K.same * n);
  }
  // A slot's income without freshness (that part changes all the time).
  const steady = (c, chId, i, show) => slotBase(chId, i) * kind(show.kind).fit[i] * rating(show.rating).mult * sharing(c, chId, i, show.kind);
  const slotIncome = (c, chId, i, t) => { const { show } = find(c, chId, i); return show ? steady(c, chId, i, show) * fresh(show, t) : 0; };
  const income = (c, t) => all(c).reduce((a, { ch, i }) => a + slotIncome(c, ch.id, i, t), 0);

  /* ---------- Making shows ---------- */

  const cleanName = name => String(name || '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, K.nameMax);
  // A ready-made name that isn't in use yet.
  function suggestName(c, kindId) {
    const names = kind(kindId).names, used = all(c).flatMap(({ x }) => [x.show, x.next]).filter(Boolean).map(y => y.name);
    const from = Math.floor(E.mix(c.seed, c.nextId, 3) * names.length);
    const list = names.map((n, i) => names[(from + i) % names.length]);
    return list.find(n => !used.includes(n)) || list[0];
  }
  const showCost = (chId, i) => slotBase(chId, i) * K.costHours;
  const seasonCost = (chId, i) => showCost(chId, i) * K.season.part;

  // The luck is fixed by the show's number, so reloading can't change it.
  function luck(c, id) {
    let x = E.mix(c.seed, id, 1);
    for (const r of K.ratings) { if (x < r.chance) return r.id; x -= r.chance; }
    return 'ok';
  }
  function start(s, c, x, next, cost, now) {
    s.cash -= cost;
    c.showSpent += cost;
    x.next = { ...next, until: now + E.quick(s, K.makeHours) * HOUR };
    E.did(s, 'show', 1, now);                    // for the daily goals
    return true;
  }
  function make(s, c, chId, i, kindId, name, now) {
    const x = find(c, chId, i), cost = x && showCost(chId, i);
    if (!x || x.next || !kind(kindId) || s.cash < cost) return false;
    const label = cleanName(name) || suggestName(c, kindId), id = c.nextId++;
    return start(s, c, x, { id, kind: kindId, name: label, rating: luck(c, id), season: 1 }, cost, now);
  }
  function renewBlocker(s, c, chId, i, t) {
    const x = find(c, chId, i);
    if (!x || !x.show) return 'none';
    if (x.next) return 'busy';
    if (fresh(x.show, t) > F.below) return 'new';
    return s.cash < seasonCost(chId, i) ? 'cash' : '';
  }
  function renew(s, c, chId, i, now) {
    if (renewBlocker(s, c, chId, i, now)) return false;
    const x = find(c, chId, i), { id, kind: k, name, rating: r, season } = x.show;
    const at = K.ratings.findIndex(y => y.id === r), drops = E.mix(c.seed, id, season + 1) < K.season.drop;
    return start(s, c, x, { id, kind: k, name, rating: K.ratings[Math.max(0, at - (drops ? 1 : 0))].id, season: season + 1 }, seasonCost(chId, i), now);
  }

  const nextChannel = c => E.upOf(c, K.channels[c.channels.length]);
  function buyChannel(s, c, now) {
    const ch = nextChannel(c);
    if (!ch || s.cash < ch.price) return false;
    s.cash -= ch.price;
    c.invested += ch.price;
    c.channels.push({ id: ch.id, slots: K.slots.map(() => ({ show: null, next: null })) });
    E.note(s, now, { k: 'channel', name: c.name, ch: ch.id });
    return true;
  }

  // The kind that would earn most in a slot, counting shows on their way.
  function bestKind(c, chId, i) {
    const score = k => k.fit[i] * Math.max(0, 1 - K.same * c.channels.filter(ch => ch.id !== chId && (ch.slots[i].next || ch.slots[i].show || {}).kind === k.id).length);
    return K.kinds.reduce((a, k) => (score(k) > score(a) ? k : a)).id;
  }
  // Slots that need you: { empty, flops, stale } (nothing being made there).
  function advice(c, t) {
    const free = all(c).filter(({ x }) => !x.next);
    const shows = free.filter(({ x }) => x.show), flops = shows.filter(({ x }) => x.show.rating === 'flop');
    return { empty: free.filter(({ x }) => !x.show), flops, stale: shows.filter(y => !flops.includes(y) && isStale(y.x.show, t)) };
  }

  E.register('tvnet', {
    create: (type, variant, now) => ({
      price: K.price, baseName: 'TV network',
      fields: {
        seed: Math.floor(Math.random() * 1e9), nextId: 4, showSpent: 0,
        channels: [{ id: 'local', slots: K.startShows.map((k, i) => ({ next: null, show: { id: i + 1, kind: k, name: kind(k).names[0], rating: 'ok', season: 1, at: now, told: false } })) }],
      },
    }),
    incomePerHr: income,
    // Freshness falls in a straight line: a stretch earns the average of its
    // start and end. nextEvent stops wherever the line bends.
    incomeBetween: (c, t0, t1) => (t1 - t0) / HOUR * all(c).reduce((a, { ch, i, x }) =>
      a + (x.show ? steady(c, ch.id, i, x.show) * (fresh(x.show, t0) + fresh(x.show, t1)) / 2 : 0), 0),
    nextEvent(c, t) {
      let n = Infinity;
      const at = x => { if (x > t && x < n) n = x; };
      for (const { x } of all(c)) {
        if (x.next) at(x.next.until);
        if (x.show) { at(Math.ceil(reaches(x.show, F.stale))); at(reaches(x.show, F.low)); }
      }
      return n;
    },
    applyEvents(c, t, report) {
      for (const { x } of all(c)) {
        if (x.next && x.next.until <= t) {
          const { until, ...show } = x.next, r = rating(show.rating);
          x.show = { ...show, at: until, told: false };
          x.next = null;
          report.events.push({ job: 'routine', uid: c.uid, icon: 'tv', text: `${show.name}${show.season > 1 ? `, season ${show.season},` : ''} is on air`,
            sub: `${c.name}. ${show.rating === 'hit' ? 'It is a hit!' : show.rating === 'flop' ? 'It is a flop' : 'Viewers like it well enough'}`, rating: r.id });
        }
        if (x.show && !x.show.told && isStale(x.show, t)) {
          x.show.told = true;
          if (!x.next) report.events.push({ job: 'routine', uid: c.uid, icon: 'tv', text: `${x.show.name} is getting stale`, sub: `${c.name}. Order a new season or another show` });
        }
      }
    },
    value: c => c.invested,
    putIn: c => c.showSpent,
    timers: c => all(c).filter(({ x }) => x.next).map(({ ch, i, x }) => ({ key: `show-${ch.id}-${i}`, label: x.next.name, rate: 'small', endsAt: x.next.until, set: t => { x.next.until = t; } })),
    shift(c, back) {
      for (const { x } of all(c)) {
        if (x.show) x.show.at = back(x.show.at);
        if (x.next) x.next.until = back(x.next.until);
      }
    },

    // Extra helpers the screens, managers and goals use:
    kind, rating, channel, all, find, fresh, isStale, slotBase, sharing, slotIncome, cleanName, suggestName, showCost, seasonCost,
    make, renewBlocker, renew, nextChannel, buyChannel, bestKind, advice,
  });
})();
