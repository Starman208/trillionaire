/* =====================================================================
   realestate.js — RULES FOR REAL ESTATE (Investing tab)
   ---------------------------------------------------------------------
   Property pays rent every hour, needs no business slot and has no tax
   bill. Each listing is one real place: once you own it, it leaves the
   market. What's for sale is in data.js → realEstate.

   Each property you own is saved in s.props as
     { id: 'dakota', at: <time bought>, spent: 735000,
       ups: ['paint', 'kitchen'],              ← improvements finished
       work: { id: 'furnish', endsAt: <time> } ← one in progress, or null }
   spent = what you paid for it plus every improvement you paid for.
   That's its market value; selling gives it back minus 12% sales tax.

   This file plugs into the game clock with Economy.registerPortfolio,
   so rent keeps coming in while the app is closed, and an improvement
   that finishes while you're away raises the rent from that moment.
   ===================================================================== */

const RealEstate = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const R = E.D.realEstate, HOUR = E.HOUR;

  // Find things in the data. Property ids are unique across categories.
  const cat = id => R.cats.find(c => c.id === id);
  const catOf = propId => R.cats.find(c => c.list.some(m => m.id === propId));
  const model = propId => { const c = catOf(propId); return c && c.list.find(m => m.id === propId); };
  const all = () => R.cats.flatMap(c => c.list);
  const up = (propId, upId) => catOf(propId).ups.find(u => u.id === upId);

  // What you own.
  const owned = (s, catId) => (s.props || []).filter(x => !catId || catOf(x.id).id === catId);
  const find = (s, propId) => (s.props || []).find(x => x.id === propId);

  /* ---------- Rent ---------- */

  // Rent before improvements: price ÷ payback hours, rounded to a tidy
  // number (3 significant digits), e.g. $40,000 ÷ 24 → $1,670/hr.
  // Pass the save (s) to include the Resort group's perk (+10%).
  function baseRent(propId, s) {
    const raw = model(propId).price / catOf(propId).payback;
    const k = Math.pow(10, Math.max(0, Math.floor(Math.log10(raw)) - 2));
    return Math.round(raw / k) * k * (s ? E.perk(s, 'resort').rent || 1 : 1);
  }
  // What one finished improvement adds per hour.
  const upRent = (propId, upId, s) => baseRent(propId, s) * up(propId, upId).add;
  // Rent of a property you own, with its finished improvements.
  const rent = (x, s) => baseRent(x.id, s) * (1 + x.ups.reduce((a, id) => a + up(x.id, id).add, 0));
  const totalRent = s => (s.props || []).reduce((a, x) => a + rent(x, s), 0);

  /* ---------- Buying ---------- */

  const canBuy = (s, propId) => !find(s, propId) && s.cash >= model(propId).price;
  function buy(s, propId, now) {
    if (!canBuy(s, propId)) return null;
    const price = model(propId).price;
    const x = { id: propId, at: now, spent: price, ups: [], work: null };
    s.cash -= price;
    s.props.push(x);
    s.propsSpent = (s.propsSpent || 0) + price;
    E.note(s, now, { k: 'prop', id: propId, price });
    E.deal(s, `Bought ${model(propId).name}`, price);
    return x;
  }

  /* ---------- Improvements ---------- */

  const upCost = (propId, upId) => model(propId).price * up(propId, upId).cost;
  const upTime = (propId, upId, s) => E.quick(s, up(propId, upId).min * catOf(propId).minutes) * 60 * 1000;   // ms

  // Why an improvement can't start right now (null = it can).
  function upBlocker(s, x, upId) {
    if (x.ups.includes(upId)) return 'done';
    if (x.work) return 'busy';             // one improvement at a time
    if (s.cash < upCost(x.id, upId)) return 'cash';
    return null;
  }
  function startUp(s, propId, upId, now) {
    const x = find(s, propId);
    if (!x || upBlocker(s, x, upId)) return false;
    const cost = upCost(propId, upId);
    s.cash -= cost;
    x.spent += cost;
    s.propsSpent = (s.propsSpent || 0) + cost;
    x.work = { id: upId, endsAt: now + upTime(propId, upId, s) };
    E.did(s, 'improve', 1, now);            // for the daily goals
    return true;
  }
  // Improvements not done yet (the one in progress included).
  const todo = x => catOf(x.id).ups.filter(u => !x.ups.includes(u.id));

  // "Finish now" with Stars: same price as adding a part to a company.
  const rushCost = (x, t, s) => (x.work ? E.rushCost(x.work.endsAt - t, s, 'part') : 0);
  function rush(s, propId, t) {
    const x = find(s, propId);
    if (!x || !x.work || x.work.endsAt <= t) return 0;
    const cost = rushCost(x, t, s);
    if ((s.stars || 0) < cost) return 0;
    s.stars -= cost;
    s.starsSpent = (s.starsSpent || 0) + cost;
    x.work.endsAt = t;                     // the next tick finishes it
    return cost;
  }

  /* ---------- Selling ---------- */

  const marketValue = x => x.spent;
  const sellPrice = x => x.spent * (1 - R.salesTax);
  function sell(s, propId, now = s.lastTick) {
    const i = (s.props || []).findIndex(x => x.id === propId);
    if (i < 0) return 0;
    const got = sellPrice(s.props[i]);
    s.cash += got;
    s.props.splice(i, 1);
    E.note(s, now, { k: 'unprop', id: propId, got });
    E.deal(s, `Sold ${model(propId).name}`, got);
    return got;
  }
  const value = s => (s.props || []).reduce((a, x) => a + marketValue(x), 0);

  /* ---------- Plugging into the game clock ---------- */
  E.registerPortfolio({
    id: 'realestate',
    incomePerHr: (s, t) => totalRent(s),
    // The next improvement to finish (Infinity = nothing running).
    nextEvent: (s, t) => (s.props || []).reduce((a, x) => (x.work && x.work.endsAt > t ? Math.min(a, x.work.endsAt) : a), Infinity),
    applyEvents(s, t, report) {
      for (const x of s.props || []) {
        if (x.work && x.work.endsAt <= t) {
          const u = up(x.id, x.work.id);
          x.ups.push(u.id);
          x.work = null;
          report.events.push({ icon: u.icon, text: `${model(x.id).name}: ${u.name.toLowerCase()} done` });
        }
      }
    },
    value,
    earned: (s, amount) => { s.rentEarned = (s.rentEarned || 0) + amount; },
    shift(s, back) {
      for (const x of s.props || []) {
        x.at = back(x.at);
        if (x.work) x.work.endsAt = back(x.work.endsAt);
      }
    },
  });

  return {
    cat, catOf, model, all, up, owned, find,
    baseRent, upRent, rent, totalRent,
    canBuy, buy, upCost, upTime, upBlocker, startUp, todo, rushCost, rush,
    marketValue, sellPrice, sell, value,
  };
})();

if (typeof module !== 'undefined') module.exports = RealEstate;
