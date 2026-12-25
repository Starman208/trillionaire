/* =====================================================================
   sorting.js — THE ORDER OF "MY COMPANIES"
   ---------------------------------------------------------------------
   Three orders for the list on the Business tab (s.settings.companySort):
     mine    the order you started them in: s.companies as it is
     income  highest income first
     todo    companies that need you first, most urgent on top

   Sorting.order(s, t, how, incomeOf) → the companies' numbers (uids) in that order
   Sorting.rows(s, uids)              → the companies themselves

   Both only look: s.companies itself is never moved around, so "My order"
   is always still there. The screen keeps the uids while it's open, so
   rows stay put while money comes in.
   ===================================================================== */

const Sorting = (() => {
  const KINDS = [['mine', 'My order'], ['income', 'Income'], ['todo', 'To do']];
  const kindOf = s => (KINDS.some(k => k[0] === s.settings.companySort) ? s.settings.companySort : 'mine');

  // Give every company a number and sort by it, lowest first. JavaScript
  // keeps equal ones in the order they were in, so ties stay in "My order".
  function order(s, t, how, incomeOf) {
    const score = new Map();
    if (how === 'income') for (const c of s.companies) score.set(c.uid, -incomeOf(c));
    if (how === 'todo') Todo.uids(s, t).forEach((uid, i) => score.set(uid, i - 1e6));   // the rest score 0, so they come after
    const at = uid => score.get(uid) || 0;
    return s.companies.map(c => c.uid).sort((a, b) => at(a) - at(b));
  }

  // A company that's gone is left out, a new one goes at the end.
  function rows(s, uids) {
    const known = uids.map(uid => s.companies.find(c => c.uid === uid)).filter(Boolean);
    return [...known, ...s.companies.filter(c => !uids.includes(c.uid))];
  }

  return { KINDS, kindOf, order, rows };
})();
if (typeof module !== 'undefined') module.exports = Sorting;
