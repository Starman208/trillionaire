/* =====================================================================
   goals.js — DAILY GOALS
   ---------------------------------------------------------------------
   Three small goals a day (easy, medium, big) that pay Stars, plus a
   bonus for finishing all three. New ones arrive at midnight on the
   phone's clock. A missed day is simply replaced.

   Also here (batch 16), all paid by extras() below:
     s.streak      daily check-in: { day, until } (until = next midnight)
     s.week        weekly challenge: { id, need, have, paid, until }
     s.eventGoals  world event goals: [{ id, from, to, need, have, paid }]
   They count with the same did() as the daily goals.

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
      costs.push(kind === 'bank' ? M.bank.upgradeCost(next) : M.leveled.priceOf(next));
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
      if (D.it.projects.some(p => { const tm = M.it.team(c, p.id); return tm.ok && M.it.realHours(s, tm.hours) * n <= left * 0.7; })) return n;
    }
    return 0;
  }

  const improvable = (s, t, left) => (s.props || []).some(x =>
    (!x.work || x.work.endsAt <= t + left * HOUR / 2) &&
    RealEstate.todo(x).some(u => (!x.work || x.work.id !== u.id) && RealEstate.upCost(x.id, u.id) <= budget(s, t)));

  const designable = (s, t, left) => ofKind(s, 'carmaker').some(c => !E.working(c) &&
    c.lines.some(l => !l.dev || l.dev.until <= t + left * HOUR / 2) &&
    D.carmaker.groups.some(g => M.carmaker.devCost(g.id) <= budget(s, t)));

  // A crew that is free (or will be by half of the day), money for a
  // survey and a mine, and time for the survey.
  const minable = (s, t, left) => left >= 3 && byHand(s, 'mining').some(c =>
    c.crews.some(w => !w.dig && (!w.mine || w.mine.endsAt <= t + left * HOUR / 2)) &&
    Math.min(...D.mining.minerals.map(m => M.mining.digCost(m.id) + M.mining.surveyCost(m.id))) <= budget(s, t));
  // Room for another plant, and it would really be used: some demand goes
  // unserved, or a lot of it is served with fuel-burning gas.
  const plantable = (s, t) => ofKind(s, 'power').some(c => !E.working(c) &&
    D.power.plants.some(p => !c.builds[p.id] && M.power.buildCost(p.id, D.power.unit) <= budget(s, t)) &&
    M.power.today(c, t).some(x => x.short + x.out.gas > x.demand * 0.2));
  const researchable = (s, t, left) => ofKind(s, 'chips').some(c => {
    const x = D.chips.steps[c.node + (c.research ? 2 : 1)];     // one is running? Then the one after it
    return x && c.research <= t + left * HOUR / 2 && x.cost <= budget(s, t);
  });
  // A farm you run yourself, and time for a crop to grow: up to 6 fields.
  const harvests = (s, t, left) => (left < 3 ? 0 : Math.min(6, Math.max(0, ...byHand(s, 'farm').map(c => c.fields.length))));
  const growing = c => E.working(c) && c.manager.expand;
  // A next branch you can pay for, once the one being built is open.
  const branchable = (s, t, left) => ofKind(s, 'restaurant').some(c => {
    const b = D.restaurant.branches[c.open + (c.until ? 1 : 0)];
    return !growing(c) && b && c.until <= t + left * HOUR / 2 && b.price <= budget(s, t);
  });
  // Customers to decide about: those waiting now, or a round that still comes in time.
  const insurable = (s, t, left) => (byHand(s, 'insurance').some(c => M.insurance.waiting(c, t).length >= 6 || M.insurance.nextRoundAt(c, t) <= t + left * HOUR / 2) ? 6 : 0);
  const splittable = (s, t, left) => byHand(s, 'railway').some(c => !M.railway.setThisPeriod(c, t) || M.railway.nextPeriodAt(t) <= t + left * HOUR / 2);
  // Robots to sell: some now, or a few hours of work by the end of the day.
  const sellable = (s, t, left) => byHand(s, 'robots').some(c => left >= 2 || D.robots.kinds.some(k => M.robots.stockOf(c, k.id, t) >= 1e9));
  // Enough robots for a team, and a company with room for one.
  const staffable = (s, t) => byHand(s, 'robots').some(c => M.robots.spare(c, t)) && Teams.places(s).some(c => !Teams.blocker(s, c, t));
  const promisable = (s, t, left) => byHand(s, 'delivery').some(c => c.set !== M.delivery.round(c, t) || M.delivery.nextRoundAt(c, t) <= t + left * HOUR / 2);
  const checkable = (s, t, left) => byHand(s, 'payments').some(c => c.set !== M.payments.round(c, t) || M.payments.nextRoundAt(c, t) <= t + left * HOUR / 2);
  // A ride that fits on the land you have, and money for it.
  const rideable = (s, t) => ofKind(s, 'themepark').some(c => !growing(c) &&
    D.themepark.rides.some(k => ['', 'cash'].includes(M.themepark.buildBlocker(s, c, k.id)) && k.price <= budget(s, t)));
  // A ride old enough to refresh by the middle of what's left of the day.
  const freshenable = (s, t, left) => byHand(s, 'themepark').some(c => c.rides.some(r => {
    const why = M.themepark.refreshBlocker(s, r, t + left * HOUR / 2);
    return (!why || why === 'cash') && M.themepark.refreshCost(r) <= budget(s, t);
  }));
  // Doctors your open departments still have work for: 5 at a time.
  const hireable = (s, t) => (ofKind(s, 'hospital').some(c => !growing(c) && c.doctors + 5 <= M.hospital.roomFor(c)) &&
    D.hospital.doctorPrice * 5 <= budget(s, t) ? 5 : 0);
  // A slot that is free, or will be by the middle of what's left of the day,
  // where a new show can be made.
  const showable = (s, t, left) => byHand(s, 'tvnet').some(c => M.tvnet.all(c).some(({ ch, i, x }) =>
    (!x.next || x.next.until <= t + left * HOUR / 2) && M.tvnet.showCost(ch.id, i) <= budget(s, t)));
  // A tower that would bring in more, and a team that is free in time.
  const towerable = (s, t, left) => ofKind(s, 'telecom').some(c => {
    if (growing(c) || Object.values(c.towers).filter(x => x.next && x.until > t + left * HOUR / 2).length >= D.telecom.teams) return false;
    const x = M.telecom.nextStep(c);
    return !!x && !x.licence && M.telecom.signal(x.g).price <= budget(s, t);
  });
  // Masts can go out now, or once the busy squares change.
  const sendable = (s, t, left) => byHand(s, 'telecom').some(c => !M.telecom.mastsOut(c, t) || M.telecom.nextBusyAt(c, t) <= t + left * HOUR / 2);
  // A lab that is free or waiting (or will be in time), and money for a phase.
  const triable = (s, t, left) => byHand(s, 'pharma').some(c => c.labs.some(({ drug: d }) =>
    (!d || d.until <= t + left * HOUR / 2) && M.pharma.phaseCost(d ? d.area : 'flu', d ? Math.min(2, d.phase + (d.until ? 1 : 0)) : 0) <= budget(s, t)));
  // A group you haven't sent planes for yet, now or in time.
  const charterable = (s, t, left) => byHand(s, 'resort').some(c => c.sent !== M.resort.block(c, t) || M.resort.nextGroupAt(c, t) <= t + left * HOUR / 2);
  // The Online megastore: a page that isn't planned yet, now or in time.
  const plannable = (s, t, left) => byHand(s, 'megastore').some(c => c.plan.some(x => !x.length) || M.megastore.nextPageAt(c, t) <= t + left * HOUR / 2);
  // A Robotaxi test you could start or drive on with, now or in time.
  const testable = (s, t, left) => byHand(s, 'robotaxi').some(c => c.tests.some(x => x.until <= t + left * HOUR / 2) ||
    (M.robotaxi.freeTeams(c) > 0 && M.robotaxi.mine(c).some(m => !M.robotaxi.testOf(c, m.id))));
  // Room for another right, and money for a small one.
  const biddable = (s, t) => byHand(s, 'mediagroup').some(c => M.mediagroup.freeRooms(c, t) > 0 &&
    M.mediagroup.offers(c, M.mediagroup.round(c, t))[0].usual <= budget(s, t));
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
  /* Rockets that can still launch today: every launch pad can use each window
     until midnight (a booked one flies too), if there is cargo for it. */
  function launchable(s, t, left) {
    const end = t + left * HOUR;
    let n = 0;
    for (const c of ofKind(s, 'programme')) {
      const L = M.programme.extra(c);
      if (!L || !L.isOpen(c) || L.byManager(c)) continue;
      const wins = from => L.forecast(c, t).filter(w => w.ok && w.at > from && w.at < end).length;
      const mine = c.launch.flights.filter(x => !x.auto && x.at < end);
      n += mine.length + Math.min(L.waiting(c, t).length, L.free(c) * wins(t) + mine.reduce((a, x) => a + wins(x.at), 0));
    }
    return n >= D.launches.goal ? D.launches.goal : 0;
  }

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
    menu:     { size: 'easy',   on: 'menu',    need: s => (byHand(s, 'restaurant').length ? 1 : 0) },
    branch:   { size: 'medium', on: 'branch',  need: (s, t, left) => (branchable(s, t, left) ? 1 : 0) },
    insure:   { size: 'medium', on: 'insure',  need: insurable },
    launch:   { size: 'medium', on: 'launch',  need: launchable },
    split:    { size: 'easy',   on: 'split',   need: (s, t, left) => (splittable(s, t, left) ? 1 : 0) },
    robots:   { size: 'easy',   on: 'sale:robots', need: (s, t, left) => (sellable(s, t, left) ? 1 : 0) },
    robotteam: { size: 'medium', on: 'robots', need: (s, t) => (staffable(s, t) ? 1 : 0) },
    promise:  { size: 'easy',   on: 'promise', need: (s, t, left) => (promisable(s, t, left) ? 1 : 0) },
    checks:   { size: 'easy',   on: 'checks',  need: (s, t, left) => (checkable(s, t, left) ? 1 : 0) },
    ride:     { size: 'medium', on: 'ride',    need: (s, t) => (rideable(s, t) ? 1 : 0) },
    freshen:  { size: 'medium', on: 'freshen', need: (s, t, left) => (freshenable(s, t, left) ? 1 : 0) },
    doctors:  { size: 'medium', on: 'doctor',  need: hireable },
    show:     { size: 'medium', on: 'show',    need: (s, t, left) => (showable(s, t, left) ? 1 : 0) },
    tower:    { size: 'medium', on: 'tower',   need: (s, t, left) => (towerable(s, t, left) ? 1 : 0) },
    mast:     { size: 'medium', on: 'mast',    need: (s, t, left) => (sendable(s, t, left) ? 1 : 0) },
    trial:    { size: 'medium', on: 'trial',   need: (s, t, left) => (triable(s, t, left) ? 1 : 0) },
    charter:  { size: 'easy',   on: 'charter', need: (s, t, left) => (charterable(s, t, left) ? 1 : 0) },
    frontpage: { size: 'easy',  on: 'frontpage', need: (s, t, left) => (plannable(s, t, left) ? 1 : 0) },
    testdrive: { size: 'medium', on: 'testdrive', need: (s, t, left) => (testable(s, t, left) ? 1 : 0) },
    bid:      { size: 'medium', on: 'bid',     need: (s, t) => (biddable(s, t) ? 1 : 0) },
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

  /* ---------- The weekly challenge ---------- */

  const WK = G.week, WEEK = 7 * 24 * HOUR;
  // need(s, t) = the target for a whole week (0 = you can't do it).
  const WEEKLY = {
    wgoals: { on: 'goal',  need: () => WK.goals },
    wearn:  { on: 'earn',  need: (s, t) => steady(s, t) * WK.earnHours },
    wtax:   { on: 'tax',   need: (s, t) => (s.companies.some(c => !E.managed(c) && E.incomePerHr(c, t) > 0) ? WK.taxes : 0) },
    wboost: { on: 'boost', need: () => WK.boosts },
  };

  // The next Monday 00:00 on the phone's clock: when the week's challenge ends.
  function monday(t) {
    const d = new Date(t);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((8 - d.getDay()) % 7 || 7)).getTime();
  }

  // A new challenge, running to Sunday night. The same week of the same
  // save always gets the same kind (E.mix). A first week that starts late
  // (say on Friday) gets a target that shrinks in step.
  function renewWeek(s, t) {
    const until = monday(t), share = Math.min(1, (until - t) / WEEK), ids = Object.keys(WEEKLY);
    const first = Math.floor(E.mix(s.sharesSeed, Math.floor(until / HOUR), 7) * ids.length);
    for (let k = 0; k < ids.length; k++) {           // that kind, or the next one you can do
      const id = ids[(first + k) % ids.length], full = WEEKLY[id].need(s, t) * share;
      const need = WEEKLY[id].on === 'earn' ? (full >= 100 ? tidy(full) : 0) : Math.ceil(full);
      if (need > 0) return (s.week = { id, need, have: 0, paid: 0, until });
    }
    return null;
  }

  /* ---------- The world event goal ---------- */

  // Income per hour from what an event boosts, with its bonus (no Stars boosts).
  function eventIncome(s, ev, t) {
    const b = Events.byId(ev.id).bonus;
    let x = s.companies.reduce((a, c) => a + (b[c.type] ? E.incomePerHr(c, t) * E.perkIncome(s, c) * (1 + b[c.type]) : 0), 0);
    if (b.dividends) x += E.portfolioBase(s, t, 'shares') * (1 + b.dividends);
    return x;
  }

  /* Each event gets its goal as soon as it shows up (at the heads-up, or
     the first look after it), so money earned while the app was closed
     still counts. The last two are kept: one can be finished but not yet
     paid when the next one arrives. */
  function eventGoal(s, t) {
    if (typeof Events === 'undefined' || !s.events) return null;
    const list = s.eventGoals || (s.eventGoals = []);
    const ev = s.events.list.find(x => x.to > t);
    if (!ev) return null;
    let g = list.find(x => x.id === ev.id && x.from === ev.from);
    if (!g) {
      const need = eventIncome(s, ev, t) * G.event.hours;
      g = { id: ev.id, from: ev.from, to: ev.to, need: need >= 100 ? tidy(need) : 0, have: 0, paid: 0 };
      list.push(g);
      if (list.length > 2) list.shift();
    }
    return g;
  }
  // The event goal to show now (its event is running), or null.
  const eventNow = (s, t) => (s.eventGoals || []).find(g => g.need > 0 && g.from <= t && t < g.to) || null;

  /* ---------- Counting and paying ---------- */

  /* Every goal that is counting: today's three, the week's and the
     events'. from/to = when what happens counts for it; company = only
     money from these companies (event goal); shares = dividends count too. */
  function targets(s) {
    const out = [], gs = s.goals, w = s.week;
    if (gs) for (const g of gs.list) if (KINDS[g.id]) out.push({ g, on: KINDS[g.id].on, from: 0, to: gs.until });
    if (w && WEEKLY[w.id]) out.push({ g: w, on: WEEKLY[w.id].on, from: 0, to: w.until });
    for (const g of s.eventGoals || []) {
      const ev = typeof Events !== 'undefined' && Events.byId(g.id);
      if (ev && g.need) out.push({ g, on: 'earn', from: g.from, to: g.to, company: c => !!ev.bonus[c.type], shares: !!ev.bonus.dividends });
    }
    return out;
  }

  // Something happened (called through Economy.did). c = where it
  // happened, if anywhere: the event goal only counts its own businesses.
  function did(s, what, n, at, c) {
    for (const x of targets(s)) {
      if (x.on !== what || at < x.from || at >= x.to) continue;   // e.g. after midnight: not today's
      if (x.company && !(c && x.company(c))) continue;
      x.g.have = Math.min(x.g.need, x.g.have + n);
    }
  }
  // For Economy.advance: the "earn" goals still counting, and when.
  function earnWindows(s, t) {
    eventGoal(s, t);
    return targets(s).filter(x => x.on === 'earn' && x.g.have < x.g.need).map(x => ({
      from: x.from, to: x.to, company: x.company || null, shares: x.shares,
      add: n => { x.g.have = Math.min(x.g.need, x.g.have + n); },
    }));
  }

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
      did(s, 'goal', 1, t);                         // for the weekly challenge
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

  // Check-in streak: what day `day` pays (20, 25, 30… then 50 a day).
  const SK = G.streak, topDay = (SK.most - SK.first) / SK.step + 1;
  const streakPay = day => Math.min(SK.most, SK.first + SK.step * (day - 1));

  /* Called with update(): the check-in streak, the weekly challenge and
     the event goal. Pays what's due, then brings new ones.
     Returns { streak, day, week, event, stars, changed }. */
  function extras(s, t) {
    const out = { streak: 0, day: 0, week: 0, event: 0, stars: 0, changed: false };

    // 1. The first look on a new day. Each whole day missed in between
    //    drops the streak back missedDays (counted from day 7 at most).
    const k = s.streak || (s.streak = { day: 0, until: 0 });
    if (t >= k.until) {
      let missed = 0;
      if (k.until) for (let d = k.until; missed < 60 && midnight(d) <= t; d = midnight(d)) missed++;
      k.day = !k.day ? 1 : missed ? Math.max(1, Math.min(k.day, topDay) - SK.missedDays * missed) : k.day + 1;
      k.until = midnight(t);
      out.day = k.day;
      out.streak = streakPay(k.day);
    }

    // 2. The week: pay if done, then a new one after Sunday night.
    const w = s.week;
    if (WEEKLY[w.id] && !w.paid && w.have >= w.need) { w.paid = t; out.week = WK.stars; }
    if (t >= w.until && renewWeek(s, t)) out.changed = true;

    // 3. World event goals (the one just finished, or an older one).
    eventGoal(s, t);
    for (const g of s.eventGoals) {
      if (g.need && !g.paid && g.have >= g.need) { g.paid = t; out.event += G.event.stars; }
    }

    out.stars = out.streak + out.week + out.event;
    if (out.stars) out.changed = true;
    if (s.dev) out.stars = 0;                       // the developer game pays nothing
    s.stars += out.stars;
    s.starsEarned += out.stars;
    return out;
  }

  E.registerGoals({
    did, earnWindows,
    // Fast-forward moves every clock back. A Stars skip (keepGoals) leaves
    // the day and week alone (they end at real midnight), but the world
    // events move, so their goals move with them.
    shift(s, back, keepGoals) {
      for (const g of s.eventGoals || []) { g.from = back(g.from); g.to = back(g.to); }
      if (keepGoals) return;
      const gs = s.goals;
      if (s.week) s.week.until = back(s.week.until);
      if (s.streak) s.streak.until = back(s.streak.until);
      if (!gs) return;
      gs.until = back(gs.until);
      gs.bonus = back(gs.bonus);
      for (const g of gs.list) g.paid = back(g.paid);
    },
  });

  return { KINDS, SIZES, WEEKLY, midnight, monday, options, renew, renewWeek, swapOptions, swap, stars, update,
    extras, streakPay, eventGoal, eventNow };
})();

if (typeof module !== 'undefined') module.exports = Goals;
