/* =====================================================================
   biz/restaurant.js — RULES FOR THE RESTAURANT CHAIN
   ---------------------------------------------------------------------
   Choose up to 6 of 18 dishes; every branch cooks the same menu.
     - Popular dishes bring more guests (an empty place on the menu
       counts as a dish nobody wants).
     - Slow dishes keep the kitchen busy. When it can't keep up, guests
       leave without eating.
     - Every guest pays the same, so cheap ingredients leave more profit.
   Tastes change at midnight (your phone's clock). Numbers are in
   data/restaurant.js.

   The company stores:
     seed    makes its tastes different from other chains
     menu    ids of the dishes on the menu
     open    how many branches are open
     until   when the next branch opens (0 = not building)
     told    "your menu is out of fashion" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.restaurant, HOUR = E.HOUR;

  const dish = id => K.dishes.find(d => d.id === id);

  /* ---------- Tastes ---------- */

  // A whole number for the calendar day, the same all day long.
  const dayOf = t => { const d = new Date(t); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
  function nextDay(t) { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); }
  // How far a dish is from its usual popularity today: -20 … +20.
  const trend = (c, d, t) => Math.round((E.mix(c.seed, dayOf(t), K.dishes.indexOf(d)) * 2 - 1) * K.taste);
  const popularity = (c, d, t) => Math.max(5, Math.min(100, d.pop + trend(c, d, t)));

  /* ---------- What a menu earns ---------- */

  /* list = [{ d, pop }]. Guests pick a dish by popularity, so a loved
     dish is cooked more often. Everything is per possible guest:
       come    share of them that wants to eat here
       load    how busy the kitchen is (above 1 = it can't keep up)
       served  share that gets a meal
       cost    average ingredients per meal
       profit  what is left, on average, per possible guest */
  function rate(list) {
    let pop = 0, mins = 0, cost = 0;
    for (const x of list) { pop += x.pop; mins += x.pop * x.d.mins; cost += x.pop * x.d.cost; }
    if (!pop) return { come: 0, load: 0, served: 0, cost: 0, profit: 0 };
    mins /= pop; cost /= pop;
    const come = pop / K.menuSize / 100, load = come * mins / K.kitchen;
    const served = come / Math.max(1, load);
    return { come, load, served, cost, profit: served * (K.bill - cost) };
  }
  const listOf = (c, menu, t) => menu.map(dish).filter(Boolean).map(d => ({ d, pop: popularity(c, d, t) }));
  const menuRate = (c, t) => rate(listOf(c, c.menu, t));

  /* The best menu of the day: simply tries all 18,564 menus of 6 dishes.
     That takes a moment, so the answer is remembered until the day (or
     the company) changes. */
  const known = new Map();
  function best(c, t) {
    const key = c.seed + ':' + dayOf(t);
    if (known.has(key)) return known.get(key);
    const all = listOf(c, K.dishes.map(d => d.id), t), n = all.length;
    let top = -1, pick = null;
    // Adds dishes one by one, keeping running totals.
    const add = (from, chosen, pop, mins, cost) => {
      if (chosen.length === K.menuSize) {
        const come = pop / K.menuSize / 100, load = come * (mins / pop) / K.kitchen;
        const profit = come / Math.max(1, load) * (K.bill - cost / pop);
        if (profit > top) { top = profit; pick = chosen.slice(); }
        return;
      }
      for (let i = from; i <= n - (K.menuSize - chosen.length); i++) {
        const x = all[i];
        chosen.push(x.d.id);
        add(i + 1, chosen, pop + x.pop, mins + x.pop * x.d.mins, cost + x.pop * x.d.cost);
        chosen.pop();
      }
    };
    add(0, [], 0, 0, 0);
    if (known.size > 100) known.clear();
    const out = { menu: pick, profit: top };
    known.set(key, out);
    return out;
  }
  // How good your menu is today: 1 = the best there is.
  const quality = (c, t) => menuRate(c, t).profit / best(c, t).profit;

  // Put a dish on the menu, or take it off. Returns 'on', 'off' or 'full'.
  function toggle(s, c, id, now) {
    if (!dish(id)) return false;
    c.told = false;
    if (c.menu.includes(id)) { c.menu = c.menu.filter(x => x !== id); return 'off'; }
    if (c.menu.length >= K.menuSize) return 'full';
    c.menu.push(id);
    E.did(s, 'menu', 1, now);
    return 'on';
  }
  // The manager writes the best menu. False when it is on the wall already.
  function setBest(c, t) {
    if (quality(c, t) >= 1 - 1e-9) return false;
    c.menu = best(c, t).menu.slice();
    c.told = false;
    return true;
  }

  /* ---------- Branches ---------- */

  const guests = c => K.branches.slice(0, c.open).reduce((a, b) => a + b.guests, 0);
  const income = (c, t) => guests(c) * menuRate(c, t).profit;
  const nextBranch = c => E.upOf(c, K.branches[c.open]);
  function branchBlocker(s, c) {
    if (!nextBranch(c)) return 'max';
    if (c.until) return 'busy';
    return s.cash < nextBranch(c).price ? 'cash' : '';
  }
  function openBranch(s, c, now) {
    if (branchBlocker(s, c)) return false;
    const b = nextBranch(c);
    s.cash -= b.price;
    c.invested += b.price;
    c.until = now + E.quick(s, b.hours) * HOUR;
    E.did(s, 'branch', 1, now);
    return true;
  }

  E.register('restaurant', {
    create: () => ({
      price: K.price, baseName: 'Restaurant chain',
      fields: { seed: Math.floor(Math.random() * 1e9), menu: K.firstMenu.slice(), open: 1, until: 0, told: false },
    }),
    incomePerHr: income,
    nextEvent: (c, t) => Math.min(nextDay(t), c.until > t ? c.until : Infinity),
    applyEvents(c, t, report, earn, s) {
      if (c.until && c.until <= t) {
        const b = nextBranch(c);
        c.open++;
        c.until = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: 'utensils', text: `${c.name}: ${b.name} is open`, sub: `Branch ${c.open} of ${K.branches.length}` });
        E.note(s, t, { k: 'branch', name: c.name, place: b.name, n: c.open });
      }
      if (!c.told && quality(c, t) < K.todoAt) {
        c.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'utensils', text: `${c.name}: tastes have changed`, sub: 'Another menu would earn more' });
      }
    },
    value: c => c.invested,
    timers: c => (c.until ? [{ key: 'branch', label: `${nextBranch(c).name} branch`, rate: 'part', endsAt: c.until, set: t => { c.until = t; } }] : []),
    shift(c, back) { c.until = back(c.until); },

    // Extra helpers the screens, managers and goals use:
    dish, nextDay, trend, popularity, rate, menuRate, best, quality, toggle, setBest, guests, nextBranch, branchBlocker, openBranch,
  });
})();
