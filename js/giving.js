/* =====================================================================
   giving.js — RULES FOR THE CHARITABLE FOUNDATION
   ---------------------------------------------------------------------
   Money you give is gone: no income, no Stars, less net worth. In return
   it changes lives. Four causes with five projects each, done in order;
   you give as much as you like at a time. When all 20 are done you can
   keep giving, at a fixed amount per life.

   Saved in s.giving:
     open     has it opened? (stays open if your net worth falls again)
     given    all money ever given
     lives    lives changed (a project counts when it is finished)
     causes   { water: { done: 2, have: 5e9 }, … }  projects finished, and
              what is in the pot for the next one
     extra    given after everything was done
   Numbers and letters are in js/data/legacy.js.
   ===================================================================== */

const Giving = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.giving, LAST = K.projects.length;

  const cause = id => K.causes.find(x => x.id === id);
  const state = (s, id) => s.giving.causes[id] || { done: 0, have: 0 };
  const isOpen = (s, t) => s.giving.open || E.netWorth(s, t) >= K.opensAt;
  // The project you're giving to now: { i, name, cost, lives, have, left }, or null.
  function project(s, id) {
    const x = state(s, id), p = K.projects[x.done];
    return p ? { i: x.done, name: cause(id).names[x.done], ...p, have: x.have, left: p.cost - x.have } : null;
  }
  const allDone = s => K.causes.every(c => state(s, c.id).done === LAST);
  // The most you could give now, in whole millions. id = null: after all projects.
  function most(s, id) {
    const p = id && project(s, id);
    return Math.floor(Math.max(0, Math.min(s.cash, id ? (p ? p.left : 0) : Infinity)) / K.unit) * K.unit;
  }

  /* Gives money. Returns null if it can't, or { finished } where finished
     is the number of the project it completed (null = not yet). */
  function give(s, id, amount, t) {
    if (!isOpen(s, t) || (id ? !cause(id) : !allDone(s)) || !(amount >= K.unit) || amount > most(s, id)) return null;
    const g = s.giving;
    g.open = true;
    s.cash -= amount;
    g.given += amount;
    E.book(s, 'charity', amount);
    if (typeof Reputation !== 'undefined') Reputation.gave(s, amount, t);
    E.deal(s, `Gave to ${id ? cause(id).name.toLowerCase() : 'people everywhere'}`, amount);
    if (!id) {
      const before = Math.floor(g.extra / K.perLife);
      g.extra += amount;
      g.lives += Math.floor(g.extra / K.perLife) - before;
      return { finished: null };
    }
    const p = project(s, id), x = g.causes[id] = { ...state(s, id) };
    x.have += amount;
    if (x.have < p.cost) return { finished: null };
    x.done++;
    x.have = 0;
    g.lives += p.lives;
    E.note(s, t, { k: 'gift', cause: id, i: p.i });
    return { finished: p.i };
  }

  return { cause, state, isOpen, project, allDone, most, give };
})();

if (typeof module !== 'undefined') module.exports = Giving;
