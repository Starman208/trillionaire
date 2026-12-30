/* =====================================================================
   systems/government.js — RULES FOR LICENCES AND LOBBYING
   ---------------------------------------------------------------------
   Licences: a Bank, Telecom or Airline can only be opened once you have
   its licence. You apply, pay a fee and wait; happy regulators are
   quicker, angry ones refuse. Companies you already had (or take over)
   bring their licence with them. Mergers never need one.

   Laws: every few days parliament plans to raise or lower the tax of one
   sector you are in. The vote is two days later. Lobbying moves the
   chance. A law that passes counts for 8 days.

   Saved in s.gov (null until the first look, so nothing is blocked before):
     have    { bank: time you got it, … }
     jobs    [{ type, endsAt }] applications
     next, n when the next proposal comes, and how many there were
     bill    the proposal now: { sector, up, at, effort }  (up = more tax)
     laws    [{ sector, up, to }] in force
     won, lost   votes that went your way, or not
   ===================================================================== */
const Government = (() => {
  const E = Economy, K = E.D.government, HOUR = E.HOUR, DAY = 24 * HOUR;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const trust = s => (Reputation.score(s, 'regulators') - 50) / 50;

  /* ---------- Licences ---------- */
  const licence = type => K.licences.find(x => x.type === type) || null;
  const a = type => { const n = E.type(type).name.toLowerCase(); return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };   // 'an airline'
  const needs = (s, type) => !!(s.gov && licence(type) && !s.gov.have[type]);
  const fee = type => licence(type).part * E.type(type).from;
  const hours = (s, type) => E.quick(s, licence(type).hours) * (1 - K.faster * trust(s));
  const job = (s, type) => (s.gov ? s.gov.jobs.find(x => x.type === type) : null) || null;
  function blocker(s, type) {
    if (!needs(s, type)) return 'have';
    if (job(s, type)) return 'busy';
    if (Reputation.score(s, 'regulators') < K.least) return 'trust';
    return s.cash < fee(type) ? 'cash' : '';
  }
  function apply4(s, type, t) {
    if (blocker(s, type)) return false;
    s.cash -= fee(type);
    E.book(s, 'licence', fee(type));
    E.deal(s, licence(type).name, fee(type));
    s.gov.jobs.push({ type, endsAt: t + hours(s, type) * HOUR });
    return true;
  }
  const rushCost = (s, type, t) => { const j = job(s, type); return j && j.endsAt > t ? E.rushCost(j.endsAt - t, s, 'big') : 0; };
  function rush(s, type, t) {
    const cost = rushCost(s, type, t);
    if (!cost || s.stars < cost) return false;
    s.stars -= cost;
    s.starsSpent += cost;
    job(s, type).endsAt = t;                 // the next tick finishes it
    return true;
  }
  // Companies you own always have theirs (from before, or taken over).
  function grant(s, t) {
    for (const c of s.companies) if (licence(c.type) && !s.gov.have[c.type]) {
      s.gov.have[c.type] = t;
      s.gov.jobs = s.gov.jobs.filter(x => x.type !== c.type);
    }
  }

  /* ---------- Laws ---------- */
  const lawName = x => K.laws[x.sector][x.up ? 0 : 1];
  const tax = (s, c) => {
    if (!s.gov || !s.gov.laws.length) return 1;
    const x = s.gov.laws.find(y => y.sector === Sectors.of(c.type));
    return x ? 1 + (x.up ? K.change : -K.change) : 1;
  };
  const sectorPace = (s, id, t) => Sectors.mine(s, id).reduce((a, c) => a + E.usualPerHr(c, t, s), 0);
  const effortCost = (s, i, t) => Sectors.tidy(Math.max(1000, sectorPace(s, s.gov.bill.sector, t)) * K.efforts[i].hours);
  // The chance that the vote goes your way (0.05 … 0.95).
  const chance = (s, effort) => clamp(K.chance + K.trust * trust(s) + (effort ? K.efforts.find(x => x.id === effort).shift : 0), 0.05, 0.95);
  // What this law would cost or save you in all: the tax it changes, for as long as it lasts.
  const stake = (s, t) => Sectors.mine(s, s.gov.bill.sector).reduce((a, c) => a + E.usualPerHr(c, t, s) * E.taxRate(E.usualPerHr(c, t)) * E.taxPerk(s, c), 0) * K.change * K.lawDays * 24;
  function lobby(s, i, t) {
    const b = s.gov.bill, x = K.efforts[i];
    if (!b || !x || b.effort) return false;
    const cost = effortCost(s, i, t);
    if (s.cash < cost) return false;
    s.cash -= cost;
    E.book(s, 'lobby', cost);
    b.effort = x.id;
    if (i === K.efforts.length - 1) Reputation.change(s, K.angry, t, 'customers');
    return true;
  }
  function propose(s, t, report) {
    const g = s.gov, n = ++g.n, dice = i => E.mix(s.sharesSeed || 0, 9000 + n, i);
    g.next = t + (K.every[0] + (K.every[1] - K.every[0]) * dice(1)) * DAY;
    if (g.bill || s.companies.length < K.minCompanies || t - s.createdAt < K.calmDays * DAY) return;
    const mine = Sectors.list.filter(x => sectorPace(s, x.id, t) > 0 && !g.laws.some(y => y.sector === x.id));
    if (!mine.length) return;
    g.bill = { sector: mine[Math.floor(dice(2) * mine.length)].id, up: dice(3) < 0.5, at: t + K.voteHours * HOUR, effort: 0 };
    report.events.push({ icon: 'building', text: `${lawName(g.bill)}: parliament votes in two days`, sub: `${g.bill.up ? 'More' : 'Less'} tax for ${Sectors.byId(g.bill.sector).name.toLowerCase()}` });
  }
  function vote(s, t, report) {
    const g = s.gov, b = g.bill, good = E.mix(s.sharesSeed || 0, 9000 + g.n, 4) < chance(s, b.effort), passed = b.up !== good;
    g.bill = null;
    if (good) g.won++; else g.lost++;
    if (passed) {
      g.laws.push({ sector: b.sector, up: b.up, to: t + K.lawDays * DAY });
      E.note(s, t, { k: 'law', sector: b.sector, up: b.up });
    }
    report.events.push({ icon: 'building', warn: !good, text: `${lawName(b)} ${passed ? 'passed' : 'was voted down'}`,
      sub: passed ? `${Math.round(K.change * 100)}% ${b.up ? 'more' : 'less'} tax for ${Sectors.byId(b.sector).name.toLowerCase()}, for ${K.lawDays} days` : 'Your tax stays the same' });
  }

  function apply(s, t, report) {
    const g = s.gov;
    if (!g) return;
    for (const j of g.jobs.filter(x => x.endsAt <= t)) {
      g.jobs = g.jobs.filter(x => x !== j);
      g.have[j.type] = j.endsAt;
      E.note(s, t, { k: 'licence', type: j.type });
      report.events.push({ icon: 'award', text: `You got the ${licence(j.type).name[0].toLowerCase()}${licence(j.type).name.slice(1)}`, sub: `You can open ${a(j.type)} now` });
    }
    g.laws = g.laws.filter(x => x.to > t);
    if (g.bill && g.bill.at <= t) vote(s, t, report);
    if (g.next <= t) propose(s, t, report);
  }

  E.registerSystem({
    tax,
    blocks: (s, type) => (needs(s, type) ? 'licence' : ''),
    nextEvent(s) {
      const g = s.gov;
      return g ? Math.min(g.next, g.bill ? g.bill.at : Infinity, ...g.jobs.map(x => x.endsAt), ...g.laws.map(x => x.to)) : Infinity;
    },
    apply,
    // Only when lobbying is likely to bring in more than it costs.
    todo(s, t) {
      const b = s.gov && s.gov.bill;
      return b && !b.effort && s.cash >= effortCost(s, 0, t) && stake(s, t) * K.efforts[0].shift > effortCost(s, 0, t) ? [{ kind: 'vote' }] : [];
    },
  });
  E.registerExtra({
    start(s, t) {
      if (!s.gov) s.gov = { have: {}, jobs: [], next: t + K.every[0] * DAY, n: 0, bill: null, laws: [], won: 0, lost: 0 };
      grant(s, t);
    },
    update: (s, t) => { if (s.gov) grant(s, t); },
    shift(s, back) {
      const g = s.gov;
      if (!g) return;
      g.next = back(g.next);
      if (g.bill) g.bill.at = back(g.bill.at);
      for (const x of g.jobs) x.endsAt = back(x.endsAt);
      for (const x of g.laws) x.to = back(x.to);
      for (const id in g.have) g.have[id] = back(g.have[id]);
    },
  });

  return { licence, a, needs, fee, hours, job, blocker, apply: apply4, rushCost, rush, lawName, tax, effortCost, chance, stake, lobby, propose, vote };
})();
if (typeof module !== 'undefined') module.exports = Government;
