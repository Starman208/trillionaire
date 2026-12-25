/* =====================================================================
   biz/power.js — RULES FOR THE POWER COMPANY
   ---------------------------------------------------------------------
   Homes and factories on your grid need a different amount of power
   every hour. Your plants try to deliver it, in this order:
     nuclear (always the same) → solar (daytime) → wind (changes) → gas
   Gas goes last because it burns fuel: you keep only 40% of what it
   sells. Demand you can't meet earns nothing; power nobody needs is lost.

   The hours are those of the phone's own clock, so the evening peak is
   in your evening. Inside one hour nothing changes, and every new hour
   is an event for Economy.advance, so time away is paid exactly.
   Numbers are in data.js → power. Everything is in megawatts (MW).

   The company stores:
     seed      decides the wind
     plants    { nuclear, solar, wind, gas }   MW you own of each
     builds    { gas: { mw, until }, … }       orders being built
     step      which grid size you have (data.js → power.grid)
     gridUntil when the next grid size is ready (0 = not growing)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.power, HOUR = E.HOUR;

  const plant = id => K.plants.find(p => p.id === id);
  const gridOf = c => K.grid[c.step];

  /* ---------- The hour of the day ---------- */

  // { hour: 0…23, day: a number that goes up by one every day }
  function clock(t) {
    const d = new Date(t);
    return { hour: d.getHours(), day: Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / (24 * HOUR)) };
  }
  // The next moment the clock shows a whole hour.
  const nextHour = t => new Date(t).setMinutes(60, 0, 0);

  // The sun: 0 at night, 1 around noon (half of a sine wave).
  const sunAt = hour => (hour >= 6 && hour < 18 ? Math.sin((hour + 0.5 - 6) / 12 * Math.PI) : 0);
  // The wind changes every 6 hours. Same save, same day → same wind.
  const windAt = (c, day, hour) => K.wind[Math.floor(E.mix(c.seed, day, Math.floor(hour / 6) + 1) * K.wind.length)];

  /* ---------- Who delivers what ---------- */

  /* What happens in one hour of one day:
       { demand, out: { nuclear, solar, wind, gas }, served, short, wasted, income }
     `out` is the power really sold by each kind of plant. */
  function hourOf(c, day, hour, wind = windAt(c, day, hour)) {
    const demand = K.demand[hour] * gridOf(c);
    const could = {
      nuclear: c.plants.nuclear,
      solar: c.plants.solar * sunAt(hour),
      wind: c.plants.wind * wind,
      gas: c.plants.gas,
    };
    let left = demand, income = 0, wasted = 0;
    const out = {};
    for (const p of K.plants) {
      out[p.id] = Math.min(left, could[p.id]);
      left -= out[p.id];
      income += out[p.id] * K.pay * (1 - (p.fuel || 0));
      if (!p.fuel) wasted += could[p.id] - out[p.id];      // unused gas burns no fuel
    }
    return { demand, out, served: demand - left, short: left, wasted, income };
  }
  const nowOf = (c, t) => { const { day, hour } = clock(t); return hourOf(c, day, hour); };
  // All 24 hours of the day t is in, with the plants you have now.
  const today = (c, t) => K.demand.map((x, hour) => hourOf(c, clock(t).day, hour));
  const average = (c, t) => today(c, t).reduce((a, x) => a + x.income, 0) / 24;

  // The same average over many days: every hour with every kind of wind.
  const typical = c => K.wind.reduce((sum, wind) => K.demand.reduce((a, x, hour) => a + hourOf(c, 0, hour, wind).income, sum), 0) / (24 * K.wind.length);

  /* ---------- Building plants ---------- */

  const buildCost = (id, mw) => plant(id).price * mw;
  const buildMinutes = (id, mw) => K.buildMinutes * plant(id).slow * (1 + Math.log2(Math.max(1, mw / K.unit)));
  function buildBlocker(s, c, id, mw) {
    if (!plant(id) || !(mw >= K.unit) || mw % K.unit) return 'amount';
    if (c.builds[id]) return 'busy';          // one order of each kind at a time
    if (s.cash < buildCost(id, mw)) return 'cash';
    return '';
  }
  function build(s, c, id, mw, now) {
    if (buildBlocker(s, c, id, mw)) return false;
    s.cash -= buildCost(id, mw);
    c.invested += buildCost(id, mw);
    c.builds[id] = { mw, until: now + E.quick(s, buildMinutes(id, mw)) * 60e3 };
    E.did(s, 'plant', 1, now);              // for the daily goals
    return true;
  }

  /* ---------- Growing the grid ---------- */

  const nextGrid = c => K.grid[c.step + 1] ?? null;
  const gridCost = c => E.up(c, (nextGrid(c) - gridOf(c)) * K.gridPrice);
  const gridHours = (c, s) => E.quick(s, 1) * K.gridHours1 * Math.pow(K.gridHoursLast / K.gridHours1, c.step / (K.grid.length - 2));
  function growBlocker(s, c) {
    if (nextGrid(c) === null) return 'max';
    if (c.gridUntil) return 'busy';
    if (s.cash < gridCost(c)) return 'cash';
    return '';
  }
  function grow(s, c, now) {
    if (growBlocker(s, c)) return false;
    s.cash -= gridCost(c);
    c.invested += gridCost(c);
    c.gridUntil = now + gridHours(c, s) * HOUR;
    return true;
  }

  /* For the to-do list: how much gas (MW) would cover today's biggest
     shortage, when a worthwhile part of the demand goes unserved. */
  function missing(c, t) {
    if (Object.keys(c.builds).length) return 0;
    const all = today(c, t), short = all.reduce((a, x) => a + x.short, 0), demand = all.reduce((a, x) => a + x.demand, 0);
    if (short < demand * 0.1) return 0;
    return Math.ceil(Math.max(...all.map(x => x.short)) / K.unit) * K.unit;
  }

  /* What a manager would build next: { id, mw } for the plants that earn
     themselves back fastest, or null if nothing does so in time. What's
     already being built counts as built, the bigger grid too. */
  function bestPlant(c) {
    const J = E.D.managerJobs.power, plants = { ...c.plants };
    for (const id in c.builds) plants[id] += c.builds[id].mw;
    const x = { ...c, plants, step: c.step + (c.gridUntil ? 1 : 0) }, now = typical(x);
    const mw = Math.max(1, Math.round(gridOf(x) * J.step / K.unit)) * K.unit;
    let best = null;
    for (const p of K.plants) {
      const gain = typical({ ...x, plants: { ...plants, [p.id]: plants[p.id] + mw } }) - now;
      const payback = gain > 0 ? buildCost(p.id, mw) / gain : Infinity;
      if (payback <= J.payback && (!best || payback < best.payback)) best = { id: p.id, mw, payback };
    }
    return best;
  }

  E.register('power', {
    create: () => ({
      price: K.price,
      baseName: 'Power company',
      fields: { seed: Math.floor(Math.random() * 1e9), plants: { ...K.startPlants }, builds: {}, step: 0, gridUntil: 0 },
    }),
    incomePerHr: (c, t) => nowOf(c, t).income,
    nextEvent(c, t) {
      let n = nextHour(t);
      for (const id in c.builds) if (c.builds[id].until > t) n = Math.min(n, c.builds[id].until);
      if (c.gridUntil > t) n = Math.min(n, c.gridUntil);
      return n;
    },
    applyEvents(c, t, report) {
      for (const id of Object.keys(c.builds)) {
        const b = c.builds[id];
        if (b.until > t) continue;
        c.plants[id] += b.mw;
        delete c.builds[id];
        report.events.push({ job: 'big', uid: c.uid, icon: plant(id).icon, text: `${c.name}: ${b.mw.toLocaleString('en-US')} MW of ${plant(id).name.toLowerCase()} ready` });
      }
      if (c.gridUntil && c.gridUntil <= t) {
        c.step++;
        c.gridUntil = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: 'zap', text: `${c.name}: the grid is now ${gridOf(c).toLocaleString('en-US')} MW`, sub: 'More customers to serve' });
      }
    },
    value: c => c.invested,
    timers(c) {
      const out = Object.keys(c.builds).map(id => ({ key: 'build-' + id, label: `${plant(id).name} plants`, rate: 'part', endsAt: c.builds[id].until, set: t => { c.builds[id].until = t; } }));
      if (c.gridUntil) out.push({ key: 'grid', label: 'Bigger grid', rate: 'big', endsAt: c.gridUntil, set: t => { c.gridUntil = t; } });
      return out;
    },
    shift(c, back) {
      for (const id in c.builds) c.builds[id].until = back(c.builds[id].until);
      c.gridUntil = back(c.gridUntil);
    },

    // Extra helpers the screens use:
    plant, gridOf, clock, nextHour, sunAt, windAt, hourOf, nowOf, today, average, typical, bestPlant,
    buildCost, buildMinutes, buildBlocker, build, nextGrid, gridCost, gridHours, growBlocker, grow, missing,
  });
})();
