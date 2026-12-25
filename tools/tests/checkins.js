/* ---- Batch 41: going through the to-do list, and sorting "My companies" ---- */
(() => {
  const T0 = new Date(2026, 11, 14, 8).getTime(), H = E.HOUR;
  // Six companies. The to-do list, most urgent first:
  //   taxdue (shop + farm), farm (empty fields), idle (it), idle (oil), idle (fleet)
  const start = () => {
    const s = E.newGame(T0); s.cash = 1e12; s.slotsBought = 12; s.sharesSeed = 3; s.events = { list: [], slot: 1e9 }; s.calls.next = 1e15;
    const by = {}; for (const [k, type, v] of [['oil', 'oil'], ['shop', 'shop', 'local'], ['farm', 'farm'], ['it', 'it'], ['taxi', 'taxi'], ['shop2', 'shop', 'local']]) by[k] = E.startCompany(s, type, v, T0);
    by.farm.taxDebt = by.shop.taxDebt = 100; by.farm.taxSince = by.shop.taxSince = T0 - 65 * H;
    s.cash = 1e6; return { s, by };
  };
  const name = x => x && x.kind + (x.uid || '');
  const all = s => Todo.list(s, T0).map(name);

  { // The whole round, leaving everything undone
    const { s } = start(), want = all(s), before = JSON.stringify(s), seen = [name(Round.start(s, T0))];
    check('round: enough to go through in this test', want.length >= 5 && want[0] === 'taxdue');
    check('round: the bar counts what is still to come', Round.look(s, T0).left === want.length - 1 && name(Round.look(s, T0).todo) === want[1]);
    let r; while ((r = Round.next(s, T0)).todo && seen.length < 50) seen.push(name(r.todo));
    check('round: every to-do once, most urgent first', seen.join() === want.join());
    check('round: all of them left for later, and still on the list', r.left === want.length && all(s).join() === want.join());
    check('round: over at the end, and nothing is saved', !Round.on() && JSON.stringify(s) === before);
    Round.start(s, T0); check('round: a new round starts at the top again', name(Round.look(s, T0).todo) === want[1]);
    Round.stop(); check('round: stopping', !Round.on());
  }
  { // Finishing things on the way
    const { s, by } = start(), want = all(s);
    Round.start(s, T0); E.payAllTaxes(s, T0);
    check('round: a finished one is not counted', Round.look(s, T0).left === want.length - 1);
    check('round: on to the next', name(Round.next(s, T0).todo) === want[1]);
    E.closeCompany(s, by.it.uid, T0);                   // one further on is gone too
    const rest = []; let r; while ((r = Round.next(s, T0)).todo) rest.push(name(r.todo));
    check('round: one that was finished before you got there is passed over', rest.join() === want.slice(2).filter(x => x !== 'idle' + by.it.uid).join());
    check('round: the end counts only what is still open', r.left === all(s).length && r.left === want.length - 2);
  }
  { // Something urgent turns up half-way
    const { s, by } = start(); E.payAllTaxes(s, T0);
    Round.start(s, T0); Round.next(s, T0);
    by.shop2.taxDebt = 50; by.shop2.taxSince = T0 - 100 * H;
    check('round: a new urgent one goes first', Round.look(s, T0).todo.kind === 'taxlate' && Round.next(s, T0).todo.kind === 'taxlate');
    E.payAllTaxes(s, T0); Round.next(s, T0);
    by.shop2.taxDebt = 50; by.shop2.taxSince = T0 - 100 * H;
    check('round: finished, but there again: it comes back', Round.next(s, T0).todo.kind === 'taxlate');
    Round.next(s, T0); check('round: left undone: not again this round', !Round.look(s, T0).todo || Round.look(s, T0).todo.kind !== 'taxlate');
    Round.stop();
  }
  { // Everything done; and nothing to start with
    const s = E.newGame(T0); s.cash = 1e9; s.events = { list: [], slot: 1e9 };
    check('round: nothing to do = no round', Round.start(s, T0) === null && !Round.on());
    const c = E.startCompany(s, 'shop', 'local', T0); c.taxDebt = 100; c.taxSince = T0 - 65 * H;
    Round.start(s, T0); E.payAllTaxes(s, T0);
    const r = Round.next(s, T0); check('round: all done', !r.todo && r.left === 0);
  }
  { // Two to-dos in one company, one without a company
    const real = Todo.list, two = [{ kind: 'path', uid: 4 }, { kind: 'expand', uid: 4 }, { kind: 'board', empty: 1, swap: 0 }, { kind: 'supply', uid: 4, to: 5 }];
    Todo.list = () => two;
    Round.start({}, 0); const a = Round.look({}, 0);
    check('round: the same company twice is two steps', a.todo.kind === 'expand' && a.here && a.left === 3 && Round.next({}, 0).todo.kind === 'expand');
    check('round: a to-do without a company', Round.next({}, 0).todo.kind === 'board' && Round.look({}, 0).left === 1 && !Round.look({}, 0).here);
    Round.stop(); Todo.list = real;
  }
  { // The dots
    const { s, by } = start(), u = Todo.uids(s, T0);
    check('dots: every company with a to-do, once', [by.shop, by.farm, by.it, by.oil, by.taxi].every(c => u.includes(c.uid)) && new Set(u).size === u.length && !u.includes(by.shop2.uid));
    by.shop2.taxDebt = 1; by.shop2.taxSince = T0 - 100 * H;
    check('dots: overdue tax gives one, on top', Todo.uids(s, T0)[0] === by.shop2.uid);
    E.payAllTaxes(s, T0); check('dots: gone when it is done', !Todo.uids(s, T0).includes(by.shop.uid) && !Todo.uids(s, T0).includes(by.shop2.uid));
const model = F.cfg(by.taxi).models[0].id; F.buy(s, by.taxi, model, 2, T0); const later = T0 + 5000 * H;
    check('dots: worn-out vehicles count for their own fleet', Todo.list(s, later).find(x => x.kind === 'worn').uids.join() === String(by.taxi.uid));
  }
  { // The three orders
    const { s, by } = start(), mine = s.companies.map(c => c.uid), inc = { [by.taxi.uid]: 900, [by.shop.uid]: 500, [by.shop2.uid]: 500 };
    const go = how => Sorting.order(s, T0, how, c => inc[c.uid] || 0);
    check('sort: my order is the list as it is', go('mine').join() === mine.join() && Sorting.rows(s, go('mine')).every((c, i) => c === s.companies[i]));
    check('sort: income, highest first, ties in my order', go('income').slice(0, 3).join() === [by.taxi, by.shop, by.shop2].map(c => c.uid).join() && go('income').length === 6);
    const td = go('todo'), need = Todo.uids(s, T0);
    check('sort: to-dos first, most urgent on top, then my order', td.join() === [...need, ...mine.filter(x => !need.includes(x))].join() && td[5] === by.shop2.uid);
    check('sort: the saved order never moves', s.companies.map(c => c.uid).join() === mine.join());
    const kept = go('income'); E.closeCompany(s, by.taxi.uid, T0); const extra = E.startCompany(s, 'farm', undefined, T0);
    check('sort: a closed company drops out, a new one goes last', Sorting.rows(s, kept).length === 6 && !Sorting.rows(s, kept).includes(by.taxi) && Sorting.rows(s, kept)[5] === extra);
  }
  { // Saves from before v3.8
    const { s } = start(); delete s.settings.companySort; s.settings.theme = 'ivory';
    const m = Save.readFile(JSON.stringify(s)).game;          // the same way in as loading: missing fields get filled in
    check('sort: an old save opens on My order, the list exactly as it was', m.settings.companySort === 'mine' && m.settings.theme === 'ivory' && Sorting.kindOf(m) === 'mine'
      && JSON.stringify(Sorting.rows(m, Sorting.order(m, T0, Sorting.kindOf(m)))) === JSON.stringify(m.companies));
    check('sort: an unknown choice counts as My order', Sorting.kindOf({ settings: { companySort: 'x' } }) === 'mine');
  }
})();
