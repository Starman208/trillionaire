/* =====================================================================
   biz/mergers.js — RULES FOR MERGERS
   ---------------------------------------------------------------------
   A merger takes some of your companies, USES THEM UP, and opens one
   exclusive company in their place (Clothing brand, Food giant, Ride-hailing app,
   Car maker, Space agency, Payments company, Resort group, AI lab, Delivery giant, Robot maker, Holding company). The list of mergers and what each needs is in
   data.js → mergers.

   For each requirement we look through your companies for the one that
   comes closest to meeting it. One company can only count for one
   requirement. When every requirement is met and you can pay the fee
   (plus any tax the merged companies still owe), merge() removes them
   and opens the new company. Its value starts at the fee plus the value
   of what was merged, so your fortune doesn't drop when you merge.

   LEVEL SKIP: a `level` requirement (shops and factories) can be paid
   for instead of waited for. The price is data.js → mergerSkip (5) ×
   the upgrades the building is still missing, so every normal upgrade
   makes it cheaper. You still need to own the building, and it is still
   used up. Skip money is gone for good: it is not part of the new
   company's value.
   SUPER MERGERS (batch 42, `super: true`) use up two fully built merged
   companies (requirement kind `built`). What they make never merges again.

   Most functions below take `skips`: a list of the requirement numbers
   (0 = the first one) the player chose to skip. Leave it out for none.
   The choice lives on the screen only; nothing about it is saved.
   ===================================================================== */

