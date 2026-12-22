/* ---- Batch 28: the number on the Today tab ---- */
(() => {
  const T0 = new Date(2026, 11, 14, 8).getTime(), H = E.HOUR;
  const s = E.newGame(T0); s.cash = 1e9; s.slotsBought = 12; s.events = { list: [], slot: 1e9 };
  check('today: a new game counts nothing', Todo.count(s, T0) === 0);
  const c = E.startCompany(s, 'shop', 'local', T0);
  s.goals.until = T0; Goals.update(s, T0);
  check('today: unfinished goals are not counted', !!c && s.goals.list.length === 3 && Todo.count(s, T0) === 0);
  c.taxDebt = 100; c.taxSince = T0 - 65 * H;   // the bill is due in 7 hours
  check('today: a to-do counts', Todo.list(s, T0).length === 1 && Todo.count(s, T0) === 1);
  s.calls.list.push({ n: 1, id: D.calls.stories[0].id, uid: c.uid, at: T0, until: T0 + H, cash: 1 });
  check('today: a waiting call counts until they hang up', Todo.count(s, T0) === 2 && Todo.count(s, T0 + H) === 1);
  s.weekly = { papers: [{ at: T0, rank: [2, 1], earned: 1, before: 0 }], seen: 0 };
  check('today: an unread newspaper counts', Weekly.unread(s) && Todo.count(s, T0) === 3);
  Weekly.read(s); check('today: …until you read it', Todo.count(s, T0) === 2);
})();
