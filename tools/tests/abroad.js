/* ---- Other countries ---- */
(() => {
  const DAY = 24 * H, T0 = 11575 * DAY, K = D.abroad, A = Abroad;
  const start = () => { const s = E.newGame(T0); s.cash = 1e15; s.sharesSeed = 5; s.events = { list: [], slot: 1e9 }; E.startCompany(s, 'shop', 'large', T0); E.startCompany(s, 'bank', null, T0); return s; };
  { const s = start(); let low = 9, high = 0, moved = 0, far = 0, sum = 0, n = 0;
    for (const c of K.countries) for (let d = 0; d < 400; d++) { const r = A.rate(s, c.id, T0 + d * DAY), x = (r - 1) / (c.swing || 1); low = Math.min(low, x); high = Math.max(high, x); sum += x; n++; if (c.swing && Math.abs(r - A.rate(s, c.id, T0 + (d + 1) * DAY)) > 0.3) far++; const f = A.tariff(s, c.id, T0 + d * DAY); if (f < 0 || f > 0.4) far++; if (f !== A.tariff(s, c.id, T0 + (d + 1) * DAY)) moved++; }
    check('countries: currencies stay inside their swing and have no jumps', low >= -1 && high <= 1 && !far && Math.abs(sum / n) < 0.1 && A.rate(s, 'ae', T0) === 1);
    check('countries: tariffs only change with a trade deal', moved > 200 && moved <= 10 * 400 / 6 + 10);
    check('countries: the rate only changes at midnight', A.rate(s, 'br', T0 + 1) === A.rate(s, 'br', T0 + DAY - 1)); }
  { const s = start(), worst = [], best = [];
    for (const c of K.countries) for (const x of Sectors.list) { const v = Array.from({ length: 60 }, (_, d) => A.net(s, c.id, x.id, 1, false, T0 + d * DAY)).reduce((a, y) => a + y, 0) / 60, hours = c.price / v; (c.best.includes(x.id) ? best : worst).push(hours); }
    const r = l => `${Math.round(Math.min(...l))} to ${Math.round(Math.max(...l))}h`; check(`countries: pays back in ${r(best)} for its best sectors, ${r(worst)} for others`, Math.min(...best) > 160 && Math.max(...best) < 230 && Math.max(...worst) < 290);
    check('countries: prices go up', K.countries.every((c, i, l) => !i || c.price > l[i - 1].price)); }
  { const s = start(), cash = s.cash, worth = E.netWorth(s, T0);
    check('countries: only a sector you are in', !A.open(s, 'in', 'energy', T0) && !!A.open(s, 'in', 'retail', T0) && !A.open(s, 'in', 'retail', T0) && near(cash - s.cash, 250e6) && near(E.netWorth(s, T0), worth));
    check('countries: nothing until it opens', A.total(s, T0) === 0); let t = T0 + 8 * H; E.advance(s, t); const x = A.at(s, 'in'); check('countries: open after 8 hours', x.level === 1 && !x.work && A.total(s, t) > 0);
    const c0 = s.cash, e0 = s.totalEarned, per = A.total(s, t); E.advance(s, t + 4 * H); check('countries: pays every hour, with no tax bill', near(s.cash - c0 - (s.totalEarned - e0), per * 4) && near(s.books.sum.abroad, per * 4) && near(x.earned, per * 4)); t += 4 * H;
    const with0 = A.net(s, 'in', 'retail', 1, false, t), f = A.tariff(s, 'in', t); check('countries: a plant ends the tariff', A.build(s, 'in', t) && !A.grow(s, 'in', t)); E.advance(s, t + 16 * H); t += 16 * H; check('countries: more income', x.plant && f > 0 && near(A.net(s, 'in', 'retail', 1, true, t), with0 / (1 - f)));
    while (A.grow(s, 'in', t)) { t += 36 * H; E.advance(s, t); E.payAllTaxes(s, t); } check('countries: five steps', x.level === 5 && near(x.invested, 250e6 * 16 * 1.12) && !A.nextStep(x));
    A.setAuto(s, false, t); const c1 = s.cash, e1 = s.totalEarned, b1 = s.books.sum.abroad, nw = E.netWorth(s, t); E.advance(s, t + 10 * DAY); t += 10 * DAY;
    check('countries: money waits in its own currency', x.pot > 0 && near(s.cash - c1, s.totalEarned - e1) && s.books.sum.abroad === b1 && E.netWorth(s, t) > nw);
    const c2 = s.cash, w2 = E.netWorth(s, t), pot = x.pot; check('countries: and comes home at the rate of the day', near(A.bring(s, 'in', t), pot * A.rate(s, 'in', t)) && near(s.cash - c2, pot * A.rate(s, 'in', t)) && near(E.netWorth(s, t), w2) && !x.pot);
    x.pot = 1e9; let day = 0; while (A.rate(s, 'in', t + day * DAY) < 1.06) day++; check('countries: Today says when the rate is good', Todo.list(s, t + day * DAY).some(y => y.kind === 'rate' && y.to === 'in'));
    A.setAuto(s, true, t); check('countries: switching back brings it all home', !x.pot); const c3 = s.cash; A.leave(s, 'in', t); check('countries: leaving gives half back', near(s.cash - c3, x.invested / 2) && !A.at(s, 'in')); }
  { const go = steps => { const s = start(); A.open(s, 'br', 'retail', T0); for (let i = 1; i <= steps; i++) E.advance(s, T0 + 2.9 * DAY * i / steps); return s.cash; }; check('countries: away or playing makes no difference', near(go(1), go(50)));
    const s = start(); A.open(s, 'gb', 'finance', T0); const at = A.at(s, 'gb').work.endsAt; s.stars = 1e4; E.shiftTime(s, H); check('countries: fast-forward moves the work', A.at(s, 'gb').work.endsAt === at - H); check('countries: Stars finish it', A.rush(s, 'gb', T0) && s.stars < 1e4);
    const old = JSON.parse(JSON.stringify(start())); delete old.abroad; check('countries: an older save is fine', Save.importCode(Save.exportCode(old)).abroad.auto === true);
    E.advance(s, T0 + 3 * DAY + H); E.payAllTaxes(s, T0 + 3 * DAY + H); const q = s.reports.list[0]; check('countries: the quarterly report shows it and still adds up', q.abroad > 0 && q.sheet.abroad === 10e9 && near(q.cash.start + q.cash.work + q.cash.loans + q.cash.bought, q.cash.end) && near(q.worth[1], q.sheet.cash + q.sheet.companies + q.sheet.abroad + q.sheet.property + q.sheet.shares + q.sheet.hq + q.sheet.items - q.sheet.loans)); }
})();
