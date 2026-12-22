/* =====================================================================
   takeovers.js — BUYING COMPANIES FROM PEOPLE ON THE WORLD RICH LIST
   ---------------------------------------------------------------------
   Ten made-up people each have one half-built company for sale. You make
   offers, they answer with a new price, until you agree or someone walks
   away. Every bought company has one strength (data/takeovers.js), which
   the rules read with Economy.strength(c).

   Saved in s.takeovers:
     open     true once you were worth enough (stays true)
     n        deals drawn so far (makes each one's dice rolls different)
     done     companies you took over
     people   { id: { turn, backAt, deal } }
                turn    how many companies they have sold
                backAt  nobody to talk to until then (0 = there now)
                deal    { n, type, size, strength, value, income,
                          low, price, left, last }
                  size   0.4…0.7, how far it is built
                  value  what building it yourself would cost
                  low    the secret lowest price
                  price  what they ask now;  left = offers you may still make
                  last   your best offer so far, in % of the first price

   A company for sale is only a few numbers. The real thing is built when
   you buy it: on a scratch save with endless cash, using the normal rules,
   with every timer finished at once. The same numbers always build the
   same company.
   The screen is js/screens/takeovers.js.
   ===================================================================== */

const Takeovers = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.takeovers, HOUR = E.HOUR, M = E.mechanics;

  const person = id => K.people.find(x => x.id === id);
  const mood = p => K.moods[p.mood];
  const between = ([a, b], roll) => a + (b - a) * roll;

  /* ---------- Building the company ---------- */

  // Opens a company on a scratch save and lets `work` build it up.
  function scratch(type, variant, seed, now, work) {
    const real = Math.random;
    let k = 0;
    Math.random = () => E.mix(seed, 31, ++k);       // so its map, wind… only depend on the seed
    try {
      const box = E.newGame(now);
      box.cash = 1e18;                              // plenty, and still exact to the dollar
      const c = E.startCompany(box, type, variant, now, true);
      // Finishes everything that is being built, right now.
      const finish = () => {
        for (const x of E.timers(c, now)) x.set(now);
        M[E.type(type).mechanic].applyEvents(c, now, { events: [] }, () => {}, box);
      };
      work(c, box, finish);
      return c;
    } finally { Math.random = real; }
  }

  // Keeps doing the next step until `part` of the full investment is in it.
  function grow(c, goal, step) { for (let i = 0; i < 400 && c.invested < goal; i++) if (step() === false) break; }

  // How each type is built up to `size` (0.4…0.7).
  const BUILD = {
    shop: { variant: 'large', work: (c, box, done, size) => { while (c.level < Math.round(10 * size)) { M.leveled.upgrade(box, c, c.createdAt); done(); } } },
    factory: { variant: 'large', work: (c, box, done, size) => { while (c.level < Math.round(50 * size)) { M.leveled.upgrade(box, c, c.createdAt); done(); } } },
    taxi: { work: (c, box, done, size, roll) => fleet(c, box, done, size, roll, [['octavia', 'accord'], ['passat', 'model3'], ['eclass', 'a6']]) },
    shipping: { work: (c, box, done, size, roll) => fleet(c, box, done, size, roll, [['sprinter', 'daf'], ['elf', 'actros'], ['elf', 'cascadia']]) },
    themepark: {
      work(c, box, done, size) {
        const T = M.themepark;
        grow(c, 470e6 * size, () => {
          const x = T.nextStep(c);
          if (!x) return false;
          const ok = x.land ? T.buyLand(box, c) : T.build(box, c, x.ride.id, c.createdAt);
          done();
          return ok;
        });
      },
    },
    hospital: {
      work(c, box, done, size) {
        const X = M.hospital, now = c.createdAt;
        grow(c, 1075e6 * size, () => (X.roomFor(c) > c.doctors ? X.hire(box, c, Math.min(5, X.roomFor(c) - c.doctors), now) : X.nextDept(c) ? X.openDept(box, c, X.nextDept(c).id, now) : false));
        X.shareOut(c, now);
      },
    },
    oil: {
      work(c, box, done, size) {
        const O = M.oil, now = c.createdAt;
        while (c.done < Math.round(O.CONTRACTS.length * size)) {
          const x = O.shortfall(c);
          if (x.oil + x.gas) { O.drillOrder(box, c, x.oil, x.gas, now); done(); }
          if (!O.sign(c, now)) break;
          done();
        }
      },
    },
    power: {
      work(c, box, done, size) {
        const P = M.power, now = c.createdAt;
        while (c.step < Math.round(10 * size)) { P.grow(box, c, now); done(); }
        for (let i = 0, x; i < 200 && (x = P.bestPlant(c)); i++) { P.build(box, c, x.id, x.mw, now); done(); }
      },
    },
    telecom: {
      work(c, box, done, size) {
        const T = M.telecom, now = c.createdAt;
        grow(c, 145e9 * size, () => {
          const x = T.nextStep(c);
          if (!x) return false;
          const ok = x.licence ? T.buyLicence(box, c, now) : T.build(box, c, x.i, x.g, now);
          done();
          return ok;
        });
      },
    },
    airline: {
      work(c, box, done, size) {
        const A = M.airline, now = c.createdAt;
        // The cheapest flights first, wherever in the world they are.
        const list = A.FLIGHTS.filter(f => !f.intl).sort((a, b) => a.fee - b.fee).slice(0, Math.round(A.DOMESTIC * size));
        for (const f of list) {
          if (!A.hasLicence(c, f.region)) A.buyLicence(box, c, f.region);
          A.buyPlanes(box, c, f.size, f.planes - (c.planes[f.size] || 0));
          A.launch(box, c, f.id, now);
        }
        done();
      },
    },
  };

  // Places first, then vehicles that are each a bit used (60 to 95% of their life left).
  function fleet(c, box, done, size, roll, pairs) {
    const F = M.fleet, now = c.createdAt, places = Math.round(F.cfg(c).maxCapacity * size / 20) * 20 + 5;
    while (c.capacity < places) { if (!F.expand(box, c, 2, now)) break; done(); }
    const ids = pairs[Math.floor(roll * pairs.length)], half = Math.floor(c.capacity / 2);
    F.buy(box, c, ids[0], half, now);
    F.buy(box, c, ids[1], F.free(c), now);
    c.batches.forEach((b, i) => {
      const gone = (b.endsAt - b.boughtAt) * (0.05 + 0.35 * ((roll * 7 + i * 0.5) % 1));
      b.boughtAt -= gone;
      b.endsAt -= gone;
    });
  }

  function build(d, now) {
    const b = BUILD[d.type], seed = d.seed;
    return scratch(d.type, b.variant, seed, now, (c, box, done) => b.work(c, box, done, d.size, E.mix(seed, 5)));
  }

  /* ---------- Who sells what ---------- */

  const state = (s, id) => s.takeovers.people[id] || { turn: 0, backAt: 0, deal: null };

  // The secret lowest price and a fresh start of the talks.
  function startTalks(s, p, d) {
    const roll = E.mix(s.sharesSeed, 8803, s.takeovers.n, 4);
    d.low = Math.round(d.value * between(K.low, roll));
    d.price = d.ask;
    d.left = K.tries + (mood(p).extra || 0);
    d.last = 0;
  }
  function newDeal(s, p, x, now) {
    const n = ++s.takeovers.n, roll = k => E.mix(s.sharesSeed, 8803, n, k);
    const type = p.types[x.turn % p.types.length];
    const fits = Object.keys(K.strengths).filter(k => !K.strengths[k].only || K.strengths[k].only.includes(type));
    const d = { n, type, seed: Math.floor(roll(1) * 1e9), size: between(K.built, roll(2)), strength: fits[Math.floor(roll(3) * fits.length)] };
    const c = build(d, now);
    d.value = Math.round(E.value(c, now));
    // A power company's income changes every hour, so show its average.
    d.income = (type === 'power' ? M.power.typical(c) : E.incomePerHr(c, now)) * (K.strengths[d.strength].income || 1);
    d.ask = Math.round(d.value * K.ask);
    startTalks(s, p, d);
    return d;
  }

  // Runs all the time: opens the list, brings people back with a company.
  function update(s, now) {
    const T = s.takeovers;
    if (!T.open && E.netWorth(s, now) >= K.opensAt) T.open = true;
    if (!T.open) return;
    for (const p of K.people) {
      const x = T.people[p.id] || (T.people[p.id] = { turn: 0, backAt: 0, deal: null });
      if (x.backAt > now) continue;
      if (!x.deal) x.deal = newDeal(s, p, x, now);
      else if (x.backAt) { T.n++; startTalks(s, p, x.deal); }     // the same company, a new secret price
      x.backAt = 0;
    }
  }

  // The deal you can talk about now, or null.
  const dealOf = (s, id, t) => { const x = state(s, id); return x.deal && x.backAt <= t ? x.deal : null; };

  /* ---------- Making a deal ---------- */

  const amount = (d, pct) => Math.round(d.ask * pct / 100);
  // The offers you can make now, in whole % of the asking price: above your last one, below their price.
  const minPct = d => Math.max(K.minOffer, d.last + 1);
  const maxPct = d => Math.ceil(d.price / d.ask * 100 - 1e-9) - 1;
  const canOffer = d => d.left > 0 && minPct(d) <= maxPct(d);

  // What you really pay for a price you agreed on (a director can make it cheaper;
  // the seller doesn't notice).
  const pay = (s, price) => Math.round(price * E.board(s, 'fees'));
  // Why you can't buy at this price ('' = you can).
  const blocker = (s, price) => (E.slotsFree(s) <= 0 ? 'slot' : s.cash < pay(s, price) ? 'cash' : '');

  function leave(s, id, now) {
    const x = s.takeovers.people[id];
    x.backAt = now + K.backHours * HOUR;
  }

  /* Offer `pct` % of the asking price. Returns { yes: the company },
     { gone: true } (walked out), { price } (their new price), or null. */
  function offer(s, id, pct, now) {
    const d = dealOf(s, id, now), p = person(id);
    if (!d || !Number.isInteger(pct) || !canOffer(d) || pct < minPct(d) || pct > maxPct(d)) return null;
    const sum = amount(d, pct);
    if (blocker(s, sum)) return null;             // no offers you couldn't pay
    if (sum >= d.low) return { yes: take(s, id, sum, now) };
    d.last = pct;
    d.left--;
    if (p.mood === 'proud' && sum < d.low * K.insult) { leave(s, id, now); return { gone: true }; }
    d.price = Math.round(d.price - (d.price - d.low) * mood(p).drop);
    return { price: d.price };
  }
  // Pay what they ask now.
  function accept(s, id, now) {
    const d = dealOf(s, id, now);
    return d && !blocker(s, d.price) ? take(s, id, d.price, now) : null;
  }
  function walkAway(s, id, now) {
    if (!dealOf(s, id, now)) return false;
    leave(s, id, now);
    return true;
  }

  function take(s, id, agreed, now) {
    const price = pay(s, agreed);
    const p = person(id), x = s.takeovers.people[id], d = x.deal;
    const c = build(d, now);
    c.strength = d.strength;
    c.premium = price - E.invested(c);            // so "Invested" shows what you paid
    E.adopt(s, c, `${p.name.split(' ').pop()} ${K.words[d.type]}`, price, now);
    E.note(s, now, { k: 'takeover', name: c.name, type: c.type, from: p.name, price });
    s.takeovers.done++;
    x.turn++;
    x.deal = null;
    x.backAt = now + K.newDays * 24 * HOUR;
    return c;
  }

  function shift(s, back) {
    for (const id in s.takeovers.people) { const x = s.takeovers.people[id]; x.backAt = back(x.backAt); }
  }
  E.registerExtra({ update, shift });

  return { person, mood, state, dealOf, amount, minPct, maxPct, canOffer, pay, blocker, offer, accept, walkAway, build, update };
})();

if (typeof module !== 'undefined') module.exports = Takeovers;
