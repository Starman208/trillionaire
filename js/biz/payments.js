/* =====================================================================
   biz/payments.js — RULES FOR THE PAYMENTS COMPANY (a merger)
   ---------------------------------------------------------------------
   Shops pay you for every card payment. Sign up more kinds of shop, and
   set how strict the fraud checks are, from 1 to 9:
     too strict  → honest shoppers are refused and go elsewhere
     too loose   → thieves get through and you pay for it
   The best setting moves every 8 hours; two hints tell you where to.
   Numbers are in data/payments.js.

   The company stores:
     seed    makes its hints different from another company's
     strict  the setting, 1 … 9
     signed  how many kinds of shop have signed up (always in order)
     until   when the next ones are connected (0 = nobody)
     set     the last round you changed the setting (for the daily goal)
     told    "the checks are off" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.payments, HOUR = E.HOUR, ROUND = K.roundHours * HOUR;

  const round = (c, t) => Math.floor((t - c.createdAt) / ROUND);
  const nextRoundAt = (c, t) => c.createdAt + (round(c, t) + 1) * ROUND;

  // Both hints as a level from 0 to 4.
  const hints = (c, t) => ({ fraud: Math.floor(E.mix(c.seed, round(c, t), 1) * 5), hurry: Math.floor(E.mix(c.seed, round(c, t), 2) * 5) });
  const best = (c, t) => { const h = hints(c, t); return 5 + (h.fraud - 2) - (h.hurry - 2); };
  // More than 0 = too strict, less = too loose.
  const off = (c, t) => c.strict - best(c, t);
  const kept = (c, t) => K.keep[Math.abs(off(c, t))];

  const full = c => K.base + K.shops.slice(0, c.signed).reduce((a, x) => a + x.income, 0);
  const income = (c, t) => full(c) * kept(c, t);

  function setStrict(s, c, n, t) {
    if (!Number.isInteger(n) || n < K.least || n > K.most || n === c.strict) return false;
    c.strict = n;
    c.told = false;
    if (c.set !== round(c, t)) { c.set = round(c, t); E.did(s, 'checks', 1, t); }
    return true;
  }
  function setBest(c, t) {                         // the manager's job
    if (!off(c, t)) return false;
    c.strict = best(c, t);
    c.told = false;
    return true;
  }

  const nextShop = c => E.upOf(c, K.shops[c.signed]);
  function shopBlocker(s, c) {
    if (!nextShop(c)) return 'max';
    if (c.until) return 'busy';
    return s.cash < nextShop(c).price ? 'cash' : '';
  }
  function signUp(s, c, now) {
    if (shopBlocker(s, c)) return false;
    const x = nextShop(c);
    s.cash -= x.price;
    c.invested += x.price;
    c.until = now + E.quick(s, x.hours) * HOUR;
    return true;
  }

  E.register('payments', {
    create: () => ({
      price: K.price, baseName: 'Payments company',
      fields: { seed: Math.floor(Math.random() * 1e9), strict: K.start, signed: 0, until: 0, set: -1, told: false },
    }),
    incomePerHr: income,                             // steady inside one round
    nextEvent: (c, t) => Math.min(nextRoundAt(c, t), c.until > t ? c.until : Infinity),
    applyEvents(c, t, report, earn, s) {
      if (c.until && c.until <= t) {
        const x = nextShop(c);
        c.signed++;
        c.until = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: x.icon, text: `${c.name}: ${x.name.toLowerCase()} signed up`, sub: `${c.signed} of ${K.shops.length} kinds of shop` });
        E.note(s, t, { k: 'signup', name: c.name, shop: c.signed - 1 });
      }
      if (!c.told && kept(c, t) < K.todoAt) {
        c.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'shield', text: `${c.name}: the fraud checks are off`, sub: 'Read the hints and set them again' });
      }
    },
    value: c => c.invested,
    timers: c => (c.until ? [{ key: 'shops', label: `Connecting ${nextShop(c).name.toLowerCase()}`, rate: 'part', endsAt: c.until, set: t => { c.until = t; } }] : []),
    shift(c, back) { c.until = back(c.until); },     // rounds count from createdAt

    // Extra helpers the screens, managers and goals use:
    round, nextRoundAt, hints, best, off, kept, full, setStrict, setBest, nextShop, shopBlocker, signUp,
  });
})();
