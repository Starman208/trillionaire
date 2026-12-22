/* =====================================================================
   biz/carmaker.js — RULES FOR THE CAR MAKER (a merged company)
   ---------------------------------------------------------------------
   The company earns a steady base income, plus the sales of the cars
   you design. Each PRODUCTION LINE sells one car at a time.

     - Design a car for one of 6 buyer groups. What a group wants (body
       and engine) is shown openly and changes every 7 days. The closer
       the match, the more of that group's income the car earns. The
       match is fixed when you start the design.
     - The price decides how fast it earns and how soon it gets old:
       sales stay full for a while, then fade in a straight line to 0.
     - Developing takes money and time. The old car on that line keeps
       selling until the new one launches and replaces it.
     - Two of your cars on sale to the same group split its buyers.
   Numbers are in data.js → carmaker.

   The company stores:
     seed    decides which tastes come up
     lines   [{ car, dev }]  one entry per production line
               car  { name, group, body, engine, price, color, match, at }
                    the car on sale (at = launch time), or null
               dev  the same without `at`, plus `until`, or null
               last the car that stopped selling (a manager refreshes it)
     made, devSpent   totals for the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.carmaker, HOUR = E.HOUR;

  const group = id => K.groups.find(g => g.id === id);
  const body = id => K.bodies.find(b => b.id === id);
  const engine = id => K.engines.find(x => x.id === id);
  const price = id => K.prices.find(p => p.id === id);

  /* ---------- What buyers want ---------- */

  // Which 7-day block we're in, counted from when the company opened
  // (so developer fast-forward moves it along too).
  const block = (c, t) => Math.floor((t - c.createdAt) / (K.tasteDays * 24 * HOUR));
  const nextTastesAt = (c, t) => c.createdAt + (block(c, t) + 1) * K.tasteDays * 24 * HOUR;

  // { body, engine } a group wants right now. Each group has a short list
  // of likes and moves along it every week, so its taste always changes.
  // Body goes 1 step forward and engine 1 step back, so the pairs vary.
  function wants(c, groupId, t) {
    const g = group(groupId), i = K.groups.indexOf(g), k = block(c, t);
    const pick = (list, start, step) => list[(start + k * step) % list.length];
    return {
      body: pick(g.bodies, c.seed + i, 1),
      engine: pick(g.engines, Math.floor(c.seed / 7) + i, g.engines.length - 1),
    };
  }
  // 1 = body and engine both right, 0.75 = one of them, 0.5 = neither.
  function matchOf(c, d, t) {
    const w = wants(c, d.group, t);
    return K.match[(d.body === w.body ? 1 : 0) + (d.engine === w.engine ? 1 : 0)];
  }

  /* ---------- Sales ---------- */

  const fadesAt = car => car.at + price(car.price).full * HOUR;     // sales start to fall
  const endsAt = car => car.at + price(car.price).end * HOUR;       // sales reach zero
  // How strong sales are: 1 = full, 0.5 = half way through fading, 0 = over.
  function level(car, t) {
    if (t <= fadesAt(car)) return 1;
    return Math.max(0, (endsAt(car) - t) / (endsAt(car) - fadesAt(car)));
  }
  // Income of a design at full sales, with the group to itself.
  const peak = d => group(d.group).market * d.match * price(d.price).income;
  // Everything a design earns from launch to its last sale.
  const lifetime = d => { const p = price(d.price); return peak(d) * (p.full + (p.end - p.full) / 2); };

  const onSale = (c, t) => c.lines.map(l => l.car).filter(car => car && endsAt(car) > t);
  // How many of your cars share this car's buyers (1 = none but itself).
  const sharing = (c, car, t) => onSale(c, t).filter(x => x.group === car.group).length;
  const carIncome = (c, car, t) => (endsAt(car) > t ? peak(car) * level(car, t) / sharing(c, car, t) : 0);

  // A car's average income per hour over a stretch (see incomeBetween).
  const carBetween = (c, car, t0, t1) => peak(car) / sharing(c, car, t0) * (level(car, t0) + level(car, t1)) / 2;

  /* ---------- Designing a car ---------- */

  const devCost = groupId => group(groupId).market * K.devHours;
  const devTime = (groupId, s) => E.quick(s, group(groupId).hours) * HOUR;

  // Names are typed in by the player: keep them short, and drop the
  // characters that mean something in HTML so they can't break a screen.
  const cleanName = name => String(name || '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, K.nameMax);

  // Why a design can't start ('' = it can).
  function blocker(s, c, lineNo, d) {
    const l = c.lines[lineNo];
    if (!l) return 'line';
    if (l.dev) return 'busy';
    if (!group(d.group) || !body(d.body) || !engine(d.engine) || !price(d.price)) return 'choices';
    if (s.cash < devCost(d.group)) return 'cash';
    return '';
  }
  function develop(s, c, lineNo, d, now) {
    if (blocker(s, c, lineNo, d)) return null;
    const cost = devCost(d.group);
    const dev = {
      name: cleanName(d.name) || suggestName(c), group: d.group, body: d.body, engine: d.engine,
      price: d.price, color: K.colors.includes(d.color) ? d.color : K.colors[0],
      match: matchOf(c, d, now), until: now + devTime(d.group, s),
    };
    s.cash -= cost;
    c.devSpent += cost;
    c.made++;
    c.lines[lineNo].dev = dev;
    E.did(s, 'design', 1, now);             // for the daily goals
    // The company's first design goes in the history.
    if (c.made === 1) E.note(s, now, { k: 'car', name: dev.name, group: dev.group });
    return dev;
  }
  // "Nova", "Comet"… then "Nova 2" once the list has been used up.
  function suggestName(c) {
    const n = K.names.length, round = Math.floor(c.made / n);
    return K.names[c.made % n] + (round ? ' ' + (round + 1) : '');
  }
  // Take a car off sale early (e.g. an old one that splits the buyers).
  function retire(c, lineNo) {
    const l = c.lines[lineNo];
    if (!l || !l.car) return false;
    l.car = null;
    l.last = null;
    return true;
  }

  /* A refreshed version of a car: the same model for the same buyers, price
     and colour, updated to the body and engine they want now. "Nova" → "Nova Mk 2" → "Nova Mk 3". */
  function refreshed(c, car, t) {
    const [, base, n] = /^(.*?)(?: Mk (\d+))?$/.exec(car.name), mark = ' Mk ' + (Number(n || 1) + 1);
    return { group: car.group, price: car.price, color: car.color, ...wants(c, car.group, t),
      name: base.slice(0, K.nameMax - mark.length).trim() + mark };
  }

  /* ---------- Production lines ---------- */

  const nextLinePrice = c => E.up(c, K.linePrices[c.lines.length - K.startLines] ?? null);
  function buyLine(s, c) {
    const p = nextLinePrice(c);
    if (p === null || s.cash < p) return false;
    s.cash -= p;
    c.invested += p;
    c.lines.push({ car: null, dev: null });
    return true;
  }

  E.register('carmaker', {
    create: () => ({
      price: E.type('carmaker').from,
      baseName: 'Car maker',
      fields: {
        seed: Math.floor(Math.random() * 1e9), made: 0, devSpent: 0,
        lines: Array.from({ length: K.startLines }, () => ({ car: null, dev: null })),
      },
    }),
    incomePerHr: (c, t) => K.base + onSale(c, t).reduce((a, car) => a + carIncome(c, car, t), 0),
    // Fading sales fall in a straight line, so the exact income over a
    // stretch is the average of its start and end. nextEvent stops at
    // every bend in the line, which keeps this exact.
    incomeBetween(c, t0, t1) {
      let perHr = K.base;
      for (const car of onSale(c, t0)) perHr += carBetween(c, car, t0, t1);
      return perHr * (t1 - t0) / HOUR;
    },
    // Adds up what each car has sold, then passes the car on. (Cars that
    // were already on sale before this existed count from then on.)
    countSales(c, t0, t1, boost, tell) {
      for (const car of onSale(c, t0)) {
        car.sales = (car.sales || 0) + carBetween(c, car, t0, t1) * (t1 - t0) / HOUR * boost;
        tell(car);
      }
    },
    nextEvent(c, t) {
      let n = Infinity;
      const at = x => { if (x > t && x < n) n = x; };
      for (const l of c.lines) {
        if (l.dev) at(l.dev.until);
        if (l.car) { at(fadesAt(l.car)); at(endsAt(l.car)); }
      }
      return n;
    },
    applyEvents(c, t, report) {
      for (const l of c.lines) {
        if (l.dev && l.dev.until <= t) {
          const { until, ...car } = l.dev;
          l.car = { ...car, at: t };
          l.dev = null;
          l.last = null;
          report.events.push({ job: 'routine', uid: c.uid, icon: 'car', text: `${car.name} is on sale`, sub: `For ${group(car.group).name.toLowerCase()}` });
        }
        // Only warn about a fading car if nothing is coming to replace it.
        if (l.car && fadesAt(l.car) === t && !l.dev) {
          report.events.push({ job: 'routine', uid: c.uid, icon: 'car', warn: true, text: `${l.car.name}: sales are starting to fade` });
        }
        if (l.car && endsAt(l.car) <= t) {
          report.events.push({ job: 'routine', uid: c.uid, icon: 'car', warn: !l.dev, text: `${l.car.name} has stopped selling` });
          l.last = l.car;
          l.car = null;
        }
      }
    },
    value: c => c.invested,
    timers: c => c.lines.map((l, i) => l.dev && { key: 'dev-' + i, label: `Developing ${l.dev.name}`, endsAt: l.dev.until, set: t => { l.dev.until = t; } }).filter(Boolean),
    shift(c, back) {
      for (const l of c.lines) {
        if (l.car) l.car.at = back(l.car.at);
        if (l.dev) l.dev.until = back(l.dev.until);
      }
    },

    // Extra helpers the screens use:
    group, body, engine, price, wants, matchOf, nextTastesAt, fadesAt, endsAt, level, peak, lifetime,
    onSale, sharing, carIncome, devCost, devTime, cleanName, suggestName, refreshed, blocker, develop, retire, nextLinePrice, buyLine,
  });
})();
