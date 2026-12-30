/* =====================================================================
   systems/research.js — RULES FOR RESEARCH AND DEVELOPMENT
   ---------------------------------------------------------------------
   Seven sectors with six steps each, and a branch for the whole group.
   A step costs cash and time, needs the steps before it, and then helps
   every company in that sector for good. One lab at first, three at most.

   Saved in s.research:
     done   { 'retail:start': time finished, 'group:lab2': … }
     jobs   [{ id, endsAt }]
   ===================================================================== */
const Research = (() => {
  const E = Economy, K = E.D.research, HOUR = E.HOUR;

  // 'retail:lean' → everything about that step: { id, sector, name, price, hours, needs, text … }
  const all = {};
  for (const sec in K.sectors) K.steps.forEach((x, i) => {
    const id = `${sec}:${x.id}`;
    all[id] = { ...x, id, step: x.id, sector: sec, name: K.sectors[sec].names[i], price: K.sectors[sec].base * x.times, needs: x.needs.map(n => `${sec}:${n}`) };
  });
  K.group.forEach((x, i) => { all['group:' + x.id] = { ...x, id: 'group:' + x.id, step: x.id, sector: 'group', needs: i ? ['group:' + K.group[i - 1].id] : [] }; });
  const node = id => all[id];
  const ofSector = sec => Object.values(all).filter(x => x.sector === sec);

  const has = (s, id) => !!(s && s.research && s.research.done[id]);
  const knows = (s, type, step) => { const sec = Sectors.of(type); return !!sec && has(s, `${sec}:${step}`); };
  const job = (s, id) => s.research.jobs.find(x => x.id === id) || null;
  const labs = s => 1 + (has(s, 'group:lab2') ? 1 : 0) + (has(s, 'group:lab3') ? 1 : 0);
  const freeLabs = s => labs(s) - s.research.jobs.length;
  const hours = (s, x) => E.quick(s, x.hours) * (has(s, 'group:campus') ? K.faster : 1) * (typeof Reputation !== 'undefined' ? Reputation.time(s) : 1);

  // Why can't this step start? '' = it can.
  function blocker(s, id) {
    const x = node(id);
    if (!x) return 'none';
    if (has(s, id)) return 'done';
    if (job(s, id)) return 'busy';
    if (!x.needs.every(n => has(s, n))) return 'needs';
    if (freeLabs(s) <= 0) return 'labs';
    return s.cash < x.price ? 'cash' : '';
  }
  function start(s, id, t) {
    if (blocker(s, id)) return false;
    const x = node(id);
    s.cash -= x.price;
    E.book(s, 'research', x.price);
    E.deal(s, `Research: ${x.name}`, x.price);
    s.research.jobs.push({ id, endsAt: t + hours(s, x) * HOUR });
    return true;
  }
  const rushCost = (s, id, t) => { const j = job(s, id); return j && j.endsAt > t ? E.rushCost(j.endsAt - t, s, 'big') : 0; };
  function rush(s, id, t) {
    const cost = rushCost(s, id, t);
    if (!cost || s.stars < cost) return false;
    s.stars -= cost;
    s.starsSpent += cost;
    job(s, id).endsAt = t;                   // the next tick finishes it
    return true;
  }

  /* ---------- What it does ---------- */
  function income(s, c) {
    let m = has(s, 'group:minds') ? 1 + K.minds : 1;
    const sec = Sectors.of(c.type);
    if (!sec || !s.research) return m;
    let plus = 0;
    for (const x of K.steps) {
      if (!s.research.done[`${sec}:${x.id}`]) continue;
      if (x.income) plus += x.income;
      if (x.costs) m *= Chains.mult(x.costs, c.type);
    }
    return m * (1 + plus);
  }
  const upgrades = (s, c) => (knows(s, c.type, 'build') ? 1 - K.steps.find(x => x.id === 'build').upgrades : 1);

  function apply(s, t, report) {
    const over = s.research.jobs.filter(x => x.endsAt <= t);
    if (!over.length) return;
    s.research.jobs = s.research.jobs.filter(x => x.endsAt > t);
    for (const j of over) {
      const x = node(j.id);
      s.research.done[j.id] = j.endsAt;
      E.note(s, j.endsAt, { k: 'tech', id: j.id });
      report.events.push({ icon: 'atom', text: `Research finished: ${x.name}`, sub: x.text });
      if (x.upgrades) for (const c of s.companies) E.setUp(s, c);
    }
  }

  // The cheapest step you could start now that helps a company you own.
  function next(s) {
    const own = new Set(s.companies.map(c => Sectors.of(c.type)));
    return Object.values(all).filter(x => (x.sector === 'group' ? s.companies.length > 2 : own.has(x.sector)) && !blocker(s, x.id)).sort((a, b) => a.price - b.price)[0] || null;
  }

  E.registerSystem({
    steady: income,
    upgrades,
    nextEvent: s => s.research.jobs.reduce((a, x) => Math.min(a, x.endsAt), Infinity),
    apply,
    todo(s) {
      const x = freeLabs(s) > 0 ? next(s) : null;
      return x && x.price <= s.cash * K.todoAt ? [{ kind: 'tech', to: x.id }] : [];
    },
  });
  E.registerExtra({
    shift(s, back) {
      for (const x of s.research.jobs) x.endsAt = back(x.endsAt);
      for (const id in s.research.done) s.research.done[id] = back(s.research.done[id]);
    },
  });

  return { node, ofSector, has, knows, job, labs, freeLabs, hours, blocker, start, rushCost, rush, income, next };
})();
if (typeof module !== 'undefined') module.exports = Research;
