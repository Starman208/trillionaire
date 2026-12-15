/* =====================================================================
   biz/ridehail.js — RULES FOR THE RIDE-HAILING APP (a merged company)
   ---------------------------------------------------------------------
   The app earns a steady base income, plus a SHARE of the taxi market
   in every city you launch in. A made-up rival (Zoomi) has the rest.

     - Launch cities one at a time. You start with 20% of the market.
     - Every 12 hours each city shows a news clue about what the rival
       is doing. Answer with a promo: discounts, driver bonuses or ads.
     - A promo runs 8 hours, then your share goes up: a lot if it was
       the right answer, a little if it wasn't (never down).
     - After a promo your share holds for 8 hours, then slips 1 point
       an hour until the next promo. It never drops below 20%, or below
       50% in a city where you have once reached the 80% maximum.
   Numbers, cities and clues are in data.js → ridehail.

   Shares are whole percentage points (20 = 20%). The company stores:
     seed     makes its clues different from another app's clues
     launch   { id, until } the city being launched, or null
     cities   [{ id, share, holdUntil, promo, won }]
                share      the share when it was last set (see shareOf)
                holdUntil  when it starts to slip
                promo      { kind, gain, endsAt } or null
                won        true once 80% was reached
     promos, promoSpent    totals for the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const R = E.D.ridehail, HOUR = E.HOUR;

  const city = id => R.cities.find(x => x.id === id);
  const find = (c, id) => c.cities.find(x => x.id === id);
  const floorOf = x => (x.won ? R.wonFloor : R.startShare);

  // Whole points lost since the share started slipping.
  const slipped = (x, t) => (x.promo ? 0 : Math.max(0, Math.floor((t - x.holdUntil) / HOUR)) * R.slipPerHour);
  // Your share of a city right now, in points.
  const shareOf = (x, t) => Math.max(floorOf(x), x.share - slipped(x, t));
  const cityIncome = (x, t) => city(x.id).market * shareOf(x, t) / 100;

  // What's happening: 'promo', 'hold', 'slip' or 'floor' (can't go lower).
  function phase(x, t) {
    if (x.promo) return 'promo';
    if (shareOf(x, t) <= floorOf(x)) return 'floor';
    return t < x.holdUntil ? 'hold' : 'slip';
  }

  /* ---------- The rival's news clue ---------- */

  // Which 12-hour block we're in, counted from when the app was opened
  // (so developer fast-forward brings new clues too).
  const block = (c, t) => Math.floor((t - c.createdAt) / (R.clueHours * HOUR));
  const nextClueAt = (c, t) => c.createdAt + (block(c, t) + 1) * R.clueHours * HOUR;

  // Mixes the seed, city and block into one number that looks random but
  // is always the same for the same save, so clues needn't be saved.
  function mix(...nums) {
    let h = 2166136261;
    for (const n of nums) {
      h = Math.imul(h ^ n, 16777619);
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h ^= h >>> 13;
    }
    return h >>> 0;
  }
  // { kind: the promo that answers it, text: what the news says }
  function clue(c, cityId, t) {
    const list = R.clues, i = R.cities.findIndex(x => x.id === cityId);
    return list[mix(c.seed, i + 1, block(c, t) + 1) % list.length];
  }

  /* ---------- Launching cities ---------- */

  const launchCost = id => city(id).market * R.launchHours;
  function launchBlocker(s, c, id) {
    if (!city(id) || find(c, id)) return 'done';
    if (c.launch) return 'busy';              // one launch at a time
    if (s.cash < launchCost(id)) return 'cash';
    return '';
  }
  function launch(s, c, id, now) {
    if (launchBlocker(s, c, id)) return false;
    s.cash -= launchCost(id);
    c.invested += launchCost(id);
    c.launch = { id, until: now + city(id).hours * HOUR };
    return true;
  }

  /* ---------- Promos ---------- */

  const promoCost = id => city(id).market * R.promoCostHours;
  function promoBlocker(s, c, id) {
    const x = find(c, id);
    if (!x) return 'none';
    if (x.promo) return 'busy';
    if (s.cash < promoCost(id)) return 'cash';
    return '';
  }
  // Returns the promo ({ right: true/false, gain … }) or null.
  function promote(s, c, id, kind, now) {
    if (promoBlocker(s, c, id) || !R.promos.some(p => p.id === kind)) return null;
    const x = find(c, id), right = clue(c, id, now).kind === kind;
    x.share = shareOf(x, now);                // freeze today's share while it runs
    x.promo = { kind, gain: right ? R.gainRight : R.gainWrong, endsAt: now + R.promoHours * HOUR };
    s.cash -= promoCost(id);
    c.promos++;
    c.promoSpent += promoCost(id);
    return { ...x.promo, right };
  }

  E.register('ridehail', {
    create: () => ({
      price: E.type('ridehail').from,
      baseName: 'Ride-hailing app',
      fields: { seed: Math.floor(Math.random() * 1e9), launch: null, cities: [], promos: 0, promoSpent: 0 },
    }),
    incomePerHr: (c, t) => R.base + c.cities.reduce((a, x) => a + cityIncome(x, t), 0),
    nextEvent(c, t) {
      let n = c.launch && c.launch.until > t ? c.launch.until : Infinity;
      for (const x of c.cities) {
        if (x.promo) { if (x.promo.endsAt > t) n = Math.min(n, x.promo.endsAt); continue; }
        // Each point lost changes the income, so it is an event of its own.
        if (phase(x, t) === 'floor') continue;
        const k = Math.max(0, Math.floor((t - x.holdUntil) / HOUR));
        n = Math.min(n, x.holdUntil + (k + 1) * HOUR);
      }
      return n;
    },
    applyEvents(c, t, report) {
      if (c.launch && c.launch.until <= t) {
        const id = c.launch.id;
        c.cities.push({ id, share: R.startShare, holdUntil: t + R.holdHours * HOUR, promo: null, won: false });
        c.launch = null;
        report.events.push({ uid: c.uid, icon: 'phone', text: `${c.name} is live in ${city(id).name}`, sub: `${R.startShare}% of the market to start` });
      }
      for (const x of c.cities) {
        if (!x.promo || x.promo.endsAt > t) continue;
        x.share = Math.min(R.maxShare, x.share + x.promo.gain);
        x.promo = null;
        x.holdUntil = t + R.holdHours * HOUR;
        if (x.share >= R.maxShare) x.won = true;
        report.events.push({ uid: c.uid, icon: 'phone', text: `${city(x.id).name}: promo over, you have ${x.share}%` });
      }
    },
    value: c => c.invested,
    timers(c) {
      const out = [];
      if (c.launch) out.push({ key: 'launch', label: `Launch in ${city(c.launch.id).name}`, endsAt: c.launch.until, set: t => { c.launch.until = t; } });
      for (const x of c.cities) {
        if (x.promo) out.push({ key: 'promo-' + x.id, label: `Promo in ${city(x.id).name}`, endsAt: x.promo.endsAt, set: t => { x.promo.endsAt = t; } });
      }
      return out;
    },
    shift(c, back) {
      if (c.launch) c.launch.until = back(c.launch.until);
      for (const x of c.cities) {
        x.holdUntil = back(x.holdUntil);
        if (x.promo) x.promo.endsAt = back(x.promo.endsAt);
      }
    },

    // Extra helpers the screens use:
    city, find, shareOf, cityIncome, phase, clue, nextClueAt,
    launchCost, launchBlocker, launch, promoCost, promoBlocker, promote,
  });
})();
