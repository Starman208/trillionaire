/* =====================================================================
   biz/megastore.js — RULES FOR THE ONLINE MEGASTORE (a super merger)
   ---------------------------------------------------------------------
   Open departments; each one sells all day by itself. While it is off
   the front page, people put its products on their WISH LIST (full after
   24 hours). On the front page they buy what's on it: a full list means
   3 times the sales for those 8 hours, then it starts at empty again.
   Every page 2 departments are hot (lists sell 1.6 times as much) and 3
   are quiet (half). You plan this page and the next two.
   Nothing planned: the old page stays and sells as normal. Nothing is
   ever lost. Numbers are in data/megastore.js.

   The company stores:
     seed    makes its hot and quiet departments different from others'
     depts   [ids] that are open
     work    { id, until }   the department being built, or null
     slot    the number of the page that is on now (0, 1, 2… since it opened)
     page    [{ id, full }]  on the front page now. full = how full its wish
             list was when it came on; 0 = it just stayed: sells as normal
     since   { id: time }    when its wish list started filling
     plan    [[ids], [ids]]  the next page, and the one after that
     own     [ids] of departments whose products you make yourself (worked
             out again all the time, see makers() below)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.megastore, HOUR = E.HOUR, PAGE = K.pageHours * HOUR;

  const dept = id => K.depts.find(d => d.id === id);
  const isOpen = (c, id) => c.depts.includes(id);
  // Spots on the front page: more once you have more departments.
  const spots = c => K.spots.find(([from]) => c.depts.length >= from)[1];

  /* ---------- Pages ---------- */

  const slotAt = (c, t) => Math.floor((t - c.createdAt) / PAGE);
  const startOf = (c, slot) => c.createdAt + slot * PAGE;
  const nextPageAt = (c, t) => startOf(c, slotAt(c, t) + 1);

  // Hot and quiet for page number `slot`. Picked from all 10 departments, so
  // opening one never changes it. (E.mix: always the same for the same save.)
  function moods(c, slot) {
    const list = K.depts.map((d, i) => [E.mix(c.seed, i + 1, slot + 1), d.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return { hot: list.slice(0, K.hot), quiet: list.slice(K.hot, K.hot + K.quiet) };
  }
  const moodOf = (m, id) => (m.hot.includes(id) ? 'hot' : m.quiet.includes(id) ? 'quiet' : 'normal');

  // How full a wish list is at time `at`: 0…1. On the front page it's empty.
  const fullAt = (page, since, id, at) => (page.some(x => x.id === id) ? 0 : Math.max(0, Math.min(1, (at - since[id]) / (K.fillHours * HOUR))));
  const listOf = (c, id, t) => fullAt(c.page, c.since, id, t);

  /* What the front page looks like when `ids` come on at time `at`. Spots
     nobody planned keep what was there. Changes nothing: it returns the
     new page and wish lists, so looking ahead uses it too. */
  function turn(page, since, ids, room, at) {
    const fresh = ids.slice(0, room).map(id => ({ id, full: fullAt(page, since, id, at) }));
    const stay = page.filter(x => !ids.includes(x.id)).slice(0, room - fresh.length).map(x => ({ id: x.id, full: 0 }));
    const next = [...fresh, ...stay], left = { ...since };
    for (const x of page) if (!next.some(y => y.id === x.id)) left[x.id] = at;
    return { page: next, since: left };
  }
  // This page and the next two, the way they are planned now:
  // [{ k, slot, from, to, page, since, hot, quiet }]   k = 0 is on now
  function pages(c) {
    const out = [];
    let page = c.page, since = c.since;
    for (let k = 0; k <= K.ahead; k++) {
      const slot = c.slot + k, from = startOf(c, slot);
      if (k) ({ page, since } = turn(page, since, c.plan[k - 1], spots(c), from));
      out.push({ k, slot, from, to: from + PAGE, page, since, ...moods(c, slot) });
    }
    return out;
  }
  // On the page now and selling from its wish list: it can't be swapped any more.
  const locked = c => c.page.filter(x => x.full > 0).map(x => x.id);

  // Plans page k (0 = the one on now, for the hours it has left).
  function plan(s, c, k, ids, t) {
    ids = [...new Set(ids)];
    if (k < 0 || k > K.ahead || !ids.every(id => isOpen(c, id)) || ids.length > spots(c)) return false;
    if (k) {
      if (ids.length && !c.plan[k - 1].length) E.did(s, 'frontpage', 1, t);
      c.plan[k - 1] = ids;
      return true;
    }
    const keep = locked(c), add = ids.filter(id => !c.page.some(x => x.id === id));
    if (!add.length || keep.length + add.length > spots(c)) return false;
    const now = turn(c.page.filter(x => !x.full), c.since, add, spots(c) - keep.length, t);
    c.page = [...c.page.filter(x => x.full), ...now.page];
    c.since = now.since;
    E.did(s, 'frontpage', 1, t);
    return true;
  }

  /* ---------- Income ---------- */

  const own = (c, id) => 1 + (c.own.includes(id) ? K.ownBonus : 0);
  // What a department sells by itself, and what its wish list adds.
  const normal = (c, id) => dept(id).perHr * own(c, id);
  const extra = (c, id, full, mood) => normal(c, id) * K.wish * full * K.mood[mood];
  function income(c) {
    const m = c.page.length ? moods(c, c.slot) : null;
    return c.depts.reduce((a, id) => a + normal(c, id), 0) + c.page.reduce((a, x) => a + (x.full ? extra(c, x.id, x.full, moodOf(m, x.id)) : 0), 0);
  }

  // For the to-do list: what the best departments would add per hour, on the
  // spots nobody has planned. Almost over? Then it looks at the next page.
  function gain(c, t) {
    const all = pages(c), p = all[0].to - t > K.todoHours * HOUR ? all[0] : all[1], at = Math.max(t, p.from);
    const room = spots(c) - p.page.filter(x => x.full > 0).length;
    return c.depts.map(id => extra(c, id, fullAt(p.page, p.since, id, at), moodOf(p, id))).sort((a, b) => b - a).slice(0, room).reduce((a, x) => a + x, 0);
  }

  // The manager's job: hot departments first, then the fullest lists. It only
  // fills spots you didn't plan. Returns true if it changed the page.
  function setBest(s, c, t) {
    const room = spots(c) - locked(c).length;
    if (room <= 0) return false;
    const m = moods(c, c.slot), least = t - startOf(c, c.slot) < 60e3 ? 0.01 : K.managerFrom;
    const list = c.depts.map(id => ({ id, full: listOf(c, id, t), hot: m.hot.includes(id) ? 1 : 0 })).filter(x => x.full >= least)
      .sort((a, b) => b.hot - a.hot || b.full - a.full || normal(c, b.id) - normal(c, a.id));
    return list.length > 0 && plan(s, c, 0, list.slice(0, room).map(x => x.id), t);
  }

  /* ---------- Departments ---------- */

  const priceOf = (c, id) => E.up(c, dept(id).price);
  function blocker(s, c, id) {
    if (!dept(id) || isOpen(c, id)) return 'done';
    if (c.work) return 'busy';                   // one at a time
    return s.cash < priceOf(c, id) ? 'cash' : '';
  }
  function build(s, c, id, t) {
    if (blocker(s, c, id)) return false;
    s.cash -= priceOf(c, id);
    c.invested += priceOf(c, id);
    c.work = { id, until: t + E.quick(s, dept(id).hours) * HOUR };
    return true;
  }
  const nextDept = c => K.depts.find(d => !isOpen(c, d.id)) || null;    // the cheapest one left

  // Which departments sell your own products? Looked up whenever time moves.
  function makers(s) {
    for (const c of s.companies) if (c.type === 'megastore') c.own = K.depts.filter(d => s.companies.some(x => d.makers.includes(x.type))).map(d => d.id);
  }
  E.registerExtra({ start: makers, update: makers });

  E.register('megastore', {
    create: (type, variant, now = 0) => ({
      price: E.type('megastore').from, baseName: 'Online megastore',
      fields: { seed: Math.floor(Math.random() * 1e9), depts: [...K.startWith], work: null, slot: 0, page: [],
        since: Object.fromEntries(K.startWith.map(id => [id, now])), plan: [[], []], own: [] },
    }),
    incomePerHr: income,                         // steady while a page is on
    nextEvent: (c, t) => Math.min(nextPageAt(c, t), c.work ? c.work.until : Infinity),
    applyEvents(c, t, report, earn, s) {
      while (c.slot < slotAt(c, t)) {            // the next page starts
        Object.assign(c, turn(c.page, c.since, c.plan.shift(), spots(c), startOf(c, c.slot + 1)));
        c.plan.push([]);
        c.slot++;
      }
      if (c.work && c.work.until <= t) {
        const d = dept(c.work.id);
        c.depts.push(d.id);
        c.since[d.id] = t;
        c.work = null;
        E.note(s, t, { k: 'aisle', dept: d.id, name: c.name });
        report.events.push({ job: 'big', uid: c.uid, icon: d.icon, text: `${d.name} is open in ${c.name}`, sub: 'Its wish list starts to fill' });
      }
    },
    value: c => c.invested,
    timers: c => (c.work ? [{ key: 'dept', label: `Open ${dept(c.work.id).name}`, endsAt: c.work.until, set: t => { c.work.until = t; } }] : []),
    shift(c, back) {                             // pages count from createdAt
      for (const id in c.since) c.since[id] = back(c.since[id]);
      if (c.work) c.work.until = back(c.work.until);
    },

    // Extra helpers the screens, managers and goals use:
    dept, isOpen, spots, nextPageAt, moods, moodOf, fullAt, listOf, pages, locked, plan, normal, extra, gain, setBest, priceOf, blocker, build, nextDept,
  });
})();
