/* =====================================================================
   managers.js — MANAGERS: SOMEONE TO DO A COMPANY'S ROUTINE JOBS
   ---------------------------------------------------------------------
   You hire a manager for one company. From then on they take a share of
   everything it earns (data.js → managers), and in return they:
     - pay its tax before it's overdue;
     - do the repeat jobs of that kind of business (see JOBS below),
       also while the game is closed.
   They spend YOUR cash, but never go below s.keepCash ("Always keep at
   least"), except for tax.

   How it plugs in: Economy.advance walks through time from event to
   event. After every event it calls work(), so a car that wears out at
   3:00 is replaced at 3:00, even if you only open the game at 8:00.
   If there isn't enough cash, nextEvent() estimates when there will be.

   The company stores `manager`, or nothing if you never hired one:
     on         working now? (Letting someone go keeps the settings)
     since, paid, spent, tax      hired when, and totals
     expand     grow when full: more places, desks, bays, crews… (GROW)
     models     fleets: which models to buy (ids)
     invest     may start big, expensive steps (upgrades, AI training)
     launches   Space agency: books rocket launches. Managers hired before
                launches existed don't have it: off, until switched on
     mineral    Mining: what to look for
     job        batch 21 jobs (NEW_JOB): true = does the real job. Managers
                hired before that don't have it: tax only, until switched
     queue      Construction: buildings to start again
     nextAt     Car dealership: the next round
     need       cash it is waiting for (0 = nothing), short = true if a
                routine job is waiting, not just an upgrade

   TO ADD A BUSINESS: write its job in JOBS, mark the messages it makes
   pointless with `job: 'routine'` or `'big'` in its applyEvents, and add
   its words to screens/managers.js.
   ===================================================================== */

