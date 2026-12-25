/* =====================================================================
   biz/themepark.js — RULES FOR THE THEME PARK
   ---------------------------------------------------------------------
   Build rides on your plots of land → each open ride earns every hour,
   but slowly gets old: 100% of its income when new, 50% after 10 days.
   A refresh (15% of its price, closed for 2 hours) makes it new again.
   One ticket price for the whole park: Normal is best on weekdays,
   High at the weekend (Saturday and Sunday on the phone's own clock).
   Numbers are in data/themepark.js.

   The company stores:
     plots    how much land you have
     ticket   'low' | 'normal' | 'high'
     nextId   number for the next ride
     rides    [{ id, kind, at, until, fresh, told }]
                at     when it was last new (opened or refreshed)
                until  when building or refreshing is done (0 = open)
                fresh  true = being refreshed, false = being built
                told   "needs a refresh" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.themepark, HOUR = E.HOUR, N = K.novelty, OLD = N.days * 24 * HOUR;

  const kind = id => K.rides.find(x => x.id === id);
  const ride = (c, id) => c.rides.find(r => r.id === Number(id));
  const count = (c, id) => c.rides.filter(r => r.kind === id).length;
  const free = c => c.plots - c.rides.reduce((a, r) => a + kind(r.kind).plots, 0);
  const isOpen = r => !r.until;

  /* ---------- Novelty and tickets ---------- */

  // 1 = brand new, 0.5 = ten days old or more.
  const novelty = (r, t) => 1 - (1 - N.low) * Math.min(1, Math.max(0, t - r.at) / OLD);
  // When does its novelty drop to `level`?
  const reaches = (r, level) => r.at + (1 - level) / (1 - N.low) * OLD;
  // (Tiny margin: at the exact moment, rounding could say 80.0000001%.)
  const isTired = (r, t) => isOpen(r) && novelty(r, t) <= N.tired + 1e-9;
  const tired = (c, t) => c.rides.filter(r => isTired(r, t));

  const isWeekend = t => [0, 6].includes(new Date(t).getDay());
  function nextDay(t) { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); }
  const ticketMult = (id, t) => K.tickets.find(x => x.id === id)[isWeekend(t) ? 'weekend' : 'week'];
  const bestTicket = t => K.tickets.reduce((a, x) => (ticketMult(x.id, t) > ticketMult(a.id, t) ? x : a)).id;
  function setTicket(c, id) {
    if (c.ticket === id || !K.tickets.some(x => x.id === id)) return false;
    c.ticket = id;
    return true;
  }

  const rideIncome = (c, r, t) => (isOpen(r) ? kind(r.kind).income * novelty(r, t) * ticketMult(c.ticket, t) : 0);
  const income = (c, t) => c.rides.reduce((a, r) => a + rideIncome(c, r, t), 0);

  /* ---------- Building, refreshing, taking down ---------- */

  function buildBlocker(s, c, id) {
    const k = kind(id);
    if (!k) return 'none';
    if (count(c, id) >= K.maxEach) return 'max';
    if (free(c) < k.plots) return 'land';
    return s.cash < k.price ? 'cash' : '';
  }
  function build(s, c, id, now) {
    if (buildBlocker(s, c, id)) return false;
    const k = kind(id), first = !c.built[id];
    s.cash -= k.price;
    c.invested += k.price;
    c.rides.push({ id: c.nextId++, kind: id, at: now, until: now + E.quick(s, k.hours) * HOUR, fresh: false, told: false });
    if (first) { c.built[id] = true; E.note(s, now, { k: 'ride', name: c.name, ride: id }); }
    E.did(s, 'ride', 1, now);
    return true;
  }

  const refreshCost = r => kind(r.kind).price * K.refresh.part;
  function refreshBlocker(s, r, t) {
    if (!r || !isOpen(r)) return 'busy';
    if (novelty(r, t) > K.refresh.below) return 'new';
    return s.cash < refreshCost(r) ? 'cash' : '';
  }
  function refresh(s, c, id, now) {
    const r = ride(c, id);
    if (refreshBlocker(s, r, now)) return false;
    s.cash -= refreshCost(r);                 // upkeep, so it isn't "Invested"
    r.until = now + K.refresh.hours * HOUR;
    r.fresh = true;
    E.did(s, 'freshen', 1, now);
    return true;
  }
  function refreshTired(s, c, now) {
    return tired(c, now).filter(r => refresh(s, c, r.id, now)).length;
  }

  const removeBack = r => kind(r.kind).price * K.removeBack;
  function remove(s, c, id) {
    const r = ride(c, id);
    if (!r) return 0;
    const back = removeBack(r);
    c.rides.splice(c.rides.indexOf(r), 1);
    c.invested -= kind(r.kind).price;         // the company no longer has it…
    s.cash += back;                           // …and you get part of the price
    return back;
  }

  const landPrice = c => E.up(c, K.landPrices[(c.plots - K.startPlots) / K.landStep] ?? null);
  function buyLand(s, c) {
    const price = landPrice(c);
    if (price === null || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    c.plots += K.landStep;
    return true;
  }

  /* What a manager builds next: { ride } or { land: true }, or null when the
     park is done. First the plan (cheapest first); on a full-size park that
     has other rides too, whatever earns most on the plots that are left. */
  function nextStep(c) {
    const room = free(c), fits = K.rides.filter(k => k.plots <= room && count(c, k.id) < K.maxEach);
    const plan = fits.find(k => count(c, k.id) < (K.managerPlan[k.id] || 0));
    if (plan) return { ride: plan };
    if (landPrice(c) !== null) return { land: true };
    const best = fits.sort((a, b) => b.income - a.income)[0];
    return best ? { ride: best } : null;
  }

  E.register('themepark', {
    create: () => ({
      price: K.price, baseName: 'Theme park',
      fields: { plots: K.startPlots, ticket: 'normal', nextId: 1, rides: [], built: {} },
    }),
    incomePerHr: income,
    // Novelty falls in a straight line, so a stretch earns the average of its
    // start and end. nextEvent stops wherever the line bends or prices change.
    incomeBetween: (c, t0, t1) => ticketMult(c.ticket, t0) * (t1 - t0) / HOUR * c.rides.reduce((a, r) =>
      a + (isOpen(r) ? kind(r.kind).income * (novelty(r, t0) + novelty(r, t1)) / 2 : 0), 0),
    nextEvent(c, t) {
      if (!c.rides.length) return Infinity;
      let n = nextDay(t);
      const at = x => { if (x > t && x < n) n = x; };
      for (const r of c.rides) {
        if (r.until) at(r.until);
        else { at(Math.ceil(reaches(r, N.tired))); at(reaches(r, N.low)); }
      }
      return n;
    },
    applyEvents(c, t, report) {
      for (const r of c.rides) {
        const k = kind(r.kind);
        if (r.until && r.until <= t) {
          report.events.push({ job: r.fresh ? 'routine' : 'big', uid: c.uid, icon: k.icon, text: `${c.name}: ${k.name.toLowerCase()} ${r.fresh ? 'open again' : 'open'}`, sub: r.fresh ? 'As good as new' : 'It earns the most while it is new' });
          Object.assign(r, { at: r.until, until: 0, fresh: false, told: false });
        }
        if (!r.told && isTired(r, t)) {
          r.told = true;
          report.events.push({ job: 'routine', uid: c.uid, icon: k.icon, text: `${c.name}: ${k.name.toLowerCase()} is losing its novelty`, sub: 'Refresh it to earn the full amount again' });
        }
      }
    },
    value: c => c.invested,
    timers: c => c.rides.filter(r => r.until).map(r => ({ key: 'ride-' + r.id, label: `${kind(r.kind).name}${r.fresh ? ' refresh' : ''}`, rate: 'small', endsAt: r.until, set: t => { r.until = t; } })),
    shift(c, back) { for (const r of c.rides) { r.at = back(r.at); r.until = back(r.until); } },

    // Extra helpers the screens, managers and goals use:
    kind, ride, count, free, isOpen, novelty, isTired, tired, isWeekend, nextDay, ticketMult, bestTicket, setTicket,
    rideIncome, buildBlocker, build, refreshCost, refreshBlocker, refresh, refreshTired, removeBack, remove, landPrice, buyLand, nextStep,
  });
})();
