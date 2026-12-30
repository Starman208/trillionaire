/* ---- Disasters and insurance ---- */
(() => {
  const T0 = 1e12, DAY = 24 * H, K = D.disasters, X = Disasters, none = () => ({ events: [] });
  const start = (n = 3) => { const s = E.newGame(T0); s.cash = 1e12; s.sharesSeed = 3; s.events = { list: [], slot: 1e9 }; for (let i = 0; i < n; i++) E.startCompany(s, 'shop', 'large', T0); return s; };
  check('disasters: every sector has at least two kinds', Sectors.list.every(x => K.kinds.filter(k => k.sectors.includes(x.id)).length >= 2));
  { // No cover: it hurts, then passes; or you pay.
    const s = start(), c = s.companies[0], base = E.incomePerHr(c, T0, s), x = X.hit(s, c, 'fire', T0, none());
    check('disasters: a fire halves the income', near(E.incomePerHr(c, T0, s), base * 0.5) && near(X.normal(s, c, T0), base) && near(E.incomePerHr(s.companies[1], T0, s), base));
    check('disasters: waiting costs more than fixing at first', X.lossLeft(s, x, T0) > x.bill && Todo.list(s, T0).some(y => y.kind === 'disaster' && y.uid === c.uid));
    E.advance(s, T0 + 23 * H); check('disasters: near the end waiting is cheaper', X.lossLeft(s, x, T0 + 23 * H) < x.bill && !Todo.list(s, T0 + 23 * H).some(y => y.kind === 'disaster'));
    E.advance(s, T0 + 24 * H); check('disasters: over by itself', !X.at(s, c.uid) && near(E.incomePerHr(c, T0 + 24 * H, s), base));
    const y = X.hit(s, c, 'strike', T0 + 24 * H, none()), cash = s.cash;
    check('disasters: paying ends it', X.fix(s, c.uid, T0 + 24 * H) && near(cash - s.cash, y.bill) && s.books.sum.repairs === y.bill && !X.at(s, c.uid) && !X.fix(s, c.uid, T0 + 24 * H));
  }
  { // Cover.
    const s = start(), [a, b, c] = s.companies; X.setCover(s, 0, 1); X.setCover(s, a.uid, 2);
    const full = X.hit(s, a, 'fire', T0, none()), half = X.hit(s, b, 'fire', T0, none());
    check('disasters: full cover is free and quick', full.bill === 0 && full.to - full.from === H);
    check('disasters: basic cover halves both', half.to - half.from === 12 * H && half.bill > 0 && X.levelOf(s, c.uid) === 1);
    const before = s.cash, earned = s.totalEarned; E.advance(s, T0 + H);
    check('disasters: the premium is taken from the income', near(s.books.sum.cover, (a.earned) * 0.012 + (b.earned + c.earned) * 0.004) && near(s.cash - before, s.totalEarned - earned - s.books.sum.cover));
    E.startCompany(s, 'insurance', null, T0 + H); check('disasters: your own insurer is cheaper', near(X.premium(s, 2), 0.012 * 0.6));
    X.setCover(s, 0, 0); check('disasters: one tap for all', s.companies.every(x => X.levelOf(s, x.uid) === 0));
  }
  { // The dice.
    const s = start(2); E.advance(s, T0 + 60 * DAY); check('disasters: two companies are left alone', s.disasters.hits === 0 && s.disasters.n > 50);
    const count = safe => { let n = 0; for (let k = 0; k < 6; k++) { const g = start(10); g.sharesSeed = k; if (safe) g.research.done['retail:safe'] = 1; for (let d = 1; d <= 60; d++) { E.advance(g, T0 + d * DAY); E.payAllTaxes(g, T0 + d * DAY); } n += g.disasters.hits; } return n / 6; };
    const n = count(false), m = count(true); check(`disasters: 10 companies, about 18 in 60 days (${n.toFixed(1)}, with research ${m.toFixed(1)})`, n > 13 && n < 23 && m < n * 0.85 && m > n * 0.45);
    const go = steps => { const g = start(8); for (let i = 1; i <= steps; i++) E.advance(g, T0 + 2.9 * DAY * i / steps); return JSON.stringify([g.disasters.list, g.disasters.n, Math.round(g.cash / 1e3)]); };
    check('disasters: away or playing makes no difference', go(1) === go(40));
  }
  { const s = start(), c = s.companies[0]; E.advance(s, T0 + H); X.hit(s, c, 'storm', T0 + H, none()); const to = s.disasters.list[0].to, next = s.disasters.next;
    E.shiftTime(s, H); check('disasters: fast-forward moves them', s.disasters.list[0].to === to - H && s.disasters.next === next - H);
    E.closeCompany(s, c.uid, T0 + H); E.advance(s, T0 + 2 * H); check('disasters: a closed company takes its disaster along', !s.disasters.list.length);
    const old = JSON.parse(JSON.stringify(start())); delete old.disasters; check('disasters: an older save is fine', Save.importCode(Save.exportCode(old)).disasters.list.length === 0); }
})();
