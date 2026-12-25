/* ---- Batch 43: new things to show off (more items, watches, new prices, filters) ---- */
(() => {
  const I = D.items, T0 = 1e12, cats = I.cats, all = cats.flatMap(c => c.list.map(m => ({ c, m })));
  const game = (cash = 1e16) => { const s = E.newGame(T0); s.cash = cash; return s; };

  /* ---- What's for sale ---- */
  const COUNT = { car: 79, plane: 28, yacht: 22, home: 36, art: 30, watch: 11 };
  check('vanity: the shops hold what was agreed', cats.map(c => c.id).join() === Object.keys(COUNT).join() && cats.every(c => c.list.length === COUNT[c.id]));
  for (const c of cats) {
    check(`vanity: ${c.id}: own ids, own articles`, new Set(c.list.map(m => m.id)).size === c.list.length && new Set(c.list.map(m => m.wiki)).size === c.list.length);
    check(`vanity: ${c.id}: every item has a name, article and whole-dollar price`, c.list.every(m => m.name && m.wiki && !/\s/.test(m.wiki) && Number.isInteger(m.price) && m.price > 0));
    check(`vanity: ${c.id}: cheapest first, dearest last`, c.list.every((m, i) => !i || c.list[i - 1].price <= m.price));
  }
  const at = (k, id) => Items.model(k, id).price;
  check('vanity: the dearest of each shop', at('car', '300slr') === 250e9 && at('plane', 'concorde') === 300e9 && at('yacht', 'eclipse') === 500e9 && at('home', 'chambord') === 1e12 && at('art', 'monalisa') === 1e12 && at('watch', 'nautilus') === 1e9);
  check('vanity: first cars and the ten cheapest paintings kept their price', at('car', 'mini') === 30_000 && at('car', 'gclass') === 180_000 && at('art', 'hokusai') === 3e6 && at('art', 'parasol') === 95e6);
  // Ids from before this batch: saves point at them, so they must stay.
  const OLD = { car: 'supra lc models cyber m5 x7 m8 gclass amggt rr 911 taycan cayenne db12 contgt 296 sf90 purosangue huracan urus revuelto 720s p1 cullinan spectre jesko huayra chiron divo mini mx5 golf mustang corvette lexuslc gtr r8 mc20 phantom nevera amgone valkyrie centodieci boattail etype 300sl f40 f1 250gto',
    plane: 'bell505 sf50 hondajet phenom s76 aw139 ch300 longitude falcon g650 g7500 bbj acj', yacht: 'cruiser racer princess azimut wally huisman superyacht giga',
    home: 'cotswolds mumbai soho kyoto gstaad malibu jackson mayfair amalfi monaco loire belair palm borabora' };
  check('vanity: every older item is still there', Object.entries(OLD).every(([k, ids]) => ids.split(' ').every(id => Items.model(k, id))));

  /* ---- Filter buttons ---- */
  for (const c of cats) {
    const main = c.groups.filter(g => !g.extra).flatMap(g => g.ids), ids = c.list.map(m => m.id);
    check(`vanity: ${c.id}: every item is in exactly one group`, main.length === ids.length && ids.every(id => main.includes(id)));
    check(`vanity: ${c.id}: a filter shows exactly its items`, c.groups.every(g => new Set(g.ids).size === g.ids.length && Items.group(c.id, g.name).map(m => m.id).sort().join() === g.ids.slice().sort().join()) && Items.group(c.id, 'All').length === ids.length);
  }
  const band = (name, lo, hi) => Items.group('car', name).every(m => m.price >= lo && m.price < hi);
  check('vanity: car groups go up in price', band('Everyday', 0, 200e3) && band('Sports and luxury', 1e6, 40e6) && band('Supercars', 40e6, 1e9) && band('Hypercars', 1e9, 10e9) && band('Legends', 10e9, 1e12));
  check('vanity: "Famous ships" = the ships you can buy once', Items.group('yacht', 'Famous ships').every(m => m.once) && Items.cat('yacht').list.filter(m => m.once).length === 13 && Items.group('yacht', 'Famous ships').length === 13);

  /* ---- Only one of each ---- */
  const once = all.filter(x => x.m.once);
  check('vanity: 13 ships and 9 castles, palaces and villas are one of a kind', once.length === 22 && once.filter(x => x.c.id === 'home').length === 9);
  let ok = true, again = true;
  for (const { c, m } of once) {
    const s = game(), x = Items.buy(s, c.id, m.id, {}, T0), cash = s.cash;
    if (!x || !Items.taken(s, c.id, m.id) || Items.canBuy(s, c.id, m.id, {}) || Items.buy(s, c.id, m.id, {}, T0) || s.cash !== cash || s.items.length !== 1) ok = false;
    Items.sell(s, x.n, T0);
    if (Items.taken(s, c.id, m.id) || !Items.buy(s, c.id, m.id, {}, T0)) again = false;
  }
  check('vanity: a second one can\'t be bought', ok);
  check('vanity: after selling it, it is for sale again', again);
  { const s = game(), x = Items.buy(s, 'yacht', 'eclipse', { interior: 1, toys: 1 }, T0);
    check('vanity: options still work on them', near(x.price, 500e9 * 1.55) && Items.optsText(x) !== '' && Items.sellPrice(x) === 542.5e9);
    check('vanity: other things can still be bought twice', ['car', 'plane', 'yacht', 'home', 'watch'].every(k => { const id = Items.cat(k).list[0].id; return Items.buy(s, k, id, {}, T0) && Items.buy(s, k, id, {}, T0); })); }

  /* ---- Watches ---- */
  { const s = game(100), nw = E.netWorth(s, T0), x = Items.buy(s, 'watch', 'f91w', {}, T0), n = s.story.log.length;
    check('watches: a Casio costs $25 and counts in the fortune', x.price === 25 && s.cash === 75 && Items.value(s, 'watch') === 25 && near(E.netWorth(s, T0), nw));
    check('watches: no options, and a line about each', !Items.cat('watch').options.length && Items.optsText(x) === '' && Items.cat('watch').list.every(m => m.by));
    s.cash = 1e10; Items.sell(s, Items.buy(s, 'watch', 'nautilus', {}, T0).n, T0); Items.buy(s, 'car', 'mini', {}, T0);
    check('watches: like cars, not in Company history', s.story.log.length === n);
    Items.buy(s, 'plane', 'cessna172', {}, T0); check('…but a plane is', s.story.log.length === n + 1);
    delete s.story; check('…also when an older save\'s history is filled in', Story.begin(s).log.filter(e => e.k === 'item').map(e => e.cat).join() === 'plane');
    s.hq = { lobby: true, show: [] }; check('watches: can stand in the lobby', HQ.toggle(s, x.n) && HQ.onShow(s)[0].id === 'f91w'); }

  /* ---- An older save: owned items keep the price that was paid ---- */
  { const s = game(1e9);
    s.items = [{ n: 1, cat: 'car', id: 'sf90', price: 598_000, opts: { engine: 1, equip: 0 }, at: T0 }, { n: 2, cat: 'yacht', id: 'giga', price: 650e6, opts: {}, at: T0 }, { n: 3, cat: 'art', id: 'monalisa', price: 5e9, opts: {}, at: T0 }]; s.nextItem = 4;
    const back = Save.readFile(JSON.stringify(s)).game, paid = 598_000 + 650e6 + 5e9, nw = E.netWorth(s, T0);
    check('old save: paid prices and fortune don\'t change', back.items.map(x => x.price).join() === s.items.map(x => x.price).join() && Items.value(back) === paid && near(E.netWorth(back, T0), nw));
    const cash = back.cash, got = Items.sell(back, 3, T0);
    check('old save: selling gives 70% of what was paid, not of the new price', near(got, 3.5e9) && near(back.cash - cash, 3.5e9));
    check('old save: a new one costs the new price', Items.price('art', 'monalisa', {}, back) === 1e12); }

  /* ---- Buying and selling never makes money ---- */
  for (const perk of [false, true]) {
    const s = game(); if (perk) E.givePerk(s, 'megastore', T0);
    let loss = true;
    for (const { c, m } of all) for (const last of [false, true]) {
      const opts = {}; if (last) for (const o of c.options) opts[o.key] = o.choices.length - 1;
      const cash = s.cash, x = Items.buy(s, c.id, m.id, opts, T0);
      if (!x || x.price !== Items.price(c.id, m.id, opts, s) || !(Items.sell(s, x.n, T0) < x.price) || s.cash >= cash) loss = false;
    }
    check(`vanity: buy and sell always loses money${perk ? ', also with the megastore perk' : ''}`, loss && !s.items.length);
  }
})();
