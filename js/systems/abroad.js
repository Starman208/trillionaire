/* =====================================================================
   systems/abroad.js — RULES FOR OTHER COUNTRIES
   ---------------------------------------------------------------------
   You take one sector you are in to another country and grow it there in
   five steps. No slot and no tax at home, but the country has its own:
     tax        a fixed part of what you make there
     tariff     on goods made at home; changes with every trade deal
                (every 6 days), and gone once you build a plant there
     currency   goes up and down; what you make is worth more or less
   Money can come home by itself every moment, or wait there in its own
   currency until you like the rate.
   Rates and tariffs aren't saved: they are worked out from s.sharesSeed
   and the date, and only change at midnight (UTC), so income is steady
   in between.

   Saved in s.abroad:
     auto   true = money comes home by itself
     list   [{ id, sector, level, plant, invested, pot, earned, work: { kind, endsAt } }]
            level = steps finished; pot = waiting there, in dollars at the
            normal rate
   ===================================================================== */
const Abroad = (() => {
  const E = Economy, K = E.D.abroad, HOUR = E.HOUR, DAY = 24 * HOUR;
  const country = id => K.countries.find(x => x.id === id);
  const index = id => K.countries.findIndex(x => x.id === id);
  const at = (s, id) => s.abroad.list.find(x => x.id === id) || null;
  const dayOf = t => Math.floor(t / DAY);

  /* ---------- Currency and tariffs ---------- */
  // 1 = normal, 1.1 = its money is worth 10% more. A smooth line through a
  // fixed "random" point every few days.
  function rate(s, id, t) {
    const x = dayOf(t) / K.wave, i = Math.floor(x), f = x - i, point = n => E.mix(s.sharesSeed || 0, 5000 + index(id), n) * 2 - 1;
    const soft = (1 - Math.cos(f * Math.PI)) / 2;
    return 1 + country(id).swing * (point(i) * (1 - soft) + point(i + 1) * soft);
  }
  function tariff(s, id, t) {
    const x = country(id), deal = E.mix(s.sharesSeed || 0, 6000 + index(id), Math.floor((dayOf(t) + index(id)) / K.deals.days));
    return Math.max(0, Math.round((x.tariff + K.deals.from + (K.deals.to - K.deals.from) * deal) * 100) / 100);
  }
  // Days until the next trade deal.
  const dealIn = (id, t) => (Math.floor((dayOf(t) + index(id)) / K.deals.days) + 1) * K.deals.days - index(id) - t / DAY;

  /* ---------- What it earns ---------- */
  const isGoods = sector => K.goods.includes(sector);
  const pays = (s, id, sector, plant, t) => (isGoods(sector) && !plant ? tariff(s, id, t) : 0);
  const sumTimes = level => K.steps.slice(0, level).reduce((a, x) => a + x.times, 0);
  // Per hour at the normal rate, for a country with `level` steps.
  function net(s, id, sector, level, plant, t) {
    const x = country(id);
    return x.price * sumTimes(level) / x.pay * (x.best.includes(sector) ? K.best : 1) * (isGoods(sector) ? 1 : K.services) * (1 - x.tax) * (1 - pays(s, id, sector, plant, t));
  }
  const parPerHr = (s, x, t) => net(s, x.id, x.sector, x.level, x.plant, t);
  const perHr = (s, x, t) => parPerHr(s, x, t) * rate(s, x.id, t);       // in dollars today
  const total = (s, t) => s.abroad.list.reduce((a, x) => a + perHr(s, x, t), 0);

  /* ---------- Opening and growing ---------- */
  const nextStep = x => K.steps[x.level] || null;
  const stepPrice = x => { const n = nextStep(x); return n ? country(x.id).price * n.times : 0; };
  const plantPrice = id => country(id).price * sumTimes(K.steps.length) * K.plant.part;
  const sectors = s => Sectors.list.filter(x => Sectors.mine(s, x.id).length);

  function pay(s, x, cost, what) {
    s.cash -= cost;
    x.invested += cost;
    E.deal(s, `${country(x.id).name}: ${what}`, cost);
  }
  function open(s, id, sector, t) {
    const c = country(id);
    if (!c || at(s, id) || s.cash < c.price || !Sectors.mine(s, sector).length) return null;
    const x = { id, sector, level: 0, plant: false, invested: 0, pot: 0, earned: 0, work: { kind: 'step', endsAt: t + E.quick(s, K.steps[0].hours) * HOUR } };
    s.abroad.list.push(x);
    pay(s, x, c.price, K.steps[0].name.toLowerCase());
    E.note(s, t, { k: 'country', id, sector });
    return x;
  }
  function grow(s, id, t) {
    const x = at(s, id), n = x && nextStep(x);
    if (!n || x.work || s.cash < stepPrice(x)) return false;
    pay(s, x, stepPrice(x), n.name.toLowerCase());
    x.work = { kind: 'step', endsAt: t + E.quick(s, n.hours) * HOUR };
    return true;
  }
  function build(s, id, t) {
    const x = at(s, id);
    if (!x || x.plant || x.work || !x.level || !isGoods(x.sector) || s.cash < plantPrice(id)) return false;
    pay(s, x, plantPrice(id), 'a plant');
    x.work = { kind: 'plant', endsAt: t + E.quick(s, K.plant.hours) * HOUR };
    return true;
  }
  const rushCost = (s, id, t) => { const x = at(s, id); return x && x.work && x.work.endsAt > t ? E.rushCost(x.work.endsAt - t, s, 'big') : 0; };
  function rush(s, id, t) {
    const cost = rushCost(s, id, t);
    if (!cost || s.stars < cost) return false;
    s.stars -= cost;
    s.starsSpent += cost;
    at(s, id).work.endsAt = t;               // the next tick finishes it
    return true;
  }
  // Brings the money that is waiting home, at today's rate. Returns how much.
  function bring(s, id, t) {
    const x = at(s, id), got = x ? x.pot * rate(s, id, t) : 0;
    if (!got) return 0;
    x.pot = 0;
    x.earned += got;
    s.cash += got;
    E.book(s, 'abroad', got);
    return got;
  }
  function setAuto(s, on, t) {
    s.abroad.auto = on;
    if (on) for (const x of s.abroad.list) bring(s, x.id, t);
  }
  const leaveValue = (s, id, t) => { const x = at(s, id); return x ? x.invested * K.back + x.pot * rate(s, id, t) : 0; };
  function leave(s, id, t) {
    const x = at(s, id);
    if (!x) return false;
    bring(s, id, t);
    s.cash += x.invested * K.back;
    s.abroad.list = s.abroad.list.filter(y => y !== x);
    return true;
  }

  /* ---------- Plugging into the game clock ---------- */
  const ME = {
    id: 'abroad', report: 'abroad',
    incomePerHr: (s, t) => (s.abroad.auto ? total(s, t) : 0),
    // Income changes at midnight, so the clock stops there.
    nextEvent: (s, t) => (s.abroad.list.length ? Math.min((dayOf(t) + 1) * DAY, ...s.abroad.list.map(x => (x.work ? x.work.endsAt : Infinity))) : Infinity),
    applyEvents(s, t, report) {
      for (const x of s.abroad.list) {
        if (!x.work || x.work.endsAt > t) continue;
        const c = country(x.id), plant = x.work.kind === 'plant';
        x.work = null;
        if (plant) x.plant = true; else x.level++;
        report.events.push({ icon: 'globe', text: plant ? `Your plant in ${c.name} is ready` : `${c.name}: ${K.steps[x.level - 1].name.toLowerCase()}`, sub: plant ? 'No more tariff' : 'It earns more now' });
      }
    },
    value: (s, t) => s.abroad.list.reduce((a, x) => a + x.invested + x.pot * rate(s, x.id, t), 0),
    earned(s, amount) { E.book(s, 'abroad', amount); },
    shift(s, back) { for (const x of s.abroad.list) if (x.work) x.work.endsAt = back(x.work.endsAt); },
  };
  E.registerPortfolio(ME);
  E.registerExtra({
    // Keep count per country, and fill the pots when money stays there.
    stretch(s, t0, t1) {
      const hours = (t1 - t0) / HOUR, m = E.portMult(ME, s, t0);
      for (const x of s.abroad.list) {
        if (!s.abroad.auto) x.pot += parPerHr(s, x, t0) * m * hours;
        else x.earned += perHr(s, x, t0) * m * hours;
      }
    },
  });
  // A currency is well above normal while money is waiting: a good moment.
  const goodNow = (s, t) => s.abroad.list.filter(x => x.pot > 0 && country(x.id).swing && rate(s, x.id, t) - 1 >= country(x.id).swing * K.goodRate);
  E.registerSystem({ todo: (s, t) => { const x = goodNow(s, t).sort((a, b) => b.pot - a.pot)[0]; return x ? [{ kind: 'rate', to: x.id }] : []; } });

  return { country, at, rate, tariff, dealIn, isGoods, pays, net, perHr, total, nextStep, stepPrice, plantPrice, sectors, open, grow, build, rushCost, rush, bring, setAuto, leaveValue, leave };
})();
if (typeof module !== 'undefined') module.exports = Abroad;
