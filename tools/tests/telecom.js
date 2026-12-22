/* ---- Batch 23: Telecom ---- */
(() => {
  const X = E.mechanics.telecom, K = D.telecom, G = Managers, HR = E.HOUR, T0 = new Date(2026, 11, 14, 8).getTime();
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e13, seed = 5) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    s.events = { list: [], slot: 1e9 };
    const c = E.startCompany(s, 'telecom', null, T0); c.seed = seed; c.towers = X.firstTowers(seed);
    return { s, c };
  };
  const tower = g => ({ g, next: 0, until: 0 });
  {
    let ok = true, share = true; const seen = new Set();
    for (let seed = 1; seed <= 150; seed++) {
      const m = X.mapOf(seed), n = k => m.filter(x => x === k).length; seen.add(m.join());
      ok = ok && n('city') === K.cities && n('town') === K.towns && n('sea') >= 8 && n('sea') <= 16;
      const towers = X.firstTowers(seed);
      share = share && Object.keys(towers).length === 3 && Object.keys(towers).every(i => m[i] !== 'sea') && Math.abs(X.reached({ seed, towers }) - 0.2) < 0.03;
    }
    check('telecom: every map has its cities, towns and sea, and all differ', ok && seen.size === 150);
    check('telecom: three towers on land that reach about 20%', share);
  }
  {
    const { s, c } = open(), land = X.mapOf(5), empty = { ...c, towers: {} }; let t = T0;
    check('telecom: $2.5B, about $60M/hr to start', s.cash === 1e13 - 2.5e9 && near(E.incomePerHr(c, t), 60e6, 0.15));
    check('telecom: 4G reaches 9 squares, 5G 5, 6G 1', X.AREA[4][27].length === 9 && X.AREA[5][27].length === 5 && X.AREA[6][27].length === 1 && X.AREA[4][0].length === 4 && X.AREA[5][7].join() === '6,7,15');
    const both = X.coverage({ ...empty, towers: { 27: tower(6) } });
    check('telecom: a 6G tower keeps the older signals', both[27] === 6 && both[28] === 5 && both[36] === 4 && both[29] === 0);
    const one = { ...empty, towers: { 27: tower(4) } };
    check('telecom: a second signal on top earns nothing', near(X.squares({ ...one, towers: { ...one.towers, 27: tower(4) } }), X.squares(one)) && near(X.gain(one, 27, 4), 0));
    let right = true; for (const i of [18, 27, 36, 45]) for (const g of [4, 5, 6]) right = right && near(X.gain(c, i, g), X.squares({ ...c, towers: { ...c.towers, [i]: tower(Math.max(g, (c.towers[i] || { g: 0 }).g)) } }) - X.squares(c), 1e-4);
    check('telecom: the promised extra income is right', right);
    const free = land.map((x, i) => i).filter(i => land[i] !== 'sea' && !c.towers[i]), sea = land.indexOf('sea');
    check('telecom: not in the sea, not without a licence', !X.build(s, c, sea, 4, t) && X.buildBlocker(s, c, free[0], 5) === 'licence' && X.buildBlocker(s, c, Object.keys(c.towers)[0], 4) === 'have');
    const before = E.incomePerHr(c, t), extra = X.gain(c, free[0], 4);
    check('telecom: at most 4 at a time', free.slice(0, 4).every(i => X.build(s, c, i, 4, t)) && X.buildBlocker(s, c, free[4], 4) === 'teams' && X.buildBlocker(s, c, free[0], 4) === 'busy' && c.invested === 6.5e9);
    check('telecom: no income before it is ready', E.incomePerHr(c, t) === before && extra >= 0);
    X.sendMasts(s, c, t); check('telecom: masts add 15%, once per block', near(E.incomePerHr(c, t), before * 1.15) && !X.sendMasts(s, c, t));
    const r = E.advance(s, t += 2 * HR);
    check('telecom: ready after 2 hours, said once', X.building(c) === 0 && r.events.filter(e => /towers are ready/.test(e.text)).length === 1 && E.incomePerHr(c, t) > before);
    const b = X.busy(c, t).map(x => x.i);
    check('telecom: three different busy squares on land', new Set(b).size === 3 && b.every(i => land[i] !== 'sea') && X.busy(c, t + 9 * HR).map(x => x.i).join() === b.join() && X.busy(c, t + 10 * HR).map(x => x.i).join() !== b.join());
    E.advance(s, t += 10 * HR);
    check('telecom: then the masts are needed elsewhere', !X.mastsOut(c, t) && Todo.list(s, t).some(x => x.kind === 'masts'));
    check('telecom: licences in order', X.buyLicence(s, c, t) && c.licence === 5 && X.buyLicence(s, c, t) && !X.buyLicence(s, c, t) && c.invested === 56.5e9);
    X.build(s, c, free[0], 6, t); const u = c.towers[free[0]].until;
    check('telecom: an upgrade keeps the old signal meanwhile', c.towers[free[0]].g === 4 && c.towers[free[0]].next === 6);
    E.shiftTime(s, 3 * HR); check('telecom: fast-forward moves towers', c.towers[free[0]].until === u - 3 * HR);
    X.sendMasts(s, c, t); check('telecom: masts stay out through a small time skip', X.mastsOut(c, t));
    E.mechanics.telecom.timers(c)[0].set(t); E.advance(s, t + 1); check('telecom: Stars finish a tower', c.towers[free[0]].g === 6);
    s.cash = 1; check('telecom: no cash, no tower', X.buildBlocker(s, c, free[5], 4) === 'cash');
  }
  {
    const { s, c } = open(); G.hire(c, T0);
    const r = E.advance(s, T0 + 240 * HR);
    check('telecom manager: sends the masts every time, builds nothing', r.managers[c.uid].did.mast >= 20 && Object.keys(c.towers).length === 3 && !Todo.list(s, T0 + 240 * HR).some(x => x.kind === 'masts'));
    G.set(c, { expand: true }); E.advance(s, T0 + 640 * HR);
    const full = X.squares(c);
    check('telecom manager: builds nearly the whole map', c.licence === 6 && X.nextStep(c) === null && full > 0.95 * K.fullIncome && X.building(c) === 0);
    check('telecom: about $3.4B/hr for about $200B', near(E.incomePerHr(c, T0 + 640 * HR), 3.4e9, 0.05) && c.invested > 150e9 && c.invested < 260e9);
    const p = open(2.5e9); G.hire(p.c, T0); G.set(p.c, { expand: true }); let frozen = false;
    for (let h = 6; h <= 960; h += 6) { E.advance(p.s, T0 + h * HR); frozen = frozen || E.isFrozen(p.c, T0 + h * HR); }
    check('telecom manager: always keeps enough for the tax, even with no other income', !frozen && p.c.licence === 6);
    const run = step => { const q = open(20e9); G.hire(q.c, T0); G.set(q.c, { expand: true }); for (let h = step; h <= 96; h += step) E.advance(q.s, T0 + h * HR); return q.c.earned; };
    check('telecom: one long absence = many short ones', near(run(96), run(4), 0.02));
  }
  {
    const { s } = open();
    check('telecom: goals and world event', Goals.KINDS.tower.need(s, T0, 10) === 1 && Goals.KINDS.mast.need(s, T0, 10) === 1 && D.worldEvents.find(e => e.id === 'newphone').bonus.telecom === 0.3);
  }
})();
