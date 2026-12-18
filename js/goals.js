/* =====================================================================
   goals.js — DAILY GOALS
   ---------------------------------------------------------------------
   Three small goals a day (easy, medium, big) that pay Stars, plus a
   bonus for finishing all three. New ones arrive at midnight on the
   phone's clock. No streaks: a missed day is simply replaced.

   Saved in s.goals as
     { list: [{ id: 'cars', need: 3, have: 1, paid: 0 }, …],
       until:   <midnight: when these goals end>,
       swapped: false,    ← the one free swap has been used
       bonus:   0,        ← time the all-three bonus was earned
       last:    ['tax', …] }  ← the day before's goals, to avoid repeats
   A goal's size comes from its place: list[0] is easy, [1] medium, [2] big.

   HOW COUNTING WORKS
   The rest of the rules never look at goals. They just call out what
   happened: Economy.did(s, 'upgrade', 1, now). This file listens, and
   adds it up if one of today's goals is about that. `at` is the moment
   it happened, so something that finished while the app was closed
   counts for the right day.

   TO ADD A GOAL: write an entry in KINDS below, call Economy.did()
   where the thing happens, and add its words in screens/goals.js.
   ===================================================================== */

const Goals = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D, G = D.goals, HOUR = E.HOUR;
  const M = E.mechanics;                          // each business's own rules
  const SIZES = ['easy', 'medium', 'big'];

  /* ---------- Helpers for "can this player do it today?" ---------- */

  const ofKind = (s, mech) => s.companies.filter(c => E.type(c.type).mechanic === mech);

  // Jobs a manager does don't count, so only companies without one do.
  const byHand = (s, mech) => ofKind(s, mech).filter(c => !E.managed(c));
  const investing = c => E.managed(c) && c.manager.invest;

  // Income per hour WITHOUT boosts: a boost running at midnight shouldn't
  // make the whole day's goal harder.
  const steady = (s, t) => s.companies.reduce((a, c) => a + E.incomePerHr(c, t) * E.perkIncome(s, c), 0) + E.portfolioBase(s, t);

  // Money you can count on: your cash plus a few hours of income.
  const budget = (s, t) => s.cash + steady(s, t) * G.budgetHours;

  // 1,234,567 → 1,200,000: a target that's nice to read.
  function tidy(x) {
    const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1));
    return Math.round(x / p) * p;
  }

  /* "Earn N hours' worth of income". When fewer than fullDay (15) hours
     are left until midnight, N shrinks in step, so it can still be done:
     with 5 hours left, 12 hours' worth becomes 4. */
  const earn = hours => (s, t, left) => {
    const x = steady(s, t) * hours * Math.min(1, left / G.fullDay);
    return x >= 100 ? tidy(x) : 0;
  };

  /* How many upgrades (shops, factories, banks) could be started today?
     Adds up the cheapest ones until the money runs out; 3 at most. */
  function upgrades(s, t, left) {
    const costs = [];
    for (const c of s.companies) {
      const kind = E.type(c.type).mechanic;
      if ((kind !== 'leveled' && kind !== 'bank') || investing(c)) continue;
      // An upgrade is already running? Then look at the one after it.
      if (c.busyUntil > t + left * HOUR) continue;
      const next = c.busyUntil > t ? { ...c, level: c.level + 1 } : c;
      if (M[kind].isMaxed(next)) continue;
      costs.push(kind === 'bank' ? M.bank.upgradeCost(next) : M.leveled.upgradeCost(M.leveled.variant(next), next.level));
    }
    let money = budget(s, t), n = 0;
    for (const x of costs.sort((a, b) => a - b)) if (n < 3 && (money -= x) >= 0) n++;
    return n;
  }

  // Vehicles: is there room (or will worn-out ones make room) for enough?
  function vehicles(s, t, left) {
    const F = M.fleet, fleets = byHand(s, 'fleet');
    let room = 0, running = 0, cheapest = Infinity;
    for (const c of fleets) {
      room += F.free(c) + F.wornCount(c, t + left * HOUR);
      running += F.activeCount(c, t);
      cheapest = Math.min(cheapest, ...F.cfg(c).models.map(m => m.price));
    }
    const n = Math.min(50, Math.max(5, Math.round(running / 20)));
    return room >= n && budget(s, t) >= cheapest * n ? n : 0;
  }

  function buildings(s, t, left) {
    const K = M.construction;
    for (const c of byHand(s, 'construction')) {
      const n = 3 + Math.min(7, Math.floor((c.sold || 0) / 25));
      if (K.readyCount(c) >= n) return n;
      // The 7% is the fee for buying missing materials.
      if (D.construction.buildings.some(b => K.isUnlocked(c, b) && b.hours <= left * 0.6
          && K.fullCost(b) * n * (1 + D.construction.refillFee) <= budget(s, t))) return n;
    }
    return 0;
  }

  function usedCars(s, t, left) {
    const K = M.dealership, n = 3;
    return byHand(s, 'dealership').some(c => {
      if (left < 2 || c.switchUntil > t + (left - 2) * HOUR) return false;   // too late to buy, repair and sell
      const price = Math.max(...K.spec(c.spec).models.map(m => m.value));
      return c.cars.length >= n || budget(s, t) >= price * n;
    }) ? n : 0;
  }

  function projects(s, t, left) {
    for (const c of byHand(s, 'it')) {
      if (c.strike) continue;
      const n = 2 + Math.min(4, Math.floor(c.done / 50));
      if (c.jobs.filter(j => j.doneAt <= t + left * HOUR).length >= n) return n;
      // Or one free team that can deliver n projects one after another.
      if (D.it.projects.some(p => { const tm = M.it.team(c, p.id); return tm.ok && tm.hours * n <= left * 0.7; })) return n;
    }
    return 0;
  }

  const improvable = (s, t, left) => (s.props || []).some(x =>
    (!x.work || x.work.endsAt <= t + left * HOUR / 2) &&
    RealEstate.todo(x).some(u => (!x.work || x.work.id !== u.id) && RealEstate.upCost(x.id, u.id) <= budget(s, t)));

  const designable = (s, t, left) => ofKind(s, 'carmaker').some(c =>
    c.lines.some(l => !l.dev || l.dev.until <= t + left * HOUR / 2) &&
    D.carmaker.groups.some(g => M.carmaker.devCost(g.id) <= budget(s, t)));

  // A crew that is free (or will be by half of the day), money for a
  // survey and a mine, and time for the survey.
  const minable = (s, t, left) => left >= 3 && byHand(s, 'mining').some(c =>
    c.crews.some(w => !w.dig && (!w.mine || w.mine.endsAt <= t + left * HOUR / 2)) &&
    Math.min(...D.mining.minerals.map(m => M.mining.digCost(m.id) + M.mining.surveyCost(m.id))) <= budget(s, t));
  // Room for another plant, and it would really be used: some demand goes
  // unserved, or a lot of it is served with fuel-burning gas.
  const plantable = (s, t) => ofKind(s, 'power').some(c =>
    D.power.plants.some(p => !c.builds[p.id] && M.power.buildCost(p.id, D.power.unit) <= budget(s, t)) &&
    M.power.today(c, t).some(x => x.short + x.out.gas > x.demand * 0.2));
  const researchable = (s, t, left) => ofKind(s, 'chips').some(c => {
    const x = D.chips.steps[c.node + (c.research ? 2 : 1)];     // one is running? Then the one after it
    return x && c.research <= t + left * HOUR / 2 && x.cost <= budget(s, t);
  });
  // A farm you run yourself, and time for a crop to grow: up to 6 fields.
  const harvests = (s, t, left) => (left < 3 ? 0 : Math.min(6, Math.max(0, ...byHand(s, 'farm').map(c => c.fields.length))));
  // Room for another food brand, and money for the cheapest one.
  const brandable = (s, t) => ofKind(s, 'foodgiant').some(c => c.brands.length < D.foodgiant.maxBrands &&
    Math.min(...D.foodgiant.cats.flatMap(k => D.foodgiant.qualities.map(q => M.foodgiant.brandCost({ cat: k.id, quality: q.id })))) <= budget(s, t));
  const trainable = (s, t, left) => ofKind(s, 'ailab').some(c => !investing(c) &&
    c.model + (c.run ? 1 : 0) < D.ailab.models && (!c.run || M.ailab.endsAt(c) <= t + left * HOUR / 2) && M.ailab.fee(c) <= budget(s, t));

  /* ---------- The goals ----------
       size   easy, medium or big
       on     what it counts (the name used in Economy.did)
       need   (s, t, left) → how many, or 0 if you can't do it today
              (left = hours until midnight)
       spare  only used when nothing else of that size is possible */
  const KINDS = {
    earn1:    { size: 'easy',   on: 'earn',    need: earn(G.earnHours.easy) },
    tax:      { size: 'easy',   on: 'tax',     need: (s, t) => Math.min(3, s.companies.filter(c => !E.managed(c) && (c.taxDebt > 0 || E.incomePerHr(c, t) > 0)).length) },
    share:    { size: 'easy',   on: 'share',   need: (s, t) => (Shares.list.some(x => Shares.maxBuy(s, x.id, t) > 0) ? 1 : 0) },
    upgrade:  { size: 'medium', on: 'upgrade', need: upgrades },
    vehicles: { size: 'medium', on: 'vehicle', need: vehicles },
    builds:   { size: 'medium', on: 'sale:construction', need: buildings },
    cars:     { size: 'medium', on: 'sale:dealership',   need: usedCars },
    projects: { size: 'medium', on: 'sale:it', need: projects },
    mine:     { size: 'medium', on: 'mine',    need: (s, t, left) => (minable(s, t, left) ? 1 : 0) },
    plant:    { size: 'medium', on: 'plant',   need: (s, t) => (plantable(s, t) ? 1 : 0) },
    harvest:  { size: 'medium', on: 'harvest', need: harvests },
    earn2:    { size: 'medium', on: 'earn',    need: earn(G.earnHours.medium), spare: true },
    earn3:    { size: 'big',    on: 'earn',    need: earn(G.earnHours.big) },
    improve:  { size: 'big',    on: 'improve', need: (s, t, left) => (improvable(s, t, left) ? 1 : 0) },
    open:     { size: 'big',    on: 'open',    need: (s, t) => (E.slotsFree(s) > 0 && budget(s, t) >= E.startPrice('shop', 'local') ? 1 : 0) },
    design:   { size: 'big',    on: 'design',  need: (s, t, left) => (designable(s, t, left) ? 1 : 0) },
    research: { size: 'big',    on: 'research', need: (s, t, left) => (researchable(s, t, left) ? 1 : 0) },
    train:    { size: 'big',    on: 'train',   need: (s, t, left) => (trainable(s, t, left) ? 1 : 0) },
    brand:    { size: 'big',    on: 'brand',   need: (s, t) => (brandable(s, t) ? 1 : 0) },
  };

  /* ---------- Choosing the day's goals ---------- */

  // The next midnight on the phone's clock. (Adding 24 hours would be
  // wrong on the two days a year when the clocks change.)
  function midnight(t) {
    const d = new Date(t);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  }

  // Everything of one size that can be done today: [{ id, need }, …]
  function options(s, size, t, until) {
    const left = (until - t) / HOUR;
    const all = Object.keys(KINDS).filter(id => KINDS[id].size === size)
      .map(id => ({ id, need: KINDS[id].need(s, t, left) })).filter(x => x.need > 0);
    const main = all.filter(x => !KINDS[x.id].spare);
    return main.length ? main : all;
  }

  // Pick one at random. `avoid` tests are wishes, tried in order: each
  // one only counts if it leaves something to pick from.
  function pick(list, ...avoid) {
    for (const bad of avoid) {
      const good = list.filter(x => !bad(x));
      if (good.length) list = good;
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  // Three new goals. Returns false if there's nothing to do yet (a new
  // game without a company that earns).
  function renew(s, t) {
    const old = s.goals, until = midnight(t), list = [];
    const last = old.list.length ? old.list.map(g => g.id) : old.last;
    for (const size of [...SIZES].reverse()) {        // big first: it has the fewest choices
      const x = pick(options(s, size, t, until),
        o => list.some(g => KINDS[g.id].on === KINDS[o.id].on),   // not the same thing twice in a day
        o => last.includes(o.id));                                // not the same as yesterday
      if (!x) return false;
      list.unshift({ id: x.id, need: x.need, have: 0, paid: 0 });
    }
    s.goals = { list, until, swapped: false, bonus: 0, last };
    return true;
  }

  /* ---------- Swapping one ---------- */

  function swapOptions(s, i, t) {
    const { list, until, swapped } = s.goals, g = list[i];
    if (!g || g.paid || swapped || t >= until) return [];
    return options(s, SIZES[i], t, until).filter(o => !list.some(x => KINDS[x.id].on === KINDS[o.id].on));
  }
  function swap(s, i, t) {
    const x = pick(swapOptions(s, i, t));
    if (!x) return null;
    s.goals.swapped = true;
    return (s.goals.list[i] = { id: x.id, need: x.need, have: 0, paid: 0 });
  }

  /* ---------- Counting and paying ---------- */

  // Something happened (called through Economy.did).
  function did(s, what, n, at) {
    const gs = s.goals;
    if (!gs || at >= gs.until) return;              // after midnight: not today's
    for (const g of gs.list) if (KINDS[g.id] && KINDS[g.id].on === what) g.have = Math.min(g.need, g.have + n);
  }
  // Until when does earned money still count? (0 = no goal needs it.)
  const earnUntil = s => (s.goals && s.goals.list.some(g => KINDS[g.id] && KINDS[g.id].on === 'earn' && g.have < g.need) ? s.goals.until : 0);

  const stars = i => G.stars[SIZES[i]];

  /* Called once a second and when you come back to the app. First pays
     for finished goals, THEN replaces them if midnight has passed, so
     goals finished while you were away are never lost.
     Returns { paid: [{ g, stars }], bonus, stars, renewed }. */
  function update(s, t) {
    const gs = s.goals, out = { paid: [], bonus: false, stars: 0, renewed: false };
    gs.list.forEach((g, i) => {
      if (g.paid || g.have < g.need) return;
      g.paid = t;
      out.paid.push({ g, stars: stars(i) });
      out.stars += stars(i);
    });
    if (gs.list.length && !gs.bonus && gs.list.every(g => g.paid)) {
      gs.bonus = t;
      out.bonus = true;
      out.stars += G.bonus;
    }
    // The developer game ticks goals off, but they pay nothing there.
    if (s.dev) out.stars = 0;
    s.stars += out.stars;
    s.starsEarned += out.stars;
    if (t >= gs.until) out.renewed = renew(s, t);
    return out;
  }

  E.registerGoals({
    did, earnUntil,
    shift(s, back) {                                // fast-forward
      const gs = s.goals;
      if (!gs) return;
      gs.until = back(gs.until);
      gs.bonus = back(gs.bonus);
      for (const g of gs.list) g.paid = back(g.paid);
    },
  });

  return { KINDS, SIZES, midnight, options, renew, swapOptions, swap, stars, update };
})();

if (typeof module !== 'undefined') module.exports = Goals;
