/* =====================================================================
   round.js — GOING THROUGH THE TO-DO LIST, ONE BY ONE
   ---------------------------------------------------------------------
   The rules behind "Go through all 8" on the Today tab. The bar itself
   is drawn by screens/round.js.

   Round.start(s, t) → the first to-do, or null if there are none
   Round.next(s, t)  → { todo, left }: the next one, or todo: null when
                       the round is over (left = how many are still open)
   Round.look(s, t)  → { todo, left, here }: what Next would open, how many
                       are still to come, and if it's in the same company
   Round.stop(), Round.on()

   We don't keep a list of what's coming: it would be out of date as soon
   as you finish something. We only remember which ones you skipped, and
   ask Todo.list again every time. This lives in memory, never in the save.
   ===================================================================== */

const Round = (() => {
  let now = null;              // the to-do you're at
  let skipped = new Set();     // the ones you left undone in this round

  // One name per to-do. A company can have several, so its number alone isn't enough.
  const key = x => [x.kind, x.uid || 0, x.to || 0].join(':');

  // Still to come: open, not skipped, and not the one you're at.
  const ahead = list => list.filter(x => !skipped.has(key(x)) && !(now && key(x) === key(now)));

  function stop() { now = null; skipped = new Set(); }

  function start(s, t) {
    stop();
    now = Todo.list(s, t)[0] || null;
    return now;
  }

  function next(s, t) {
    const list = Todo.list(s, t);
    if (now && list.some(x => key(x) === key(now))) skipped.add(key(now));   // left undone: not again this round
    now = ahead(list)[0] || null;
    if (!now) stop();
    return { todo: now, left: list.length };
  }

  function look(s, t) {
    const list = ahead(Todo.list(s, t)), todo = list[0] || null;
    return { todo, left: list.length, here: !!(todo && now && todo.uid && todo.uid === now.uid) };
  }

  return { start, next, look, stop, on: () => !!now };
})();
if (typeof module !== 'undefined') module.exports = Round;
