/* =====================================================================
   systems/sectors.js — SMALL HELPERS THE BIG SYSTEMS SHARE
   (which sector a business is in, what it sells, a price in "hours of
   income", and the sector list for the screens). Numbers: data/sectors.js
   ===================================================================== */
const Sectors = (() => {
  const E = Economy, K = E.D.sectors;
  const byId = id => K.list.find(x => x.id === id);
  const of = type => K.of[type] || null;                       // null = the Holding company
  const costShare = type => K.costs[type] ?? 0.5;
  // Your companies in one sector.
  const mine = (s, id) => s.companies.filter(c => of(c.type) === id);
  // The kinds of business you own, as a set. Asked for very often, so the
  // last answer is kept until a company comes or goes.
  let key = '', types = new Set(), from = null;
  function owned(s) {
    const k = s.companies.length + ':' + s.nextUid;
    if (k !== key || s.companies !== from) { key = k; from = s.companies; types = new Set(s.companies.map(c => c.type)); }
    return types;
  }
  // Your steady income per hour: no boosts, like the weekly race. The
  // price of advertising, lobbying… is a number of hours of this.
  const pace = (s, t) => Math.max(1000, Rival.pace(s, t));
  // Two tidy digits: 12,345,678 → 12,000,000
  function tidy(x) {
    if (!(x > 0)) return 0;
    const unit = Math.pow(10, Math.floor(Math.log10(x)) - 1);
    return Math.round(x / unit) * unit;
  }
  return { list: K.list, byId, of, costShare, mine, owned, pace, tidy };
})();
if (typeof module !== 'undefined') module.exports = Sectors;
