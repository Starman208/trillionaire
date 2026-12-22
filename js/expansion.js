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

  /* ---------- The steps ---------- */
  // Step i (0 = National) for a kind of business, at the list price.
  // Price and income come from the group the business is in.
  const groupOf = type => K.groups.find(g => g.types.includes(type)) || null;
  function stepOf(type, i) {
    const g = groupOf(type);
    return g && i < N ? { i, ...K.steps[i], price: g.price[i], income: g.income[i] } : null;
  }
  const done = c => (c.expand ? c.expand.n : 0);
  const busy = c => !!(c.expand && c.expand.until);
  const next = c => E.upOf(c, stepOf(c.type, done(c)));     // null = all three are done
  function income(c) {
    let sum = 0;
    for (let i = 0; i < done(c); i++) sum += stepOf(c.type, i).income;
    return sum;
  }
  // The company of this type that is expanding or has expanded.
  const holder = (s, type) => s.companies.find(c => c.type === type && c.expand) || null;

  // Why can't it start the next step? '' = it can.
  function blocker(s, c, t) {
    const x = next(c), who = holder(s, c.type);
    return !can(c) ? 'type' : !x ? 'max' : busy(c) ? 'busy' : who && who !== c ? 'other'
      : !isFull(c) ? 'size' : E.isFrozen(c, t) ? 'tax' : s.cash < x.price ? 'cash' : '';
  }
  function start(s, c, t) {
    giveBack(s, t);                       // never pay for steps you already own
    if (blocker(s, c, t)) return false;
    const x = next(c);
    s.cash -= x.price;
    if (!c.expand) c.expand = { n: 0, until: 0, paid: 0, earned: 0 };
    c.expand.paid += x.price;
    c.expand.until = t + E.quick(s, x.hours) * HOUR;
    E.deal(s, `${c.name} expands: ${x.name}`, x.price);
    return true;
  }
  // For Today: the first company that could start a step right now.
  const waiting = (s, t) => s.companies.find(c => !blocker(s, c, t)) || null;

  /* ---------- Never lost in a merger ---------- */
  // Called just before a merger removes the company. A step that was still
  // running counts as finished: it has been paid for.
  function keep(s, c) {
    if (!c.expand) return;
    s.expanded[c.type] = { n: c.expand.n + (busy(c) ? 1 : 0), paid: c.expand.paid, earned: c.expand.earned };
    delete c.expand;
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
    income,
    nextEvent: c => (busy(c) ? c.expand.until : Infinity),
    apply(s, t, report) {
      for (const c of s.companies) {
        if (!busy(c) || c.expand.until > t) continue;
        const x = stepOf(c.type, c.expand.n);
        c.expand.n++;
        c.expand.until = 0;
        E.note(s, t, { k: 'expand', name: c.name, type: c.type, step: x.i });
        report.events.push({ uid: c.uid, icon: x.icon, text: `${c.name} is now ${x.name}`, sub: 'It earns more from now on' });
      }
      giveBack(s, t, report);
    },
    timers: c => (busy(c) ? [{ key: 'expand', label: `Expansion: ${stepOf(c.type, done(c)).name}`, endsAt: c.expand.until, set: t => { c.expand.until = t; } }] : []),
    shift: (c, back) => { if (c.expand) c.expand.until = back(c.expand.until); },
    // What waiting expansions are worth: they still count in your net worth.
    waitingValue: s => Object.values(s.expanded || {}).reduce((a, x) => a + x.paid, 0),
  });

  return { can, needs, isFull, groupOf, stepOf, payBackOld, done, busy, next, income, holder, blocker, start, waiting, keep, giveBack };
})();

if (typeof module !== 'undefined') module.exports = Expansion;