const Managers = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D, K = D.managers, HOUR = E.HOUR, M = E.mechanics;

  const mech = c => E.type(c.type).mechanic;
  const has = c => !!(c.manager && c.manager.on);

  /* Some managers only pay the tax, and are cheaper:
       SWITCH   nothing to do every day: tax only until their switch is on
       NEW_JOB  hired before these had a job: tax only until you give it */
  const SWITCH = { power: 'expand', programme: 'invest' };
  const NEW_JOB = { clothing: 1, ridehail: 1, carmaker: 1 };
  function taxOnly(c) {
    const m = settings(c), k = mech(c);
    if (books(c) && M.programme.extra(c).isOpen(c)) return false;   // no launch pad yet = nothing to book
    if (SWITCH[k]) return !m[SWITCH[k]];
    return !!NEW_JOB[k] && m.on && !m.job;
  }
  // Space agency: is "Book launches" on? For a manager you still have to hire
  // it is; one hired before launches existed starts with it off.
  const canBook = c => !!M.programme.extra(c);
  const books = c => canBook(c) && (settings(c).launches ?? !has(c));
  const works = c => has(c) && !taxOnly(c);
  // What a manager with a real job takes: less with the Pharma perk or the right director.
  const fullShare = s => K.share * (E.perk(s, 'pharma').managerShare || 1) * E.board(s, 'manager');
  // A taken-over company with a great team pays half; so does one on the Easy path.
  const share = (c, s) => (taxOnly(c) ? K.taxOnlyShare : fullShare(s)) * (E.strength(c).manager || 1) * (E.path(c).manager || 1);
  const cut = (c, s) => (has(c) ? share(c, s) : 0);

  /* ---------- Hiring and settings ---------- */

  const fresh = c => ({
    on: false, since: 0, paid: 0, spent: 0, tax: 0, expand: false, models: [], invest: false,
    mineral: ((c.crews || []).map(w => (w.mine || w.dig || {}).mineral).find(x => x)) || 'iron',
    queue: [], nextAt: 0, need: 0, short: false,
  });
  // The settings to show (nothing is saved until you change or hire).
  const settings = c => c.manager || fresh(c);
  function set(c, changes) { c.manager = { ...settings(c), ...changes }; }
  const hire = (c, now) => set(c, { on: true, job: true, since: now, nextAt: 0, ...(canBook(c) ? { launches: books(c) } : {}) });
  const letGo = c => set(c, { on: false, queue: [], need: 0, short: false });

  /* ---------- Doing the work ----------
     Each job gets a worker `w`:
       w.s, w.c, w.m, w.t      the save, company, manager and time
       w.money()               cash it may use
       w.pay(cost, what, n, act)   does act() if there's enough money,
                               otherwise waits for it; true if done
       w.invest(…)             the same, but always leaves enough
                               for the tax this company owes already
       w.note(what, n)         for "Welcome back": what was done
       w.wait(cost, big)       remember we're short of cash */
  function worker(s, c, t, report) {
    const m = c.manager;
    const note = (what, n, cost = 0) => {
      const r = report.managers[c.uid] || (report.managers[c.uid] = { spent: 0, tax: 0, did: {} });
      r.did[what] = (r.did[what] || 0) + n;
      r.spent += cost;
      m.spent += cost;
      report.acted = true;                    // the screen needs a redraw
    };
    const w = {
      s, c, m, t, note, report,
      money: () => Math.max(0, s.cash - s.keepCash),
      wait(cost, big) {
        const target = cost + s.keepCash;
        m.need = m.need ? Math.min(m.need, target) : target;
        if (!big) m.short = true;
      },
      pay(cost, what, n, act, big) {
        if (cost > w.money()) { w.wait(cost, big); return false; }
        if (act() === false) return false;
        note(what, n, cost);
        return true;
      },
      invest(cost, what, n, act, big) {
        if (cost + c.taxDebt > w.money()) { w.wait(cost + c.taxDebt, big); return false; }
        return w.pay(cost, what, n, act, big);
      },
    };
    return w;
  }

  /* Vehicles bought within 4 hours of each other become one group, so the
     list on the fleet's screen stays short. They share the average age:
     together they still run exactly as many hours as before. */
  function join(c, id, t) {
    const b = c.batches.find(x => x.model === id && x.boughtAt === t);
    const a = c.batches.find(x => x !== b && x.model === id && x.endsAt > t && t - x.boughtAt < 4 * HOUR);
    if (!a || !b) return;
    const n = a.n + b.n, mix = key => (a[key] * a.n + b[key] * b.n) / n;
    Object.assign(a, { boughtAt: mix('boughtAt'), endsAt: mix('endsAt'), n });
    c.batches.splice(c.batches.indexOf(b), 1);
  }

  /* Which pack of places (or desks) to buy: the biggest one you can pay
     for (small ones back to back would be cheaper, but grow far too
     fast). Can't pay for any? Then wait for the smallest. Only packs
     that are open and still fit under the maximum count. */
  function pickPack(packs, now, max, money) {
    const fits = packs.map((p, i) => ({ p, i })).filter(x => E.packFits(x.p, now, max)).sort((x, y) => y.p.add - x.p.add);
    return fits.find(x => x.p.price <= money) || fits[fits.length - 1];
  }

  // Upgrades for shops, factories and banks.
  function upgrade(w, cost, rules) {
    if (w.m.invest && !rules.isMaxed(w.c) && !w.c.busyUntil) w.pay(cost, 'upgrade', 1, () => rules.upgrade(w.s, w.c, w.t), true);
  }

  const JOBS = {
    leveled: w => upgrade(w, M.leveled.priceOf(w.c), M.leveled),
    bank: w => upgrade(w, M.bank.upgradeCost(w.c), M.bank),

    /* Taxis and trucks. Nothing ticked: a worn-out vehicle is replaced by
       the same model. Models ticked: the manager buys only those, always
       the one you have fewest of, so two ticked models end up half and
       half. Then it fills the free places, and expands when full. */
    fleet(w) {
      const { s, c, m, t } = w, F = M.fleet;
      const price = id => F.priceOf(s, F.model(c.type, id));
      const picked = m.models.filter(id => F.model(c.type, id));
      const fewest = () => {
        const n = id => c.batches.reduce((a, b) => a + (b.model === id ? b.n : 0), 0);
        return picked.slice().sort((a, b) => n(a) - n(b))[0];
      };
      // Short of cash? Buy in groups of at least 5% of the fleet, not one
      // by one (each group is its own entry in the save).
      const group = Math.ceil(c.capacity / 20);
      // Buys up to n of a model; returns how many.
      const buy = (id, n, what) => {
        const k = Math.min(n, Math.floor(w.money() / price(id)));
        if (k < Math.min(n, group)) { w.wait(price(id) * Math.min(n, group)); return 0; }
        if (!w.pay(price(id) * k, what, k, () => F.buy(s, c, id, k, t))) return 0;
        join(c, id, t);
        if (k < n) w.wait(price(id) * Math.min(n - k, group));
        return k;
      };

      // 1. Worn-out vehicles, the ones that earn back fastest first.
      const pay = b => { const x = F.model(c.type, b.model); return x.price / x.incomeHr; };
      for (const b of c.batches.filter(x => !F.isActive(x, t)).sort((x, y) => pay(x) - pay(y))) {
        const old = b.n;
        b.n = 0;                               // make room…
        const id = !picked.length || picked.includes(b.model) ? b.model : fewest();
        b.n = old - buy(id, old, 'replace');   // …and put back what we couldn't replace
      }
      c.batches = c.batches.filter(b => b.n > 0);
      if (!picked.length) return;

      // 2. Fill the free places, a share for each ticked model.
      for (let left = picked.length; left > 0 && F.free(c) > 0; left--) {
        if (!buy(fewest(), Math.ceil(F.free(c) / left), 'buy')) return;
      }

      // 3. All full: more places.
      if (!m.expand || c.expandUntil || F.free(c) > 0) return;
      const pack = pickPack(F.packs(c), c.capacity, F.cfg(c).maxCapacity, w.money());
      if (pack) w.pay(pack.p.price, 'expand', pack.p.add, () => F.expand(s, c, pack.i, t), true);
    },

    // Sell what's finished and start the same buildings again.
    construction(w) {
      const { s, c, m, t } = w, C = M.construction;
      for (let i = c.builds.length - 1; i >= 0; i--) {
        if (!c.builds[i].ready) continue;
        m.queue.push(c.builds[i].id);
        C.sell(s, c, i, t);
        w.note('sell', 1);
      }
      // Only with free builders: the manager doesn't hire.
      const later = [];
      for (const id of m.queue) {
        const b = C.building(id);
        if (C.freeBuilders(c) < b.needs.builders || !w.pay(C.missingCost(c, b), 'build', 1, () => C.build(s, c, id, t, true))) later.push(id);
      }
      m.queue = later.slice(0, 200);
    },

    /* One round every 2 hours: list what's ready, buy new cars, start
       repairs. No diagnostics: the manager guesses each part's condition
       as the middle of the range you can see, so some repairs don't pay. */
    dealership(w) {
      const { s, c, m, t } = w, C = M.dealership, X = D.dealership;
      if (t < m.nextAt) return;
      m.nextAt = t + K.roundMinutes * 60e3;
      const tend = () => {
        for (const x of c.cars.filter(y => y.state === 'bay')) {
          const guess = X.parts.map((p, i) => (x.lo[i] + x.hi[i]) / 2);
          const parts = X.parts.map((p, i) => i).filter(i => x.cond[i] < 1 &&
            (1 - X.valueFloor) / X.parts.length * (1 - guess[i]) > X.labour + X.parts[i].rate * (1 - guess[i]));
          if (parts.length) w.pay(parts.reduce((a, i) => a + C.repairCost(x, i), 0), 'repair', 1, () => C.repair(s, c, x.id, parts, t));
          else if (C.list(s, c, x.id, t)) w.note('list', 1);
        }
      };
      tend();
      C.market(c, t);
      // One car in the bay for each place in the showroom is enough.
      while (c.market.length && C.inBay(c) < C.baySize(c) && c.cars.length < 2 * C.showSize(c)) {
        const best = c.market.map((o, i) => [o.price, i]).sort((a, b) => a[0] - b[0])[0];
        if (!w.pay(best[0], 'car', 1, () => !!C.buy(s, c, best[1], t))) break;
      }
      tend();
    },

    // Repeat finished projects with the same team.
    it(w) {
      const { s, c, t } = w, I = M.it;
      if (c.strike && w.money() >= I.wagesPerHr(c)) I.resume(s, c, t);
      const n = I.repeatAll(c, t, s);
      if (n) w.note('repeat', n);
    },

    oil(w) { if (M.oil.sign(w.c, w.t)) w.note('sign', 1); },

    // Service the planes at the very moment it's due.
    airline(w) {
      const { s, c, t } = w, A = M.airline;
      if (c.flights.length && t >= c.serviceDue) w.pay(A.serviceCost(c), 'service', 1, () => A.service(s, c, t));
    },

    // Send free crews to the site that looks best; none left → survey.
    mining(w) {
      const { s, c, m, t } = w, I = M.mining, X = D.mining;
      const worth = x => (x.known ? x.days * x.rich : (x.lo + x.hi) * (x.rlo + x.rhi) / 4) * I.mineral(x.mineral).perHr;
      c.crews.forEach((crew, i) => {
        if (crew.mine || crew.dig) return;
        const sites = c.sites.filter(x => !x.look).sort((a, b) => worth(b) - worth(a));
        const x = sites.find(y => I.digCost(y.mineral) <= w.money());
        if (x) w.pay(I.digCost(x.mineral), 'mine', 1, () => I.dig(s, c, x.id, i, t));
        else if (sites.some(y => y.mineral === m.mineral)) w.wait(I.digCost(m.mineral));
        else if (!c.survey && c.sites.length + X.sitesPerSurvey <= X.maxSites) {
          // Only look for something you could then afford to dig.
          const all = I.surveyCost(m.mineral) + I.digCost(m.mineral);
          if (all > w.money()) w.wait(all);
          else w.pay(I.surveyCost(m.mineral), 'survey', 1, () => I.survey(s, c, m.mineral, t));
        } else if (!c.survey) w.wait(Math.min(...sites.map(y => I.digCost(y.mineral)), Infinity));
      });
    },

    // Empty lines get a chip; others switch when that pays at least 15%
    // more before the next price change (its slow start included).
    chips(w) {
      const { c, t } = w, C = M.chips;
      c.lines.forEach((l, i) => {
        const best = D.chips.kinds.map(k => [C.until(c, i, k.id, t), k.id]).sort((a, b) => b[0] - a[0])[0];
        if (!l.chip || best[0] > C.until(c, i, l.chip, t) * 1.15) if (C.switchTo(c, i, best[1], t)) w.note('switch', 1);
      });
    },

    ailab(w) {
      const { s, c, m, t } = w, A = M.ailab;
      if (m.invest && !c.run && !A.isDone(c)) w.pay(A.fee(c), 'train', 1, () => A.startRun(s, c, t), true);
    },

    // Harvest and sell what fetches more than usual, again and again
    // while a sale makes room for more, then replant the same crop.
    farm(w) {
      const { s, c, t } = w, F = M.farm;
      let n = 0;
      for (let more = true; more;) {
        const got = F.harvestAll(s, c, t).n;
        n += got;
        let sold = 0;
        for (const id of Object.keys(c.silo)) if (F.priceMult(c, id, t) > 1 && F.sell(s, c, id, t)) sold++;
        if (sold) w.note('sellcrop', sold);
        more = got > 0 || sold > 0;           // stops once neither happens
      }
      if (n) w.note('harvest', n);
      c.fields.forEach((f, i) => {
        if (!f.crop && f.last) w.pay(F.crop(f.last).seed, 'plant', 1, () => F.plant(s, c, i, f.last, t));
      });
    },

    // Everyone who applies. (A guess: see guess() in biz/insurance.js.)
    insurance(w) {
      const n = M.insurance.decideAll(w.s, w.c, w.t);
      if (n) w.note('insure', n);
    },

    // Replaces worn-out robot teams and sells what's dear, or would overflow.
    robots(w) {
      const n = M.robots.manage(w.s, w.c, w.t, w.report);
      if (n.teams) w.note('robotteam', n.teams);
      if (n.sold) w.note('sellrobot', n.sold);
    },

    // The best split for this day or night.
    railway(w) {
      if (M.railway.setBest(w.c, w.t)) w.note('split', 1);
    },

    // The fastest promise every place can keep.
    delivery(w) {
      const n = M.delivery.setBest(w.c, w.t);
      if (n) w.note('promise', n);
    },

    // The best setting for the fraud checks.
    payments(w) {
      if (M.payments.setBest(w.c, w.t)) w.note('checks', 1);
    },

    // The best menu for today's tastes.
    restaurant(w) {
      if (M.restaurant.setBest(w.c, w.t)) w.note('menu', 1);
    },

    // The best ticket price for the day, and tired rides made new again.
    themepark(w) {
      const { s, c, t } = w, P = M.themepark;
      if (c.rides.length && P.setTicket(c, P.bestTicket(t))) w.note('ticket', 1);
      for (const r of P.tired(c, t)) w.pay(P.refreshCost(r), 'freshen', 1, () => P.refresh(s, c, r.id, t));
    },

    // Every doctor where they earn the most right now.
    hospital(w) {
      if (M.hospital.shareOut(w.c, w.t)) w.note('shareout', 1);
    },

    // Every charter plane where this group of travellers pays the most.
    resort(w) {
      if (M.resort.sendBest(w.c, w.t)) w.note('charter', 1);
    },

    // The front page: hot departments first, then the fullest wish lists.
    megastore(w) {
      if (M.megastore.setBest(w.s, w.c, w.t)) w.note('frontpage', 1);
    },

    // Test drives up to grade 3, and the next one before a licence ends.
    robotaxi(w) {
      const n = M.robotaxi.manage(w.s, w.c, w.t);
      if (n.test) w.note('testdrive', n.test);
      if (n.taken) w.note('taxilicence', n.taken);
    },

    // Flops and empty slots get a new show, stale shows a new season.
    tvnet(w) {
      const { s, c, t } = w, V = M.tvnet, a = V.advice(c, t);
      for (const { ch, i } of a.stale) w.invest(V.seasonCost(ch.id, i), 'season', 1, () => V.renew(s, c, ch.id, i, t));
      for (const { ch, i } of [...a.empty, ...a.flops]) w.invest(V.showCost(ch.id, i), 'show', 1, () => V.make(s, c, ch.id, i, V.bestKind(c, ch.id, i), '', t));
    },

    // The next phase of every drug that passed, and new drugs for free labs.
    pharma(w) {
      const { s, c, t } = w, P = M.pharma, a = P.advice(c);
      for (const i of a.ready) { const d = c.labs[i].drug; w.invest(P.phaseCost(d.area, d.phase), 'phase', 1, () => P.run(s, c, i, t)); }
      for (const i of a.free) {
        const id = P.best(c, w.money() - c.taxDebt) || D.pharma.areas[0].id;
        w.invest(P.phaseCost(id, 0), 'drug', 1, () => P.begin(s, c, i, id, '', t));
      }
    },

    /* Bids the usual price, on the biggest rights first, while there is room.
       The cash is only set aside, so it counts as spent once a bid wins. */
    mediagroup(w) {
      const { s, c, t } = w, G = M.mediagroup;
      let least = Infinity;
      for (const o of G.offers(c, G.round(c, t)).reverse()) {
        if (G.freeRooms(c, t) <= 0) return;
        if (G.bidOn(c, o.round, o.size) || (o.size === 'small' && c.rooms >= D.mediagroup.manager.noSmall) || G.worth(c, o) <= o.usual) continue;
        if (o.usual + c.taxDebt > w.money()) least = Math.min(least, o.usual + c.taxDebt);
        else if (G.bid(s, c, o.size, o.usual, t, true)) w.note('bid', 1);
      }
      if (least < Infinity && !c.bids.length) w.wait(least, true);
    },

    // The mobile masts, every time other squares get busy.
    telecom(w) {
      if (M.telecom.sendMasts(w.s, w.c, w.t)) w.note('mast', 1);
    },

    /* A new collection as soon as one is allowed, for the trend that takes
       the most money. The analyst's 2 answers are right; the other two are
       guesses. (E.mix: the same trend always gets the same guess.) */
    clothing(w) {
      const { s, c, t } = w, B = M.clothing;
      if (c.nextLaunch > t) return;
      const list = B.trends(c, t).filter(x => !B.launched(c, x.id)).sort((a, b) => b.max - a.max);
      if (!list.length) return;
      const x = list.find(y => y.max <= w.money()) || list[0];
      const invest = Math.max(x.min, Math.min(x.max, Math.floor(w.money())));
      const picks = {};
      B.KEYS.forEach((key, i) => {
        const sure = x.hints.includes(key) || E.mix(c.seed, Math.floor(t / HOUR), i + 1) < D.managerJobs.clothingGuess;
        picks[key] = sure ? x.a[i] : (x.a[i] + 1) % 4;
      });
      w.pay(invest, 'collection', 1, () => !!B.launch(s, c, x.id, picks, invest, t));
    },

    // A promo in every city that has started to slip, or can't slip any
    // lower. Reads the news, so it's the right kind.
    ridehail(w) {
      const { s, c, t } = w, R = M.ridehail;
      for (const x of c.cities) {
        if (x.promo || (R.phase(x, t) !== 'floor' && R.slipped(x, t) < D.managerJobs.promoAt)) continue;
        w.pay(R.promoCost(x.id), 'promo', 1, () => !!R.promote(s, c, x.id, R.clue(c, x.id, t).kind, t));
      }
    },

    // A car whose sales fade (or have ended) gets a refreshed version.
    // Lines that never had a car, or whose car you retired, are yours.
    carmaker(w) {
      const { s, c, t } = w, C = M.carmaker;
      c.lines.forEach((l, i) => {
        const old = l.car || l.last;
        if (l.dev || !old || C.fadesAt(old) > t) return;
        w.pay(C.devCost(old.group), 'refresh', 1, () => !!C.develop(s, c, i, C.refreshed(c, old, t), t));
      });
    },

    // Space agency: book launches, and buy the next launch pad.
    // The next stage. All done? Then that switch goes off: back to 3%
    // (or still 10% for booking launches).
    programme(w) {
      const { s, c, m, t } = w, P = M.programme, L = P.extra(c);
      if (L && m.launches) {
        const n = L.bookAll(c, t);
        if (n) w.note('launch', n);
      }
      if (!m.invest) return;
      if (L && L.padForSale(c)) w.pay(L.nextPad(c).price, 'pad', 1, () => L.buyPad(s, c), true);
      if (finished(c)) { m.invest = false; w.note('done', 1); return; }
      if (!P.isDone(c) && !c.busyUntil) w.pay(P.next(c).cost, 'stage', 1, () => P.startStage(s, c, t), true);
    },

    // Put the brands that sell best right now at eye level, everywhere.
    foodgiant(w) {
      const { c, t } = w, G = M.foodgiant;
      const n = c.regions.filter(x => G.arrange(c, x.id, t)).length;
      if (n) w.note('arrange', n);
    },
  };

  /* ---------- Growing (the "expand" switch) ----------
     More room once the company is full. Like upgrades, these are big
     steps: they come after every company's routine jobs, with the cash
     that's left. (Fleets grow inside their own job above.) */
  const GROW = {
    // A bigger office once every desk is taken. The manager doesn't hire:
    // the new desks are for you to fill.
    it(w) {
      const { s, c, t } = w, I = M.it, T = D.it;
      if (c.deskUntil || I.freeSeats(c) > 0) return;
      const pack = pickPack(I.packs(c), c.seats, T.seatsMax, w.money());
      if (pack) w.pay(pack.p.price, 'desks', pack.p.add, () => I.expand(s, c, pack.i, t), true);
    },

    // A full showroom: make it bigger. A full service bay while the
    // showroom still has room: make the bay bigger. (A bay that's only
    // full because cars can't be listed wouldn't help.)
    dealership(w) {
      const { s, c, t } = w, C = M.dealership;
      const grow = (which, what) => {
        const up = C.nextUpgrade(c, which);
        if (up && !c[which + 'Until']) w.pay(up.price, what, 1, () => C.upgrade(s, c, which, t), true);
      };
      if (C.listed(c) >= C.showSize(c)) grow('show', 'showroom');
      else if (C.inBay(c) >= C.baySize(c)) grow('bay', 'bay');
      // Fewer offers than places in the bay: a bigger car lot.
      else if (C.lotSize(c) < C.baySize(c)) grow('lot', 'lot');
    },

    // Every crew busy: hire another, and send it out right away.
    mining(w) {
      const I = M.mining, price = I.nextCrewPrice(w.c);
      if (price === null || I.idle(w.c) > 0) return;
      if (w.pay(price, 'crew', 1, () => I.buyCrew(w.s, w.c), true)) JOBS.mining(w);
    },

    // Lines never fill up, so: the next line, as soon as there's cash.
    chips(w) {
      const C = M.chips, price = C.nextLinePrice(w.c);
      if (price !== null && w.pay(price, 'line', 1, () => C.buyLine(w.s, w.c), true)) JOBS.chips(w);
    },

    // The next region, one at a time.
    foodgiant(w) {
      const { s, c, t } = w, G = M.foodgiant, r = G.nextRegion(c);
      if (r && !c.entering) w.pay(r.fee, 'region', 1, () => G.enter(s, c, r.id, t), true);
    },

    // The next kind of insurance.
    insurance(w) {
      const { s, c, t } = w, I = M.insurance, l = I.nextLine(c);
      if (l && !c.work) w.invest(l.price, 'insline', 1, () => I.openLine(s, c, t), true);
    },

    // Production lines, the ones that pay back fastest.
    robots(w) {
      const { s, c, t } = w, R = M.robots;
      while (c.work.length < D.robots.builders) {
        const k = R.nextLine(c);
        if (!k || !w.invest(R.linePrice(c, k.id), 'robotline', 1, () => R.build(s, c, k.id, t), true)) break;
      }
    },

    // The tracks that pay back fastest.
    railway(w) {
      const { s, c, t } = w, R = M.railway;
      while (c.work.length < D.railway.teams) {
        const x = R.nextTrack(c);
        if (!x || !w.invest(x.price, 'rail', 1, () => R.build(s, c, x.i, t), true)) break;
      }
    },

    // Warehouses, where one more adds the most.
    delivery(w) {
      const { s, c, t } = w, G = M.delivery;
      while (c.work.length < D.delivery.teams) {
        const p = G.nextPlace(c);
        if (!p || !w.invest(G.priceOf(p.id, c), 'depot', 1, () => G.build(s, c, p.id, t), true)) break;
      }
    },

    // The next kind of shop.
    payments(w) {
      const { s, c, t } = w, P = M.payments, x = P.nextShop(c);
      if (x && !c.until) w.invest(x.price, 'signup', 1, () => P.signUp(s, c, t), true);
    },

    // The next branch, one at a time.
    restaurant(w) {
      const { s, c, t } = w, R = M.restaurant, b = R.nextBranch(c);
      if (b && !c.until) w.pay(b.price, 'branch', 1, () => R.openBranch(s, c, t), true);
    },

    // Rides from the plan, and land when nothing more fits.
    themepark(w) {
      const { s, c, t } = w, P = M.themepark;
      for (let x = P.nextStep(c); x; x = P.nextStep(c)) {
        if (!(x.ride ? w.pay(x.ride.price, 'ride', 1, () => P.build(s, c, x.ride.id, t), true)
          : w.pay(P.landPrice(c), 'land', 1, () => P.buyLand(s, c), true))) return;
      }
    },

    // Doctors while there is work for more of them, then the next department.
    hospital(w) {
      const { s, c, t } = w, H = M.hospital, price = D.hospital.doctorPrice;
      for (;;) {
        const room = H.roomFor(c) - c.doctors, d = H.nextDept(c);
        if (room > 0) {
          const n = Math.max(1, Math.min(room, Math.floor(w.money() / price)));
          if (!w.pay(n * price, 'doctor', n, () => H.hire(s, c, n, t), true)) break;
        } else if (!d || !w.pay(d.price, 'dept', 1, () => H.openDept(s, c, d.id, t), true)) break;
      }
      H.shareOut(c, t);
    },

    // The next channel, and shows for it right away.
    tvnet(w) {
      const { s, c, t } = w, V = M.tvnet, x = V.nextChannel(c);
      if (x && w.invest(x.price, 'channel', 1, () => V.buyChannel(s, c, t), true)) { JOBS.tvnet(w); GROW.tvnet(w); }
    },

    // The next lab, and a drug for it right away.
    pharma(w) {
      const { s, c } = w, P = M.pharma, price = P.labPrice(c);
      if (price !== null && w.invest(price, 'lab', 1, () => P.buyLab(s, c), true)) JOBS.pharma(w);
    },

    // Room for one more right, once all the others are in use.
    mediagroup(w) {
      const { s, c, t } = w, G = M.mediagroup, price = G.roomPrice(c);
      if (price !== null && G.freeRooms(c, t) <= 0 && w.invest(price, 'room', 1, () => G.buyRoom(s, c), true)) JOBS.mediagroup(w);
    },

    // A plane for every room, then the cheapest resort to open or make bigger.
    resort(w) {
      const { s, c, t } = w, R = M.resort;
      while (c.planes < R.rooms(c) && R.planePrice(c) !== null) if (!w.invest(R.planePrice(c), 'plane', 1, () => R.buyPlane(s, c), true)) break;
      while (c.work.length < D.resort.teams) {
        const x = R.nextStep(c);
        if (!x || !w.invest(x.price, 'resort', 1, () => R.build(s, c, x.id, t), true)) break;
      }
      R.sendBest(c, t);
    },

    // The next department, one at a time.
    megastore(w) {
      const { s, c, t } = w, G = M.megastore, d = G.nextDept(c);
      if (d && !c.work) w.invest(G.priceOf(c, d.id), 'aisle', 1, () => G.build(s, c, d.id, t), true);
    },

    // Cars for the next city, cheapest first. All 12? Then better software.
    robotaxi(w) {
      const { s, c } = w, R = M.robotaxi;
      for (let m = R.nextCity(c); m; m = R.nextCity(c)) if (!w.invest(R.carsPrice(c, m.id), 'robocars', 1, () => R.buyCars(s, c, m.id), true)) break;
      while (!R.nextCity(c) && R.softPrice(c) !== null) if (!w.invest(R.softPrice(c), 'software', 1, () => R.buySoftware(s, c), true)) break;
      JOBS.robotaxi(w);
    },

    // Towers and licences, whatever pays back fastest.
    telecom(w) {
      const { s, c, t } = w, T = M.telecom;
      while (T.building(c) < D.telecom.teams) {
        const x = T.nextStep(c);
        if (!x || !(x.licence ? w.invest(T.nextLicence(c).licence, 'licence', 1, () => T.buyLicence(s, c, t), true)
          : w.invest(T.signal(x.g).price, 'tower', 1, () => T.build(s, c, x.i, x.g, t), true))) return;
      }
    },

    // The next city, cheapest first, one at a time.
    ridehail(w) {
      const { s, c, t } = w, R = M.ridehail;
      const x = D.ridehail.cities.find(y => !R.find(c, y.id));
      if (x && !c.launch) w.pay(R.launchCost(x.id, c), 'city', 1, () => R.launch(s, c, x.id, t), true);
    },

    // The next line plus its first car, together: for the biggest group
    // you don't sell to yet, built the way they want it right now.
    carmaker(w) {
      const { s, c, t } = w, C = M.carmaker, price = C.nextLinePrice(c);
      if (price === null || c.lines.some(l => !l.car && !l.dev)) return;
      const taken = c.lines.flatMap(l => [l.car, l.dev]).filter(Boolean).map(x => x.group);
      const groups = D.carmaker.groups.slice().sort((a, b) => b.market - a.market);
      const g = groups.find(x => !taken.includes(x.id)) || groups[0];
      const done = w.pay(price + C.devCost(g.id), 'carline', 1, () => {
        C.buyLine(s, c);
        const i = c.lines.length - 1;
        return !!C.develop(s, c, i, { ...C.wants(c, g.id, t), group: g.id, price: D.managerJobs.carPrice,
          color: D.carmaker.colors[c.made % D.carmaker.colors.length] }, t);
      }, true);
      if (done) GROW.carmaker(w);              // enough for another one?
    },

    // The plants that pay back fastest, one order of a kind at a time.
    // Nothing worth building: grow the grid. Neither left: switch off.
    power(w) {
      const { s, c, m, t } = w, P = M.power;
      for (;;) {
        const x = P.bestPlant(c);
        if (!x) break;
        if (c.builds[x.id]) return;             // wait for that order first
        if (!w.pay(P.buildCost(x.id, x.mw), 'plants', x.mw, () => P.build(s, c, x.id, x.mw, t), true)) return;
      }
      if (c.gridUntil) return;
      if (P.nextGrid(c) === null) { m.expand = false; w.note('done', 1); }
      // A bigger grid is coming: order the plants for it right away.
      else if (w.pay(P.gridCost(c), 'grid', 1, () => P.grow(s, c, t), true)) GROW.power(w);
    },

    // The next data centre, one at a time.
    ailab(w) {
      const { s, c, t } = w, A = M.ailab;
      if (c.centres < D.ailab.centres && !c.centreUntil) w.pay(A.centreCost(c), 'centre', 1, () => A.build(s, c, t), true);
    },
  };

  /* Everyone's work at time t. Tax comes first in every company, then
     the routine jobs, then upgrades and expansions with what's left. */
  const BIG = { leveled: 1, bank: 1, ailab: 1, programme: 1 };
  function work(s, t, report) {
    report.managers = report.managers || {};
    const list = s.companies.filter(has);
    for (const c of list) {
      c.manager.need = 0;
      c.manager.short = false;
      if (c.taxDebt <= 0 || t < payAt(c)) continue;
      const debt = c.taxDebt, w = worker(s, c, t, report);
      if (s.cash >= debt && E.payTax(s, c.uid, t)) {
        c.manager.tax += debt;
        w.note('tax', 1);
        report.managers[c.uid].tax += debt;
      } else { c.manager.need = debt; c.manager.short = true; }
    }
    for (const big of [false, true]) {
      for (const c of list) if (works(c) && JOBS[mech(c)] && !!BIG[mech(c)] === big && !E.isFrozen(c, t)) JOBS[mech(c)](worker(s, c, t, report));
    }
    for (const c of list) if (works(c) && c.manager.expand && GROW[mech(c)] && !E.isFrozen(c, t)) GROW[mech(c)](worker(s, c, t, report));
    // "A car wore out" needn't be said when it has just been replaced.
    const on = new Map(list.map(c => [c.uid, c]));
    const from = report.checked || 0;
    report.events = report.events.filter((e, i) => {
      const c = i >= from && e.job && on.get(e.uid);
      return !c || !works(c) || c.manager.short || (e.job === 'big' && !c.manager.invest && !c.manager.expand);
    });
    report.checked = report.events.length;
  }

  // Managers pay tax this long before the deadline.
  const payAt = c => E.taxDueAt(c) - K.taxHoursEarly * HOUR;

  /* When do managers want the clock to stop next? For a tax bill, a round
     at the dealership, or the moment there should be enough cash. That
     last one is an estimate, so we look again at least 5 minutes later. */
  function nextEvent(s, t) {
    let next = Infinity, need = Infinity;
    const at = x => { if (x > t && x < next) next = x; };
    for (const c of s.companies) {
      if (!has(c)) continue;
      // No debt yet? The 72 hours start with the first dollar, so now.
      at(c.taxDebt > 0 ? payAt(c) : t + (E.taxHours(c) - K.taxHoursEarly) * HOUR);
      if (mech(c) === 'dealership') at(c.manager.nextAt);
      if (mech(c) === 'clothing' && works(c)) { at(c.nextLaunch); at(M.clothing.nextTrendsAt(t)); }
      if (c.manager.need > 0) need = Math.min(need, c.manager.need);
    }
    if (need < Infinity) {
      const perHr = E.netIncomePerHr(s, t);
      if (perHr > 0) at(t + Math.max(5 * 60e3, (need - s.cash) / perHr * HOUR + 1000));
    }
    return next;
  }

  function shift(c, back) {
    if (!c.manager) return;
    c.manager.since = back(c.manager.since);
    c.manager.nextAt = back(c.manager.nextAt);
  }

  // Is there nothing left for this switch to do? (The Space agency also needs its last launch pads.)
  const finished = c => (mech(c) === 'programme' ? M.programme.isDone(c) && !(canBook(c) && M.programme.extra(c).padForSale(c))
    : mech(c) === 'power' && !c.gridUntil && M.power.nextGrid(c) === null && !M.power.bestPlant(c));
  const canGrow = c => mech(c) === 'fleet' || !!GROW[mech(c)];
  const shared = { canGrow, finished, works, canBook, books, has, share, cut, fullShare, taxOnly, settings, set, hire, letGo, work, nextEvent, shift };
  E.registerManagers(shared);
  return shared;
})();
if (typeof module !== 'undefined') module.exports = Managers;
