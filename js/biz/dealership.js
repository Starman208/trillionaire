/* =====================================================================
   biz/dealership.js — RULES FOR THE CAR DEALERSHIP
   ---------------------------------------------------------------------
   The loop: buy a used car from the market → (optionally) pay for
   diagnostics to see its parts' exact condition → repair the parts
   worth repairing → list it in the showroom → it sells 30 min later.
   Numbers are in data.js → dealership (with the reasoning).

   The company stores:
     spec, switchUntil          which price band you deal in
     market, marketUntil        the current offers and when they refresh
     cars: [ { model, value, cond[6], lo[6], hi[6], known[6],
               state: 'bay' | 'repair' | 'listed', doneAt, sellAt, … } ]
     bayLevel / bayUntil        service bay size and its upgrade timer
     showLevel / showUntil      showroom size and its upgrade timer
     lotLevel / lotUntil        car lot (how many offers) and its upgrade timer
     skills: { engine: 7, … }   repairs done per part type
     seed                       for the random offers (see rnd below)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D, K = D.dealership, MIN = 60 * 1000, HOUR = E.HOUR;

  /* A small random-number generator that lives in the save, so offers
     are random but the same save always produces the same offers. */
  function rnd(c) {
    let t = c.seed = (c.seed + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;     // 0 … 1
  }

  const spec = id => K.specialisations.find(x => x.id === id);
  const model = id => { for (const sp of K.specialisations) { const m = sp.models.find(x => x.id === id); if (m) return m; } return null; };
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const round100 = x => Math.round(x / 100) * 100;

  // Skill 0–6 for a part type: one level per 5 repairs.
  const skillLevel = (c, partId) => Math.min(K.rangeWidth.length - 1, Math.floor((c.skills[partId] || 0) / K.skillEvery));

  // What a car sells for with these part conditions.
  const worth = (v, conds) => v * (K.valueFloor + (1 - K.valueFloor) * avg(conds));
  const carValue = car => worth(car.value, car.cond);
  const valueRange = car => [worth(car.value, car.lo), worth(car.value, car.hi)];

  /* ---------- The market ---------- */
  function makeOffer(c) {
    const sp = spec(c.spec);
    const m = sp.models[Math.floor(rnd(c) * sp.models.length)];
    const value = round100(m.value * (0.9 + 0.2 * rnd(c)));
    const cond = [], lo = [], hi = [];
    K.parts.forEach(p => {
      const x = K.condMin + (1 - K.condMin) * rnd(c);
      const w = K.rangeWidth[skillLevel(c, p.id)];
      // A window of width w that is sure to contain the true condition.
      const l = Math.max(0, Math.min(x - rnd(c) * w, 1 - w));
      cond.push(x); lo.push(l); hi.push(Math.min(1, l + w));
    });
    return { model: m.id, value, cond, lo, hi, known: K.parts.map(() => false),
             price: round100(worth(value, lo) * K.askDiscount) };
  }

  // Makes sure the offers are fresh (called whenever the market is shown).
  function market(c, now) {
    if (now < c.switchUntil) return [];
    if (now >= c.marketUntil) {
      c.market = Array.from({ length: lotSize(c) }, () => makeOffer(c));
      c.marketUntil = now + K.marketMinutes * MIN;
    }
    return c.market;
  }

  /* ---------- Capacity ---------- */
  const baySize = c => c.bayLevel ? K.bay.upgrades[c.bayLevel - 1].to : K.bay.start;
  const showSize = c => c.showLevel ? K.showroom.upgrades[c.showLevel - 1].to : K.showroom.start;
  const lotSize = c => c.lotLevel ? K.lot.upgrades[c.lotLevel - 1].to : K.lot.start;
  const inBay = c => c.cars.filter(x => x.state !== 'listed').length;
  const listed = c => c.cars.filter(x => x.state === 'listed').length;

  // which = 'bay' or 'show'
  function nextUpgrade(c, which) {
    const k = which === 'bay' ? K.bay : which === 'lot' ? K.lot : K.showroom;
    return E.upOf(c, k.upgrades[which === 'bay' ? c.bayLevel : which === 'lot' ? c.lotLevel : c.showLevel]);
  }
  function upgrade(s, c, which, now) {
    const up = nextUpgrade(c, which), key = which + 'Until';
    if (!up || c[key] || s.cash < up.price) return false;
    s.cash -= up.price;
    c.invested += up.price;
    c[key] = now + K.upgradeMinutes * MIN;
    return true;
  }

  /* ---------- Buying ---------- */
  const canBuy = (s, c, i) => !!c.market[i] && inBay(c) < baySize(c) && s.cash >= c.market[i].price;
  function buy(s, c, i, now) {
    if (!canBuy(s, c, i)) return null;
    const o = c.market.splice(i, 1)[0];
    s.cash -= o.price;
    const car = { id: c.nextCar++, ...o, paid: o.price, spent: o.price, state: 'bay', doneAt: 0, sellAt: 0, repairing: [] };
    c.cars.push(car);
    return car;
  }
  const car = (c, id) => c.cars.find(x => x.id === id);

  /* ---------- Diagnostics ---------- */
  // Rounded to $10 (not $100) so cheap cars don't pay a big rounding-up.
  const diagnoseCost = car => Math.max(10, Math.round(car.value * K.diagnose / 10) * 10);
  function diagnose(s, c, carId, partIndex) {
    const x = car(c, carId), cost = diagnoseCost(x);
    if (!x || x.known[partIndex] || s.cash < cost) return false;
    s.cash -= cost;
    x.spent += cost;
    x.known[partIndex] = true;
    x.lo[partIndex] = x.hi[partIndex] = x.cond[partIndex];
    return true;
  }
  const unknownParts = x => x.known.map((k, i) => (k ? -1 : i)).filter(i => i >= 0);
  function diagnoseAll(s, c, carId) {
    const x = car(c, carId);
    if (!x || s.cash < diagnoseCost(x) * unknownParts(x).length) return false;
    unknownParts(x).forEach(i => diagnose(s, c, carId, i));
    return true;
  }

  /* ---------- Repairs ---------- */
  // Cost to bring one part to 100% at a given condition.
  const repairCostAt = (x, i, cond) => x.value * (K.labour + K.parts[i].rate * (1 - cond));
  const repairCost = (x, i) => repairCostAt(x, i, x.cond[i]);           // the real price
  const repairCostRange = (x, i) => [repairCostAt(x, i, x.hi[i]), repairCostAt(x, i, x.lo[i])];
  // How much the car's value goes up if this part is repaired.
  const repairGainAt = (x, cond) => x.value * (1 - K.valueFloor) / K.parts.length * (1 - cond);
  const repairGain = (x, i) => repairGainAt(x, x.cond[i]);
  const repairGainRange = (x, i) => [repairGainAt(x, x.hi[i]), repairGainAt(x, x.lo[i])];
  const worthRepairing = (x, i) => x.known[i] && x.cond[i] < 1 && repairGain(x, i) > repairCost(x, i);

  function repair(s, c, carId, parts, now) {
    const x = car(c, carId);
    parts = parts.filter(i => x && x.cond[i] < 1);
    if (!x || x.state !== 'bay' || !parts.length) return false;
    const cost = parts.reduce((a, i) => a + repairCost(x, i), 0);
    if (s.cash < cost) return false;
    s.cash -= cost;
    x.spent += cost;
    x.state = 'repair';
    x.repairing = parts;
    x.doneAt = now + parts.length * K.repairMinutes * MIN;
    return true;
  }

  /* ---------- Selling ---------- */
  const canList = (c, x) => x && x.state === 'bay' && listed(c) < showSize(c);
  function list(s, c, carId, now) {
    const x = car(c, carId);
    if (!canList(c, x)) return false;
    x.state = 'listed';
    x.salePrice = carValue(x);
    x.sellAt = now + K.sellMinutes * MIN;
    return true;
  }

  /* ---------- Specialisation ---------- */
  function setSpec(c, id, now) {
    if (c.spec === id || !spec(id)) return false;
    c.spec = id;
    c.switchUntil = now + K.switchHours * HOUR;
    c.market = [];
    c.marketUntil = c.switchUntil;
    return true;
  }

  E.register('dealership', {
    lumpTaxRate: K.lumpTaxRate,
    create: (typeId, variantId, now) => ({
      price: K.price,
      baseName: 'Car dealership',
      fields: {
        spec: 'mass', switchUntil: 0, market: [], marketUntil: 0, cars: [], nextCar: 1,
        bayLevel: 0, bayUntil: 0, showLevel: 0, showUntil: 0, lotLevel: 0, lotUntil: 0,
        skills: {}, sold: 0, profit: 0, sales: 0, seed: (now || 1) | 0,
      },
    }),
    incomePerHr: () => 0,      // earns by selling, not per hour
    nextEvent(c, t) {
      let next = Infinity;
      const consider = x => { if (x > t && x < next) next = x; };
      for (const x of c.cars) consider(x.state === 'repair' ? x.doneAt : x.state === 'listed' ? x.sellAt : 0);
      consider(c.bayUntil); consider(c.showUntil); consider(c.lotUntil);
      return next;
    },
    applyEvents(c, t, report, earn) {
      for (let i = c.cars.length - 1; i >= 0; i--) {
        const x = c.cars[i], m = model(x.model);
        if (x.state === 'repair' && x.doneAt <= t) {
          for (const p of x.repairing) {
            x.cond[p] = x.lo[p] = x.hi[p] = 1;
            x.known[p] = true;
            const id = K.parts[p].id;
            c.skills[id] = (c.skills[id] || 0) + 1;
          }
          x.state = 'bay'; x.repairing = []; x.doneAt = 0;
          report.events.push({ job: 'routine', uid: c.uid, icon: 'wrench', text: `${m.name} repaired`, sub: 'Ready to list for sale' });
        } else if (x.state === 'listed' && x.sellAt <= t) {
          c.cars.splice(i, 1);
          c.sold++;
          c.sales += x.salePrice;
          c.profit += x.salePrice - x.spent;
          earn(x.salePrice);
          report.events.push({ job: 'routine', uid: c.uid, icon: 'tag', text: `${m.name} sold`, sub: `Profit ${Math.round((x.salePrice / x.spent - 1) * 100)}%` });
        }
      }
      if (c.bayUntil && c.bayUntil <= t) { c.bayLevel++; c.bayUntil = 0; report.events.push({ job: 'big', uid: c.uid, icon: 'wrench', text: `Service bay now holds ${baySize(c)} cars` }); }
      if (c.lotUntil && c.lotUntil <= t) {
        c.lotLevel++; c.lotUntil = 0;
        c.marketUntil = 0;       // fresh, bigger set of offers straight away
        report.events.push({ job: 'big', uid: c.uid, icon: 'car', text: `Car lot now offers ${lotSize(c)} cars` });
      }
      if (c.showUntil && c.showUntil <= t) { c.showLevel++; c.showUntil = 0; report.events.push({ job: 'big', uid: c.uid, icon: 'tag', text: `Showroom now holds ${showSize(c)} cars` }); }
    },
    // Company + upgrades + every car at its true current value.
    value: c => c.invested + c.cars.reduce((a, x) => a + (x.state === 'listed' ? x.salePrice : carValue(x)), 0),
    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers(c) {
      const out = [];
      for (const x of c.cars) {
        if (x.state === 'repair') out.push({ key: 'r' + x.id, label: `Repair ${model(x.model).name}`, rate: 'small', endsAt: x.doneAt, set: t => { x.doneAt = t; } });
        if (x.state === 'listed') out.push({ key: 'l' + x.id, label: `Sell ${model(x.model).name}`, rate: 'small', endsAt: x.sellAt, set: t => { x.sellAt = t; } });
      }
      if (c.bayUntil) out.push({ key: 'bay', label: 'Service bay expansion', rate: 'part', endsAt: c.bayUntil, set: t => { c.bayUntil = t; } });
      if (c.showUntil) out.push({ key: 'show', label: 'Showroom expansion', rate: 'part', endsAt: c.showUntil, set: t => { c.showUntil = t; } });
      if (c.lotUntil) out.push({ key: 'lot', label: 'Car lot expansion', rate: 'part', endsAt: c.lotUntil, set: t => { c.lotUntil = t; } });
      return out;
    },
    shift(c, back) {
      for (const x of c.cars) { x.doneAt = back(x.doneAt); x.sellAt = back(x.sellAt); }
      c.bayUntil = back(c.bayUntil); c.showUntil = back(c.showUntil); c.lotUntil = back(c.lotUntil);
      c.switchUntil = back(c.switchUntil); c.marketUntil = back(c.marketUntil);
    },

    // Extra helpers the screens use:
    spec, model, skillLevel, carValue, valueRange, market, baySize, showSize, lotSize, inBay, listed,
    nextUpgrade, upgrade, canBuy, buy, car, diagnoseCost, diagnose, unknownParts, diagnoseAll,
    repairCost, repairCostRange, repairGain, repairGainRange, worthRepairing, repair,
    canList, list, setSpec,
  });
})();
