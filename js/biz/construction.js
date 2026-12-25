/* =====================================================================
   biz/construction.js — RULES FOR THE CONSTRUCTION COMPANY
   ---------------------------------------------------------------------
   Crafting: buy materials and hire builders, start a building, wait,
   then sell it. Numbers are in data.js → construction.

   The company stores:
     stock:  { builders, metal, wood, concrete }   what you have
             (builders = everyone you've hired, busy or not)
     builds: [{ id: 'house', startAt, endsAt, ready }]   under way / done
     built:  { house: 3, … }   how many of each you've finished (unlocks)
     sales:  all-time money from selling buildings (a merger needs this)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D, C = D.construction, HOUR = E.HOUR;

  const building = id => C.buildings.find(b => b.id === id);
  const resource = id => C.resources.find(r => r.id === id);

  // Builders working on unfinished buildings.
  const busyBuilders = c => c.builds.filter(b => !b.ready)
    .reduce((a, b) => a + building(b.id).needs.builders, 0);
  const freeBuilders = c => c.stock.builders - busyBuilders(c);

  // How many of a resource you can use right now (builders: only free ones).
  const available = (c, resId) => resId === 'builders' ? freeBuilders(c) : c.stock[resId];

  // Value of the materials a building uses up (builders come back).
  const materialCost = bld => C.resources.filter(r => !r.reusable)
    .reduce((a, r) => a + r.price * bld.needs[r.id], 0);
  // What it costs if you had to buy everything, builders included.
  const fullCost = bld => C.resources.reduce((a, r) => a + r.price * bld.needs[r.id], 0);

  const isUnlocked = (c, bld) => !bld.unlock || (c.built[bld.unlock[0]] || 0) >= bld.unlock[1];

  // What's missing to start this building: { metal: 12, … }
  function missing(c, bld) {
    const out = {};
    for (const r of C.resources) {
      const short = bld.needs[r.id] - available(c, r.id);
      if (short > 0) out[r.id] = short;
    }
    return out;
  }
  const missingCost = (c, bld) => Object.entries(missing(c, bld))
    .reduce((a, [id, n]) => a + resource(id).price * n, 0) * (1 + C.refillFee);

  function buyResource(s, c, resId, n) {
    const r = resource(resId);
    n = Math.floor(n);
    if (!r || n < 1 || s.cash < r.price * n) return false;
    s.cash -= r.price * n;
    c.stock[resId] += n;
    return true;
  }
  const maxBuyable = (s, resId) => Math.floor(s.cash / resource(resId).price);

  // Start a building. refill = first buy whatever's missing (+7% fee).
  function canBuild(s, c, bldId, refill) {
    const bld = building(bldId);
    if (!bld || !isUnlocked(c, bld)) return false;
    return refill ? s.cash >= missingCost(c, bld) : Object.keys(missing(c, bld)).length === 0;
  }
  function build(s, c, bldId, now, refill) {
    if (!canBuild(s, c, bldId, refill)) return false;
    const bld = building(bldId);
    if (refill) {
      s.cash -= missingCost(c, bld);
      for (const [id, n] of Object.entries(missing(c, bld))) c.stock[id] += n;
    }
    for (const r of C.resources) if (!r.reusable) c.stock[r.id] -= bld.needs[r.id];
    c.builds.push({ id: bldId, startAt: now, endsAt: now + E.quick(s, bld.hours) * HOUR, ready: false });
    return true;
  }

  /* Several at once: uses materials in stock first, then buys what's
     missing (with the fee) for the rest. plan() works it out on a copy
     so the screen can show how many fit and what it costs. */
  function runMany(s, c, bldId, n, now) {
    let done = 0;
    for (; done < n; done++) {
      if (canBuild(s, c, bldId, false)) build(s, c, bldId, now, false);
      else if (!build(s, c, bldId, now, true)) break;
    }
    return done;
  }
  function plan(s, c, bldId, n) {
    const fakeS = { cash: s.cash }, fakeC = JSON.parse(JSON.stringify(c));
    const count = runMany(fakeS, fakeC, bldId, n, 0);
    return { count, cost: s.cash - fakeS.cash };
  }
  const buildMany = (s, c, bldId, n, now) => runMany(s, c, bldId, n, now);

  // Favourite buildings are pinned to the top of the list.
  function togglePin(c, bldId) {
    c.pins = c.pins || [];
    c.pins = c.pins.includes(bldId) ? c.pins.filter(x => x !== bldId) : [...c.pins, bldId];
  }

  // Sell a finished building. Returns 'sold', 'held' (tax overdue) or false.
  function sell(s, c, index, now) {
    const b = c.builds[index];
    if (!b || !b.ready) return false;
    const price = building(b.id).sale;
    c.builds.splice(index, 1);
    c.sales += price;
    c.sold = (c.sold || 0) + 1;
    return E.earnLump(s, c, price, now, null) ? 'sold' : 'held';
  }
  function sellAll(s, c, now) {
    let total = 0;
    for (let i = c.builds.length - 1; i >= 0; i--) {
      if (c.builds[i].ready) { total += building(c.builds[i].id).sale; sell(s, c, i, now); }
    }
    return total;
  }
  const readyCount = c => c.builds.filter(b => b.ready).length;
  const readyValue = c => c.builds.filter(b => b.ready).reduce((a, b) => a + building(b.id).sale, 0);

  E.register('construction', {
    lumpTaxRate: C.lumpTaxRate,
    create: () => ({
      price: C.price,
      baseName: 'Construction company',
      fields: { stock: { builders: 0, metal: 0, wood: 0, concrete: 0 }, builds: [], built: {}, sales: 0, sold: 0, pins: [] },
    }),
    incomePerHr: () => 0,      // earns by selling, not per hour
    nextEvent(c, t) {
      let next = Infinity;
      for (const b of c.builds) if (!b.ready && b.endsAt > t && b.endsAt < next) next = b.endsAt;
      return next;
    },
    applyEvents(c, t, report) {
      for (const b of c.builds) {
        if (!b.ready && b.endsAt <= t) {
          b.ready = true;
          c.built[b.id] = (c.built[b.id] || 0) + 1;
          report.events.push({ job: 'routine', uid: c.uid, icon: 'crane', text: `${building(b.id).name} finished`, sub: 'Ready to sell' });
        }
      }
    },
    // Company + builders + materials in stock + materials in unfinished
    // buildings + finished buildings at their sale price.
    value(c) {
      let v = c.invested;
      for (const r of C.resources) v += r.price * c.stock[r.id];
      for (const b of c.builds) v += b.ready ? building(b.id).sale : materialCost(building(b.id));
      return v;
    },
    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers: c => c.builds.filter(b => !b.ready).map(b => ({
      key: 'b' + b.startAt + b.id + c.builds.indexOf(b), label: building(b.id).name, rate: 'small', endsAt: b.endsAt, set: t => { b.endsAt = t; },
    })),
    shift(c, back) {
      for (const b of c.builds) { b.startAt = back(b.startAt); b.endsAt = back(b.endsAt); }
    },

    // Extra helpers the screens use:
    building, resource, busyBuilders, freeBuilders, available, materialCost, fullCost,
    isUnlocked, missing, missingCost, buyResource, maxBuyable, canBuild, build,
    sell, sellAll, readyCount, readyValue, plan, buildMany, togglePin,
  });
})();
