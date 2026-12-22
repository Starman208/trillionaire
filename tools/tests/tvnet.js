/* ---- Batch 23: TV network ---- */
(() => {
  const V = E.mechanics.tvnet, K = D.tvnet, G = Managers, HR = E.HOUR, T0 = new Date(2026, 11, 14, 8).getTime();
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e13) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    s.events = { list: [], slot: 1e9 };          // no world events in the way
    const c = E.startCompany(s, 'tvnet', null, T0); c.seed = 5;
    return { s, c };
  };
  {
    const { s, c } = open(); let t = T0;
    check('tv: $400M, one channel, $15M/hr', s.cash === 1e13 - 400e6 && c.channels.length === 1 && near(E.incomePerHr(c, t), 15e6));
    check('tv: the parts and the chances add up to 1', near(K.slots.reduce((a, x) => a + x.part, 0), 1) && near(K.ratings.reduce((a, x) => a + x.chance, 0), 1));
    check('tv: every kind has a best slot, two for each slot', [0, 1, 2].every(i => K.kinds.filter(k => k.fit[i] === 1).length === 2));
    E.advance(s, t += 24 * HR);
    check('tv: income slides in a straight line', near(c.earned, 15e6 * 24 * (1 + 0.925) / 2, 1e-4));
    check('tv: a new show can\'t be renewed yet', V.renewBlocker(s, { ...c, channels: [{ id: 'local', slots: [{ next: null, show: { ...c.channels[0].slots[0].show, at: t } }] }] }, 'local', 0, t) === 'new');
    const before = s.cash;
    check('tv: a show costs 8 hours of its slot', V.make(s, c, 'local', 1, 'quiz', '  My <b> Quiz ', t) && near(before - s.cash, 15e6 * 0.55 * 8) && near(c.showSpent, 15e6 * 0.55 * 8));
    check('tv: names are cleaned, one order at a time', c.channels[0].slots[1].next.name === 'My b Quiz' && !V.make(s, c, 'local', 1, 'quiz', '', t) && V.renewBlocker(s, c, 'local', 1, t) === 'busy');
    check('tv: the old show stays on air meanwhile', V.slotIncome(c, 'local', 1, t) > 0);
    const r = E.advance(s, t += 6 * HR), sh = c.channels[0].slots[1].show;
    check('tv: on air after 6 hours, said once', sh.name === 'My b Quiz' && V.fresh(sh, t) === 1 && r.events.filter(e => /on air/.test(e.text)).length === 1);
    s.cash = 1; check('tv: no cash, no season', !V.renew(s, c, 'local', 0, t)); s.cash = 1e13;
    check('tv: a season is half price', near(V.seasonCost('local', 0), V.showCost('local', 0) / 2) && V.renew(s, c, 'local', 0, t));
    V.timers = E.mechanics.tvnet.timers; V.timers(c)[0].set(t); E.advance(s, t += 1);
    check('tv: Stars finish it, and it keeps its name', c.channels[0].slots[0].show.season === 2 && c.channels[0].slots[0].show.name === 'First Light');
    E.payTax(s, c.uid, t); const r2 = E.advance(s, t += 60 * HR); E.payTax(s, c.uid, t); const r3 = E.advance(s, t += 60 * HR);
    check('tv: stale is said once per show', [...r2.events, ...r3.events].filter(e => /stale/.test(e.text)).length === 3 && Todo.list(s, t).some(x => x.kind === 'shows'));
    check('tv: freshness stops at 40%', near(V.fresh(sh, t + 1e4 * HR), 0.4));
    check('tv: channels in order, then no more', V.buyChannel(s, c, t) && c.channels[1].id === 'national' && V.buyChannel(s, c, t) && V.buyChannel(s, c, t) && !V.buyChannel(s, c, t) && c.invested === 10.4e9);
    const at = sh.at; V.make(s, c, 'world', 0, 'kids', '', t); const until = c.channels[3].slots[0].next.until; E.shiftTime(s, 5 * HR);
    check('tv: fast-forward moves shows', c.channels[0].slots[1].show.at === at - 5 * HR && c.channels[3].slots[0].next.until === until - 5 * HR);
  }
  {
    const { s, c } = open(); V.buyChannel(s, c, T0); V.make(s, c, 'national', 1, 'drama', '', T0); const next = c.channels[1].slots[1].next;
    E.advance(s, T0 + 6 * HR);
    check('tv: the same kind on two channels earns 20% less on both', near(V.sharing(c, 'local', 1, 'drama'), 0.8) && near(V.sharing(c, 'national', 1, 'drama'), 0.8) && V.sharing(c, 'local', 0, 'news') === 1);
    check('tv: a manager avoids that', V.bestKind(c, 'national', 1) === 'quiz' && next.name !== 'Harbour Street');
  }
  {
    // Luck over many shows, and seasons that only ever keep or drop a step.
    const n = { flop: 0, ok: 0, hit: 0 }; let drops = 0, up = 0, tries = 0;
    for (let i = 0; i < 2000; i++) {
      const { s, c } = i ? { s: open.s, c: open.c } : Object.assign(open, open());
      c.channels[0].slots[0].next = null; V.make(s, c, 'local', 0, 'news', 'x', T0); s.cash = 1e13;
      const x = c.channels[0].slots[0]; n[x.next.rating]++;
      const { until, ...show } = x.next; x.show = { ...show, at: T0 - 100 * HR, told: false }; x.next = null;
      V.renew(s, c, 'local', 0, T0); const rank = y => K.ratings.findIndex(z => z.id === y);
      if (show.rating !== 'flop') { tries++; if (rank(x.next.rating) < rank(show.rating)) drops++; }
      if (rank(x.next.rating) > rank(show.rating)) up++;
    }
    check('tv: about 25% flops, 50% ordinary, 25% hits', Math.abs(n.flop / 2000 - 0.25) < 0.04 && Math.abs(n.hit / 2000 - 0.25) < 0.04);
    check('tv: 1 in 4 seasons drops a step, none improves', Math.abs(drops / tries - 0.25) < 0.04 && !up);
  }
  {
    const run = step => { const { s, c } = open(); V.make(s, c, 'local', 0, 'kids', '', T0); for (let h = step; h <= 60; h += step) E.advance(s, T0 + h * HR); return c.earned; };
    check('tv: one long absence = many short ones', near(run(60), run(1)));
    const { s, c } = open(); G.hire(c, T0); const r = E.advance(s, T0 + 480 * HR);
    check('tv manager: renews, and stays with its channel', r.managers[c.uid].did.season >= 9 && c.channels.length === 1 && !r.events.some(e => /stale|on air/.test(e.text)) && !Todo.list(s, T0 + 480 * HR).some(x => x.kind === 'shows'));
    let frozen = false;
    for (let seed = 1; seed <= 5; seed++) {
      const p = open(400e6); p.c.seed = seed; G.hire(p.c, T0); G.set(p.c, { expand: true });
      for (let h = 6; h <= 960; h += 6) { E.advance(p.s, T0 + h * HR); frozen = frozen || E.isFrozen(p.c, T0 + h * HR); }
      frozen = frozen || p.c.channels.length < 4;
    }
    check('tv manager: always keeps enough for the tax, even with no other income', !frozen);
    G.set(c, { expand: true }); E.advance(s, T0 + 500 * HR);
    check('tv manager: buys every channel and fills it', c.channels.length === 4 && V.advice(c, T0 + 500 * HR).empty.length === 0);
    E.advance(s, T0 + 1500 * HR);
    check('tv manager: flops never stay', V.all(c).every(({ x }) => x.next || x.show.rating !== 'flop'));
  }
  {
    const { s } = open();
    check('tv: goal and world event', Goals.KINDS.show.need(s, T0, 10) === 1 && D.worldEvents.find(e => e.id === 'tourney').bonus.tvnet === 0.4);
  }
})();
