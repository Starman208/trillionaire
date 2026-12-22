/* =====================================================================
   board.js — RULES FOR THE BOARD OF DIRECTORS
   ---------------------------------------------------------------------
   Three seats in your headquarters. Every director makes one thing better
   and one thing worse for the whole empire. Hiring costs 12 hours of
   income, and after that the seat can't change for 7 days. The people and
   their numbers are in data/board.js.

   Saved in s.board.seats, one entry per seat: null (empty) or
     id     who sits there
     at     since when
     free   when you may swap them
     seen   true once you know that you may
   The rest of the rules ask Economy.board(s, 'tax') and get one number:
   the multipliers of everyone on the board together.
   ===================================================================== */

const Board = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.board, HOUR = E.HOUR;

  const person = id => K.directors.find(d => d.id === id);
  const seated = s => (s && s.board ? s.board.seats.filter(Boolean) : []);
  const mult = (s, key) => seated(s).reduce((a, x) => a * (person(x.id)[key] || 1), 1);
  const has = (s, id) => seated(s).some(x => x.id === id);

  // 12 hours of your steady income. (The same count as the weekly race: no
  // boosts, and stopping a company with unpaid tax doesn't make it cheaper.)
  const cost = (s, t) => Math.round(Rival.pace(s, t) * K.hireHours);

  // Why can't this seat change now? '' = it can.
  function seatBlocker(s, i, t) {
    if (!s.hq) return 'hq';
    if (!Number.isInteger(i) || i < 0 || i >= K.seats) return 'none';
    const x = s.board.seats[i];
    if (x && x.free > t) return 'wait';
    if (cost(s, t) < 1) return 'income';
    return s.cash < cost(s, t) ? 'cash' : '';
  }
  // Puts a director on a seat. Whoever sat there leaves, and may come back later.
  function hire(s, i, id, t) {
    if (seatBlocker(s, i, t) || !person(id) || has(s, id)) return false;
    const pay = cost(s, t), old = s.board.seats[i];
    s.cash -= pay;
    s.board.seats[i] = { id, at: t, free: t + K.swapDays * 24 * HOUR, seen: false };
    for (const c of s.companies) E.setUp(s, c);          // upgrades may cost more or less now
    E.note(s, t, { k: 'director', id, old: old ? old.id : null });
    E.deal(s, `Hired ${person(id).name}`, pay);
    return true;
  }

  // For Today: empty seats you could fill, and seats you may swap again.
  const empty = (s, t) => (s.hq ? s.board.seats.filter((x, i) => !x && !seatBlocker(s, i, t)).length : 0);
  const news = (s, t) => (s.hq ? s.board.seats.filter(x => x && x.free <= t && !x.seen) : []);
  const look = (s, t) => { for (const x of news(s, t)) x.seen = true; };

  E.registerBoard({ mult });
  E.registerExtra({ shift(s, back) { for (const x of seated(s)) { x.at = back(x.at); x.free = back(x.free); } } });

  return { person, mult, has, cost, seatBlocker, hire, empty, news, look };
})();

if (typeof module !== 'undefined') module.exports = Board;
