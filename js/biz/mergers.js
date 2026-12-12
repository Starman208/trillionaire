/* =====================================================================
   biz/mergers.js — RULES FOR MERGERS
   ---------------------------------------------------------------------
   A merger takes some of your companies, USES THEM UP, and opens one
   exclusive company in their place (Clothing brand, Space agency,
   Holding company). The list of mergers and what each needs is in
   data.js → mergers.

   For each requirement we look through your companies for the one that
   comes closest to meeting it. One company can only count for one
   requirement. When every requirement is met and you can pay the fee
   (plus any tax the merged companies still owe), merge() removes them
   and opens the new company. Its value starts at the fee plus the value
   of what was merged, so your fortune doesn't drop when you merge.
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
    if (req.kind === 'earned') {
      if (c.type !== req.type) return null;
      return { have: c.earned, need: req.amount };
    }
    if (req.kind === 'vault') {
      if (c.type !== req.type) return null;
      return { have: M.bank.vaultNow(c, t), need: req.amount };
    }
    return null;
  }

  /* Progress of every requirement of merger m:
     [{ req, have, need, frac, ok, uid (the company that counts) }] */
  function progress(s, m, t) {
    const taken = new Set();
    return m.needs.map(req => {
      if (req.kind === 'networth') {
        const have = E.netWorth(s, t);
        return { req, have, need: req.amount, frac: Math.min(1, have / req.amount), ok: have >= req.amount, uid: 0 };
      }
      let best = null;
      for (const c of s.companies) {
        if (taken.has(c.uid)) continue;
        const x = measure(req, c, t);
        if (!x) continue;
        x.frac = Math.min(1, x.have / x.need);
        x.ok = req.kind === 'trucks' ? x.long >= req.long && x.city >= req.city : x.have >= x.need;
        if (!best || x.frac > best.frac || (x.ok && !best.ok)) best = { ...x, uid: c.uid };
      }
      if (best && best.ok) taken.add(best.uid);
      return best ? { req, ...best } : { req, have: 0, need: 1, frac: 0, ok: false, uid: 0 };
    });
  }

  // The companies a merger would use up (only when every need is met).
  const inputs = (s, m, t) => progress(s, m, t).filter(p => p.uid).map(p => E.byUid(s, p.uid));
  const ready = (s, m, t) => progress(s, m, t).every(p => p.ok);
  // Fee + unpaid tax of the companies used up.
  const cost = (s, m, t) => m.fee + inputs(s, m, t).reduce((a, c) => a + c.taxDebt, 0);

  // Why you can't merge yet ('' = you can).
  function blocker(s, m, t) {
    if (!ready(s, m, t)) return 'needs';
    if (s.cash < cost(s, m, t)) return 'cash';
    return '';
  }

  function merge(s, id, now) {
    const m = byId(id);
    if (!m || blocker(s, m, now)) return null;
    const used = inputs(s, m, now);
    // Settle their tax first (this also pays out any sale money held back).
    for (const c of used) if (c.taxDebt > 0) E.payTax(s, c.uid, now);
    const worth = used.reduce((a, c) => a + E.value(c, now), 0);
    s.companies = s.companies.filter(c => !used.includes(c));
    const c = E.startCompany(s, m.type, null, now);
    if (!c) return null;                      // can't happen: blocker checked the cash
    c.invested += worth;
    c.mergedFrom = used.map(x => x.name);
    s.mergersDone = (s.mergersDone || 0) + 1;
    return c;
  }

  return { byId, measure, progress, inputs, ready, cost, blocker, merge };
})();

if (typeof module !== 'undefined') module.exports = Mergers;
