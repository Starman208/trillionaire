/* =====================================================================
   biz/programme.js — RULES FOR STAGED PROGRAMMES (merged companies)
   ---------------------------------------------------------------------
   Used by the Space agency and the Holding company. The company earns
   a base income from the start. Then you work through a list of stages
   (research → licence → first rocket …): each stage costs money and
   runs on a timer, and when it's done the company earns more, for good.
   One stage at a time. The numbers are in data.js → programmes.
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D, HOUR = E.HOUR;

  const cfg = c => D.programmes[c.type];
  const count = c => cfg(c).stages.length;

  // A value that grows by the same % each step from `a` (step 0) to `b`.
  const curve = (a, b, k, n) => (n <= 0 ? a : a * Math.pow(b / a, k / n));

  // Stage k (0 = the first): its name, price, hours and extra income.
  function stage(c, k) {
    const P = cfg(c), n = count(c) - 1;
    if (k >= count(c)) return null;
    const cost = P.cost1 * Math.pow(P.growth, k);
    return {
      k, name: P.stages[k], cost,
      hours: curve(P.hours1, P.hoursLast, k, n),
      gain: cost / curve(P.payback1, P.paybackLast, k, n),
    };
  }

  // Income with `done` stages finished.
  function incomeWith(c, done) {
    let sum = cfg(c).base;
    for (let k = 0; k < done; k++) sum += stage(c, k).gain;
    return sum;
  }

  const isDone = c => c.stage >= count(c);
  const next = c => E.upOf(c, stage(c, c.stage), 'cost');

  function canStart(s, c) {
    const x = next(c);
    return !!x && !c.busyUntil && s.cash >= x.cost;
  }
  function startStage(s, c, now) {
    if (!canStart(s, c)) return false;
    const x = next(c);
    s.cash -= x.cost;
    c.invested += x.cost;
    c.busyUntil = now + E.quick(s, x.hours) * HOUR;
    return true;
  }

  E.register('programme', {
    // Merged companies are opened by js/biz/mergers.js; the price is the fee.
    create: typeId => ({
      price: E.type(typeId).from,
      baseName: E.type(typeId).name,
      fields: { stage: 0, busyUntil: 0 },
    }),
    incomePerHr: c => incomeWith(c, c.stage),
    nextEvent: c => c.busyUntil || Infinity,
    applyEvents(c, t, report) {
      if (c.busyUntil && c.busyUntil <= t) {
        const x = next(c);
        c.stage++;
        c.busyUntil = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: E.type(c.type).icon, text: `${c.name}: ${x.name} complete`, sub: 'Income is higher from now on' });
      }
    },
    value: c => c.invested,
    timers: c => (c.busyUntil ? [{ key: 'stage', label: next(c).name, endsAt: c.busyUntil, set: t => { c.busyUntil = t; } }] : []),
    shift: (c, back) => { c.busyUntil = back(c.busyUntil); },

    // Extra helpers the screens use:
    cfg, count, stage, incomeWith, isDone, next, canStart, startStage,
  });
})();
