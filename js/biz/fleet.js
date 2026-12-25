/* =====================================================================
   biz/fleet.js — RULES FOR TAXI AND SHIPPING COMPANIES
   ---------------------------------------------------------------------
   The company has parking places ("capacity"). You buy vehicles to fill
   them. Each vehicle earns a fixed amount per hour until its lifespan
   runs out; then it's "worn out", earns nothing, and still takes up its
   place until you replace it (pay its price again) or scrap it.

   Vehicles bought together are stored as one "batch" so that 500 taxis
   don't mean 500 separate timers:
     { model: 'corolla', n: 20, boughtAt: <time>, endsAt: <time> }
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D;
  const HOUR = E.HOUR;

  const cfg = c => D.fleet[c.type];
  const model = (typeId, modelId) => D.fleet[typeId].models.find(m => m.id === modelId);

  // Lifespan of a model in hours. Trucks: km ÷ km driven per hour.
  // Pass the save (s) to include the Ride-hailing app's perk, and the
  // company (c) for the strength of one you took over.
  function lifeHours(typeId, m, s, c) {
    const more = (E.perk(s, 'ridehail').vehicleLife || 1) * (E.strength(c).life || 1);
    return (m.lifeHr || m.lifeKm / D.fleet[typeId].kmPerHour[m.cls]) * more;
  }
  // What you pay for one: the Car maker's perk takes 10% off.
  const priceOf = (s, m) => Math.round(m.price * (E.perk(s, 'carmaker').vehiclePrice || 1));

  const isActive = (b, t) => b.endsAt > t;
  const used = c => c.batches.reduce((a, b) => a + b.n, 0);
  const free = c => c.capacity - used(c);
  const activeCount = (c, t, cls) => c.batches
    .filter(b => isActive(b, t) && (!cls || model(c.type, b.model).cls === cls))
    .reduce((a, b) => a + b.n, 0);
  const wornCount = (c, t) => c.batches.filter(b => !isActive(b, t)).reduce((a, b) => a + b.n, 0);

  // Fleet health: how much life is left on average (worn out = 0%).
  function health(c, t) {
    let sum = 0, n = 0;
    for (const b of c.batches) {
      const life = b.endsAt - b.boughtAt;
      sum += b.n * Math.max(0, (b.endsAt - t) / life);
      n += b.n;
    }
    return n ? sum / n : 1;
  }

  // Everything a model returns over its life, as a multiple of its price
  // (2.0 = it earns back twice what it cost). Shown on the buy screen.
  const lifetimeReturn = (typeId, m, s, c) => m.incomeHr * lifeHours(typeId, m, s, c) / priceOf(s, m);

  // Everything ever paid for vehicles. Saves from before this was kept
  // start from what the vehicles you have now cost new.
  const vehSpent = c => c.vehSpent ?? c.batches.reduce((a, b) => a + b.n * model(c.type, b.model).price, 0);

  function buy(s, c, modelId, n, now) {
    const m = model(c.type, modelId);
    n = Math.floor(n);
    if (!m || n < 1 || n > free(c) || s.cash < priceOf(s, m) * n) return false;
    s.cash -= priceOf(s, m) * n;
    c.vehSpent = vehSpent(c) + priceOf(s, m) * n;   // for "Invested"
    const endsAt = now + lifeHours(c.type, m, s, c) * HOUR;
    // Same model bought at the same moment → join the batch.
    const same = c.batches.find(b => b.model === modelId && b.boughtAt === now);
    if (same) same.n += n;
    else c.batches.push({ model: modelId, n, boughtAt: now, endsAt });
    E.did(s, 'vehicle', n, now);            // for the daily goals
    return true;
  }

  // Most of a model you can afford and park right now.
  const maxBuyable = (s, c, modelId) =>
    Math.max(0, Math.min(free(c), Math.floor(s.cash / priceOf(s, model(c.type, modelId)))));

  const replaceCost = (s, c, b) => priceOf(s, model(c.type, b.model)) * b.n;

  // Replace a worn-out batch with brand-new vehicles of the same model.
  function replace(s, c, index, now) {
    const b = c.batches[index];
    if (!b || isActive(b, now) || s.cash < replaceCost(s, c, b)) return false;
    c.vehSpent = vehSpent(c) + replaceCost(s, c, b);
    s.cash -= replaceCost(s, c, b);
    b.boughtAt = now;
    b.endsAt = now + lifeHours(c.type, model(c.type, b.model), s, c) * HOUR;
    E.did(s, 'vehicle', b.n, now);
    return true;
  }

  // Replace every worn-out batch you can afford, cheapest first.
  function replaceAll(s, c, now) {
    const worn = c.batches.map((b, i) => i).filter(i => !isActive(c.batches[i], now))
      .sort((i, j) => replaceCost(s, c, c.batches[i]) - replaceCost(s, c, c.batches[j]));
    let done = 0;
    for (const i of worn) if (replace(s, c, i, now)) done++;
    return done;
  }

  /* ---------- Every fleet at once ----------
     Works out which worn-out vehicles, in all your taxi and shipping
     companies, your cash can replace. The ones that earn back their
     price fastest go first; companies stopped by overdue tax go last.
     If a group is too expensive, part of it is replaced.
     Returns { jobs: [{ c, b, n, cost }], n, cost } (what you can afford)
     plus { count, total } (everything that's worn out). */
  function replacePlan(s, t) {
    const jobs = [];
    for (const c of s.companies) {
      if (E.type(c.type).mechanic !== 'fleet') continue;
      for (const b of c.batches) {
        if (isActive(b, t)) continue;
        const m = model(c.type, b.model);
        jobs.push({ c, b, m, price: priceOf(s, m), late: E.isFrozen(c, t) });
      }
    }
    jobs.sort((x, y) => x.late - y.late || x.m.price / x.m.incomeHr - y.m.price / y.m.incomeHr);
    let left = s.cash;
    const plan = { jobs, n: 0, cost: 0, count: 0, total: 0 };
    for (const j of jobs) {
      j.n = Math.min(j.b.n, Math.floor(left / j.price));
      j.cost = j.n * j.price;
      left -= j.cost;
      plan.n += j.n; plan.cost += j.cost;
      plan.count += j.b.n; plan.total += j.b.n * j.price;
    }
    return plan;
  }
  function replaceEverywhere(s, t) {
    const plan = replacePlan(s, t);
    for (const { c, b, m, n } of plan.jobs) {
      if (!n) continue;
      const fresh = { model: b.model, n, boughtAt: t, endsAt: t + lifeHours(c.type, m, s, c) * HOUR };
      if (n === b.n) Object.assign(b, fresh);
      else { b.n -= n; c.batches.push(fresh); }      // the rest stay worn out
    }
    s.cash = Math.max(0, s.cash - plan.cost);
    if (plan.n) E.did(s, 'vehicle', plan.n, t);
    return plan;
  }

  // Scrap a worn-out batch (frees its places, no money back).
  function scrap(s, c, index, now) {
    const b = c.batches[index];
    if (!b || isActive(b, now)) return false;
    c.batches.splice(index, 1);
    return true;
  }

  // Buy an expansion pack (+5 / +10 / +20 places; Shipping also +100 and +250). The places take a
  // while to build (pack.minutes) and only one expansion runs at a time.
  const packs = c => cfg(c).packs.map(p => E.upOf(c, p));
  function canExpand(s, c, packIndex) {
    const p = packs(c)[packIndex];
    return !!p && !c.expandUntil && E.packFits(p, c.capacity, cfg(c).maxCapacity) && s.cash >= p.price;
  }
  function expand(s, c, packIndex, now) {
    if (!canExpand(s, c, packIndex)) return false;
    const p = packs(c)[packIndex];
    s.cash -= p.price;
    c.invested += p.price;
    c.expandAdd = p.add;
    c.expandUntil = now + E.quick(s, p.minutes) * 60e3;
    return true;
  }

  E.register('fleet', {
    putIn: c => vehSpent(c),                 // vehicles count as "Invested"
    create(typeId) {
      const f = D.fleet[typeId];
      return {
        price: f.price,
        baseName: E.type(typeId).name,
        fields: { capacity: f.startCapacity, batches: [], expandUntil: 0, expandAdd: 0 },
      };
    },
    incomePerHr(c, t) {
      let sum = 0;
      for (const b of c.batches) if (isActive(b, t)) sum += b.n * model(c.type, b.model).incomeHr;
      return sum;
    },
    nextEvent(c, t) {
      let next = Infinity;
      for (const b of c.batches) if (b.endsAt > t && b.endsAt < next) next = b.endsAt;
      if (c.expandUntil > t && c.expandUntil < next) next = c.expandUntil;
      return next;
    },
    applyEvents(c, t, report) {
      if (c.expandUntil && c.expandUntil <= t) {
        c.capacity += c.expandAdd;
        report.events.push({ job: 'big', uid: c.uid, icon: 'parking', text: `${c.name}: +${c.expandAdd} places ready`, sub: `Capacity ${c.capacity}` });
        c.expandUntil = 0; c.expandAdd = 0;
      }
      for (const b of c.batches) {
        if (b.endsAt === t) {
          const m = model(c.type, b.model);
          const word = cfg(c).vehicleWord + (b.n > 1 ? 's' : '');
          report.events.push({ job: 'routine', uid: c.uid, icon: 'wrench', warn: true,
            text: `${c.name}: ${b.n} ${m.name} ${word} wore out` });
        }
      }
    },
    // Company + expansions, plus what's left of each vehicle's value.
    value(c, t) {
      let v = c.invested;
      for (const b of c.batches) {
        if (!isActive(b, t)) continue;
        const left = (b.endsAt - t) / (b.endsAt - b.boughtAt);
        v += b.n * model(c.type, b.model).price * left;
      }
      return v;
    },

    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers: c => (c.expandUntil ? [{ key: 'exp', label: `+${c.expandAdd} places`, rate: 'part', endsAt: c.expandUntil, set: t => { c.expandUntil = t; } }] : []),
    shift(c, back) {
      for (const b of c.batches) { b.boughtAt = back(b.boughtAt); b.endsAt = back(b.endsAt); }
      c.expandUntil = back(c.expandUntil);
    },

    // Extra helpers the screens use:
    cfg, model, priceOf, lifeHours, lifetimeReturn, isActive, used, free, activeCount, wornCount,
    health, buy, maxBuyable, replaceCost, replace, replaceAll, replacePlan, replaceEverywhere, scrap, packs, canExpand, expand,
  });
})();
