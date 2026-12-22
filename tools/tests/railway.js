/* ---- Batch 31: Railway ---- */
(() => {
  const R = E.mechanics.railway, K = D.railway, HR = E.HOUR;
  const T0 = new Date(2026, 5, 10, 9).getTime();      // a Wednesday, 9:00 on the clock
  const game = cash => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  const open = (cash = 1e13, seed = 7) => { const s = game(cash), c = E.startCompany(s, 'railway', null, T0); c.seed = seed; return { s, c }; };
  {
    const at = h => new Date(2026, 5, 10, h).getTime();
    check('railway: day from 8:00, night from 20:00', R.period(at(7)).part === 'night' && R.period(at(8)).part === 'day' && R.period(at(19)).part === 'day' && R.period(at(20)).part === 'night');
    check('railway: one night is one period, also after midnight', R.period(at(21)).id === R.period(at(24 + 3)).id && R.period(at(24 + 8)).id === R.period(at(20)).id + 1);
    check('railway: when the next day or night begins', R.nextPeriodAt(at(3)) === at(8) && R.nextPeriodAt(at(8)) === at(20) && R.nextPeriodAt(at(22)) === at(24 + 8));
    const { c } = open(), seen = { day: new Set(), night: new Set() }; let ok = true, t = T0;
    for (let i = 0; i < 600; i++) { const b = R.best(c, t); ok = ok && b >= 0 && b <= K.trains; seen[R.period(t).part].add(b); t = R.nextPeriodAt(t); }
    check('railway: the best split is always possible, and moves', ok && seen.day.size === 7 && seen.night.size === 7);
    check('railway: more passengers by day than at night', Math.min(...seen.day) === 4 && Math.max(...seen.night) === 6);
    check('railway: less for every train off', K.keep.length === K.trains + 1 && K.keep.every((x, i) => !i || x < K.keep[i - 1]));
  }
  {
    const { s, c } = open(), b = R.best(c, T0); c.split.day = b;
    check('railway: starts with London and Paris', R.joined(c).length === 2 && near(E.incomePerHr(c, T0), K.base + 10 * K.perSize));
    const n = b > 5 ? b - 3 : b + 3;
    check('railway: three trains off keeps 70%', R.setSplit(s, c, 'day', n, T0) && near(E.incomePerHr(c, T0), R.full(c) * 0.7) && Todo.list(s, T0).some(x => x.kind === 'split'));
    check('railway: only 0 to 10, day or night', !R.setSplit(s, c, 'day', 11, T0) && !R.setSplit(s, c, 'day', -1, T0) && !R.setSplit(s, c, 'noon', 5, T0) && !R.setSplit(s, c, 'day', n, T0));
    c.split.day = b; const before = E.incomePerHr(c, T0), night = c.split.night;
    check('railway: setting the night leaves the day alone', R.setSplit(s, c, 'night', night + 1, T0) && near(E.incomePerHr(c, T0), before));
    check('railway: the goal is possible until you did it, and again later', Goals.KINDS.split.need(s, T0, 2) === 0 && Goals.KINDS.split.need(s, T0 + 12 * HR, 2) === 1);
  }
  {
    const { s, c } = open(), bru = 1, ams = 2, lis = K.tracks.findIndex(x => x[1] === 'lis');
    check('railway: a track must start where you are', R.trackBlocker(s, c, ams) === 'far' && R.trackBlocker(s, c, lis) === 'far' && R.trackBlocker(s, c, 0) === 'have' && R.trackBlocker(s, c, 99) === 'none');
    check('railway: Paris to Brussels', R.build(s, c, bru, T0) && near(c.invested, K.price + 310 * K.perKm) && R.trackBlocker(s, c, bru) === 'busy' && c.work[0].endsAt === T0 + 8 * HR);
    R.build(s, c, 4, T0); check('railway: two teams', R.trackBlocker(s, c, 5) === 'teams');
    E.shiftTime(s, HR); check('railway: fast-forward moves the work', c.work[0].endsAt === T0 + 7 * HR);
    const r = E.advance(s, T0 + 7 * HR);
    check('railway: open, told once, in the history', R.joined(c).length === 3 && r.events.filter(e => /Brussels is open/.test(e.text)).length === 1 && s.story.log.filter(e => e.k === 'rail').length === 1);
    E.timers(c, T0 + 7 * HR)[0].set(T0 + 7 * HR + 1); E.advance(s, T0 + 7 * HR + 2); check('railway: Stars finish it', R.joined(c).length === 4 && !c.work.length);
    c.tracks = K.tracks.map((_, i) => i); check('railway: every city, about $7B an hour', R.joined(c).length === 16 && R.full(c) > 6.5e9 && R.full(c) < 7.5e9 && !R.reachable(c).length && !R.nextTrack(c));
  }
  {
    const { s, c } = open(36e9); Managers.hire(c, T0); const r = E.advance(s, T0 + 80 * HR);
    check('railway manager: always the best split, builds nothing by itself', near(R.kept(c, T0 + 80 * HR), 1) && r.managers[c.uid].did.split >= 3 && c.tracks.length === 1 && !c.work.length);
    Managers.set(c, { expand: true }); let frozen = false;
    for (let h = 88; h <= 60 * 24; h += 8) { E.advance(s, T0 + h * HR); frozen = frozen || E.isFrozen(c, T0 + h * HR); }
    check('railway manager: with the switch it builds everything, tax paid', !frozen && c.tracks.length === K.tracks.length);
    const run = step => { const g = open(1e11); Managers.hire(g.c, T0); Managers.set(g.c, { expand: true }); for (let t = T0 + step; t <= T0 + 60 * HR; t += step) E.advance(g.s, t); return g; };
    const a = run(60 * HR), b = run(HR); check('railway: 60 hours away = checking in every hour', near(a.c.earned, b.c.earned) && near(a.s.cash, b.s.cash));
  }
})();
