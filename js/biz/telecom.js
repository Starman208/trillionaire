/* =====================================================================
   biz/telecom.js — RULES FOR THE TELECOM COMPANY
   ---------------------------------------------------------------------
   A map of 8×8 squares: cities, towns, countryside and sea. Towers send
   a signal; a square pays by how many people live there and the best
   signal it gets.
     4G reaches the 8 squares around a tower, 5G only the 4 next to it,
     6G only its own square. Each pays much more than the one before.
     A newer tower also sends the older signals.
   Every 12 hours three squares get busy: send your mobile masts there
   for +5% income each. Numbers are in data/telecom.js.

   Squares are numbered 0…63, row by row. The company stores:
     seed      draws the map and picks the busy squares
     licence   the newest signal you may build (4, 5 or 6)
     towers    { square: { g, next, until } }
                 g      signal it sends now (0 = first being built)
                 next   signal being built, ready at `until` (0 = none)
     sentAt    the 12-hour block the masts were last sent in (−1 = never)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.telecom, HOUR = E.HOUR, N = K.size, BLOCK = K.busyHours * HOUR;
  const SQUARES = Array.from({ length: N * N }, (_, i) => i);
  const signal = g => K.signals.find(x => x.g === g);

  /* ---------- The map ---------- */

  // The squares a signal reaches from each square: AREA[4][i] = [i, …].
  const around = (i, reach) => SQUARES.filter(j => {
    const dx = Math.abs(i % N - j % N), dy = Math.abs(Math.floor(i / N) - Math.floor(j / N));
    return reach === 'round' ? dx <= 1 && dy <= 1 : reach === 'cross' ? dx + dy <= 1 : i === j;
  });
  const AREA = Object.fromEntries(K.signals.map(x => [x.g, SQUARES.map(i => around(i, x.reach))]));

  /* Draws the map for a seed (always the same one): 'sea', 'country',
     'town' or 'city' for every square. Remembered, because it's asked for
     many times a second. */
  const maps = {};
  function mapOf(seed) {
    if (maps[seed]) return maps[seed];
    const land = SQUARES.map(() => 'country'), side = Math.floor(E.mix(seed, 1, 1) * 4);
    // The sea: one or two squares deep along one side.
    for (let k = 0; k < N; k++) {
      const deep = 1 + (E.mix(seed, 2, k + 1) < 0.35 ? 1 : 0);
      for (let d = 0; d < deep; d++) {
        const [x, y] = [[k, d], [N - 1 - d, k], [k, N - 1 - d], [d, k]][side];
        land[y * N + x] = 'sea';
      }
    }
    // All land squares in a random order; cities may not touch each other.
    const order = SQUARES.filter(i => land[i] === 'country').sort((a, b) => E.mix(seed, 3, a + 1) - E.mix(seed, 3, b + 1));
    let left = K.cities;
    for (const i of order) if (left && !AREA[4][i].some(j => land[j] === 'city')) { land[i] = 'city'; left--; }
    // Towns: half of them beside a city, the others anywhere.
    left = K.towns;
    const near = order.filter(i => AREA[5][i].some(j => land[j] === 'city'));
    for (const i of [...near.slice(0, K.towns / 2 + 5), ...order]) if (left && land[i] === 'country') { land[i] = 'town'; left--; }
    return (maps[seed] = land);
  }
  const totals = {};
  const total = seed => totals[seed] || (totals[seed] = mapOf(seed).reduce((a, x) => a + K.people[x], 0));
  // Income of a square per hour with a full 6G signal.
  const worth = (c, i) => K.fullIncome * K.people[mapOf(c.seed)[i]] / total(c.seed);

  /* ---------- Signals and income ---------- */

  // The best signal in every square: 0, 4, 5 or 6. planned = true counts
  // towers that are still being built.
  function coverage(c, planned) {
    const best = SQUARES.map(() => 0);
    for (const i in c.towers) {
      const x = c.towers[i], top = planned ? Math.max(x.g, x.next) : x.g;
      for (const { g } of K.signals) if (g <= top) for (const j of AREA[g][i]) if (best[j] < g) best[j] = g;
    }
    return best;
  }
  const pays = g => (g ? signal(g).pay : 0);
  const squares = (c, best = coverage(c)) => best.reduce((a, g, i) => a + worth(c, i) * pays(g), 0);
  // How much more per hour a tower with signal g on square i would bring.
  function gain(c, i, g, best = coverage(c, true)) {
    const now = {};
    for (const x of K.signals) if (x.g <= g) for (const j of AREA[x.g][i]) now[j] = Math.max(now[j] || best[j], x.g);
    return Object.keys(now).reduce((a, j) => a + worth(c, j) * (pays(now[j]) - pays(best[j])), 0);
  }
  const reached = c => coverage(c).reduce((a, g, i) => a + (g ? worth(c, i) : 0), 0) / K.fullIncome;

  /* ---------- Busy squares and mobile masts ---------- */

  const block = (c, t) => Math.floor((t - c.createdAt) / BLOCK);
  const nextBusyAt = (c, t) => c.createdAt + (block(c, t) + 1) * BLOCK;
  // [{ i, what }]: three different land squares, new every block.
  function busy(c, t) {
    const b = block(c, t), land = mapOf(c.seed), out = [];
    const list = SQUARES.filter(i => land[i] !== 'sea');
    for (let k = 0; k < K.masts; k++) {
      const [i] = list.splice(Math.floor(E.mix(c.seed, 5, b + 1, k + 1) * list.length), 1);
      out.push({ i, what: K.busy[Math.floor(E.mix(c.seed, 6, b + 1, k + 1) * K.busy.length)] });
    }
    return out;
  }
  const mastsOut = (c, t) => c.sentAt === block(c, t);
  function sendMasts(s, c, now) {
    if (mastsOut(c, now)) return false;
    c.sentAt = block(c, now);
    E.did(s, 'mast', 1, now);
    return true;
  }
  const income = (c, t) => squares(c) * (1 + (mastsOut(c, t) ? K.masts * K.mastBonus : 0));

  /* ---------- Building ---------- */

  const building = c => Object.values(c.towers).filter(x => x.next).length;
  function buildBlocker(s, c, i, g) {
    const sg = signal(g), x = c.towers[i];
    if (!sg || !SQUARES.includes(Number(i)) || mapOf(c.seed)[i] === 'sea') return 'none';
    if (x && x.next) return 'busy';
    if (x && x.g >= g) return 'have';
    if (c.licence < g) return 'licence';
    if (building(c) >= K.teams) return 'teams';
    return s.cash < sg.price ? 'cash' : '';
  }
  function build(s, c, i, g, now) {
    if (buildBlocker(s, c, i, g)) return false;
    const sg = signal(g);
    s.cash -= sg.price;
    c.invested += sg.price;
    c.towers[i] = { g: c.towers[i] ? c.towers[i].g : 0, next: g, until: now + E.quick(s, sg.hours) * HOUR };
    E.did(s, 'tower', 1, now);
    return true;
  }
  const nextLicence = c => E.upOf(c, signal(c.licence + 1), 'licence');
  function buyLicence(s, c, now) {
    const x = nextLicence(c);
    if (!x || s.cash < x.licence) return false;
    s.cash -= x.licence;
    c.invested += x.licence;
    c.licence = x.g;
    E.note(s, now, { k: 'signal', name: c.name, g: x.g });
    return true;
  }

  /* What a manager buys next: { i, g } = a tower, { licence: true }, or
     null. The fastest payback wins. A licence is judged together with the
     ten best towers it makes possible. */
  function nextStep(c) {
    const best = coverage(c, true), land = mapOf(c.seed), J = K.managerPayback;
    const free = SQUARES.filter(i => land[i] !== 'sea' && !(c.towers[i] && c.towers[i].next));
    const options = g => free.filter(i => !c.towers[i] || c.towers[i].g < g)
      .map(i => { const more = gain(c, i, g, best); return { i, g, more, payback: more > 0 ? signal(g).price / more : Infinity }; });
    let pick = null;
    for (const { g } of K.signals) if (g <= c.licence) for (const x of options(g)) if (x.payback <= J && (!pick || x.payback < pick.payback)) pick = x;
    const x = nextLicence(c);
    if (x) {
      const top = options(x.g).sort((a, b) => a.payback - b.payback).slice(0, 10).filter(y => y.more > 0);
      const payback = (x.licence + top.length * x.price) / top.reduce((a, y) => a + y.more, 0);
      if (top.length && payback <= J && (!pick || payback < pick.payback)) return { licence: true };
    }
    return pick;
  }

  // The first towers: of 300 random sets, the one that reaches closest to 20%.
  function firstTowers(seed) {
    const land = SQUARES.filter(i => mapOf(seed)[i] !== 'sea');
    let best = null;
    for (let n = 1; n <= 300; n++) {
      const set = Array.from({ length: K.start.towers }, (_, k) => land[Math.floor(E.mix(seed, 7, n, k + 1) * land.length)]);
      if (new Set(set).size < set.length) continue;
      const towers = Object.fromEntries(set.map(i => [i, { g: 4, next: 0, until: 0 }]));
      const off = Math.abs(reached({ seed, towers }) - K.start.share);
      if (!best || off < best.off) best = { off, towers };
    }
    return best.towers;
  }

  E.register('telecom', {
    create() {
      const seed = Math.floor(Math.random() * 1e9);
      return { price: K.price, baseName: 'Telecom', fields: { seed, licence: 4, towers: firstTowers(seed), sentAt: -1 } };
    },
    incomePerHr: income,                         // steady between events
    nextEvent(c, t) {
      let n = nextBusyAt(c, t);
      for (const i in c.towers) { const x = c.towers[i]; if (x.next && x.until > t && x.until < n) n = x.until; }
      return n;
    },
    applyEvents(c, t, report) {
      const done = Object.values(c.towers).filter(x => x.next && x.until <= t);
      if (!done.length) return;
      for (const x of done) Object.assign(x, { g: x.next, next: 0, until: 0 });
      report.events.push({ job: 'big', uid: c.uid, icon: 'antenna', text: `${c.name}: ${done.length === 1 ? `a ${signal(done[0].g).name} tower is` : `${done.length} towers are`} ready`, sub: `${Math.round(reached(c) * 100)}% of people have a signal` });
    },
    value: c => c.invested,
    timers: c => Object.keys(c.towers).filter(i => c.towers[i].next).map(i => ({ key: 'tower-' + i, label: `${signal(c.towers[i].next).name} tower`, rate: 'part', endsAt: c.towers[i].until, set: t => { c.towers[i].until = t; } })),
    shift(c, back) { for (const i in c.towers) c.towers[i].until = back(c.towers[i].until); },

    // Extra helpers the screens, managers and goals use:
    signal, AREA, mapOf, worth, coverage, squares, gain, reached, block, nextBusyAt, busy, mastsOut, sendMasts,
    building, buildBlocker, build, nextLicence, buyLicence, nextStep, firstTowers,
  });
})();
