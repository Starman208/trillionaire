/* ---- Batch 30: Insurance company ---- */
(() => {
  const I = E.mechanics.insurance, K = D.insurance, T0 = 1e12, HR = E.HOUR;
  const open = (cash = 1e12, seed = 7) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 };
    const c = E.startCompany(s, 'insurance', null, T0); c.seed = seed; return { s, c };
  };
  const all = c => { for (const l of K.lines) c.lines[l.id] = 0; };
  {
    const { s, c } = open(), list = I.waiting(c, T0);
    check('insurance: $250M, six customers at the door, three clues each', near(1e12 - s.cash, 250e6) && list.length === 6 && list.every(x => x.line === 'cars' && new Set(x.clues).size === 3) && E.incomePerHr(c, T0) === K.base);
    check('insurance: no two customers with the same name', new Set(list.map(x => x.name)).size === 6);
    check('insurance: customers stay the same until you decide', JSON.stringify(I.waiting(c, T0 + HR)) === JSON.stringify(list));
    check('insurance: Today tells you', Todo.list(s, T0).some(x => x.kind === 'insure' && x.n === 6) && Goals.KINDS.insure.need(s, T0, 12) === 6);
    const x = list[0];
    check('insurance: accept = they always sign', I.decide(s, c, x.n, 'accept', T0) === 'signed' && c.policies.length === 1 && near(E.incomePerHr(c, T0), K.base + x.pay) && I.waiting(c, T0).length === 5);
    check('insurance: one answer each, only real answers', !I.decide(s, c, x.n, 'accept', T0) && !I.decide(s, c, list[1].n, 'maybe', T0) && !I.decide(s, c, 999, 'accept', T0));
    check('insurance: refuse = no policy', I.decide(s, c, list[1].n, 'refuse', T0) === 'refused' && c.policies.length === 1 && c.last[0].result === 'refused');
    check('insurance: a policy ends after 3 days', c.policies[0].until === T0 + 72 * HR && (E.advance(s, T0 + 72 * HR), c.policies.length === 0));
    check('insurance: customers wait for a day at most', I.waiting(c, T0 + 72 * HR).length === 18 && I.waiting(c, T0 + 72 * HR).every(y => y.leaves > T0 + 72 * HR) && c.done.length === 0);
  }
  {
    const { c } = open(); all(c); const n = { low: 0, normal: 0, high: 0 }, seen = new Set(); let right = 0, clash = false;
    for (let i = 0; i < 3000; i++) {
      const x = I.customer(c, i); n[x.risk]++; seen.add(x.line); if (I.guess(x) === I.answerFor(x.risk)) right++;
      const l = I.line(x.line); clash = clash || l.clues.some(g => x.clues.filter(q => g.some(y => y[1] === q)).length > 1);
    }
    check('insurance: clues never contradict each other', !clash);
    check('insurance: a fair mix of risks, and all five kinds', Object.values(n).every(v => v > 500) && seen.size === 5);
    check('insurance: the manager is right most of the time, not always', right > 2200 && right < 2800);
    check('insurance: clues decide the risk', I.riskOf(-2) === 'low' && I.riskOf(-1) === 'normal' && I.riskOf(1) === 'normal' && I.riskOf(2) === 'high');
  }
  {
    // Which answer pays best for each risk? (per $1 of price, on average)
    const v = (r, more) => (more ? r.stays * (K.more - K.claimCost * r.claim) : 1 - K.claimCost * r.claim), R = K.risks;
    check('insurance: accept low, charge normal more, refuse high', v(R.low, 0) > v(R.low, 1) && v(R.normal, 1) > v(R.normal, 0) && v(R.high, 0) < 0 && v(R.high, 1) < 0);
    const { s, c } = open(); all(c); const run = pick => { let sum = 0, k = 0; const g = open(1e12, 5); all(g.c); for (let h = 0; h <= 40 * 24; h += 8) { const t = T0 + h * HR; g.c.policies = I.active(g.c, t); for (const x of I.waiting(g.c, t)) I.decide(g.s, g.c, x.n, pick(x), t); if (h > 96) { sum += I.books(g.c, t).profit; k++; } } return sum / k; };
    const best = run(x => I.answerFor(x.risk)), man = run(I.guess), yes = run(() => 'accept');
    check('insurance: about $250M an hour, the manager gets most of it, yes to all much less', best > 200e6 && best < 310e6 && man > 0.7 * best && man < 0.97 * best && yes < 0.6 * best);
    c.policies = Array.from({ length: 40 }, (_, i) => ({ n: 5000 + i, line: 'cars', pay: 1e6, cost: 60e6, risk: 'high', until: T0 + 72 * HR }));
    const b = I.books(c, T0 + 8 * HR);
    check('insurance: claims never push it below zero', b.cost > b.pay + K.base && b.profit === 0 && E.incomePerHr(c, T0 + 8 * HR) === 0);
    check('insurance: no claims in the round a policy was signed', I.books(c, T0).claims === 0);
    check('insurance: …and it doesn\'t break anything', E.advance(s, T0 + 30 * HR) && s.cash > 0);
  }
  {
    const { s, c } = open();
    check('insurance: homes cost $400M', I.openLine(s, c, T0) && near(c.invested, 650e6) && I.lineBlocker(s, c) === 'busy' && !I.openLine(s, c, T0));
    const p = I.waiting(c, T0)[0]; I.decide(s, c, p.n, 'accept', T0);
    const before = I.waiting(c, T0 + 6 * HR).map(x => x.line).join();
    E.shiftTime(s, HR); check('insurance: fast-forward moves the work and the policies', c.work.until === T0 + 5 * HR && c.policies[0].until === T0 + 71 * HR);
    const r = E.advance(s, T0 + 5 * HR);
    check('insurance: homes open, told once, in the history', c.lines.homes === 1 && !c.work && r.events.filter(e => /insures homes/.test(e.text)).length === 1 && s.story.log.some(e => e.k === 'insline'));
    check('insurance: people already waiting don\'t change', I.waiting(c, T0 + 5 * HR).map(x => x.line).join() === before);
    I.openLine(s, c, T0 + 5 * HR); E.timers(c, T0 + 5 * HR)[0].set(T0 + 5 * HR + 1); E.advance(s, T0 + 5 * HR + 2); check('insurance: Stars finish it', 'travel' in c.lines);
    s.cash = 0; check('insurance: no cash, no new kind', I.lineBlocker(s, c) === 'cash'); all(c); check('insurance: five kinds at most', I.lineBlocker(s, c) === 'max' && !E.timers(c, T0).length);
  }
  {
    const { s, c } = open(300e6); Managers.hire(c, T0); const r = E.advance(s, T0 + 60 * HR);
    check('insurance manager: answers everyone, opens nothing by itself', r.managers[c.uid].did.insure >= 42 && !I.waiting(c, T0 + 60 * HR).length && Object.keys(c.lines).length === 1 && !Todo.list(s, T0 + 60 * HR).some(x => x.kind === 'insure'));
    Managers.set(c, { expand: true }); let frozen = false;
    for (let h = 68; h <= 40 * 24; h += 8) { E.advance(s, T0 + h * HR); frozen = frozen || E.isFrozen(c, T0 + h * HR); }
    check('insurance manager: with the switch it insures everything, tax paid', !frozen && Object.keys(c.lines).length === 5);
  }
  {
    const run = step => { const { s, c } = open(1e10); Managers.hire(c, T0); Managers.set(c, { expand: true }); for (let t = T0 + step; t <= T0 + 60 * HR; t += step) E.advance(s, t); return { s, c }; };
    const a = run(60 * HR), b = run(HR);
    check('insurance: 60 hours away = checking in every hour', near(a.c.earned, b.c.earned) && near(a.s.cash, b.s.cash));
  }
})();
