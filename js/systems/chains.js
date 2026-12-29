/* =====================================================================
   systems/chains.js — RULES FOR SUPPLY CHAINS
   ---------------------------------------------------------------------
   Own two businesses that are neighbours in a chain and both get cheaper
   to run: the buyer saves 2% of its costs, the seller 1%. A chain without
   gaps saves everyone in it 2% more. It works by itself, for every company
   of that kind you own. Nothing is saved in the game: it follows from what
   you own right now.

   Lower costs mean more profit. A company with 60% costs that saves 5% of
   them keeps 0.6 × 5% = 3% of its sales more, on top of the 40% it had:
   that is 7.5% more income.
   ===================================================================== */
const Chains = (() => {
  const E = Economy, K = E.D.chains;

  // { type: part of its costs saved } for a set of business types.
  function savings(types) {
    const out = {}, seen = new Set(), add = (type, x) => { out[type] = (out[type] || 0) + x; };
    for (const ch of K.list) {
      const have = ch.steps.map(list => list.filter(x => types.has(x)));
      for (let i = 1; i < have.length; i++) {
        for (const a of have[i - 1]) for (const b of have[i]) {
          if (seen.has(a + b)) continue;           // the same pair can be in two chains: once is enough
          seen.add(a + b);
          add(a, K.seller);
          add(b, K.buyer);
        }
      }
      if (have.every(x => x.length)) for (const x of new Set(have.flat())) add(x, K.full);
    }
    for (const x in out) out[x] = Math.min(K.max, out[x]);
    return out;
  }
  // The same for what you own, worked out again only when that changes.
  let last = null, saved = {};
  function now(s) {
    const types = Sectors.owned(s);
    if (types !== last) { last = types; saved = savings(types); }
    return saved;
  }
  const mult = (cut, type) => { const k = Sectors.costShare(type); return 1 + cut * k / (1 - k); };
  const cut = (s, type) => now(s)[type] || 0;

  // What all chains together bring in per hour now.
  const gain = (s, t) => s.companies.reduce((a, c) => a + E.usualPerHr(c, t, s) * (1 - 1 / mult(cut(s, c.type), c.type)), 0);
  const full = (s, ch) => ch.steps.every(list => list.some(x => Sectors.owned(s).has(x)));

  // Which business you don't own would help the ones you have the most?
  function best(s, t) {
    const own = Sectors.owned(s), old = now(s);
    let top = null;
    for (const type of new Set(K.list.flatMap(x => x.steps.flat()))) {
      if (own.has(type)) continue;
      const next = savings(new Set([...own, type]));
      const more = s.companies.reduce((a, c) => a + E.usualPerHr(c, t, s) * (mult(next[c.type] || 0, c.type) / mult(old[c.type] || 0, c.type) - 1), 0);
      if (more > 0 && (!top || more > top.more)) top = { type, more };
    }
    return top;
  }

  E.registerSystem({ steady: (s, c) => mult(cut(s, c.type), c.type) });

  return { savings, cut, mult, gain, full, best };
})();
if (typeof module !== 'undefined') module.exports = Chains;
