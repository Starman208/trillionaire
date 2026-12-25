/* =====================================================================
   biz/farm.js — RULES FOR THE FARM
   ---------------------------------------------------------------------
   Plant a crop in each field → it ripens after a few hours (and then
   waits: crops never rot) → harvest it into the silo → sell it when
   the price is good.

     - Longer crops earn more per hour, so you plant what fits your
       next visit: lettuce if you're back in 2 hours, grapes overnight.
     - Every crop's price moves up to ±40% around its usual price, with
       a new price every 4 hours. Sell now, or keep it in the silo.
     - A full silo stops harvesting until you sell something.
   Numbers are in data.js → farm. The money arrives when you SELL (like
   construction), so the farm has no income per hour of its own.

   The company stores:
     seed       makes its prices different from another farm's
     fields     [{ crop, at, ripeAt, told, last }]
                  crop    what grows there now (null = empty)
                  at      when it was planted; ripeAt when it's ready
                  told    "ripe" was already said in Welcome back
                  last    the crop it had last (the manager replants it)
     silo       { cropId: tonnes }   siloLevel  0…3
     irrigation, tractors   true once bought
     harvested, sales, seedSpent, grown   totals (grown = crops ever harvested)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.farm, HOUR = E.HOUR;

  const crop = id => K.crops.find(x => x.id === id);

  /* ---------- Growing ---------- */

  // Irrigation makes crops grow 20% faster: the time is divided by 1.2.
  const growHours = (c, id) => crop(id).hours / (c.irrigation ? K.irrigation.speed : 1);
  const yieldOf = c => K.yield * (c.tractors ? K.tractors.harvest : 1);
  const isRipe = (f, t) => !!f.crop && f.ripeAt <= t;
  const emptyCount = c => c.fields.filter(f => !f.crop).length;
  const ripeCount = (c, t) => c.fields.filter(f => isRipe(f, t)).length;

  // Why a field can't be planted ('' = it can).
  function plantBlocker(s, c, i, id) {
    const f = c.fields[i];
    if (!f || !crop(id)) return 'none';
    if (f.crop) return 'busy';
    if (s.cash < crop(id).seed) return 'cash';
    return '';
  }
  function plant(s, c, i, id, now) {
    if (plantBlocker(s, c, i, id)) return false;
    s.cash -= crop(id).seed;
    c.seedSpent += crop(id).seed;
    c.fields[i] = { crop: id, at: now, ripeAt: now + growHours(c, id) * HOUR, told: false, last: id };
    return true;
  }
  // Plants every empty field you can pay for. Returns how many.
  function plantAll(s, c, id, now) {
    let n = 0;
    c.fields.forEach((f, i) => { if (plant(s, c, i, id, now)) n++; });
    return n;
  }

  /* ---------- The silo ---------- */

  const siloCap = c => K.silo[c.siloLevel];
  const stored = c => Object.values(c.silo).reduce((a, x) => a + x, 0);
  const room = c => siloCap(c) - stored(c);

  // Harvest one ripe field. Returns 'ok', 'full' (no room) or '' (not ripe).
  function harvest(s, c, i, now) {
    const f = c.fields[i];
    if (!f || !isRipe(f, now)) return '';
    const tonnes = yieldOf(c);
    if (room(c) < tonnes - 1e-9) return 'full';
    c.silo[f.crop] = (c.silo[f.crop] || 0) + tonnes;
    c.harvested++;
    if (!c.grown[f.crop]) {                 // the first of each crop goes in the history
      c.grown[f.crop] = true;
      E.note(s, now, { k: 'crop', name: c.name, crop: f.crop });
    }
    c.fields[i] = { crop: null, at: 0, ripeAt: 0, told: false, last: f.crop };
    E.did(s, 'harvest', 1, now);            // for the daily goals
    return 'ok';
  }
  // Harvests every ripe field there is room for. Returns { n, full }.
  function harvestAll(s, c, now) {
    let n = 0, full = false;
    c.fields.forEach((f, i) => {
      const r = harvest(s, c, i, now);
      if (r === 'ok') n++;
      if (r === 'full') full = true;
    });
    return { n, full };
  }

  /* ---------- Prices ---------- */

  // Which 4-hour block we're in, counted from when the farm was opened
  // (so developer fast-forward brings new prices too).
  const block = (c, t) => Math.floor((t - c.createdAt) / (K.priceHours * HOUR));
  const nextPriceAt = (c, t) => c.createdAt + (block(c, t) + 1) * K.priceHours * HOUR;
  // 0.6…1.4 times the usual price. E.mix: random-looking, but always the
  // same for the same farm and block, so prices needn't be saved.
  function priceMult(c, id, t) {
    const i = K.crops.findIndex(x => x.id === id);
    return Math.round((1 + K.swing * (2 * E.mix(c.seed, i + 1, block(c, t) + 1) - 1)) * 100) / 100;
  }
  const priceOf = (c, id, t) => crop(id).perTonne * priceMult(c, id, t);

  // Sell all of one crop at today's price. Returns the money (0 = none).
  function sell(s, c, id, now) {
    const tonnes = c.silo[id] || 0;
    if (tonnes <= 0) return 0;
    const amount = Math.round(tonnes * priceOf(c, id, now));
    delete c.silo[id];
    c.sales += amount;
    E.earnLump(s, c, amount, now, null);    // held back if tax is overdue
    return amount;
  }
  const sellAll = (s, c, now) => Object.keys(c.silo).reduce((a, id) => a + sell(s, c, id, now), 0);

  /* ---------- Growing the farm ---------- */

  const nextFieldPrice = c => E.up(c, K.fieldPrices[c.fields.length - K.startFields] ?? null);
  const nextSiloPrice = c => E.up(c, K.siloPrices[c.siloLevel] ?? null);
  // Pays `price` and does `act` (all upgrades count as invested).
  function spend(s, c, price, act) {
    if (price === null || price === undefined || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    act();
    return true;
  }
  const buyField = (s, c) => spend(s, c, nextFieldPrice(c), () => c.fields.push({ crop: null, at: 0, ripeAt: 0, told: false, last: null }));
  const buySilo = (s, c) => spend(s, c, nextSiloPrice(c), () => { c.siloLevel++; });
  const buyIrrigation = (s, c) => !c.irrigation && spend(s, c, E.up(c, K.irrigation.price), () => { c.irrigation = true; });
  const buyTractors = (s, c) => !c.tractors && spend(s, c, E.up(c, K.tractors.price), () => { c.tractors = true; });

  E.register('farm', {
    create: () => ({
      price: K.price,
      baseName: 'Farm',
      fields: {
        seed: Math.floor(Math.random() * 1e9),
        fields: Array.from({ length: K.startFields }, () => ({ crop: null, at: 0, ripeAt: 0, told: false, last: null })),
        silo: {}, siloLevel: 0, irrigation: false, tractors: false,
        harvested: 0, sales: 0, seedSpent: 0, grown: {},
      },
    }),
    incomePerHr: () => 0,                   // it earns when you sell
    lumpTaxRate: K.lumpTaxRate,
    nextEvent(c, t) {
      let n = Infinity;
      for (const f of c.fields) if (f.crop && f.ripeAt > t && f.ripeAt < n) n = f.ripeAt;
      // New prices matter while there's something to sell (a manager may sell then).
      if (stored(c) > 0) n = Math.min(n, nextPriceAt(c, t));
      return n;
    },
    applyEvents(c, t, report) {
      const fresh = c.fields.filter(f => isRipe(f, t) && !f.told);
      if (!fresh.length) return;
      fresh.forEach(f => { f.told = true; });
      const names = [...new Set(fresh.map(f => crop(f.crop).name.toLowerCase()))].join(', ');
      report.events.push({ job: 'routine', uid: c.uid, icon: 'sprout', text: `${c.name}: ${fresh.length === 1 ? 'a field is' : fresh.length + ' fields are'} ripe`, sub: `${names[0].toUpperCase() + names.slice(1)}. Harvest and replant` });
    },
    // The farm, plus what's in the silo at its usual price.
    value: c => c.invested + Object.keys(c.silo).reduce((a, id) => a + c.silo[id] * crop(id).perTonne, 0),
    timers(c) {
      const out = [];
      c.fields.forEach((f, i) => { if (f.crop) out.push({ key: 'field-' + i, label: `Field ${i + 1}: ${crop(f.crop).name.toLowerCase()}`, rate: 'small', endsAt: f.ripeAt, set: t => { f.ripeAt = t; } }); });
      return out;
    },
    shift(c, back) {
      for (const f of c.fields) { f.at = back(f.at); f.ripeAt = back(f.ripeAt); }
    },

    // Extra helpers the screens, managers and goals use:
    crop, growHours, yieldOf, isRipe, emptyCount, ripeCount, plantBlocker, plant, plantAll,
    siloCap, stored, room, harvest, harvestAll, block, nextPriceAt, priceMult, priceOf, sell, sellAll,
    nextFieldPrice, nextSiloPrice, buyField, buySilo, buyIrrigation, buyTractors,
  });
})();
