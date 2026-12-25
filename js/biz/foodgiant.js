/* =====================================================================
   biz/foodgiant.js — RULES FOR THE FOOD GIANT (a merged company)
   ---------------------------------------------------------------------
   The food giant earns a steady base income, plus whatever its food
   brands sell from supermarket shelves.

     - Create a brand: a category (snacks, drinks…), a name, a quality
       and a price. Those choices decide its POWER (how much it sells)
       and its TAGS (healthy, budget, treats, premium).
     - Each region you're listed in has an aisle with three shelf
       spots: eye level sells ×2, the middle ×1, the bottom ×0.6. A
       brand can be in every region, but only once per region.
     - Every 8 hours the shoppers of each region want something else
       (one of the tags). A brand with that tag sells ×1.5, so the
       check-in is: put the brand that fits at eye level. Leaving it is
       never a penalty; it just earns less.
     - Get listed in more regions (a fee, and a few hours' wait).
   Numbers, categories and regions are in data.js → foodgiant.

   The company stores:
     seed       makes its shoppers' wishes different from another's
     brands     [{ id, name, cat, quality, price }]
     regions    [{ id, spots: [brandId, brandId, brandId] }]  (0 = empty)
     entering   { id, until } the region being entered, or null
     nextBrand, brandSpent, regionSpent   for ids and the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.foodgiant, HOUR = E.HOUR;

  const find = (list, id) => list.find(x => x.id === id);
  const cat = id => find(K.cats, id);
  const quality = id => find(K.qualities, id);
  const priceLvl = id => find(K.prices, id);
  const region = id => find(K.regions, id);
  const tag = id => find(K.tags, id);
  const brand = (c, id) => find(c.brands, id);
  const mine = (c, id) => find(c.regions, id);

  /* ---------- Brands ---------- */

  // Tags: the category's own, + budget for a low price, + premium for
  // finest quality sold at a high price.
  function tagsOf(b) {
    const out = [cat(b.cat).tag];
    if (b.price === 'low') out.push('budget');
    if (b.quality === 'finest' && b.price === 'high') out.push('premium');
    return [...new Set(out)];
  }
  const powerOf = b => cat(b.cat).power * quality(b.quality).power * priceLvl(b.price).power;
  const brandCost = b => K.brandCost * cat(b.cat).power * quality(b.quality).cost;

  const cleanName = name => String(name || '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, K.nameMax);
  // A name from the category's list that isn't taken yet.
  function suggestName(c, catId) {
    const used = new Set(c.brands.map(b => b.name));
    const list = cat(catId).names;
    return list.find(n => !used.has(n)) || `${list[0]} ${c.nextBrand}`;
  }

  // Why a brand can't be launched ('' = it can).
  function brandBlocker(s, c, d) {
    if (!d || !cat(d.cat) || !quality(d.quality) || !priceLvl(d.price)) return 'choose';
    if (c.brands.length >= K.maxBrands) return 'full';
    if (s.cash < brandCost(d)) return 'cash';
    return '';
  }
  function launchBrand(s, c, d, now) {
    if (brandBlocker(s, c, d)) return null;
    const cost = brandCost(d);
    const b = { id: c.nextBrand++, name: cleanName(d.name) || suggestName(c, d.cat), cat: d.cat, quality: d.quality, price: d.price };
    s.cash -= cost;
    c.invested += cost;
    c.brandSpent += cost;
    c.brands.push(b);
    E.did(s, 'brand', 1, now);              // for the daily goals
    E.note(s, now, { k: 'brand', name: b.name, cat: b.cat });
    return b;
  }

  // Discontinue a brand: off every shelf, its slot frees up, and a
  // share of its launch cost (at today's prices) comes back.
  const refundOf = b => brandCost(b) * K.refund;
  function discontinue(s, c, id, now) {
    const b = brand(c, id);
    if (!b) return 0;
    const back = refundOf(b);
    for (const x of c.regions) x.spots = x.spots.map(y => (y === id ? 0 : y));   // empty its spots
    c.brands = c.brands.filter(y => y !== b);
    s.cash += back;
    c.invested -= back;                     // money back = less put in
    c.brandSpent -= back;
    E.note(s, now, { k: 'dropbrand', name: b.name, got: back });
    return back;
  }

  /* ---------- What shoppers want ---------- */

  // Which 8-hour block we're in, counted from when the company opened.
  const block = (c, t) => Math.floor((t - c.createdAt) / (K.wantHours * HOUR));
  const nextWantAt = (c, t) => c.createdAt + (block(c, t) + 1) * K.wantHours * HOUR;
  // The tag the shoppers of one region want right now. E.mix: random-
  // looking, but the same every time, so it needn't be saved.
  function want(c, regionId, t) {
    const i = K.regions.findIndex(x => x.id === regionId);
    return K.tags[Math.floor(E.mix(c.seed, i + 1, block(c, t) + 1) * K.tags.length)].id;
  }
  const fits = (b, w) => tagsOf(b).includes(w);

  /* ---------- Shelves ---------- */

  // What brand b earns per hour in one spot of one region.
  const spotIncome = (c, b, regionId, spot, t) =>
    K.unit * powerOf(b) * region(regionId).mult * K.spots[spot].mult * (fits(b, want(c, regionId, t)) ? K.match : 1);
  const regionIncome = (c, x, t) => x.spots.reduce((a, id, i) => a + (id ? spotIncome(c, brand(c, id), x.id, i, t) : 0), 0);

  // Put brand `id` in a spot (0 = take it off the shelf). A brand that is
  // already in this region swaps places with what's there.
  function place(c, regionId, spot, id) {
    const x = mine(c, regionId);
    if (!x || spot < 0 || spot >= K.spots.length || (id && !brand(c, id))) return false;
    const was = x.spots.indexOf(id);
    if (id && was >= 0) x.spots[was] = x.spots[spot];
    x.spots[spot] = id || 0;
    return true;
  }

  // The best order for one region: the three brands that earn most
  // there right now, best at eye level.
  function bestSpots(c, regionId, t) {
    const score = b => powerOf(b) * (fits(b, want(c, regionId, t)) ? K.match : 1);
    const top = c.brands.slice().sort((a, b) => score(b) - score(a) || a.id - b.id).slice(0, K.spots.length).map(b => b.id);
    while (top.length < K.spots.length) top.push(0);
    return top;
  }
  const bestIncome = (c, x, t) => regionIncome(c, { id: x.id, spots: bestSpots(c, x.id, t) }, t);
  // How much more the shelves would earn per hour in the best order.
  const gain = (c, t) => c.regions.reduce((a, x) => a + bestIncome(c, x, t) - regionIncome(c, x, t), 0);
  const shelfIncome = (c, t) => c.regions.reduce((a, x) => a + regionIncome(c, x, t), 0);
  // Worth a visit: at least 5% more, or an empty spot a brand could fill.
  const canImprove = (c, t) => gain(c, t) > Math.max(1, shelfIncome(c, t) * 0.05);
  // Sort one region (the manager does all of them). True if it changed.
  function arrange(c, regionId, t) {
    const x = mine(c, regionId), best = bestSpots(c, regionId, t);
    if (!x || bestIncome(c, x, t) <= regionIncome(c, x, t) + 1e-6) return false;
    x.spots = best;
    return true;
  }

  /* ---------- Regions ---------- */

  function enterBlocker(s, c, id) {
    if (!region(id) || mine(c, id)) return 'done';
    if (c.entering) return 'busy';          // one at a time
    if (s.cash < E.up(c, region(id).fee)) return 'cash';
    return '';
  }
  function enter(s, c, id, now) {
    if (enterBlocker(s, c, id)) return false;
    const r = E.upOf(c, region(id), 'fee');
    s.cash -= r.fee;
    c.invested += r.fee;
    c.regionSpent += r.fee;
    c.entering = { id, until: now + r.hours * HOUR };
    return true;
  }
  // The next region in the list you're not in yet (for the manager).
  const nextRegion = c => E.upOf(c, K.regions.find(r => !mine(c, r.id) && !(c.entering && c.entering.id === r.id)), 'fee');

  E.register('foodgiant', {
    create: () => ({
      price: E.type('foodgiant').from,
      baseName: 'Food giant',
      fields: {
        seed: Math.floor(Math.random() * 1e9),
        brands: [], nextBrand: 1,
        regions: [{ id: K.regions[0].id, spots: K.spots.map(() => 0) }],
        entering: null, brandSpent: 0, regionSpent: 0,
      },
    }),
    incomePerHr: (c, t) => K.base + shelfIncome(c, t),
    nextEvent(c, t) {
      let n = c.entering && c.entering.until > t ? c.entering.until : Infinity;
      // New wishes change what each brand earns.
      if (c.brands.length) n = Math.min(n, nextWantAt(c, t));
      return n;
    },
    applyEvents(c, t, report) {
      if (c.entering && c.entering.until <= t) {
        const id = c.entering.id;
        c.regions.push({ id, spots: K.spots.map(() => 0) });
        c.entering = null;
        report.events.push({ uid: c.uid, icon: 'basket', text: `${c.name} is on the shelves in ${region(id).name}`, sub: 'Put your brands on its shelves' });
      }
      // New wishes: say so once per visit, and only if it's worth a move.
      const key = 'fg-want-' + c.uid;
      if (c.brands.length && t === c.createdAt + block(c, t) * K.wantHours * HOUR && canImprove(c, t) && !report.events.some(e => e.key === key)) {
        report.events.push({ key, job: 'routine', uid: c.uid, icon: 'basket', text: `${c.name}: shoppers want something new`, sub: 'Put the brands that fit at eye level' });
      }
    },
    value: c => c.invested,
    timers(c) {
      return c.entering ? [{ key: 'enter', label: `Listing in ${region(c.entering.id).name}`, rate: 'part', endsAt: c.entering.until, set: t => { c.entering.until = t; } }] : [];
    },
    shift(c, back) {
      if (c.entering) c.entering.until = back(c.entering.until);
    },

    // Extra helpers the screens, managers and goals use:
    cat, quality, priceLvl, region, tag, brand, mine, tagsOf, powerOf, brandCost, cleanName, suggestName,
    brandBlocker, launchBrand, refundOf, discontinue, block, nextWantAt, want, fits, spotIncome, regionIncome, place,
    bestSpots, gain, shelfIncome, canImprove, arrange, enterBlocker, enter, nextRegion,
  });
})();
