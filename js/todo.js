/* =====================================================================
   todo.js — WHAT NEEDS YOU RIGHT NOW
   ---------------------------------------------------------------------
   Looks through your companies and lists the things worth doing, most
   urgent first. It only LOOKS: it never changes the save, and nothing
   here is stored. screens/business.js turns each entry into a row.

   Todo.list(s, t) → [{ kind, ... }]
     taxlate  { n }                companies stopped by overdue tax
     strike   { uid }              IT staff stopped: no cash for wages
     taxdue   { n, at }            tax due within taxWarnHours (12h)
     worn     { n, fleets }        worn-out vehicles in all your fleets
     cars     { uid, fading, empty }  Car maker lines that need a new car
     staff    { uid, free, repeat }   idle IT staff who could start work
   ===================================================================== */

const Todo = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D;

  // Companies whose tax is due soon, but not overdue yet.
  const dueSoon = (s, t) => s.companies.filter(c => !E.isFrozen(c, t) && E.taxDueAt(c) - t < D.taxWarnHours * E.HOUR);

  function list(s, t) {
    const out = [];
    const ofKind = mech => s.companies.filter(c => E.type(c.type).mechanic === mech);

    const late = s.companies.filter(c => E.isFrozen(c, t)).length;
    if (late) out.push({ kind: 'taxlate', n: late });

    for (const c of ofKind('it')) if (c.strike) out.push({ kind: 'strike', uid: c.uid });

    const soon = dueSoon(s, t);
    if (soon.length) out.push({ kind: 'taxdue', n: soon.length, at: Math.min(...soon.map(E.taxDueAt)) });

    const F = E.mechanics.fleet;
    const fleets = ofKind('fleet').filter(c => F.wornCount(c, t) > 0);
    if (fleets.length) out.push({ kind: 'worn', n: fleets.reduce((a, c) => a + F.wornCount(c, t), 0), fleets: fleets.length });

    const CM = E.mechanics.carmaker;
    for (const c of ofKind('carmaker')) {
      const idle = c.lines.filter(l => !l.dev);          // nothing coming on these
      const fading = idle.filter(l => l.car && CM.fadesAt(l.car) <= t).length;
      const empty = idle.filter(l => !l.car).length;
      if (fading || empty) out.push({ kind: 'cars', uid: c.uid, fading, empty });
    }

    // There are nearly always a few spare people, so only speak up when
    // they could really start something.
    const IT = E.mechanics.it;
    for (const c of ofKind('it')) {
      if (c.strike) continue;
      const free = c.staff.filter(x => !x.p).length;
      if (!free) continue;
      const repeat = IT.repeatable(c).length;
      if (repeat || D.it.projects.some(p => IT.team(c, p.id).ok)) out.push({ kind: 'staff', uid: c.uid, free, repeat });
    }
    return out;
  }

  return { list, dueSoon };
})();
if (typeof module !== 'undefined') module.exports = Todo;
