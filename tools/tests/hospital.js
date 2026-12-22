/* ---- Batch 22: Hospital group ---- */
(() => {
  const X = E.mechanics.hospital, K = D.hospital, G = Managers, HR = E.HOUR;
  const JAN = new Date(2027, 0, 15, 8).getTime(), JUL = new Date(2027, 6, 16, 8).getTime();
  const open = (T = JAN, cash = 1e12) => {
    const s = E.newGame(T); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    const c = E.startCompany(s, 'hospital', null, T); c.seed = 5;
    return { s, c };
  };
  const sum = c => Object.values(c.at).reduce((a, b) => a + b, 0);
  const full = T => { const o = open(T); K.depts.forEach(d => X.openDept(o.s, o.c, d.id, T)); X.hire(o.s, o.c, 190, T); return o; };
  {
    const { s, c } = open(); let t = JAN;
    check('hospital: $35M, 2 departments, 10 busy doctors', s.cash === 1e12 - 35e6 && X.open(c).length === 2 && E.incomePerHr(c, t) === 1.75e6);
    check('hospital: hiring', X.hire(s, c, 5, t) && c.doctors === 15 && sum(c) === 15 && c.invested === 50e6);
    check('hospital: odd amounts refused', !X.hire(s, c, 0, t) && !X.hire(s, c, 1.5, t) && !X.hire(s, c, 186, t));
    check('hospital: opening a department once', X.openDept(s, c, 'surgery', t) && !X.openDept(s, c, 'surgery', t) && c.at.surgery === 0);
    check('hospital: Surgery pays more, so sharing out helps', X.gain(c, t) > 0 && Todo.list(s, t).some(x => x.kind === 'doctors') && X.shareOut(c, t) && c.at.surgery === 15 && !X.shareOut(c, t));
    check('hospital: doctors come from the resting ones', !X.assign(c, 'emergency', 3) && X.assign(c, 'surgery', 10) && X.resting(c) === 5 && X.assign(c, 'emergency', 3) && !X.assign(c, 'heart', 1));
    s.cash = 1; check('hospital: no cash, no department or doctor', !X.openDept(s, c, 'heart', t) && !X.hire(s, c, 1, t));
  }
  {
    const { c } = open();
    const avg = (id, T) => { let a = 0; for (let i = 0; i < 300; i++) a += X.patients({ ...c, seed: i, createdAt: T }, id, T); return a / 300; };
    check('hospital: flu in winter, injuries in summer', avg('emergency', JAN) > 50 && avg('emergency', JUL) < 40 && avg('surgery', JUL) > 39 && avg('surgery', JAN) < 31);
    let ok = true, changes = 0; const x = full(JAN).c;
    for (let b = 0; b < 1000; b++) for (const d of K.depts) {
      const p = X.patients(x, d.id, JAN + b * 8 * HR);
      ok = ok && Math.abs(p / d.patients - 1) <= 0.42 && p === X.patients(x, d.id, JAN + b * 8 * HR + 8 * HR - 1);
      if (b && p !== X.patients(x, d.id, JAN + (b - 1) * 8 * HR)) changes++;
    }
    check('hospital: patients move at most 40%, every 8 hours', ok && changes > 5000);
    check('hospital: work for about 200 doctors on average', X.roomFor(x) === 200);
    check('hospital: an idle doctor earns 25%', X.deptIncome(x, 'heart', JAN, X.patients(x, 'heart', JAN) + 4) === 250e3 * (X.patients(x, 'heart', JAN) + 1));
  }
  {
    // The share-out can't be beaten by moving any one doctor.
    const { c } = full(JAN); let best = true, total = 0;
    for (let b = 0; b < 1095; b++) {
      const t = JAN + b * 8 * HR; X.shareOut(c, t); total += E.incomePerHr(c, t); if (b > 60) continue;
      const now = E.incomePerHr(c, t);
      for (const a in c.at) for (const z in c.at) if (a !== z && c.at[a] > 0) best = best && E.incomePerHr({ ...c, at: { ...c.at, [a]: c.at[a] - 1, [z]: c.at[z] + 1 } }, t) <= now + 1;
    }
    check('hospital: sharing out finds the best way', best && sum(c) === 200);
    check('hospital: about $40M/hr for about $1.1B', Math.abs(total / 1095 / 40e6 - 1) < 0.08 && c.invested === 1075e6);
  }
  {
    const { s, c } = full(JAN); G.hire(c, JAN);
    const r = E.advance(s, JAN + 240 * HR);
    check('hospital manager: shares out whenever patients change', r.managers[c.uid].did.shareout >= 25 && X.gain(c, JAN + 240 * HR) < 1 && !Todo.list(s, JAN + 240 * HR).some(x => x.kind === 'doctors'));
    const o = open(); G.hire(o.c, JAN); E.advance(o.s, JAN + 24 * HR);
    check('hospital manager: does not grow until switched on', o.c.doctors === 10 && X.open(o.c).length === 2);
    G.set(o.c, { expand: true }); E.advance(o.s, JAN + 25 * HR);
    check('hospital manager: then opens and hires everything', o.c.doctors === 200 && !X.nextDept(o.c) && sum(o.c) === 200);
    const run = step => { const q = open(JAN, 35e6); G.hire(q.c, JAN); G.set(q.c, { expand: true }); for (let h = step; h <= 120; h += step) E.advance(q.s, JAN + h * HR); return q.c; };
    check('hospital: one long absence = many short ones', Math.abs(run(120).earned / run(4).earned - 1) < 0.02 && run(120).doctors > 20);
  }
  {
    const { s, c } = open();
    check('hospital goal: hire 5 while there is work', Goals.KINDS.doctors.need(s, JAN, 10) === 5 && Goals.KINDS.doctors.need(full(JAN).s, JAN, 10) === 0);
    const a = X.patients(c, 'heart', JAN + 9 * HR); E.shiftTime(s, 9 * HR);
    check('hospital: fast-forward brings the next patients', X.block(c, JAN) === 1 && typeof a === 'number');
    for (const [id, type, pct] of [['holidays', 'themepark', 0.4], ['flu', 'hospital', 0.3]]) check('world event for the ' + type, D.worldEvents.find(e => e.id === id).bonus[type] === pct);
  }
})();
