/* ---- Supply chains ---- */
(() => {
  const T0 = 1e12, K = D.chains, start = () => { const s = E.newGame(T0); s.cash = 1e14; s.slotsBought = 12; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  check('chains: every business in them exists, neighbours differ', K.list.every(x => x.steps.length >= 3 && x.steps.flat().every(y => E.type(y)) && new Set(x.steps.flat()).size === x.steps.flat().length));
  check('chains: every business has a sector (except the Holding) and a cost share', D.businessTypes.every(x => (Sectors.of(x.id) || x.id === 'holding') && D.sectors.costs[x.id] > 0));
  const s = start(), shop = E.startCompany(s, 'shop', 'large', T0), base = E.incomePerHr(shop, T0, s);
  check('chains: one company saves nothing', near(base, E.incomePerHr(shop, T0)) && Chains.gain(s, T0) === 0);
  const ship = E.startCompany(s, 'shipping', null, T0);
  check('chains: neighbours both save', near(Chains.cut(s, 'shop'), 0.02) && near(Chains.cut(s, 'shipping'), 0.01) && near(E.incomePerHr(shop, T0, s), base * 1.03));
  check('chains: it points at a helpful next business', Chains.best(s, T0).more > 0);
  E.startCompany(s, 'farm', null, T0); E.startCompany(s, 'restaurant', null, T0);
  check('chains: a full chain gives more', Chains.full(s, K.list[0]) && near(Chains.cut(s, 'shop'), 0.04) && near(Chains.cut(s, 'farm'), 0.03));
  const cash = s.cash; E.advance(s, T0 + H); check('chains: it is really paid', shop.earned > base * 1.05 && s.cash > cash);
  E.closeCompany(s, ship.uid, T0 + H); check('chains: a gap ends the savings', Chains.cut(s, 'shop') === 0);
  const all = Chains.savings(new Set(D.businessTypes.map(x => x.id)));
  check('chains: never above the maximum', Object.values(all).every(x => x <= K.max + 1e-12) && Object.entries(all).every(([ty, x]) => Chains.mult(x, ty) < 1.25));
})();
