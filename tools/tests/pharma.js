/* ---- Batch 24: Pharma company, and the merger that makes it ---- */
(() => {
  const P = E.mechanics.pharma, K = D.pharma, G = Managers, HR = E.HOUR, T0 = new Date(2026, 11, 14, 8).getTime();
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e13) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    s.events = { list: [], slot: 1e9 };          // no world events in the way
    const c = E.startCompany(s, 'pharma', null, T0); c.seed = 5;
    return { s, c };
  };
  // Makes sure a running phase passes or fails.
  const fix = (c, i, pass) => { c.labs[i].drug.chance = pass ? 1 : 0; };
  {
    const { s, c } = open(); let t = T0;
    check('pharma: $8B, two labs, $1.5B/hr', s.cash === 1e13 - 8e9 && c.labs.length === 2 && E.incomePerHr(c, t) === 1.5e9);
    const before = s.cash;
    check('pharma: phase 1 costs an hour of sales', P.begin(s, c, 0, 'heart', ' My <b> Pill ', t) && near(before - s.cash, 4.8e9) && c.labs[0].drug.name === 'My b Pill');
    check('pharma: a busy lab takes nothing else', !P.begin(s, c, 0, 'flu', '', t) && !P.run(s, c, 0, t) && !P.drop(c, 0) && !P.begin(s, c, 9, 'flu', '', t) && !P.begin(s, c, 1, 'x', '', t));
    fix(c, 0, true); const r = E.advance(s, t += 8 * HR);
    check('pharma: passes after 8 hours, said once, then waits', c.labs[0].drug.phase === 1 && !c.labs[0].drug.until && r.events.filter(e => /passed phase 1/.test(e.text)).length === 1 && P.advice(c).ready.length === 1);
    check('pharma: to-do shows it', Todo.list(s, t).some(x => x.kind === 'labs' && x.ready === 1 && x.free === 1));
    s.cash = 1; check('pharma: no cash, no phase', !P.run(s, c, 0, t) && !P.buyLab(s, c)); s.cash = 1e13;
    P.run(s, c, 0, t); check('pharma: phase 2 takes 16 hours', c.labs[0].drug.until === t + 16 * HR); fix(c, 0, true); E.advance(s, t += 16 * HR);
    P.run(s, c, 0, t); fix(c, 0, true); const tm = P.timers(c); check('pharma: Stars can finish it', tm.length === 1); tm[0].set(t); E.advance(s, t += 1);
    check('pharma: on sale for 10 days, noted once', near(E.incomePerHr(c, t), 6.3e9) && c.sale[0].until === t - 1 + 240 * HR && !c.labs[0].drug && c.approved.heart === 1);
    check('pharma: spent = 10 hours of sales', near(c.spent, 48e9) && near(E.invested(c), 8e9 + 48e9));
    c.sale.push({ id: 99, area: 'heart', name: 'Second', until: t + 5 * HR });
    check('pharma: a second drug for one illness earns 30% less', near(E.incomePerHr(c, t), 1.5e9 + 4.8e9 * 1.7));
    const until = c.sale[0].until; E.shiftTime(s, 3 * HR); check('pharma: fast-forward moves patents', c.sale[0].until === until - 3 * HR); E.advance(s, t += 1);
    E.payTax(s, c.uid, t); const r2 = E.advance(s, t += 3 * HR);
    check('pharma: a patent ends', c.sale.length === 1 && r2.events.some(e => /patent on Second/.test(e.text)));
  }
  {
    const { s, c } = open(); let t = T0;
    for (let n = 1; n <= 5; n++) {
      P.begin(s, c, 0, 'cancer', '', t); fix(c, 0, false); E.advance(s, t += 8 * HR); E.payTax(s, c.uid, t);
      check('pharma: failure ' + n + ' teaches, up to 15 points', near(P.chance(c, 'cancer', 0), 0.7 + 0.05 * Math.min(3, n)) && !c.labs[0].drug && c.labs[0].failed.phase === 0);
    }
    check('pharma: only for that illness', P.chance(c, 'heart', 0) === 0.75);
    for (let i = 0; i < 3; i++) { if (i) P.run(s, c, 0, t); else P.begin(s, c, 0, 'cancer', '', t); fix(c, 0, true); E.advance(s, t += 24 * HR); E.payTax(s, c.uid, t); }
    check('pharma: a success sets the chance back', c.sale.length === 1 && P.chance(c, 'cancer', 0) === 0.7);
    check('pharma: labs in order, six at most', [20e9, 60e9, 150e9, 300e9].every(p => P.labPrice(c) === p && P.buyLab(s, c)) && !P.buyLab(s, c) && c.labs.length === 6);
    P.begin(s, c, 2, 'flu', '', t); fix(c, 2, true); E.advance(s, t += 8 * HR); check('pharma: a waiting drug can be dropped', P.drop(c, 2) && !c.labs[2].drug);
  }
  {
    // The real chances, over many drugs.
    let ok = 0; const { s, c } = open();
    for (let i = 0; i < 3000; i++) if (E.mix(c.seed, i, 1) < 0.9 && E.mix(c.seed, i, 2) < 0.85 && E.mix(c.seed, i, 3) < 0.85) ok++;
    check('pharma: luck matches the chances shown', near(P.overall(c, 'flu'), 0.65025) && Math.abs(ok / 3000 - 0.65) < 0.03);
    const run = step => { const y = open(); G.hire(y.c, T0); for (let h = step; h <= 240; h += step) E.advance(y.s, T0 + h * HR); return y.c.earned; };
    check('pharma: one long absence = many short ones', near(run(240), run(4), 1e-4));
    G.hire(c, T0); const r = E.advance(s, T0 + 480 * HR);
    check('pharma manager: phases and new drugs, no labs', r.managers[c.uid].did.drug > 5 && r.managers[c.uid].did.phase > 5 && c.labs.length === 2 && !r.events.some(e => /phase|approved/.test(e.text)) && !Todo.list(s, T0 + 480 * HR).some(x => x.kind === 'labs'));
    G.set(c, { expand: true }); E.advance(s, T0 + 500 * HR);
    check('pharma manager: with the switch, all labs busy', c.labs.length === 6 && c.labs.every(l => l.drug));
    let frozen = false;
    for (let k = 1; k <= 5; k++) { const p = open(9e9); p.c.seed = k; G.hire(p.c, T0); G.set(p.c, { expand: true }); for (let h = 8; h <= 960; h += 8) { E.advance(p.s, T0 + h * HR); frozen = frozen || E.isFrozen(p.c, T0 + h * HR); } }
    check('pharma manager: always keeps enough for the tax', !frozen);
  }
  {
    const { s, c } = open(); G.hire(c, T0);
    check('pharma: goal and world event', Goals.KINDS.trial.need(s, T0, 10) === 0 && (G.letGo(c), Goals.KINDS.trial.need(s, T0, 10)) === 1 && D.worldEvents.find(e => e.id === 'medical').bonus.pharma === 0.3);
    const x = E.startCompany(s, 'chips', null, T0), y = E.startCompany(s, 'power', null, T0); G.hire(x, T0); G.hire(y, T0);
    check('perk: managers 10% before', E.cut(x, s) === 0.1);
    E.givePerk(s, 'pharma', T0);
    check('perk: 8% after, tax-only stays 3%', near(E.cut(x, s), 0.08, 1e-9) && E.cut(y, s) === 0.03);
  }
  {
    // The merger: needs, and the smallest bank that is big enough.
    const s = E.newGame(T0); s.cash = 1e13; s.slotsBought = 12; s.events = { list: [], slot: 1e9 };
    const h = E.startCompany(s, 'hospital', null, T0), f = E.startCompany(s, 'factory', 'large', T0), big = E.startCompany(s, 'bank', null, T0), small = E.startCompany(s, 'bank', null, T0);
    f.level = 40; const bankTo = (b, level) => { b.level = level; };
    bankTo(big, 35); bankTo(small, 21); E.advance(s, T0 + 60 * HR);
    const m = Mergers.byId('pharma'), t = T0 + 60 * HR;
    check('pharma merger: needs 100 doctors', Mergers.blocker(s, m, t) === 'needs' && E.mechanics.bank.vaultNow(small, t) >= 5e9);
    E.mechanics.hospital.hire(s, h, 90, t);
    const c = Mergers.merge(s, 'pharma', t);
    check('pharma merger: uses the smaller bank, gives the perk', c && c.type === 'pharma' && s.companies.includes(big) && !s.companies.includes(small) && !s.companies.includes(h) && !!s.perks.pharma);
  }
})();
