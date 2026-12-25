/* =====================================================================
   biz/launches.js — RULES FOR ROCKET LAUNCHES (Space agency only)
   ---------------------------------------------------------------------
   The stage "First rocket" opens a launch pad. Every 8 hours customers
   bring cargo, and wait for a day. You book a launch: a rocket, the
   cargo and a launch window. Bigger rockets carry more, but need better
   weather. The forecast is always right, and shows the chance first.
     - It works: the cargo pays every hour for 3 days.
     - It fails: the insurance pays 10% of that at once. Nothing is lost.
   Launching is free. The numbers are in data/launches.js.

   This plugs into biz/programme.js with plug('space', …), so the
   Holding company, which has stages too, never sees any of it.

   The company stores one thing, c.launch (it appears with the first pad):
     seed     makes its customers and weather different from another's
     from     when the first customers came; every 8 hours counts from here
     round    the newest group of customers that has arrived
     waiting  [{ n, who, cargo, pay, until }]   customers with cargo
     pads     launch pads BOUGHT (the first one is free, so not counted)
     flights  [{ no, at, rocket, sky, chance, load: [{ cargo, pay }], auto }]
              booked launches. auto = booked by the manager. The weather and
              the chance are saved here, so they can't change later (Skip
              time moves the launch, but not the real clock).
     orbit    [{ cargo, pay, until }]   cargo in space, paying every hour
     no       launches booked so far (gives each its own dice)
     last     the latest result, only to show: { ok, n, rocket, pay }
     asked    the last group of customers the manager worked on
   And the save itself: s.rockets = { n, ok, first } (launched, worked,
   and which "firsts" are in the company history already).
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.launches, HOUR = E.HOUR, ROUND = K.roundHours * HOUR;

  const rocket = id => K.rockets.find(r => r.id === id);
  const cargo = id => K.cargo.find(x => x.id === id);
  const sky = id => K.weather.find(w => w.id === id);
  // What this company has unlocked with its stages.
  const rockets = c => K.rockets.filter(r => r.stage <= c.stage);
  const perRound = c => K.customers.reduce((n, x) => (x.stage <= c.stage ? x.n : n), 0);

  /* ---------- Launch pads ---------- */

  const isOpen = c => !!c.launch;
  const pads = c => (c.launch ? 1 + c.launch.pads : 0);
  const free = c => (c.launch ? pads(c) - c.launch.flights.length : 0);
  // The next pad to buy: { stage, price }, or null if you have them all.
  const nextPad = c => (c.launch ? E.upOf(c, K.pads[pads(c)]) : null);
  const padForSale = c => { const x = nextPad(c); return !!x && x.stage <= c.stage; };
  function buyPad(s, c) {
    if (!padForSale(c) || s.cash < nextPad(c).price) return false;
    const { price } = nextPad(c);
    s.cash -= price;
    c.invested += price;
    c.launch.pads++;
    return true;
  }

  /* ---------- Launch windows and weather ---------- */

  // The windows of the next 24 hours: [{ at, i }]. They follow the phone's
  // clock. i = its own number (days × 4), so the weather is always the same.
  function windows(t) {
    const out = [], d = new Date(t);
    d.setHours(Math.floor(d.getHours() / K.windowHours) * K.windowHours, 0, 0, 0);
    for (;;) {
      d.setHours(d.getHours() + K.windowHours);
      if (d.getTime() > t + K.forecastHours * HOUR) return out;
      const day = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / (24 * HOUR));
      if (d.getTime() > t) out.push({ at: d.getTime(), i: day * 4 + Math.floor(d.getHours() / K.windowHours) });
    }
  }
  function weatherAt(c, i) {
    let x = E.mix(c.launch.seed, i, 7);
    return (K.weather.find(w => (x -= w.share) < 0) || K.weather[0]).id;
  }
  // What the screen shows: the windows with their weather. ok = still time to book.
  const forecast = (c, t) => windows(t).map(w => ({ at: w.at, sky: weatherAt(c, w.i), ok: w.at >= t + K.aheadHours * HOUR }));

  /* ---------- Customers ---------- */

  // One group of customers, always the same for the same group number.
  function arrive(c, round, t) {
    const L = c.launch, kinds = K.cargo.filter(x => x.stage <= c.stage).slice(-K.newest);
    for (let i = 0; i < perRound(c); i++) {
      const dice = k => E.mix(L.seed, round, i, k), x = kinds[Math.floor(dice(1) * kinds.length)];
      const pay = x.pay * (1 - K.spread + 2 * K.spread * dice(2));
      L.waiting.push({
        n: round * 10 + i, cargo: x.id, pay: Math.round(pay / 1e6) * 1e6, until: t + K.waitHours * HOUR,
        who: K.who[(Math.floor(E.mix(L.seed, round, 3) * K.who.length) + i) % K.who.length],   // no namesakes in one group
      });
    }
  }
  const nextRoundAt = c => c.launch.from + (c.launch.round + 1) * ROUND;
  // Everyone waiting, the best payers first.
  const waiting = (c, t) => (c.launch ? c.launch.waiting.filter(x => x.until > t).sort((a, b) => b.pay - a.pay || a.n - b.n) : []);

  // The first pad, with its first customers. No dice here: opening the same
  // save twice must give the same customers.
  function open(c, t) {
    c.launch = {
      seed: Math.floor(E.mix(c.uid, Math.floor(c.createdAt / 1000), 40) * 1e9), from: t, round: 0,
      waiting: [], pads: 0, flights: [], orbit: [], no: 0, last: null, asked: -1,
    };
    arrive(c, 0, t);
  }

  /* ---------- Booking ---------- */

  /* Why this launch can't be booked, or '' if it can:
     'pad' none free, 'rocket' not unlocked, 'cargo' nothing chosen, too
     much or gone, 'window' too soon or too far. ns = the customers' numbers. */
  function blocker(c, id, ns, at, t) {
    const r = rocket(id);
    if (free(c) <= 0) return 'pad';
    if (!r || r.stage > c.stage) return 'rocket';
    const here = waiting(c, t).filter(x => ns.includes(x.n));
    if (!ns.length || here.length !== ns.length || ns.length > r.carries) return 'cargo';
    return forecast(c, t).some(w => w.ok && w.at === at) ? '' : 'window';
  }
  function book(c, id, ns, at, t, auto) {
    if (blocker(c, id, ns, at, t)) return false;
    const L = c.launch, w = forecast(c, t).find(x => x.at === at);
    L.flights.push({
      no: L.no++, at, rocket: id, sky: w.sky, chance: rocket(id).chance[w.sky], auto: !!auto,
      load: L.waiting.filter(x => ns.includes(x.n)).map(x => ({ cargo: x.cargo, pay: x.pay })),
    });
    L.waiting = L.waiting.filter(x => !ns.includes(x.n));
    L.flights.sort((a, b) => a.at - b.at);
    return true;
  }

  /* The manager's work, once for each new group of customers: the best
     cargo on the biggest rocket with at least an 80% chance, as early as
     possible. A rocket that would fly half empty isn't worth its risk.
     Returns how many launches were booked. */
  function bookAll(c, t) {
    const L = c.launch;
    if (!L || L.asked === L.round) return 0;
    L.asked = L.round;
    let n = 0;
    for (; free(c) > 0; n++) {
      const list = waiting(c, t), sorted = rockets(c), all = sorted.findIndex(r => r.carries >= list.length);
      const plans = sorted.slice(0, all < 0 ? undefined : all + 1).reverse()
        .map(r => ({ r, w: forecast(c, t).find(w => w.ok && r.chance[w.sky] >= K.managerChance) }));
      const best = plans.find(x => x.w);
      if (!list.length || !best) break;
      book(c, best.r.id, list.slice(0, best.r.carries).map(x => x.n), best.w.at, t, true);
    }
    return n;
  }
  // Does the manager book the launches? (Their "Book launches" switch.)
  const byManager = c => isOpen(c) && E.managed(c) && !!c.manager.launches;

  /* ---------- Money ---------- */

  const paying = (c, t) => (c.launch ? c.launch.orbit.filter(x => x.until > t) : []);
  const payPerHr = load => load.reduce((a, x) => a + x.pay, 0);
  // What the insurance pays if a launch with this cargo fails.
  const insured = load => payPerHr(load) * K.payHours * K.insurance;

  /* ---------- The launch itself ---------- */

  function liftOff(s, c, x, t, report, earn) {
    const L = c.launch, ok = E.mix(L.seed, x.no, 99) < x.chance, n = x.load.length;
    const things = n === 1 ? cargo(x.load[0].cargo).name.toLowerCase() : `${n} cargos`;
    const say = (icon, text, sub, warn) => report.events.push({ ...(x.auto ? { job: 'routine' } : {}), uid: c.uid, icon, text: `${c.name}: ${text}`, sub, warn });
    L.last = { ok, n, rocket: x.rocket, pay: ok ? payPerHr(x.load) : insured(x.load) };
    s.rockets.n++;
    if (!x.auto) E.did(s, 'launch', 1, t);
    if (!ok) {
      earn(insured(x.load));
      say('alert', 'launch failed', `The insurance paid for ${things}. The launch pad is fine`, true);
      return;
    }
    s.rockets.ok++;
    for (const y of x.load) L.orbit.push({ ...y, until: t + K.payHours * HOUR });
    say('rocket', 'launch successful', `${n === 1 ? things[0].toUpperCase() + things.slice(1) + ' pays' : things + ' pay'} for ${K.payHours / 24} days`);
    for (const id of ['launch', ...x.load.map(y => cargo(y.cargo).first)]) {
      if (!id || s.rockets.first[id]) continue;
      s.rockets.first[id] = 1;
      E.note(s, t, { k: 'launch', name: c.name, first: id });
    }
  }

  /* ---------- Plugging into the staged programme ---------- */

  E.mechanics.programme.plug('space', {
    perHr: (c, t) => payPerHr(paying(c, t)),
    nextEvent(c) {
      const L = c.launch;
      return L ? Math.min(nextRoundAt(c), ...L.flights.map(x => x.at), ...L.orbit.map(x => x.until)) : Infinity;
    },
    applyEvents(c, t, report, earn, s) {
      // The stage is done (or was, before launches existed): the pad opens.
      if (!c.launch && c.stage >= K.pads[0].stage) open(c, t);
      const L = c.launch;
      if (!L) return;
      for (const x of L.flights.filter(y => y.at <= t)) liftOff(s, c, x, x.at, report, earn);
      L.flights = L.flights.filter(x => x.at > t);
      L.orbit = paying(c, t);
      while (nextRoundAt(c) <= t) arrive(c, ++L.round, nextRoundAt(c) - ROUND);
      L.waiting = L.waiting.filter(x => x.until > t);
    },
    shift(c, back) {
      const L = c.launch;
      if (!L) return;
      L.from = back(L.from);
      for (const x of L.flights) x.at = back(x.at);
      for (const x of [...L.orbit, ...L.waiting]) x.until = back(x.until);
    },
    // Everything else, for the screens, managers and goals:
    rocket, cargo, sky, rockets, perRound, isOpen, pads, free, nextPad, padForSale, buyPad, forecast,
    nextRoundAt, waiting, blocker, book, bookAll, byManager, paying, payPerHr, insured,
  });
})();
