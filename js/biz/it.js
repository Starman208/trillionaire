/* =====================================================================
   biz/it.js — RULES FOR THE IT COMPANY
   ---------------------------------------------------------------------
   Interview & hire staff → the game puts the right team on a project →
   paid when it's done. Wages are paid every hour (see costPerHr).
   Numbers are in data.js → it.

   The company stores:
     staff:  [{ id, r, s, w, p }]   r = role (index into roles), s = skill,
                                    w = wage per hour, p = id of the
                                    project they work on (0 = free)
     jobs:   [{ id, proj, startAt, doneAt, pausedAt, staff: [ids], pay }]
     seats, deskUntil, deskAdd   desks, and a desk expansion in progress
     devPref: 'fast' (seniors first) or 'cheap' (juniors first)
     pins:   favourite projects, shown first
     recent: [{ id, proj, staff: [{ id, r, s }] }]  finished projects and
             who worked on them, newest first (for "Repeat")
     strike: when staff stopped because you ran out of cash (0 = working)
     (The executives are not here: they belong to the player, s.execs.)
     seed:   for the random skill/wage of new hires (see dealership.js)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const D = E.D, T = D.it, HOUR = E.HOUR, MIN = 60e3;

  // Random numbers stored in the save.
  function rnd(c) {
    let t = c.seed = (c.seed + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const role = id => T.roles.find(r => r.id === id);
  const roleOf = person => T.roles[person.r];
  const project = id => T.projects.find(p => p.id === id);

  /* ---------- What a new hire looks like ----------
     q decides the skill; the wage mostly follows q, plus some luck. */
  const skillAt = (r, q) => Math.round(r.skill[0] + (r.skill[1] - r.skill[0]) * q);
  const wageAt = (r, q, u) => {
    const luck = Math.max(0, Math.min(1, q + (u - 0.5) * 0.5));
    return Math.round((r.wage[0] + (r.wage[1] - r.wage[0]) * luck) / 10) * 10;
  };
  const newPerson = (c, r) => { const q = rnd(c), u = rnd(c); return { s: skillAt(r, q), w: wageAt(r, q, u) }; };

  // Chance that a random applicant has skill ≥ minS and wage ≤ maxW.
  // Worked out on a 100×100 grid of (q, luck) values: exact enough.
  function chance(roleId, minS, maxW) {
    const r = role(roleId), N = 100;
    let ok = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const q = (i + 0.5) / N, u = (j + 0.5) / N;
      if (skillAt(r, q) >= minS && wageAt(r, q, u) <= maxW) ok++;
    }
    return ok / (N * N);
  }

  /* ---------- Staff ---------- */
  const freeSeats = c => c.seats - c.staff.length;
  const wagesPerHr = c => c.staff.reduce((a, x) => a + x.w, 0);
  const isIdle = x => !x.p;
  const add = (c, r, p) => c.staff.push({ id: c.nextId++, r: T.roles.indexOf(r), s: p.s, w: p.w, p: 0 });

  // Normal hiring: n interviews, each brings in one random person.
  const interviewCost = (roleId, n) => role(roleId).interview * n;
  function interview(s, c, roleId, n) {
    n = Math.min(Math.floor(n), freeSeats(c));
    if (n < 1 || s.cash < interviewCost(roleId, n)) return 0;
    s.cash -= interviewCost(roleId, n);
    c.hiringSpent = (c.hiringSpent || 0) + interviewCost(roleId, n);
    const r = role(roleId);
    for (let k = 0; k < n; k++) add(c, r, newPerson(c, r));
    return n;
  }

  // Advanced hiring: only people with skill ≥ minS and wage ≤ maxW.
  // The rarer such people are, the more each hire costs.
  function advancedCost(roleId, minS, maxW, n) {
    const p = chance(roleId, minS, maxW);
    if (p < T.advancedMinChance) return Infinity;
    return Math.round(role(roleId).interview * T.advancedFactor / Math.sqrt(p) / 100) * 100 * n;
  }
  function advancedHire(s, c, roleId, minS, maxW, n) {
    n = Math.min(Math.floor(n), freeSeats(c));
    const cost = advancedCost(roleId, minS, maxW, n);
    if (n < 1 || cost === Infinity || s.cash < cost) return 0;
    s.cash -= cost;
    c.hiringSpent = (c.hiringSpent || 0) + cost;
    const r = role(roleId);
    // Keep meeting applicants until n of them qualify.
    for (let hired = 0, tries = 0; hired < n && tries < 1e6; tries++) {
      const p = newPerson(c, r);
      if (p.s >= minS && p.w <= maxW) { add(c, r, p); hired++; }
    }
    return n;
  }

  function fire(c, id) {
    const i = c.staff.findIndex(x => x.id === id);
    if (i < 0 || !isIdle(c.staff[i])) return false;
    c.staff.splice(i, 1);
    return true;
  }
  // Bulk firing: everyone idle of a role with skill below x
  // (mode 'skill') or wage above x (mode 'wage').
  const matches = (c, roleId, mode, x) => {
    const ri = T.roles.indexOf(role(roleId));
    return c.staff.filter(p => p.r === ri && isIdle(p) && (mode === 'skill' ? p.s < x : p.w > x));
  };
  function fireWhere(c, roleId, mode, x) {
    const out = matches(c, roleId, mode, x);
    const ids = new Set(out.map(p => p.id));
    c.staff = c.staff.filter(p => !ids.has(p.id));
    return out.length;
  }

  // Staff in one area (dev / design / lead / test).
  const inArea = (c, area) => c.staff.filter(x => roleOf(x).area === area);
  const freeIn = (c, area) => inArea(c, area).filter(isIdle);
  const skillSum = list => list.reduce((a, x) => a + x.s, 0);

  /* ---------- Executives (data/execs.js) ----------
     s.execs = { cto: rank, coo: rank }. They work for every IT company. */
  const execRank = (s, id) => (s && s.execs && s.execs[id]) || 0;
  const exec = id => D.execs.find(x => x.id === id);
  const execSpeed = (s, id) => { const n = execRank(s, id); return n ? exec(id).ranks[n - 1].speed : 1; };
  const nextRank = (s, id) => exec(id).ranks[execRank(s, id)] || null;     // null = top rank
  function hireExec(s, id) {
    const x = nextRank(s, id);
    if (!x || s.cash < x.price) return false;
    s.cash -= x.price;
    s.execs[id] = execRank(s, id) + 1;
    return true;
  }
  // How long work really takes if it starts now. Projects: only the CTO
  // helps. Desks: the COO, the headquarters and the board (E.quick).
  const realHours = (s, hours) => hours / execSpeed(s, 'cto');
  const deskMinutes = (s, p) => E.quick(s, p.minutes) / execSpeed(s, 'coo');

  /* ---------- Desks (office), one expansion at a time ---------- */
  const packs = c => T.seatPacks.map(p => E.upOf(c, p));
  const canExpand = (s, c, i) => !!T.seatPacks[i] && !c.deskUntil && s.cash >= packs(c)[i].price && E.packFits(T.seatPacks[i], c.seats, T.seatsMax);
  function expand(s, c, i, now) {
    if (!canExpand(s, c, i)) return false;
    const p = packs(c)[i];
    s.cash -= p.price;
    c.invested += p.price;
    c.deskAdd = p.add;
    c.deskUntil = now + deskMinutes(s, p) * MIN;
    return true;
  }

  /* ---------- Picking a team ----------
     Goal: reach the skill needed while wasting as little as possible.
     Rule of thumb, repeated until the need is met:
       - if someone alone covers what's still missing, take the LEAST
         skilled such person (need 10, have 11 and 12 → take 11);
       - otherwise take the most skilled person and keep going.
     For developers, `devPref` decides which kind goes first: seniors
     (fastest) or juniors (cheapest per skill point). */
  function pickFrom(pool, need) {
    pool = pool.slice();
    const out = [];
    let left = need;
    while (left > 0 && pool.length) {
      const enough = pool.filter(x => x.s >= left);
      const pick = enough.length ? enough.reduce((a, b) => (b.s < a.s ? b : a))
                                 : pool.reduce((a, b) => (b.s > a.s ? b : a));
      out.push(pick);
      left -= pick.s;
      pool.splice(pool.indexOf(pick), 1);
    }
    return { out, left };
  }
  const DEV_ORDER = { fast: ['senior', 'middle', 'junior'], cheap: ['junior', 'middle', 'senior'] };

  // `base` = people already chosen (used by Repeat): the game then only
  // looks for whatever skill is still missing. `avoid` = ids to leave alone.
  function team(c, projId, base = [], avoid = new Set()) {
    const pr = project(projId), chosen = base.slice(), short = {};
    const has = area => skillSum(base.filter(x => roleOf(x).area === area));
    const spare = x => isIdle(x) && !base.includes(x) && !avoid.has(x.id);
    // Developers: go through the kinds in order of preference.
    let left = pr.need.dev - has('dev');
    for (const rid of DEV_ORDER[c.devPref || 'fast']) {
      if (left <= 0) break;
      const ri = T.roles.indexOf(role(rid));
      const pool = c.staff.filter(x => x.r === ri && spare(x));
      if (skillSum(pool) <= left) { chosen.push(...pool); left -= skillSum(pool); }
      else { const p = pickFrom(pool, left); chosen.push(...p.out); left = p.left; }
    }
    if (left > 0) short.dev = left;
    const devs = chosen.filter(x => roleOf(x).area === 'dev');
    // Designers and testers.
    for (const area of ['design', 'test']) {
      if (!pr.need[area]) continue;
      const p = pickFrom(inArea(c, area).filter(spare), pr.need[area] - has(area));
      chosen.push(...p.out);
      if (p.left > 0) short[area] = p.left;
    }
    // One team lead: the least skilled one who is good enough.
    if (!base.some(x => roleOf(x).area === 'lead' && x.s >= pr.need.lead)) {
      const lead = inArea(c, 'lead').filter(x => spare(x) && x.s >= pr.need.lead).sort((a, b) => a.s - b.s)[0];
      if (lead) chosen.push(lead); else short.lead = pr.need.lead;
    }
    return {
      ok: Object.keys(short).length === 0, short,
      ids: chosen.map(x => x.id), people: chosen.length,
      added: chosen.slice(base.length),
      hours: hoursFor(pr, devs),
      wages: chosen.reduce((a, x) => a + x.w, 0),
    };
  }
  // Time = hours ÷ the developers' average speed (weighted by skill).
  function hoursFor(pr, devs) {
    const sk = skillSum(devs);
    if (!pr.need.dev || !sk) return pr.hours;
    const speed = devs.reduce((a, x) => a + x.s * (roleOf(x).speed || 1), 0) / sk;
    return pr.hours / speed;
  }

  function start(s, c, projId, now) {
    if (c.strike) return false;
    return startTeam(c, projId, team(c, projId), now, s);
  }
  // Put a chosen team to work. s = the save (the CTO makes it faster).
  function startTeam(c, projId, tm, now, s) {
    if (c.strike || !tm.ok) return false;
    const id = c.nextId++, ids = new Set(tm.ids);
    c.staff.forEach(x => { if (ids.has(x.id)) x.p = id; });
    c.jobs.push({ id, proj: projId, startAt: now, doneAt: now + realHours(s, tm.hours) * HOUR, pausedAt: 0,
                  staff: tm.ids, pay: project(projId).pay });
    return true;
  }
  // Several copies of the same project at once.
  function startMany(s, c, projId, n, now) {
    let k = 0;
    while (k < n && start(s, c, projId, now)) k++;
    return k;
  }
  // How many copies your free staff could do right now (tried on a copy).
  function maxStarts(c, projId, cap = 200) {
    const copy = JSON.parse(JSON.stringify(c));
    copy.strike = 0;
    return startMany({}, copy, projId, cap, 0);
  }

  /* ---------- Hire the whole team, and start ----------
     For each team: free staff first, then hire exactly what is missing.
     planTeams() does it on a COPY with endless money and desks, so the
     screen can show the price. New people come from c.seed (stored dice),
     so the real thing hires the very same people for the same price. */
  const priceOf = {};                       // remembered: working out the chance is slow
  function hirePrice(r, minS) {
    const key = r.id + minS;
    return priceOf[key] || (priceOf[key] = minS <= r.skill[0] ? r.interview : advancedCost(r.id, minS, r.wage[1], 1));
  }
  // Hires what `short` (from team()) says is missing. Gives back the cost.
  function fillGaps(c, projId, short) {
    const terms = D.teamTerms[c.devPref || 'fast'];
    let cost = 0;
    const hire = (r, minS) => {
      let p = newPerson(c, r);
      while (p.s < minS) p = newPerson(c, r);
      add(c, r, p);
      cost += hirePrice(r, minS);
      return p.s;
    };
    for (const area in short) {
      if (area === 'lead') { hire(role('lead'), project(projId).need.lead); continue; }
      const w = terms[area];
      for (let left = short[area]; left > 0;) left -= hire(role(w.role), w.minSkill);
    }
    return cost;
  }
  // What n teams would cost. With `fit`, it stops at the most teams your
  // desks and cash allow (at least 1, so there is a price to show).
  function planTeams(s, c, projId, n, fit) {
    const copy = JSON.parse(JSON.stringify(c)), before = c.staff.length;
    copy.strike = 0;
    const out = { n: 0, cost: 0, people: 0, hours: 0, roles: {} };
    while (out.n < n) {
      const cost = fillGaps(copy, projId, team(copy, projId).short);
      const people = copy.staff.length - before;
      if (fit && out.n && (people > freeSeats(c) || out.cost + cost > s.cash)) break;
      const tm = team(copy, projId);
      startTeam(copy, projId, tm, 0, s);
      out.n++; out.cost += cost; out.people = people; out.hours = Math.max(out.hours, realHours(s, tm.hours));
      out.roles = {};
      copy.staff.slice(before).forEach(x => { const id = T.roles[x.r].id; out.roles[id] = (out.roles[id] || 0) + 1; });
    }
    out.desks = Math.max(0, out.people - freeSeats(c));     // desks you are short of
    out.ok = !c.strike && !out.desks && s.cash >= out.cost;
    return out;
  }
  function hireTeams(s, c, projId, n, now) {
    const plan = planTeams(s, c, projId, n);
    if (n < 1 || !plan.ok) return null;
    for (let k = 0; k < n; k++) {
      const cost = fillGaps(c, projId, team(c, projId).short);
      s.cash -= cost;
      c.hiringSpent = (c.hiringSpent || 0) + cost;
      start(s, c, projId, now);
    }
    return plan;
  }

  /* ---------- Repeating a finished project ----------
     Each finished project remembers its team. Repeat puts the same
     people back on the same project. */
  const RECENT_MAX = 10;

  // Remember a finished job (called just before its team is set free).
  function remember(c, j) {
    const ids = new Set(j.staff);
    const entry = { id: j.id, proj: j.proj, staff: c.staff.filter(x => ids.has(x.id)).map(x => ({ id: x.id, r: x.r, s: x.s })) };
    // The same team on the same project again replaces the older entry.
    const same = e => e.proj === j.proj && e.staff.length === ids.size && e.staff.every(x => ids.has(x.id));
    c.recent = [entry, ...(c.recent || []).filter(e => !same(e))];
  }
  // Keep the list short: the newest few, plus older ones whose people
  // haven't been on anything newer (so "Repeat all" can restart them all).
  function tidyRecent(c) {
    const seen = new Set();
    c.recent = c.recent.filter((e, i) => {
      const fresh = e.staff.every(x => !seen.has(x.id));
      e.staff.forEach(x => seen.add(x.id));
      return fresh || i < RECENT_MAX;
    });
  }
  // Projects you can repeat (hidden once the whole team has left).
  function recent(c) {
    const here = new Set(c.staff.map(x => x.id));
    return (c.recent || []).filter(e => e.staff.some(x => here.has(x.id)));
  }
  // What repeating one would look like.
  //   gone / busy = people from the old team who can't join
  //   exact       = the whole team is free
  //   team        = the team it would start with, gaps filled if possible
  function repeatPlan(c, entry) {
    const byId = new Map(c.staff.map(x => [x.id, x]));
    const gone = entry.staff.filter(x => !byId.has(x.id));
    const busy = entry.staff.filter(x => byId.has(x.id) && !isIdle(byId.get(x.id)));
    const base = entry.staff.map(x => byId.get(x.id)).filter(x => x && isIdle(x));
    // Stand-ins: first try people who aren't in another team that's ready
    // to repeat, so filling one gap doesn't open another.
    const others = new Set(repeatable(c).filter(e => e !== entry).flatMap(e => e.staff.map(x => x.id)));
    let tm = team(c, entry.proj, base, others);
    if (!tm.ok) tm = team(c, entry.proj, base);
    return { gone, busy, exact: !gone.length && !busy.length, team: tm };
  }
  function repeat(c, entryId, now, s) {
    const entry = (c.recent || []).find(e => e.id === entryId);
    if (!entry || !startTeam(c, entry.proj, repeatPlan(c, entry).team, now, s)) return false;
    c.recent = c.recent.filter(e => e !== entry);    // it comes back when delivered
    return true;
  }
  // Which ones "Repeat all" can start: newest first, full teams only, and
  // nobody on two projects at once.
  function repeatable(c) {
    if (c.strike) return [];
    const free = new Set(c.staff.filter(isIdle).map(x => x.id));
    return (c.recent || []).filter(e => {
      if (!e.staff.length || !e.staff.every(x => free.has(x.id))) return false;
      e.staff.forEach(x => free.delete(x.id));
      return true;
    });
  }
  const repeatAll = (c, now, s) => repeatable(c).filter(e => repeat(c, e.id, now, s)).length;

  function togglePin(c, projId) {
    c.pins = c.pins || [];
    c.pins = c.pins.includes(projId) ? c.pins.filter(x => x !== projId) : [...c.pins, projId];
  }
  const pending = c => c.jobs.reduce((a, j) => a + j.pay, 0);

  /* ---------- Out of cash ---------- */
  function stopWork(c, t) {
    if (c.strike) return;
    c.strike = t;
    c.jobs.forEach(j => { j.pausedAt = t; });
  }
  // You need at least one hour of wages in cash to get them back.
  const canResume = (s, c) => !!c.strike && s.cash >= wagesPerHr(c);
  function resume(s, c, t) {
    if (!canResume(s, c)) return false;
    c.jobs.forEach(j => { j.doneAt += t - j.pausedAt; j.startAt += t - j.pausedAt; j.pausedAt = 0; });
    c.strike = 0;
    return true;
  }

  E.register('it', {
    lumpTaxRate: T.lumpTaxRate,
    create: (typeId, variantId, now) => ({
      price: T.price,
      baseName: 'IT company',
      fields: { staff: [], jobs: [], seats: T.seatsStart, deskUntil: 0, deskAdd: 0, strike: 0,
                devPref: 'fast', pins: [], recent: [], nextId: 1, done: 0, paid: 0, seed: ((now || 7) * 31) | 0 },
    }),
    incomePerHr: () => 0,                  // paid per project, not per hour
    costPerHr: c => (c.strike ? 0 : wagesPerHr(c)),
    stopWork,
    nextEvent(c, t) {
      let next = c.deskUntil > t ? c.deskUntil : Infinity;
      if (c.strike) return next;
      for (const j of c.jobs) if (j.doneAt > t && j.doneAt < next) next = j.doneAt;
      return next;
    },
    applyEvents(c, t, report, earn) {
      if (c.deskUntil && c.deskUntil <= t) {
        c.seats += c.deskAdd;
        report.events.push({ job: 'big', uid: c.uid, icon: 'users', text: `${c.name}: +${c.deskAdd} desks ready`, sub: `${c.seats} desks` });
        c.deskUntil = 0; c.deskAdd = 0;
      }
      if (c.strike) return;
      const before = c.done;
      for (let i = c.jobs.length - 1; i >= 0; i--) {
        const j = c.jobs[i];
        if (j.doneAt > t) continue;
        c.jobs.splice(i, 1);
        remember(c, j);
        c.staff.forEach(x => { if (x.p === j.id) x.p = 0; });
        c.done++;
        c.paid += j.pay;
        earn(j.pay);
        report.events.push({ job: 'routine', uid: c.uid, icon: 'laptop', text: `${project(j.proj).name} delivered`, sub: 'Payment received' });
      }
      if (c.done > before) tidyRecent(c);
    },
    value: c => c.invested,
    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers(c) {
      const out = c.strike ? [] : c.jobs.map(j => ({ key: 'j' + j.id, label: project(j.proj).name, rate: 'small', endsAt: j.doneAt, set: t => { j.doneAt = t; } }));
      if (c.deskUntil) out.push({ key: 'desk', label: `+${c.deskAdd} desks`, rate: 'part', endsAt: c.deskUntil, set: t => { c.deskUntil = t; } });
      return out;
    },
    shift(c, back) {
      for (const j of c.jobs) { j.startAt = back(j.startAt); j.doneAt = back(j.doneAt); j.pausedAt = back(j.pausedAt); }
      c.strike = back(c.strike);
      c.deskUntil = back(c.deskUntil);
    },

    // Extra helpers the screens use:
    role, roleOf, project, chance, freeSeats, wagesPerHr, interviewCost, interview, advancedCost,
    advancedHire, fire, matches, fireWhere, inArea, freeIn, skillSum, packs, canExpand, expand, pickFrom,
    execRank, execSpeed, nextRank, hireExec, realHours, deskMinutes, planTeams, hireTeams,
    team, hoursFor, start, startMany, maxStarts, recent, repeatPlan, repeat, repeatable, repeatAll, togglePin, pending, canResume, resume,
  });
})();
