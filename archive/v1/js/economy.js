/* =====================================================================
   economy.js — THE RULES OF THE GAME
   ---------------------------------------------------------------------
   Pure game logic: no buttons, no colours, nothing on screen. It takes
   the game "state" (an object holding your cash, businesses, etc.),
   changes it according to the rules, and hands it back.

   Keeping rules separate from the screen means:
     1. You can test the economy without a phone (see tools/simulate.js).
     2. You can redesign the look without breaking the maths.
   ===================================================================== */

const Economy = (() => {
  // In the browser GameData is a global from data.js; in Node we require it.
  const D = (typeof GameData !== 'undefined') ? GameData : require('./data.js');

  /* ---------- Look-ups ---------------------------------------------- */

  // One map with every business AND merged business, keyed by id.
  const DEFS = {};
  D.businesses.forEach((b, i) => {
    DEFS[b.id] = { ...b, kind: 'business', tier: i, upgradeBase: b.cost };
  });
  D.mergers.forEach((m, i) => {
    DEFS[m.id] = { ...m, kind: 'merged', tier: 100 + i };
  });
  const LUX = Object.fromEntries(D.luxury.map(x => [x.id, x]));

  const def = id => DEFS[id];

  /* ---------- A brand-new save --------------------------------------- */

  function newGame(now) {
    return {
      version: 1,
      cash: D.startingCash,
      createdAt: now,
      lastTick: now,       // last moment income was added
      totalEarned: 0,      // all money ever earned (after tax)
      totalTax: 0,
      owned: {},           // id -> { level, invested, busyUntil, busyLevel }
      mergesDone: {},      // mergerId -> timestamp
      luxury: {},          // itemId -> timestamp bought
      badges: {},          // badgeId -> timestamp earned
      settings: { buyQty: 1 },
    };
  }

  /* ---------- Income maths ------------------------------------------- */

  // Product of all milestone multipliers reached at this level.
  function milestoneMult(level) {
    let m = 1;
    for (const ms of D.milestones) if (level >= ms.level) m *= ms.mult;
    return m;
  }

  // Next milestone strictly above this level (or null at the top).
  function nextMilestone(level) {
    return D.milestones.find(ms => ms.level > level) || null;
  }

  // Income per second of one business at a given level (before tax).
  function incomeAt(d, level) {
    if (level <= 0) return 0;
    return d.incomePerSec * level * milestoneMult(level);
  }

  // Price to go from `level` to `level + 1`.
  function levelCost(d, level) {
    return d.upgradeBase * D.upgradeCostFirst * Math.pow(D.upgradeCostGrowth, level - 1);
  }

  function grossPerSec(state) {
    let total = 0;
    for (const id in state.owned) total += incomeAt(DEFS[id], state.owned[id].level);
    return total;
  }

  // Tax works on hourly income, slab by slab, like income tax.
  function taxPerSec(gross) {
    const perHour = gross * 3600;
    let tax = 0, floor = 0;
    for (const band of D.taxBands) {
      if (perHour > floor) tax += (Math.min(perHour, band.upToPerHour) - floor) * band.rate;
      floor = band.upToPerHour;
    }
    return tax / 3600;
  }

  function netPerSec(state) {
    const g = grossPerSec(state);
    return g - taxPerSec(g);
  }

  /* ---------- Time passing ------------------------------------------- */

  /* Moves the game forward to `now`: adds income and finishes any
     upgrade timers. Timers can finish in the middle of the gap (e.g.
     while your phone was locked), so we walk forward timer by timer,
     paying the right income for each stretch. Returns what happened. */
  function advance(state, now) {
    const report = { earned: 0, completed: [] };
    let t = state.lastTick;
    if (now <= t) return report;

    while (true) {
      // Find the earliest timer that finishes before `now`.
      let nextId = null, nextT = now;
      for (const id in state.owned) {
        const o = state.owned[id];
        if (o.busyUntil && o.busyUntil <= nextT) { nextT = o.busyUntil; nextId = id; }
      }
      // Pay income for the stretch t → nextT at current levels.
      const g = grossPerSec(state), tax = taxPerSec(g);
      const secs = (nextT - t) / 1000;
      state.cash += (g - tax) * secs;
      state.totalEarned += (g - tax) * secs;
      state.totalTax += tax * secs;
      report.earned += (g - tax) * secs;
      t = nextT;
      if (!nextId) break;
      // Finish that timer: the business jumps to its new level.
      const o = state.owned[nextId];
      o.level = o.busyLevel;
      o.busyUntil = 0; o.busyLevel = 0;
      report.completed.push({ id: nextId, level: o.level });
    }
    state.lastTick = now;
    return report;
  }

  /* ---------- Buying a business -------------------------------------- */

  // A business is visible/buyable once you own the rung below it
  // (the first rung is always available).
  function isUnlocked(state, id) {
    const d = DEFS[id];
    if (d.kind !== 'business') return false;
    if (d.tier === 0) return true;
    const prev = D.businesses[d.tier - 1].id;
    return everOwned(state, prev);
  }
  // Ever owned = owned now, or used up in a merger at some point.
  function everOwned(state, id) {
    if (state.owned[id]) return true;
    return D.mergers.some(m => state.mergesDone[m.id] && m.needs.some(([n]) => n === id));
  }

  function buy(state, id) {
    const d = DEFS[id];
    if (!d || d.kind !== 'business' || state.owned[id]) return false;
    if (!isUnlocked(state, id) || state.cash < d.cost) return false;
    state.cash -= d.cost;
    state.owned[id] = { level: 1, invested: d.cost, busyUntil: 0, busyLevel: 0 };
    return true;
  }

  /* ---------- Upgrading ---------------------------------------------- */

  /* Works out what pressing "Upgrade" would do with the chosen quantity
     (1, 10, 25 or 'max'). You can never upgrade PAST a milestone in one
     go: buying stops at the milestone level, and that last level
     starts the expansion timer. */
  function upgradePlan(state, id, qty) {
    const d = DEFS[id], o = state.owned[id];
    if (!o) return null;
    if (o.busyUntil) return { busy: true, levels: 0, cost: 0 };
    if (o.level >= D.maxLevel) return { maxed: true, levels: 0, cost: 0 };

    const ms = nextMilestone(o.level);
    const cap = (ms ? ms.level : D.maxLevel) - o.level; // levels until the milestone
    const want = qty === 'max' ? cap : Math.min(qty, cap);

    let levels = 0, cost = 0;
    for (let i = 0; i < want; i++) {
      const c = levelCost(d, o.level + i);
      if (qty === 'max' && cost + c > state.cash && levels > 0) break;
      cost += c; levels++;
    }
    const target = o.level + levels;
    const hitsMilestone = ms && target === ms.level;
    return {
      levels, cost, target,
      milestone: hitsMilestone ? ms : null,
      seconds: hitsMilestone ? ms.seconds : 0,
      incomeGain: incomeAt(d, target) - incomeAt(d, o.level),
      affordable: cost <= state.cash,
    };
  }

  function upgrade(state, id, qty, now) {
    const p = upgradePlan(state, id, qty);
    if (!p || !p.levels || !p.affordable) return null;
    const o = state.owned[id];
    state.cash -= p.cost;
    o.invested += p.cost;
    if (p.milestone) {          // milestone: start the expansion timer
      o.level = p.target - 1;   // the levels before the milestone apply now
      o.busyLevel = p.target;
      o.busyUntil = now + p.seconds * 1000;
    } else {
      o.level = p.target;
    }
    return p;
  }

  /* ---------- Mergers ------------------------------------------------ */

  function mergeStatus(state, mergerId) {
    const m = DEFS[mergerId];
    const parts = m.needs.map(([id, lvl]) => {
      const o = state.owned[id];
      const have = o ? o.level : 0;
      return { id, need: lvl, have, ok: !!o && have >= lvl && !o.busyUntil, busy: !!(o && o.busyUntil) };
    });
    const lose = parts.reduce((s, p) => s + (state.owned[p.id] ? incomeAt(DEFS[p.id], p.have) : 0), 0);
    return {
      done: !!state.mergesDone[mergerId],
      parts,
      allParts: parts.every(p => p.ok),
      affordable: state.cash >= m.fee,
      ready: !state.mergesDone[mergerId] && parts.every(p => p.ok) && state.cash >= m.fee,
      gain: incomeAt(m, 1),
      lose,
    };
  }

  function merge(state, mergerId, now) {
    const st = mergeStatus(state, mergerId);
    if (!st.ready) return false;
    const m = DEFS[mergerId];
    let invested = m.fee;
    for (const [id] of m.needs) { invested += state.owned[id].invested; delete state.owned[id]; }
    state.cash -= m.fee;
    state.owned[mergerId] = { level: 1, invested, busyUntil: 0, busyLevel: 0 };
    state.mergesDone[mergerId] = now;
    return true;
  }

  /* ---------- Luxury ------------------------------------------------- */

  function buyLuxury(state, itemId, now) {
    const it = LUX[itemId];
    if (!it || state.luxury[itemId] || state.cash < it.price) return false;
    state.cash -= it.price;
    state.luxury[itemId] = now;
    return true;
  }

  function luxuryValue(state) {
    let v = 0;
    for (const id in state.luxury) v += LUX[id].price;
    return v;
  }

  /* ---------- Net worth & badges ------------------------------------- */

  // Net worth = cash + everything invested in businesses + luxury items.
  function netWorth(state) {
    let v = state.cash + luxuryValue(state);
    for (const id in state.owned) v += state.owned[id].invested;
    return v;
  }

  // Returns the badges newly earned right now (and records them).
  function checkBadges(state, now) {
    const nw = netWorth(state);
    const levels = Object.values(state.owned).map(o => o.level);
    const top = levels.length ? Math.max(...levels) : 0;
    const luxCount = Object.keys(state.luxury).length;
    const tests = {
      first:     () => Object.keys(state.owned).length > 0,
      million:   () => nw >= 1e6,
      billion:   () => nw >= 1e9,
      trillion:  () => nw >= 1e12,
      quad:      () => nw >= 1e15,
      bronze:    () => top >= 10,
      gold:      () => top >= 50,
      diamond:   () => top >= 100,
      merger:    () => Object.keys(state.mergesDone).length > 0,
      allmerge:  () => D.mergers.every(m => state.mergesDone[m.id]),
      ladder:    () => everOwned(state, 'fusion'),
      collector: () => luxCount >= 10,
      lifestyle: () => luxCount >= D.luxury.length,
    };
    const fresh = [];
    for (const b of D.badges) {
      if (!state.badges[b.id] && tests[b.id] && tests[b.id]()) {
        state.badges[b.id] = now;
        fresh.push(b);
      }
    }
    return fresh;
  }

  return {
    D, def, newGame, milestoneMult, nextMilestone, incomeAt, levelCost,
    grossPerSec, taxPerSec, netPerSec, advance,
    isUnlocked, everOwned, buy, upgradePlan, upgrade,
    mergeStatus, merge, buyLuxury, luxuryValue, netWorth, checkBadges,
  };
})();

if (typeof module !== 'undefined') module.exports = Economy;
