/* =====================================================================
   expansion.js — RULES FOR EXPANSION LEVELS
   ---------------------------------------------------------------------
   A fully built company can go National, then Continental, then
   Worldwide. Each step costs money and time and adds a fixed income per
   hour. One expanded company per business type. The numbers are in
   data/expansion.js.

   The company stores  c.expand = { n, until, paid, earned }
     n       steps finished (0…3)      until  when the running step ends (0 = none)
     paid    what the steps cost       earned what they have brought in
   If a merger uses the company up, its steps wait in the save:
     s.expanded[type] = { n, paid, earned }
   and the next fully built company of that type gets them for free.

   SUPER MERGERS (batch 42) take over the steps of BOTH companies they
   use up, and can still buy the ones that were missing. They store
     c.moved = { clothing: { n, until, paid, earned }, foodgiant: … }
   So most functions below take a `type`: whose steps you mean. Leave it
   out for a normal company, which only has steps of its own type.

   economy.js adds income(c) to what the company earns by itself, so
   tax, the manager's share and boosts count for it as usual.
   ===================================================================== */

const Expansion = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const P = (typeof Paths !== 'undefined') ? Paths : require('./paths.js');
  const D = E.D, K = D.expansion, HOUR = E.HOUR, N = K.steps.length;

  /* ---------- Who can expand ---------- */
  const step = (label, have, need) => ({ label, have, need, ok: have >= need });
  // "Fully built" for the merged companies. All others: js/paths.js → FULL.
  const FULL = {
    clothing:  c => [step('Collections launched', c.launches || 0, K.mergers.clothing.launches)],
    foodgiant: c => [step('Regions', c.regions.length, K.mergers.foodgiant.regions), step('Brands', c.brands.length, K.mergers.foodgiant.brands)],
    ridehail:  c => [step('Cities', c.cities.length, K.mergers.ridehail.cities)],
    carmaker:  c => [step('Production lines', c.lines.length, K.mergers.carmaker.lines)],
    space:     c => [step('Stages', c.stage, K.mergers.space.stages)],
  };
  const can = c => !!FULL[c.type] || P.can(c);
  const needs = c => (FULL[c.type] ? FULL[c.type](c) : P.steps(c));
  const isFull = c => can(c) && needs(c).every(x => x.ok);

  // Super mergers: company type → the two types whose steps it took over.
  const SUPER = Object.fromEntries(D.mergers.filter(m => m.super).map(m => [m.type, m.needs.map(r => r.type)]));
  const isSuper = c => !!SUPER[c.type];
  // Whose steps can this company have?
  const typesOf = c => SUPER[c.type] || (can(c) ? [c.type] : []);
  // The record of one type's steps, or nothing if it never started one.
  const rec = (c, type = c.type) => (isSuper(c) ? (c.moved || {})[type] : type === c.type ? c.expand : undefined);
  const records = c => typesOf(c).map(type => rec(c, type)).filter(Boolean);

  /* ---------- The steps ---------- */
  // Step i (0 = National) for a kind of business, at the list price.
  // Price and income come from the group the business is in.
  const groupOf = type => K.groups.find(g => g.types.includes(type)) || null;
  function stepOf(type, i) {
    const g = groupOf(type);
    return g && i < N ? { i, ...K.steps[i], price: g.price[i], income: g.income[i] } : null;
  }
  const done = (c, type) => (rec(c, type) ? rec(c, type).n : 0);
  const busy = (c, type) => !!(rec(c, type) && rec(c, type).until);
  const next = (c, type = c.type) => E.upOf(c, stepOf(type, done(c, type)));     // null = all three are done
  function incomeOf(c, type = c.type) {
    let sum = 0;
    for (let i = 0; i < done(c, type); i++) sum += stepOf(type, i).income;
    return sum;
  }
  const income = c => typesOf(c).reduce((a, type) => a + incomeOf(c, type), 0);
  // The company that has (or is buying) this type's steps. That can also be
  // the super merger that used it up.
  const holder = (s, type) => s.companies.find(c => rec(c, type)) || null;

  // Why can't it start the next step? '' = it can.
  function blocker(s, c, t, type = c.type) {
    if (!typesOf(c).includes(type)) return 'type';
    const x = next(c, type), who = holder(s, type);
    return !x ? 'max' : busy(c, type) ? 'busy' : who && who !== c ? 'other'
      : !isSuper(c) && !isFull(c) ? 'size' : E.isFrozen(c, t) ? 'tax' : s.cash < x.price ? 'cash' : '';
  }
  function start(s, c, t, type = c.type) {
    giveBack(s, t);                       // never pay for steps you already own
    if (blocker(s, c, t, type)) return false;
    const x = next(c, type);
    s.cash -= x.price;
    if (!rec(c, type)) put(c, type, { n: 0, until: 0, paid: 0, earned: 0 });
    rec(c, type).paid += x.price;
    rec(c, type).until = t + E.quick(s, x.hours) * HOUR;
    E.deal(s, `${c.name} expands: ${x.name}`, x.price);
    return true;
  }
  // For Today: the first company that could start a step right now.
  const waiting = (s, t) => s.companies.find(c => canStart(s, c, t)) || null;
  // …and whose steps it could take (undefined = none right now).
  const canStart = (s, c, t) => typesOf(c).find(type => !blocker(s, c, t, type));
  const put = (c, type, x) => { if (isSuper(c)) c.moved = { ...c.moved, [type]: x }; else c.expand = x; };

  /* ---------- Never lost in a merger ---------- */
  // Called just before a merger removes the company. A step that was still
  // running counts as finished: it has been paid for.
  function keep(s, c) {
    if (!c.expand) return;
    s.expanded[c.type] = { n: c.expand.n + (busy(c) ? 1 : 0), paid: c.expand.paid, earned: c.expand.earned };
    delete c.expand;
  }
  /* A super merger uses company `from` up: its steps go straight to the new
     company `to`, a running one keeps its timer. Never call keep() as well,
     or the same steps would pay twice. `take` lifts them out (before the
     merger works out what the old companies are worth), `move` puts them in. */
  function take(from) {
    const x = from.expand || null;
    delete from.expand;
    return x;
  }
  function move(to, type, x) {
    if (x) put(to, type, { ...x, earned: 0 });     // `earned` is about this company's own money
  }
  function giveBack(s, t, report) {
    for (const type in s.expanded) {
      const c = s.companies.find(x => x.type === type && !x.expand && isFull(x));
      if (!c || holder(s, type)) continue;
      // `earned` starts at 0 again: it is about this company's own money.
      c.expand = { n: s.expanded[type].n, until: 0, paid: s.expanded[type].paid, earned: 0 };
      delete s.expanded[type];
      const name = stepOf(type, done(c) - 1).name;
      E.note(s, t, { k: 'expand', name: c.name, type, step: done(c) - 1, back: true });
      if (report) report.events.push({ uid: c.uid, icon: 'globe', text: `${c.name} is ${name} again`, sub: 'It got its expansion back for free' });
    }
  }

  /* ---------- New prices since batch 38 ---------- */
  // Steps bought at the old price that are cheaper now: pay back the
  // difference. Steps that became dearer cost nothing extra. save.js calls
  // this once per save.
  function payBackOld(s) {
    const old = (type, i) => (i === N - 1 && K.oldSmallLast.types.includes(type) ? K.oldSmallLast.price : K.oldPrice[i]);
    const one = (type, x, steps) => {
      let list = 0, less = 0;                 // old prices added up, and how much lower they are now
      for (let i = 0; i < steps; i++) {
        list += old(type, i);
        less += Math.max(0, old(type, i) - stepOf(type, i).price);
      }
      if (!list) return;
      // Bought with a director's discount? Then you get that share back.
      const back = less * Math.min(1, x.paid / list);
      x.paid -= back;                         // cash up, paid down: net worth stays the same
      s.cash += back;
    };
    for (const c of s.companies) if (c.expand) one(c.type, c.expand, done(c) + (busy(c) ? 1 : 0));
    for (const type in s.expanded) one(type, s.expanded[type], s.expanded[type].n);
  }

  E.registerExpansion({
    income, records,
    // Remembers what the steps brought in. k = hours × boosts and perks.
    earn(c, k) { for (const type of typesOf(c)) if (rec(c, type)) rec(c, type).earned += incomeOf(c, type) * k; },
    nextEvent: c => Math.min(Infinity, ...records(c).filter(x => x.until).map(x => x.until)),
    apply(s, t, report) {
      for (const c of s.companies) for (const type of typesOf(c)) {
        const r = rec(c, type);
        if (!r || !r.until || r.until > t) continue;
        const x = stepOf(type, r.n), who = isSuper(c) ? `${c.name}: ${E.type(type).name}` : c.name;
        r.n++;
        r.until = 0;
        E.note(s, t, { k: 'expand', name: who, type: c.type, step: x.i });
        report.events.push({ uid: c.uid, icon: x.icon, text: `${who} is now ${x.name}`, sub: 'It earns more from now on' });
      }
      giveBack(s, t, report);
    },
    timers: c => typesOf(c).filter(type => busy(c, type)).map(type => ({
      key: isSuper(c) ? 'expand:' + type : 'expand', label: `Expansion: ${isSuper(c) ? E.type(type).name + ' ' : ''}${stepOf(type, done(c, type)).name}`,
      endsAt: rec(c, type).until, set: t => { rec(c, type).until = t; },
    })),
    shift: (c, back) => { for (const x of records(c)) x.until = back(x.until); },
    // What waiting expansions are worth: they still count in your net worth.
    waitingValue: s => Object.values(s.expanded || {}).reduce((a, x) => a + x.paid, 0),
  });

  return { can, needs, isFull, isSuper, typesOf, rec, groupOf, stepOf, payBackOld, done, busy, next, income, incomeOf, holder, blocker, start, waiting, canStart, keep, take, move, giveBack };
})();

if (typeof module !== 'undefined') module.exports = Expansion;
