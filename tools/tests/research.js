/* ---- Research ---- */
(() => {
  const T0 = 1e12, K = D.research, start = () => { const s = E.newGame(T0); s.cash = 1e15; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  const s = start(), shop = E.startCompany(s, 'shop', 'large', T0), taxi = E.startCompany(s, 'bank', null, T0), base = E.incomePerHr(shop, T0, s), bank = E.incomePerHr(taxi, T0, s);
  check('research: six names per sector, every sector there', Sectors.list.every(x => K.sectors[x.id] && K.sectors[x.id].names.length === 6));
  check('research: later steps wait for earlier ones', Research.blocker(s, 'retail:lean') === 'needs' && !Research.start(s, 'retail:top', T0));
  const cash = s.cash; check('research: start costs cash and a lab', Research.start(s, 'retail:start', T0) && cash - s.cash === 2e6 && Research.blocker(s, 'tech:start') === 'labs');
  E.advance(s, T0 + H); check('research: nothing changes while it runs', near(E.incomePerHr(shop, T0 + H, s), base));
  E.advance(s, T0 + 3 * H); check('research: +3% for that sector only', near(E.incomePerHr(shop, T0, s), base * 1.03) && Research.has(s, 'retail:start') && s.story.log.some(x => x.k === 'tech'));
  let t = T0 + 3 * H; const up = L.upgradePlan(s, shop).price ?? E.up(shop, 100);
  for (const id of ['lean', 'safe', 'build', 'scale', 'top']) { check('research: ' + id, Research.start(s, 'retail:' + id, t)); t += 50 * H; E.advance(s, t); E.payAllTaxes(s, t); }
  check('research: a finished sector', near(Research.income(s, shop), 1.19 * Chains.mult(0.04, 'shop')) && near(E.up(shop, 100), 94) && Research.knows(s, 'farm', 'safe') && !Research.knows(s, 'bank', 'safe'));
  check('research: new companies get the cheaper upgrades too', near(E.up(E.startCompany(s, 'shop', 'local', t), 100), 94));
  Research.start(s, 'group:lab2', t); s.stars = 1e4; check('research: Stars finish it', Research.rush(s, 'group:lab2', t)); E.advance(s, t + 1); check('research: two labs', Research.labs(s) === 2 && Research.start(s, 'tech:start', t + 1) && Research.start(s, 'media:start', t + 1) && Research.blocker(s, 'energy:start') === 'labs');
  const at = s.research.jobs[0].endsAt; E.shiftTime(s, H); check('research: fast-forward moves it', s.research.jobs[0].endsAt === at - H);
  const all = Object.keys(K.sectors).flatMap(x => Research.ofSector(x)); check('research: prices rise along the tree', all.every(x => x.needs.every(n => Research.node(n).price < x.price)));
  const old = JSON.parse(JSON.stringify(start())); delete old.research; check('research: an older save starts with nothing', Object.keys(Save.importCode(Save.exportCode(old)).research.done).length === 0);
})();
