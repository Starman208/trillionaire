/* =====================================================================
   hq.js — RULES FOR YOUR HEADQUARTERS
   ---------------------------------------------------------------------
   One building in a real city. What you can add:
     departments  5 levels each, one job at a time. Legal makes tax bills
                  smaller, Research makes new timers shorter and the Press
                  office makes phone call offers bigger.
     lobby        shows up to 3 of your items
     blocks       10 storeys each, twice the price of the last, no limit.
                  They do nothing but look tall.
   What you spend counts toward your net worth, but you can't sell it.

   Saved in s.hq (null = not built yet):
     city, at, paid     where, since when, everything spent
     levels             { legal, research, press }: 0…5
     work               { dept, endsAt } or null
     lobby, show        bought? and the items on show (their `n`)
     blocks             how many

   It plugs into the game clock like an investment that pays nothing, so
   a level that finishes while you're away counts from that moment.
   Numbers are in js/data/legacy.js.
   ===================================================================== */

const HQ = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.hq, HOUR = E.HOUR;

  const city = id => K.cities.find(x => x.id === id);
  const dept = id => K.depts.find(x => x.id === id);
  const level = (s, id) => (s && s.hq ? s.hq.levels[id] || 0 : 0);
  // How much a department helps now: 0.06 = 6%.
  const effect = (s, id) => level(s, id) * dept(id).step;

  // Every purchase goes through here.
  function pay(s, cost, what) {
    if (s.cash < cost) return false;
    s.cash -= cost;
    if (s.hq) s.hq.paid += cost;
    E.deal(s, what, cost);
    return true;
  }

  function open(s, cityId, now) {
    if (s.hq || !city(cityId) || !pay(s, K.price, 'Headquarters')) return false;
    s.hq = { city: cityId, at: now, paid: K.price, levels: { legal: 0, research: 0, press: 0 }, work: null, lobby: false, show: [], blocks: 0 };
    E.note(s, now, { k: 'hq', what: 'open', city: cityId });
    return true;
  }
  const moveCost = s => s.hq.paid * K.moveCost;
  function move(s, cityId, now) {
    if (!s.hq || !city(cityId) || cityId === s.hq.city || !pay(s, moveCost(s), 'Moving the headquarters')) return false;
    s.hq.city = cityId;
    E.note(s, now, { k: 'hq', what: 'move', city: cityId });
    return true;
  }

  /* ---------- Departments ---------- */

  const nextLevel = (s, id) => K.levels[level(s, id)] || null;   // { price, hours } or null at the top
  function blocker(s, id) {
    if (!s.hq || !dept(id)) return 'none';
    if (!nextLevel(s, id)) return 'max';
    if (s.hq.work) return 'busy';
    return s.cash < nextLevel(s, id).price ? 'cash' : '';
  }
  function build(s, id, now) {
    if (blocker(s, id)) return false;
    const x = nextLevel(s, id);
    pay(s, x.price, `${dept(id).name} department`);
    s.hq.work = { dept: id, endsAt: now + x.hours * HOUR };
    return true;
  }
  // "Finish now" with Stars: the same price as a company's big steps.
  const rushCost = (s, t) => (s.hq && s.hq.work ? E.rushCost(s.hq.work.endsAt - t, s, 'big') : 0);
  function rush(s, t) {
    const cost = rushCost(s, t);
    if (!cost || s.hq.work.endsAt <= t || s.stars < cost) return 0;
    s.stars -= cost;
    s.starsSpent += cost;
    s.hq.work.endsAt = t;                    // the next tick finishes it
    return cost;
  }

  /* ---------- Lobby and tower ---------- */

  function buyLobby(s) {
    if (!s.hq || s.hq.lobby || !pay(s, K.lobby.price, 'Trophy lobby')) return false;
    s.hq.lobby = true;
    return true;
  }
  // The items on show that you still own.
  const onShow = s => (s.hq ? s.hq.show.map(n => s.items.find(x => x.n === n)).filter(Boolean) : []);
  // Puts an item on show, or takes it away.
  function toggle(s, n) {
    if (!s.hq || !s.hq.lobby) return false;
    const now = onShow(s).map(x => x.n);
    if (now.includes(n)) s.hq.show = now.filter(x => x !== n);
    else if (now.length < K.lobby.places && s.items.some(x => x.n === n)) s.hq.show = [...now, n];
    else return false;
    return true;
  }

  const blockPrice = s => K.block.price * Math.pow(K.block.growth, s.hq.blocks);
  function addBlock(s) {
    if (!s.hq || !pay(s, blockPrice(s), '10 more storeys')) return false;
    s.hq.blocks++;
    return true;
  }
  const height = s => (s.hq ? s.hq.blocks * K.block.metres : 0);
  // The tallest thing you've passed, and the next one up (either may be null).
  const compare = s => ({
    passed: K.heights.filter(x => x.m < height(s)).pop() || null,
    next: K.heights.find(x => x.m >= height(s)) || null,
  });

  const value = s => (s.hq ? s.hq.paid : 0);

  E.registerPortfolio({
    id: 'hq',
    incomePerHr: () => 0,
    nextEvent: (s, t) => (s.hq && s.hq.work && s.hq.work.endsAt > t ? s.hq.work.endsAt : Infinity),
    applyEvents(s, t, report) {
      const w = s.hq && s.hq.work;
      if (!w || w.endsAt > t) return;
      s.hq.work = null;
      const n = ++s.hq.levels[w.dept], d = dept(w.dept);
      if (n === K.levels.length) E.note(s, w.endsAt, { k: 'hq', what: w.dept });
      report.events.push({ icon: d.icon, text: `${d.name} department: level ${n} is ready` });
    },
    value,
    earned() {},
    shift(s, back) {
      if (!s.hq) return;
      s.hq.at = back(s.hq.at);
      if (s.hq.work) s.hq.work.endsAt = back(s.hq.work.endsAt);
    },
  });
  // What the rest of the rules ask: see E.taxPerk, E.quick and js/calls.js.
  E.registerOffice({ tax: s => 1 - effect(s, 'legal'), time: s => 1 - effect(s, 'research'), calls: s => 1 + effect(s, 'press') });

  return { city, dept, level, effect, open, moveCost, move, nextLevel, blocker, build, rushCost, rush, buyLobby, onShow, toggle, blockPrice, addBlock, height, compare, value };
})();

if (typeof module !== 'undefined') module.exports = HQ;