const Mergers = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D;

  const byId = id => D.mergers.find(m => m.id === id);

  // How far one company is toward one requirement: { have, need, frac }
  function measure(req, c, t) {
    const M = E.mechanics;
    if (req.kind === 'level') {
      if (c.type !== req.type || c.variant !== req.variant) return null;
      return { have: c.level, need: req.level };
    }
    if (req.kind === 'trucks') {
      if (c.type !== req.type) return null;
      const long = M.fleet.activeCount(c, t, 'long'), city = M.fleet.activeCount(c, t, 'city');
      // Only trucks up to the number needed count toward the bar.
      return { have: Math.min(long, req.long) + Math.min(city, req.city), need: req.long + req.city, long, city };
    }
    if (req.kind === 'cars') {
      if (c.type !== req.type) return null;
      return { have: M.fleet.activeCount(c, t), need: req.count };
    }
    if (req.kind === 'sold') {
      if (c.type !== req.type) return null;
      return { have: c.sold, need: req.count };
    }
    if (req.kind === 'earned') {
      if (c.type !== req.type) return null;
      return { have: c.earned, need: req.amount };
    }
    if (req.kind === 'grid') {
      if (c.type !== req.type) return null;
      return { have: M.power.gridOf(c), need: req.amount };
    }
    if (req.kind === 'node') {                // research steps done
      if (c.type !== req.type) return null;
      return { have: c.node, need: req.step };
    }
    if (req.kind === 'fields') {              // a farm's number of fields
      if (c.type !== req.type) return null;
      return { have: c.fields.length, need: req.count };
    }
    if (req.kind === 'doctors') {
      if (c.type !== req.type) return null;
      return { have: c.doctors, need: req.count };
    }
    if (req.kind === 'channels') {
      if (c.type !== req.type) return null;
      return { have: c.channels.length, need: req.count };
    }
    if (req.kind === 'plots') {
      if (c.type !== req.type) return null;
      return { have: c.plots, need: req.count };
    }
    if (req.kind === 'branches') {
      if (c.type !== req.type) return null;
      return { have: c.open, need: req.count };
    }
    if (req.kind === 'cities') {              // joined by a railway
      if (c.type !== req.type) return null;
      return { have: M.railway.joined(c).length, need: req.count };
    }
    if (req.kind === 'built') {               // fully built, by the same rule as expansions
      if (c.type !== req.type) return null;
      const steps = Expansion.needs(c), sum = f => steps.reduce((a, x) => a + f(x), 0);
      return { have: sum(x => Math.min(x.have, x.need)), need: sum(x => x.need), steps };
    }
    if (req.kind === 'flights') {
      if (c.type !== req.type) return null;
      return { have: c.flights.length, need: req.count };
    }
    if (req.kind === 'vault') {
      if (c.type !== req.type) return null;
      return { have: M.bank.vaultNow(c, t), need: req.amount };
    }
    return null;
  }

  // What it costs to skip the levels company c is missing for `req`.
  function skipPrice(req, c) {
    const L = E.mechanics.leveled;
    return D.mergerSkip * L.upgradesCost(L.variant(c), c.level, req.level);
  }

  /* Progress of every requirement of merger m:
     [{ req, have, need, frac, uid (the company that counts),
        ok       really met,
        skipCost price to skip it (0 = can't be skipped, or no need to),
        skipped  the player chose to skip it,
        done     met or skipped }] */
  function progress(s, m, t, skips = []) {
    const taken = new Set();
    return m.needs.map((req, i) => {
      if (req.kind === 'shares') {              // checked, never used up
        const have = E.portfolioValue(s, 'shares', t);
        return { req, have, need: req.amount, frac: Math.min(1, have / req.amount), ok: have >= req.amount, done: have >= req.amount, skipCost: 0, skipped: false, uid: 0 };
      }
      if (req.kind === 'hotel') {               // checked, never used up
        const ok = (s.props || []).some(x => D.realEstate.cats.find(k => k.id === 'hotel').list.some(h => h.id === x.id));
        return { req, have: ok ? 1 : 0, need: 1, frac: ok ? 1 : 0, ok, done: ok, skipCost: 0, skipped: false, uid: 0 };
      }
      let best = null;
      for (const c of s.companies) {
        if (taken.has(c.uid)) continue;
        const x = measure(req, c, t);
        if (!x) continue;
        x.frac = Math.min(1, x.have / x.need);
        x.ok = req.kind === 'trucks' ? x.long >= req.long && x.city >= req.city : x.have >= x.need;
        // Several taxi fleets (or banks, airlines…) big enough? Use up the smallest one.
        const smaller = ['cars', 'vault', 'doctors', 'flights', 'earned', 'branches', 'cities'].includes(req.kind) && best && best.ok && x.ok && x.have < best.have;
        // Two fully built ones? Use the one that has expanded: those steps move along.
        const expanded = req.kind === 'built' && best && best.ok && x.ok && c.expand && !E.byUid(s, best.uid).expand;
        if (!best || x.frac > best.frac || (x.ok && !best.ok) || smaller || expanded) best = { ...x, uid: c.uid };
      }
      if (!best) return { req, have: 0, need: 1, frac: 0, ok: false, done: false, skipCost: 0, skipped: false, uid: 0 };
      const skipCost = req.kind === 'level' && !best.ok ? skipPrice(req, E.byUid(s, best.uid)) : 0;
      const skipped = skipCost > 0 && skips.includes(i);
      const done = best.ok || skipped;
      if (done) taken.add(best.uid);
      return { req, ...best, skipCost, skipped, done };
    });
  }

  // The companies a merger would use up (only when every need is met).
  const inputs = (s, m, t, skips) => progress(s, m, t, skips).filter(p => p.uid).map(p => E.byUid(s, p.uid));
  const ready = (s, m, t, skips) => progress(s, m, t, skips).every(p => p.done);
  // Price of the level skips chosen.
  const skipTotal = (s, m, t, skips) => progress(s, m, t, skips).reduce((a, p) => a + (p.skipped ? p.skipCost : 0), 0);
  // The opening fee (a director can make it cheaper).
  const fee = (s, m) => Math.round(m.fee * E.board(s, 'fees'));
  // Fee + level skips + unpaid tax of the companies used up.
  const cost = (s, m, t, skips) => fee(s, m) + skipTotal(s, m, t, skips) + inputs(s, m, t, skips).reduce((a, c) => a + c.taxDebt, 0);

  // Why you can't merge yet ('' = you can).
  function blocker(s, m, t, skips) {
    if (!ready(s, m, t, skips)) return 'needs';
    if (s.cash < cost(s, m, t, skips)) return 'cash';
    return '';
  }

  function merge(s, id, now, skips) {
    const m = byId(id);
    if (!m || blocker(s, m, now, skips)) return null;
    const used = inputs(s, m, now, skips);
    s.cash -= skipTotal(s, m, now, skips);    // spent for good, not added to `worth`
    // Settle their tax first (this also pays out any sale money held back).
    for (const c of used) if (c.taxDebt > 0) E.payTax(s, c.uid, now);
    // Their expansions wait for the next company of that type (js/expansion.js).
    // A super merger takes them along instead: never both, or they'd pay twice.
    const steps = m.super ? used.map(c => [c.type, Expansion.take(c)]) : [];
    if (!m.super && typeof Expansion !== 'undefined') for (const c of used) Expansion.keep(s, c);
    const worth = used.reduce((a, c) => a + E.value(c, now), 0);
    s.companies = s.companies.filter(c => !used.includes(c));
    // Computers round big sums by tiny fractions of a cent. If that leaves
    // you a hair under the fee, call it exact, so opening can't be refused.
    // startCompany takes the full fee, so what you save is put in first.
    const less = m.fee - fee(s, m);
    s.cash = Math.max(s.cash + less, m.fee);
    const c = E.startCompany(s, m.type, null, now, true);
    if (!c) return null;                      // can't happen: blocker checked the cash
    c.invested += worth - less;
    for (const [type, x] of steps) Expansion.move(c, type, x);
    c.mergedFrom = used.map(x => x.name);
    s.mergersDone = (s.mergersDone || 0) + 1;
    E.givePerk(s, m.type, now);               // yours for good (data.js → perks)
    E.note(s, now, { k: 'merge', name: c.name, type: c.type, from: c.mergedFrom });
    E.deal(s, `Created ${c.name}`, m.fee - less);
    return c;
  }

  return { byId, measure, progress, inputs, ready, skipTotal, fee, cost, blocker, merge };
})();

if (typeof module !== 'undefined') module.exports = Mergers;
