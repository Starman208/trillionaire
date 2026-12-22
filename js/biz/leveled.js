/* =====================================================================
   biz/leveled.js — RULES FOR SHOPS AND FACTORIES
   ---------------------------------------------------------------------
   You open the business at level 1, then pay for upgrades ("open new
   workshops" for factories). Each upgrade runs on a real-time timer;
   the business keeps earning at its old level until the timer ends,
   then jumps to the new level. Income and prices for every variant
   are in data.js → leveled.
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D;

  // Find the numbers for a company's variant (e.g. Shop → Local shop).
  const variant = c => D.leveled[c.type].variants.find(v => v.id === c.variant);

  // A value that grows by the same % each step, from `first` at step 0
  // to `last` at step `steps`. (Used for income and for timers.)
  const curve = (first, last, step, steps) =>
    steps <= 0 ? first : first * Math.pow(last / first, step / steps);

  // Income per hour at a given level.
  const incomeAt = (v, level) => curve(v.income1, v.incomeMax, level - 1, v.maxLevel - 1);

  // Price of the upgrade from `level` to `level + 1`.
  const upgradeCost = (v, level) => v.upCost1 * Math.pow(v.upGrowth, level - 1);

  // What the next upgrade of this company costs you (a director can change it).
  const priceOf = c => E.up(c, upgradeCost(variant(c), c.level));

  // Price of all the upgrades from level `from` to level `to` added up.
  function upgradesCost(v, from, to) {
    let sum = 0;
    for (let l = from; l < to; l++) sum += upgradeCost(v, l);
    return sum;
  }

  // Seconds the upgrade from `level` to `level + 1` takes.
  // (Pass the save: the Clothing brand's perk makes upgrades faster.)
  const upgradeSeconds = (v, level, s) => curve(v.timer1, v.timerMax, level - 1, v.maxLevel - 2) * (E.perk(s, 'clothing').upgradeTime || 1) * E.quick(s, 1);

  const isMaxed = c => c.level >= variant(c).maxLevel;

  // What pressing "Upgrade" would do right now.
  function upgradePlan(s, c) {
    const v = variant(c);
    if (isMaxed(c)) return { maxed: true };
    if (c.busyUntil) return { busy: true };
    const cost = priceOf(c);
    return {
      cost,
      seconds: upgradeSeconds(v, c.level, s),
      gain: incomeAt(v, c.level + 1) - incomeAt(v, c.level),
      affordable: s.cash >= cost,
    };
  }

  function upgrade(s, c, now) {
    const p = upgradePlan(s, c);
    if (!p.cost || !p.affordable) return false;
    s.cash -= p.cost;
    c.invested += p.cost;
    c.busyUntil = now + p.seconds * 1000;
    E.did(s, 'upgrade', 1, now);            // for the daily goals
    return true;
  }

  E.register('leveled', {
    create(typeId, variantId) {
      const vs = D.leveled[typeId].variants;
      const v = vs.find(x => x.id === variantId) || vs[0];
      return {
        price: v.price,
        baseName: v.name,
        fields: { variant: v.id, level: 1, busyUntil: 0 },
      };
    },
    incomePerHr: c => incomeAt(variant(c), c.level),
    nextEvent: c => c.busyUntil || Infinity,
    applyEvents(c, t, report) {
      if (c.busyUntil && c.busyUntil <= t) {
        c.level++;
        c.busyUntil = 0;
        const word = D.leveled[c.type].stageWord;
        report.events.push({ job: 'big', uid: c.uid, icon: 'trending-up', text: `${c.name} reached ${word.toLowerCase()} ${c.level}` });
      }
    },
    value: c => c.invested,
    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers: c => (c.busyUntil ? [{ key: 'up', label: `${D.leveled[c.type].stageWord} ${c.level + 1}`, endsAt: c.busyUntil, set: t => { c.busyUntil = t; } }] : []),
    shift: (c, back) => { c.busyUntil = back(c.busyUntil); },

    // Extra helpers the screens use:
    variant, incomeAt, upgradeCost, priceOf, upgradesCost, upgradeSeconds, isMaxed, upgradePlan, upgrade,
  });
})();
