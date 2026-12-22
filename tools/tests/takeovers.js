/* ---- Batch 27: Takeovers ---- */
(() => {
  const K = D.takeovers, T = Takeovers, T0 = 1.7e12, HR = H;
  const start = (cash = 1e13) => { const s = E.newGame(T0); s.sharesSeed = 42; s.cash = cash; E.advance(s, T0 + 1); return s; };
  const t = T0 + 1;

  const poor = start(9e6);
  check('takeovers: closed below $10M', !poor.takeovers.open && !T.dealOf(poor, 'benji', t));
  poor.cash = 11e6; E.advance(poor, T0 + 2); poor.cash = 1; E.advance(poor, T0 + 3);
  check('takeovers: opens at $10M and stays open', poor.takeovers.open && !!T.dealOf(poor, 'benji', T0 + 3) && T.blocker(poor, 5) === 'cash');

  // Many games: every deal is fair, and its owner is rich enough to own it.
  let fair = true, all = new Set(), same = true;
  for (let i = 0; i < 12; i++) {
    const s = E.newGame(T0); s.sharesSeed = 1000 + i; s.cash = 1e13; E.advance(s, t);
    for (const p of K.people) {
      const d = T.dealOf(s, p.id, t), st = K.strengths[d.strength];
      all.add(d.type);
      if (!(d.low >= d.value * 1.1 - 1 && d.low <= d.value * 1.35 + 1 && Math.abs(d.ask - d.value * 1.5) <= 1 && d.size >= 0.4 && d.size <= 0.7 && d.income > 0 && (!st.only || st.only.includes(d.type)))) fair = false;
      if (i < 2 && !near(E.value(T.build(d, t), t), d.value)) same = false;
    }
  }
  check('takeovers: fair prices, all ten types, owners rich enough', fair && all.size === 10 && K.people.every(p => p.types.every(type => E.value(T.build({ type, size: 0.7, seed: 9 }, t), t) * 1.5 < p.fortune)));
  check('takeovers: you get the company you were shown', same);

  // Talks.
  const s = start(), d = T.dealOf(s, 'henrik', t);
  check('talks: silly offers are refused without using one up', !T.offer(s, 'henrik', 49, t) && !T.offer(s, 'henrik', 100, t) && !T.offer(s, 'henrik', 70.5, t) && d.left === 4);
  d.low = d.ask * 0.9;
  const seen = [50, 51, 52, 53].map(x => T.offer(s, 'henrik', x, t).price);
  check('talks: four offers, the price falls but not below their lowest, then it is final', seen.every((x, i) => x > d.low && x < (seen[i - 1] || d.ask)) && !T.canOffer(d) && T.offer(s, 'henrik', 80, t) === null && T.dealOf(s, 'henrik', t).price === seen[3]);
  const cash = s.cash, low = d.low;
  check('talks: ending them costs nothing', T.walkAway(s, 'henrik', t) && s.cash === cash && !T.dealOf(s, 'henrik', t));
  E.shiftTime(s, 24 * HR); E.advance(s, t);
  const again = T.dealOf(s, 'henrik', t);
  check('talks: back a day later with the same company and a new secret price', again && again.n === d.n && again.price === d.ask && again.left === 4 && again.low !== low);
  const pd = T.dealOf(s, 'sunniva', t); pd.low = pd.ask * 0.9;
  check('talks: proud people walk out', T.offer(s, 'sunniva', 60, t).gone && !T.dealOf(s, 'sunniva', t));
  check('talks: friendly people allow one more', T.dealOf(s, 'priya', t).left === 5);

  // Buying.
  const b = start(), q = T.dealOf(b, 'marisol', t), before = b.cash, pct = Math.ceil(q.low / q.ask * 100);
  const c = T.offer(b, 'marisol', pct, t).yes;
  check('takeover: a good offer is accepted, for exactly that amount', c && near(before - b.cash, T.amount(q, pct)) && near(E.invested(c), T.amount(q, pct)) && b.companies[0] === c);
  check('takeover: clean start, no manager, in the history', c.earned === 0 && c.taxDebt === 0 && !c.manager && c.uid === 1 && c.name === 'Quenby Cabs' && b.story.log.some(x => x.k === 'takeover') && b.stars === 0 && E.checkBadges(b, t).some(x => x.id === 'takeover'));
  check('takeover: closing never makes a profit', E.closeValue(b, c, t) < q.low * 0.31);
  check('takeover: a different company a week later', !T.dealOf(b, 'marisol', t + 6 * 24 * HR) && (E.shiftTime(b, 7 * 24 * HR), E.advance(b, t), T.dealOf(b, 'marisol', t).type === 'shop'));
  const full = start(); while (E.slotsFree(full)) E.startCompany(full, 'shop', 'local', t);
  check('takeover: needs a free slot', T.accept(full, 'benji', t) === null && T.blocker(full, 1) === 'slot');

  // All ten types work like normal companies afterwards, also with a manager.
  const every = start(1e14); every.slotsBought = 10;
  const got = K.people.map(p => T.accept(every, p.id, t));
  got.forEach((x, i) => { if (i % 2) Managers.hire(x, t); });
  const copy = JSON.parse(JSON.stringify(every));
  E.advance(every, t + 60 * HR); for (let h = 1; h <= 60; h++) E.advance(copy, t + h * HR);
  check('takeover: all ten earn, and one long absence = many short ones', got.every(x => x && x.earned > 0) && Math.abs(every.cash / copy.cash - 1) < 0.002);

  // Strengths.
  const pair = k => { const g = start(); const a = E.startCompany(g, 'shop', 'large', t); a.strength = k; return { g, a }; };
  const plain = pair(null), inc = E.incomePerHr(plain.a, t, plain.g);
  const L1 = pair('loyal'), bk = pair('books'), tm = pair('team'), rx = pair('relaxed'), fn = pair('fans');
  check('strength: 15% more income', near(E.incomePerHr(L1.a, t, L1.g), inc * 1.15));
  E.advance(plain.g, t + HR); E.advance(bk.g, t + HR);
  check('strength: 25% less tax', near(bk.a.taxDebt, plain.a.taxDebt * 0.75));
  Managers.hire(tm.a, t); Managers.hire(plain.a, t);
  check('strength: half the manager share', near(Managers.cut(tm.a, tm.g), Managers.cut(plain.a, plain.g) / 2));
  E.advance(rx.g, t + 167 * HR); const ok = !E.isFrozen(rx.a, t + 167 * HR); E.advance(rx.g, t + 169 * HR);
  check('strength: 7 days to pay', ok && E.isFrozen(rx.a, t + 169 * HR));
  fn.g.boosts.push({ uid: fn.a.uid, pct: 0.5, endsAt: t + HR });
  check('strength: boosts count 50% more', near(E.boostFor(fn.g, fn.a, t), 0.75));
  const tx = start(), ta = E.startCompany(tx, 'taxi', null, t); ta.strength = 'drivers'; F.buy(tx, ta, 'corolla', 1, t);
  check('strength: new cars last 20% longer', near(ta.batches[0].endsAt - t, 48 * 1.2 * HR));

  const old = JSON.parse(JSON.stringify(start())); delete old.takeovers;
  const back = Save.importCode(Save.exportCode(old));
  check('takeovers: an older save opens and gets the list', back && !back.takeovers.open && (E.advance(back, t + 5), back.takeovers.open));
})();
