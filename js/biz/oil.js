/* =====================================================================
   biz/oil.js — RULES FOR OIL & GAS
   ---------------------------------------------------------------------
   Wells give a daily production (oil in barrels, gas in m³). Supply
   contracts come one after another: each needs a minimum production,
   runs on a timer, and then pays its amount every hour for good.
   Numbers are in data.js → oil.

   The company stores:
     wells     { oil, gas }       wells that are pumping
     drill     { oil, gas, until } or null — an order being drilled
     done      how many contracts are concluded (they pay forever)
     signing   0, or the moment the contract being signed concludes
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const O = E.D.oil, MIN = 60 * 1000;

  /* ---------- The contract list, worked out once from data.js ---------- */
  const K = O.contracts;
  const CONTRACTS = (() => {
    const out = [];
    let spend = 0;                                     // what the wells so far are worth
    for (let k = 0; k < K.count; k++) {
      const along = k / (K.count - 1);                 // 0 for the first … 1 for the last
      const pay = K.pay1 * Math.pow(K.growth, k);
      const payback = K.payback1 * Math.pow(K.paybackLast / K.payback1, along);
      spend += pay * payback;
      // The first few contracts need only gas; oil comes in gradually
      // until the money is split half and half from the 9th on.
      const oilShare = 0.5 * Math.min(1, k / 8);
      const oilWells = Math.round(spend * oilShare / O.wells.oil.price);
      const gasWells = Math.max(1, Math.round(spend * (1 - oilShare) / O.wells.gas.price));
      const round = Math.floor(k / O.customers.length);
      out.push({
        n: k + 1,
        customer: O.customers[k % O.customers.length] + ['', ' II', ' III', ' IV', ' V'][round],
        pay,
        needOil: oilWells * O.wells.oil.perDay,
        needGas: gasWells * O.wells.gas.perDay,
        minutes: K.minutes1 * Math.pow(K.minutesLast / K.minutes1, along),
      });
    }
    return out;
  })();

  // Production per day from the wells that are pumping.
  const output = (c, kind) => c.wells[kind] * O.wells[kind].perDay;
  // Income from all concluded contracts.
  const incomeOf = c => CONTRACTS.slice(0, c.done).reduce((a, x) => a + x.pay, 0);
  // The next contract (null when all 62 are done).
  const next = c => CONTRACTS[c.done] || null;
  const meets = c => { const x = next(c); return !!x && output(c, 'oil') >= x.needOil && output(c, 'gas') >= x.needGas; };

  /* ---------- Drilling ---------- */
  const drillCost = (oil, gas) => oil * O.wells.oil.price + gas * O.wells.gas.price;
  const drillMinutes = n => O.drillMinutes * (1 + Math.log2(Math.max(1, n)));
  const canDrill = (s, c, oil, gas) => !c.drill && oil + gas > 0 && s.cash >= drillCost(oil, gas);
  function drillOrder(s, c, oil, gas, now) {
    if (!canDrill(s, c, oil, gas)) return false;
    const cost = drillCost(oil, gas);
    s.cash -= cost;
    c.invested += cost;
    c.drill = { oil, gas, until: now + drillMinutes(oil + gas) * MIN };
    return true;
  }
  // How many more wells of each kind the next contract needs.
  function shortfall(c) {
    const x = next(c);
    if (!x) return { oil: 0, gas: 0 };
    const pending = c.drill || { oil: 0, gas: 0 };
    const missing = (kind, need) => Math.max(0, Math.ceil(need / O.wells[kind].perDay) - c.wells[kind] - pending[kind]);
    return { oil: missing('oil', x.needOil), gas: missing('gas', x.needGas) };
  }

  /* ---------- Contracts ---------- */
  const canSign = c => !c.signing && meets(c);
  function sign(c, now) {
    if (!canSign(c)) return false;
    c.signing = now + next(c).minutes * MIN;
    return true;
  }

  E.register('oil', {
    create: (typeId, variantId, now) => ({
      price: O.price,
      baseName: 'Oil and Gas Company',
      fields: { wells: { ...O.startWells }, drill: null, done: 0, signing: 0 },
    }),
    incomePerHr: c => incomeOf(c),
    nextEvent(c, t) {
      let n = Infinity;
      if (c.drill && c.drill.until > t) n = c.drill.until;
      if (c.signing > t && c.signing < n) n = c.signing;
      return n;
    },
    applyEvents(c, t, report) {
      if (c.drill && c.drill.until <= t) {
        c.wells.oil += c.drill.oil;
        c.wells.gas += c.drill.gas;
        report.events.push({ uid: c.uid, icon: 'droplet', text: `${c.name}: ${c.drill.oil + c.drill.gas} new wells pumping`, sub: '' });
        c.drill = null;
      }
      if (c.signing && c.signing <= t) {
        const x = next(c);
        c.done++;
        c.signing = 0;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'droplet', text: `${c.name}: contract with ${x.customer}`, sub: 'Pays every hour from now on' });
      }
    },
    value: c => c.invested,
    timers(c) {
      const out = [];
      if (c.drill) out.push({ key: 'drill', label: `Drilling ${c.drill.oil + c.drill.gas} wells`, rate: 'part', endsAt: c.drill.until, set: t => { c.drill.until = t; } });
      if (c.signing) out.push({ key: 'sign', label: `Contract with ${next(c).customer}`, rate: 'part', endsAt: c.signing, set: t => { c.signing = t; } });
      return out;
    },
    shift(c, back) {
      if (c.drill) c.drill.until = back(c.drill.until);
      c.signing = back(c.signing);
    },

    // Extra helpers the screens use:
    CONTRACTS, output, incomeOf, next, meets, drillCost, drillMinutes, canDrill, drillOrder, shortfall, canSign, sign,
  });
})();
