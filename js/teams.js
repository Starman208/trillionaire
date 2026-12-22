/* =====================================================================
   teams.js — RULES FOR ROBOT TEAMS
   ---------------------------------------------------------------------
   A Robot maker can put robots to work in your other companies. Each
   team makes that company earn 2% more, with at most 5 teams in one
   company and 20 in total. A team wears out after 14 days. Numbers:
   data/robots.js → team. The Robot maker itself is in biz/robots.js.

   The company they work in stores  bots [endsAt, …]  one per team. A
   worn-out team stays in the list (doing nothing) until you replace it
   or clear it away, so you can see it needs replacing. The list goes when
   the company does (closed or merged).

   The bonus counts like a boost: Economy.boostFor asks pct() below.
   ===================================================================== */

const Teams = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.robots.team, HOUR = E.HOUR, LIFE = K.days * 24 * HOUR;

  const list = c => c.bots || [];
  const active = (c, t) => list(c).filter(x => x > t).length;
  const worn = (c, t) => list(c).length - active(c, t);
  const total = (s, t) => s.companies.reduce((a, c) => a + active(c, t), 0);
  const wornIn = (s, t) => s.companies.filter(c => worn(c, t) > 0);
  const pct = (c, t) => (c.bots ? active(c, t) * K.pct : 0);
  // Every company of yours robots can work in (not the ones that build them).
  const places = s => s.companies.filter(c => c.type !== 'robots');

  // Why can't another team start here? '' = it can (if there are robots).
  function blocker(s, to, t) {
    if (!to || to.type === 'robots') return 'type';
    if (active(to, t) >= K.perCompany) return 'max';
    return total(s, t) >= K.total ? 'total' : '';
  }
  // A new team takes the place of a worn-out one, if there is one.
  function add(s, to, t) {
    if (blocker(s, to, t)) return false;
    const old = list(to).findIndex(x => x <= t);
    if (!to.bots) to.bots = [];
    if (old >= 0) to.bots.splice(old, 1);
    to.bots.push(t + LIFE);
    return true;
  }
  // Clears away the worn-out teams (you don't want new ones here).
  function clear(c, t) {
    if (!worn(c, t)) return false;
    c.bots = list(c).filter(x => x > t);
    return true;
  }
  // The moment the next team wears out: income changes then.
  const nextEvent = (s, t) => Math.min(Infinity, ...s.companies.flatMap(list).filter(x => x > t));

  E.registerTeams({ pct, nextEvent });
  E.registerExtra({ shift(s, back) { for (const c of s.companies) if (c.bots) c.bots = c.bots.map(back); } });

  return { list, active, worn, total, wornIn, pct, places, blocker, add, clear, nextEvent };
})();

if (typeof module !== 'undefined') module.exports = Teams;
