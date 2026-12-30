/* ---- Licences and lobbying ---- */
(() => {
  const T0 = 1e12, DAY = 24 * H, K = D.government, V = Government, none = () => ({ events: [] });
  const start = (n = 3) => { const s = E.newGame(T0); s.cash = 1e13; s.sharesSeed = 5; s.events = { list: [], slot: 1e9 }; for (let i = 0; i < n; i++) E.startCompany(s, 'shop', 'large', T0); return s; };
  { const s = start(); E.advance(s, T0 + 1); let t = T0 + 1;
    check('licences: a bank needs one first', E.canStart(s, 'bank') === 'licence' && !E.startCompany(s, 'bank', null, t) && E.canStart(s, 'oil') === 'ok');
    const cash = s.cash; check('licences: applying costs 5%', V.apply(s, 'bank', t) && cash - s.cash === 1e6 && s.books.sum.licence === 1e6 && V.blocker(s, 'bank') === 'busy' && !V.apply(s, 'bank', t));
    t += 12 * H; E.advance(s, t); check('licences: 12 hours later you can open it', !!s.gov.have.bank && !!E.startCompany(s, 'bank', null, t) && s.story.log.some(x => x.k === 'licence'));
    s.reputation.regulators = 20; check('licences: angry regulators refuse', V.blocker(s, 'airline') === 'trust'); s.reputation.regulators = 100; check('licences: happy ones are quicker', near(V.hours(s, 'airline'), 16 * 0.6));
    V.apply(s, 'airline', t); s.stars = 1e4; check('licences: Stars finish it', V.rush(s, 'airline', t)); E.advance(s, t + 1); check('licences: done', !V.needs(s, 'airline')); }
  { const s = start(); E.startCompany(s, 'bank', null, T0); E.startCompany(s, 'airline', null, T0); const old = JSON.parse(JSON.stringify(s)); delete old.gov; const b = Save.importCode(Save.exportCode(old)); E.advance(b, T0 + H);
    check('licences: an older save keeps what it has', !!b.gov.have.bank && !!b.gov.have.airline && V.needs(b, 'telecom'));
    const box = E.newGame(T0); box.cash = 1e18; check('licences: a takeover builds its company on a scratch save, without one', !!E.startCompany(box, 'airline', null, T0, true)); }
  { const s = start(), g = () => s.gov, c = s.companies[0]; E.advance(s, T0 + 1); s.createdAt -= 10 * DAY; const t = T0 + 1, base = E.taxPerk(s, c);
    V.propose(s, t, none()); check('laws: a proposal for a sector you are in', g().bill && g().bill.sector === 'retail' && g().bill.at === t + 2 * DAY);
    check('laws: lobbying moves the chance', near(V.chance(s, 0), 0.5) && near(V.chance(s, 1), 0.7) && near(V.chance(s, 2), 0.85));
    const cash = s.cash, cost = V.effortCost(s, 1, t); check('laws: it costs money, once', V.lobby(s, 1, t) && near(cash - s.cash, cost) && s.books.sum.lobby === cost && !V.lobby(s, 0, t) && R50(s) < 50);
    let good = 0, up = 0; for (let i = 0; i < 400; i++) { g().laws = []; g().bill = null; V.propose(s, t, none()); if (g().bill.up) up++; g().bill.effort = 2; const w = g().won; V.vote(s, t, none()); if (g().won > w) good++; }
    check(`laws: 85% goes your way (${good} of 400), half are tax rises (${up})`, good > 315 && good < 365 && up > 160 && up < 240);
    g().laws = [{ sector: 'retail', up: true, to: t + 8 * DAY }]; check('laws: 30% more tax', near(E.taxPerk(s, c), base * 1.3)); g().laws[0].up = false; check('laws: 30% less tax', near(E.taxPerk(s, c), base * 0.7));
    V.propose(s, t, none()); check('laws: never two for one sector', !g().bill);
    const to = g().laws[0].to, next = g().next; E.shiftTime(s, H); check('laws: fast-forward moves them', g().laws[0].to === to - H && g().next === next - H);
    E.advance(s, t + 8 * DAY); check('laws: gone after 8 days', !g().laws.some(x => x.to <= t + 8 * DAY)); }
  function R50(s) { return Reputation.score(s, 'customers'); }
})();
