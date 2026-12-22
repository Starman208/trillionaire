/* ---- Batch 30: Payments company (a merger) ---- */
(() => {
  const P = E.mechanics.payments, K = D.payments, T0 = 1e12, HR = E.HOUR;
  const game = cash => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e9 }; return s; };
  const open = (cash = 1e14, seed = 7) => { const s = game(cash), c = E.startCompany(s, 'payments', null, T0); c.seed = seed; return { s, c }; };
  {
    const { s, c } = open(); let ok = true; const seen = new Set();
    for (let r = 0; r < 400; r++) { const t = T0 + r * 8 * HR, b = P.best(c, t); ok = ok && b >= K.least && b <= K.most; seen.add(b); }
    check('payments: the best setting is always 1 to 9, and moves', ok && seen.size === 9);
    c.strict = P.best(c, T0); check('payments: perfect checks earn everything', near(E.incomePerHr(c, T0), K.base));
    const b = P.best(c, T0), n = b > 5 ? b - 2 : b + 2;
    check('payments: two steps off keeps 78%', P.setStrict(s, c, n, T0) && near(E.incomePerHr(c, T0), K.base * 0.78) && P.off(c, T0) === n - b);
    check('payments: only 1 to 9', !P.setStrict(s, c, 0, T0) && !P.setStrict(s, c, 10, T0) && !P.setStrict(s, c, 2.5, T0) && !P.setStrict(s, c, n, T0));
    check('payments: less every step away, for every distance', K.keep.length === K.most && K.keep.every((x, i) => !i || x < K.keep[i - 1]));
    c.strict = b > 5 ? 1 : 9; check('payments: Today tells you when the checks are off', Todo.list(s, T0).some(x => x.kind === 'checks') && Goals.KINDS.checks.need(s, T0 + 7 * HR, 10) === 1);
  }
  {
    const { s, c } = open(); P.signUp(s, c, T0);
    check('payments: the first shops cost $12B and 4 hours', near(c.invested, 24e9) && c.until === T0 + 4 * HR && P.shopBlocker(s, c) === 'busy' && !P.signUp(s, c, T0));
    E.shiftTime(s, HR); check('payments: fast-forward moves it', c.until === T0 + 3 * HR);
    const r = E.advance(s, T0 + 3 * HR); check('payments: signed up, told once, in the history', c.signed === 1 && !c.until && r.events.filter(e => /signed up/.test(e.text)).length === 1 && s.story.log.some(e => e.k === 'signup') && near(P.full(c), K.base + 1e9));
    P.signUp(s, c, T0 + 3 * HR); E.timers(c, T0 + 3 * HR)[0].set(T0 + 3 * HR + 1); E.advance(s, T0 + 3 * HR + 2); check('payments: Stars finish it', c.signed === 2);
    c.signed = 12; check('payments: about $80B an hour with everyone', P.full(c) > 78e9 && P.full(c) < 85e9 && P.shopBlocker(s, c) === 'max');
  }
  {
    const { s, c } = open(13e9); Managers.hire(c, T0); const r = E.advance(s, T0 + 80 * HR);
    check('payments manager: perfect checks, signs up nobody by itself', near(P.kept(c, T0 + 80 * HR), 1) && r.managers[c.uid].did.checks >= 5 && c.signed === 0 && !Todo.list(s, T0 + 80 * HR).some(x => x.kind === 'checks'));
    Managers.set(c, { expand: true }); let frozen = false;
    for (let h = 88; h <= 40 * 24; h += 8) { E.advance(s, T0 + h * HR); frozen = frozen || E.isFrozen(c, T0 + h * HR); }
    check('payments manager: with the switch it signs up everyone, tax paid', !frozen && c.signed === 12);
    const run = step => { const g = open(1e11); Managers.hire(g.c, T0); Managers.set(g.c, { expand: true }); for (let t = T0 + step; t <= T0 + 60 * HR; t += step) E.advance(g.s, t); return g; };
    const a = run(60 * HR), b = run(HR); check('payments: 60 hours away = checking in every hour', near(a.c.earned, b.c.earned) && near(a.s.cash, b.s.cash));
  }
  {
    const s = game(1e14), m = Mergers.byId('payments'), add = ty => E.startCompany(s, ty, null, T0);
    const ins = add('insurance'), bank = add('bank'), it = add('it'), big = add('bank'), farm = add('farm'), shop = E.startCompany(s, 'shop', 'local', T0);
    ins.earned = 9e9; it.earned = 2e9; for (const b of [bank, big]) b.level = D.bank.levels; bank.vault = 60e9; big.vault = 400e9;
    check('payments merger: $9B of insurance is not enough', Mergers.blocker(s, m, T0) === 'needs'); ins.earned = 10e9;
    bank.dep = D.bank.deposit.min; bank.loan = D.bank.loan.max; bank.vault = 20e9; const most = E.incomePerHr(bank, T0) + 250e6;
    const c = Mergers.merge(s, 'payments', T0);
    check('payments merger: uses up three, keeps the bigger bank', c && c.type === 'payments' && s.companies.includes(big) && !s.companies.includes(bank) && !s.companies.includes(ins) && !s.companies.includes(it));
    // Agreed 22 Dec 2026: a level 25 bank is big enough for Payments, a level 32 one for Holding.
    const vault = id => Mergers.byId(id).needs.find(n => n.kind === 'vault').amount, size = E.mechanics.bank.capacity;
    check('vault needs: level 25 for Payments, 32 for Holding', size(25) >= vault('payments') && size(24) < vault('payments') && size(32) >= vault('holding') && size(31) < vault('holding'));
    check('payments merger: earns more than what it used up, even with fair checks', K.base * 0.85 > most);
    check('payments perk: crops sell for 10% more, shops don\'t', near(E.perkIncome(s, farm), 1.1) && near(E.perkIncome(s, shop), 1));
    const cash = s.cash; E.earnLump(s, farm, 1000, T0, null); check('payments perk: …and it is really paid', near(s.cash - cash, 1100, 1e-3));
  }
})();
