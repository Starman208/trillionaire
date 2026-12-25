/* =====================================================================
   items.js — RULES FOR THE ITEMS TAB (cars, jets, yachts, homes, art, watches)
   ---------------------------------------------------------------------
   Items earn nothing. You buy them to show off, and they count toward
   your fortune at the price you paid. Selling one gives back 70%.
   What's for sale is in data.js → items, data/cars.js and data/vanity.js.

   Each thing you own is saved in s.items as
     { n: 7, cat: 'car', id: 'sf90', price: 598000,
       opts: { engine: 1, equip: 0 }, at: <time bought> }
   n is a number that is unique to that item (like a serial number).
   opts holds which configurator choice you picked (0 = the first).
   ===================================================================== */

const Items = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const I = E.D.items;

  const cat = id => I.cats.find(c => c.id === id);
  const model = (catId, id) => cat(catId).list.find(m => m.id === id);
  const owned = (s, catId) => (s.items || []).filter(x => !catId || x.cat === catId);
  const ownsUnique = (s, catId, id) => owned(s, catId).some(x => x.id === id);
  // Only one in the world: every painting, and named ships and castles (`once`).
  const oneOff = (catId, id) => !!(cat(catId).unique || model(catId, id).once);
  const taken = (s, catId, id) => oneOff(catId, id) && ownsUnique(s, catId, id);
  // The items behind one filter button ('All' = the whole shop).
  function group(catId, name) {
    const c = cat(catId), g = c.groups.find(x => x.name === name);
    return g ? c.list.filter(m => g.ids.includes(m.id)) : c.list.slice();
  }
  // Cars and watches stay out of Company history: people buy too many of them.
  const logged = catId => !cat(catId).quiet;

  // Everything costs 10% less with the Online megastore's perk. You can't make
  // money with it: selling gives back 70% of what YOU paid.
  const less = s => E.perk(s, 'megastore').items || 1;
  const basePrice = (s, m) => Math.round(m.price * less(s));
  // Price with the chosen options: each option adds its % of the base price.
  function price(catId, id, opts, s) {
    const c = cat(catId), m = model(catId, id);
    const extra = c.options.reduce((a, o) => a + o.choices[(opts && opts[o.key]) || 0][1], 0);
    return Math.round(m.price * (1 + extra) * less(s));
  }

  function canBuy(s, catId, id, opts) {
    if (taken(s, catId, id)) return false;
    return s.cash >= price(catId, id, opts, s);
  }

  function buy(s, catId, id, opts, now) {
    if (!canBuy(s, catId, id, opts)) return null;
    const p = price(catId, id, opts, s);
    const x = { n: s.nextItem || 1, cat: catId, id, price: p, opts: { ...(opts || {}) }, at: now };
    s.nextItem = x.n + 1;
    s.cash -= p;
    s.items.push(x);
    s.itemsSpent = (s.itemsSpent || 0) + p;
    if (logged(catId)) E.note(s, now, { k: 'item', cat: catId, id, price: p });
    E.deal(s, `Bought ${model(catId, id).name}`, p);
    return x;
  }

  // Whole dollars: 775 billion × 0.7 is a hair under 542.5 billion for a computer.
  const sellPrice = x => Math.round(x.price * I.sellBack);
  function sell(s, n, now = s.lastTick) {
    const i = s.items.findIndex(x => x.n === n);
    if (i < 0) return 0;
    const x = s.items[i], got = sellPrice(x);
    s.cash += got;
    s.items.splice(i, 1);
    if (logged(x.cat)) E.note(s, now, { k: 'unitem', cat: x.cat, id: x.id, got });
    E.deal(s, `Sold ${model(x.cat, x.id).name}`, got);
    return got;
  }

  // Worth of everything you own (or of one category).
  const value = (s, catId) => owned(s, catId).reduce((a, x) => a + x.price, 0);

  // "Sport engine, Premium equipment" for an owned item (options that
  // aren't the first choice only).
  function optsText(x) {
    return cat(x.cat).options.filter(o => x.opts[o.key])
      .map(o => `${o.choices[x.opts[o.key]][0]} ${o.name.toLowerCase()}`).join(', ');
  }

  return { cat, model, owned, ownsUnique, oneOff, taken, group, logged, basePrice, price, canBuy, buy, sellPrice, sell, value, optsText };
})();

if (typeof module !== 'undefined') module.exports = Items;
