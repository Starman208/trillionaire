/* ---- Batch 44: three Finish now rates, IT desks, faster Shipping ---- */
(() => {
  const HR = E.HOUR, MIN = 60e3, T0 = 1e12, M = E.mechanics, F = M.fleet, RE = RealEstate;
  const game = () => { const s = E.newGame(T0); s.cash = 1e13; s.stars = 1e6; s.slotsBought = 20; s.events = { list: [], slot: 1e9 }; return s; };
  const add = (s, type, v) => E.startCompany(s, type, v || null, T0);
  const only = c => E.timers(c, T0)[0];
  const price = (x, s) => E.timerCost(x, T0, s);

  // The three rates, on real timers.
  {
    const s = game(), b = add(s, 'construction'), tx = add(s, 'taxi'), shop = add(s, 'shop', 'large');
    M.construction.build(s, b, 'house', T0, true); F.expand(s, tx, 2, T0); M.leveled.upgrade(s, shop, T0);
    const left = shop.busyUntil - T0;
    check('rates: a house (3h) costs 6 Stars', price(only(b), s) === 6);
    check('rates: +20 places (3h) cost 9 Stars', price(only(tx), s) === 9);
    check('rates: a level is a big step, 10 min per Star', only(shop).rate === undefined && price(only(shop), s) === Math.max(1, Math.ceil(left / (10 * MIN))));
    check('rates: no rate or an unknown one = a big step', E.rushCost(3 * HR, s) === 18 && E.rushCost(3 * HR, s, 'nonsense') === 18 && E.rushCost(3 * HR, s, 'big') === 18);
    check('rates: at least 1 Star each', ['small', 'part', 'big'].every(r => E.rushCost(1000, s, r) === 1));
    check('rates: 36h and 60h small jobs cost 72 and 120', E.rushCost(36 * HR, s, 'small') === 72 && E.rushCost(60 * HR, s, 'small') === 120);
    const had = s.stars; check('rates: shown = paid', E.rush(s, b, only(b).key, T0) === 6 && s.stars === had - 6);
    s.stars = 8; check('rates: 8 Stars are not enough for 9', !E.rush(s, tx, 'exp', T0) && s.stars === 8);
    s.stars = 9; check('rates: 9 are', E.rush(s, tx, 'exp', T0) === 9 && s.stars === 0);
  }
  // An IT company with timers of two kinds: "finish all" is the sum.
  {
    const s = game(), it = add(s, 'it'); M.it.expand(s, it, 2, T0);
    it.jobs.push({ id: 99, proj: D.it.projects[0].id, startAt: T0, doneAt: T0 + 4 * HR, staff: [] });
    const list = E.timers(it, T0), sum = list.reduce((a, x) => a + price(x, s), 0), had = s.stars;
    check('rates: a project (4h) costs 8, +250 desks (4h) cost 12', list.length === 2 && list.map(x => price(x, s)).join() === '8,12');
    check('rates: finish all = the sum', sum === 20 && E.rushAllCost(it, T0, s) === 20 && E.rushAll(s, it, T0) === 20 && s.stars === had - 20);
  }
  // Every timer in the game sits in the agreed group (made-up timers).
  {
    const U = T0 + HR, MODEL = D.dealership.specialisations[0].models[0].id, rates = (mech, c) => M[mech].timers(c, T0).map(x => x.rate || 'big').join();
    check('groups: dealership', rates('dealership', { cars: [{ id: 1, model: MODEL, state: 'repair', doneAt: U }, { id: 2, model: MODEL, state: 'listed', sellAt: U }], bayUntil: U, showUntil: U, lotUntil: U }) === 'small,small,part,part,part');
    check('groups: ride-hailing', (() => { const id = D.ridehail.cities[0].id; return rates('ridehail', { launch: { id, until: U }, cities: [{ id, promo: { endsAt: U } }] }) === 'part,small'; })());
    check('groups: mining', (() => { const mineral = D.mining.minerals[0].id; return rates('mining', { survey: { mineral, until: U }, sites: [{ id: 1, look: U }], crews: [{ dig: { mineral, until: U } }] }) === 'small,small,part'; })());
    check('groups: power', rates('power', { builds: { [D.power.plants[0].id]: { until: U } }, gridUntil: U }) === 'part,big');
    check('groups: AI lab is all big steps', rates('ailab', { centreUntil: U, centres: 0 }) === 'big');
    check('groups: levels, insurance and research are big steps', rates('bank', { level: 1, busyUntil: U }) === 'big' && rates('chips', { node: 0, research: U }) === 'big' && rates('insurance', { work: { id: D.insurance.lines[0].id, until: U } }) === 'big');
  }
  // The Robot maker's 20% off works on every rate.
  {
    const s = game(); s.perks = { ...s.perks, robots: T0 };
    check('rates: the robots perk takes 20% off each', E.rushCost(10 * HR, s, 'small') === 16 && E.rushCost(10 * HR, s, 'part') === 24 && E.rushCost(10 * HR, s, 'big') === 48);
  }
  // Properties (part) and headquarters (big) have their own code.
  {
    const s = game(); RE.buy(s, 'barbican', T0); RE.startUp(s, 'barbican', 'smart', T0);
    const x = RE.find(s, 'barbican'), had = s.stars, cost = RE.rushCost(x, T0, s);
    check('rates: a property improvement, 20 min per Star', cost === Math.max(1, Math.ceil((x.work.endsAt - T0) / (20 * MIN))) && RE.rush(s, 'barbican', T0) === cost && s.stars === had - cost);
    s.hq = { ...(s.hq || {}), work: { dept: 'x', endsAt: T0 + 10 * HR } };
    check('rates: headquarters, 10 min per Star', HQ.rushCost(s, T0) === 60 && HQ.rush(s, T0) === 60 && s.stars === had - cost - 60);
  }

  // IT desks.
  {
    const s = game(), c = add(s, 'it');
    check('desks: +250 in 4 hours, same price', M.it.expand(s, c, 2, T0) && near(c.deskUntil, T0 + 4 * HR) && D.it.seatPacks[2].price === 15e6);
    check('desks: the others are unchanged', D.it.seatPacks.map(p => p.minutes).join() === '30,120,240,360');
  }

  // Shipping's two bigger expansions.
  {
    const s = game(), c = add(s, 'shipping'), at = n => { c.capacity = n; c.expandUntil = 0; };
    at(95); check('shipping: +100 is closed at 95 places', !F.canExpand(s, c, 3) && !F.expand(s, c, 3, T0));
    at(100); const had = s.cash;
    check('shipping: +100 opens at 100: $2M, 4h', F.expand(s, c, 3, T0) && near(had - s.cash, 2e6) && near(c.expandUntil, T0 + 4 * HR));
    at(249); check('shipping: +250 is closed at 249', !F.canExpand(s, c, 4));
    at(250); const had2 = s.cash;
    check('shipping: +250 opens at 250: $8M, 6h', F.expand(s, c, 4, T0) && near(had2 - s.cash, 8e6) && near(c.expandUntil, T0 + 6 * HR));
    E.advance(s, T0 + 6 * HR + 1); check('shipping: 500 places when it is ready', c.capacity === 500);
    at(800); check('shipping: never past the maximum', !F.canExpand(s, c, 4) && F.canExpand(s, c, 3));
    at(995); check('shipping: not fully built while +5 fits', !Paths.isFull(c));
    at(1000); check('shipping: fully built at 1,000', Paths.isFull(c) && !F.packs(c).some((p, i) => F.canExpand(s, c, i)));
    check('taxi: still three expansions', D.fleet.taxi.packs.length === 3);
  }
  // A manager buys the biggest one that is open.
  {
    const next = (places, cash) => {
      const s = game(), c = add(s, 'shipping'); c.capacity = places;
      const id = D.fleet.shipping.models[0].id; F.buy(s, c, id, places, T0);
      Managers.hire(c, T0); Managers.set(c, { models: [id], expand: true });
      s.cash = cash; E.advance(s, T0 + 1000); return c.expandAdd;
    };
    check('shipping manager: +20 below 100 places', next(95, 1e12) === 20);
    check('shipping manager: +100 from 100', next(100, 1e12) === 100);
    check('shipping manager: +250 from 250', next(250, 1e12) === 250);
    check('shipping manager: +100 again when +250 is too big', next(800, 1e12) === 100);
  }
  // An old save with a running expansion keeps its end time and size.
  {
    const s = game(), c = add(s, 'shipping'), it = add(s, 'it');
    c.expandUntil = T0 + 3 * HR; c.expandAdd = 20; it.deskUntil = T0 + 6 * HR; it.deskAdd = 250;   // as v3.10 started them
    const back = Save.readFile(JSON.stringify(s)).game, [c2, it2] = back.companies;
    check('old save: running expansions keep their end time', c2.expandUntil === T0 + 3 * HR && it2.deskUntil === T0 + 6 * HR);
    E.advance(back, T0 + 5 * HR); check('old save: +20 places arrive, the desks still wait', c2.capacity === 25 && it2.seats === D.it.seatsStart);
    E.advance(back, T0 + 6 * HR + 1); check('old save: then the desks too', it2.seats === D.it.seatsStart + 250);
  }
})();
