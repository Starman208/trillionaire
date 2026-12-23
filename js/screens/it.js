/* =====================================================================
   screens/it.js — IT COMPANY SCREENS
   ---------------------------------------------------------------------
   CompanyScreens.it   the company: pending payout, wages, projects in
                       progress, recent projects to repeat, employees per role, office desks
   'itprojects'        every project (favourites pinned first) with what
                       it needs vs your free staff; start one or several
   'itstaff'           one role: interviews, advanced hiring, bulk firing
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, TD = D.it;
  const T = () => E.mechanics.it;
  const area = id => TD.areas.find(a => a.id === id);
  const SHORT = { dev: 'Dev', design: 'Design', lead: 'Lead', test: 'Testing' };   // fits small boxes

  const hrs = h => T().realHours(UI.state(), h);     // project time with your CTO

  // "1.2 skill per $1K" — how much skill each dollar of wage buys.
  const value = p => p.s / p.w * 1000;

  function jobRow(c, j, t) {
    const pr = T().project(j.proj);
    const paused = !!c.strike;
    const left = paused ? j.doneAt - j.pausedAt : j.doneAt - t;
    return `<div class="item">
      <div class="badge-ic" style="--c:${E.type('it').accent}">${Icon('laptop', 20)}</div>
      <div class="grow"><div class="name">${pr.name}</div>
        <div class="sub">${paused ? '<span class="pill red">Paused</span>' : `<span data-live="ij:${j.id}">${Fmt.time(left / 1000)} left</span>`}<span>${j.staff.length} people</span></div>
        <div class="bar" style="margin-top:6px"><i data-w="ijw:${j.id}" style="width:${(1 - left / (j.doneAt - j.startAt)) * 100}%"></i></div></div>
      <div class="right green">${Fmt.money(j.pay, true)}<div class="sub">on delivery</div></div>
    </div>`;
  }

  /* ---------- Recent projects: repeat them with the same people ---------- */
  const RECENT_SHOWN = 5;
  const showAll = new Set();          // companies whose whole list is open

  function recentList(c) {
    const list = T().recent(c);
    if (!list.length) return '';
    const n = T().repeatable(c).length, open = showAll.has(c.uid);
    return `${View.section('Recent projects', list.length)}
      ${n > 1 ? `<button class="btn primary" style="margin-bottom:10px" data-act="itrepeatall">${Icon('refresh', 18)} Repeat all ${n}</button>` : ''}
      <div class="list">${(open ? list : list.slice(0, RECENT_SHOWN)).map(e => {
        const pr = T().project(e.proj), plan = T().repeatPlan(c, e);
        const gaps = [plan.gone.length && `${plan.gone.length} left`, plan.busy.length && `${plan.busy.length} busy`].filter(Boolean).join(', ');
        return `<div class="item"><div class="badge-ic" style="--c:${E.type('it').accent}">${Icon('laptop', 20)}</div>
          <div class="grow"><div class="name">${pr.name}</div>
            <div class="sub"><span class="green">${Fmt.money(pr.pay, true)}</span><span>${e.staff.length} people</span>${gaps ? `<span class="amber">${gaps}</span>` : ''}</div></div>
          <button class="btn small" data-act="itrepeat" data-arg="${e.id}" ${c.strike ? 'disabled' : ''}>Repeat</button></div>`;
      }).join('')}</div>
      ${list.length > RECENT_SHOWN ? `<button class="btn small" style="width:100%;margin-top:8px" data-act="itrecent">${open ? 'Show fewer' : `Show all ${list.length}`}</button>` : ''}`;
  }

  // "2 × Senior developer" lines for a group of people.
  function byRole(people) {
    const n = new Map();
    people.forEach(x => n.set(x.r, (n.get(x.r) || 0) + 1));
    return [...n].map(([r, k]) => `${k} × ${TD.roles[r].name}`).join(', ');
  }
  const started = (c, pr) => UI.toast('laptop', `${pr.name} started`, `Delivered in ${Fmt.time((c.jobs[c.jobs.length - 1].doneAt - UI.now()) / 1000)}`);

  // Some of the old team can't join: say who, and offer stand-ins.
  function openRepeat(c, e) {
    const pr = T().project(e.proj);
    UI.sheet({
      render() {
        const plan = T().repeatPlan(c, e), tm = plan.team;
        const old = hrs(T().hoursFor(pr, e.staff.filter(x => TD.roles[x.r].area === 'dev')));
        return `<div class="center"><div class="badge-ic lg">${Icon('laptop', 28)}</div><h2>Repeat ${pr.name}?</h2>
            <p>${plan.exact ? 'The whole team is free.' : "Some of the old team can't join:"}</p></div>
          <div class="card tight">
            ${plan.gone.length ? View.kv('Left the company', byRole(plan.gone)) : ''}
            ${plan.busy.length ? View.kv('On another project', byRole(plan.busy)) : ''}
            ${tm.added.length ? View.kv(tm.ok ? 'Standing in' : 'Could stand in', byRole(tm.added)) : ''}
            ${tm.ok ? View.kv('Takes', `${Fmt.time(hrs(tm.hours) * 3600)}${Math.abs(hrs(tm.hours) - old) > 0.02 ? ` <span class="muted">(was ${Fmt.time(old * 3600)})</span>` : ''}`) + View.kv('Pays', `<span class="green">${Fmt.money(pr.pay)}</span>`) + View.kv('Their wages meanwhile', `<span class="red">${Fmt.money(tm.wages * hrs(tm.hours))}</span>`)
              : Object.entries(tm.short).map(([k, n]) => View.kv(`Still missing: ${area(k).name.toLowerCase()}`, `<span class="red">${k === 'lead' ? `a lead with ${n}+ skill` : Fmt.count(n) + ' more skill'}</span>`)).join('')}
          </div>
          ${tm.ok ? `<button class="btn primary" data-act="go">${tm.added.length ? 'Start with stand-ins' : 'Start project'}</button>`
            : `<button class="btn primary" data-act="hire" data-arg="${Object.keys(tm.short)[0]}">Hire staff</button>`}
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        go() { if (T().repeat(c, e.id, UI.now(), UI.state())) started(c, pr); },
        hire: k => { UI.closeSheet(); UI.open('itstaff', { uid: c.uid, role: TD.roles.find(r => r.area === k).id }); },
      },
    });
  }

  CompanyScreens.it = {
    status(c, t) {
      if (c.strike) return `<span class="pill red">${Icon('alert', 12)} Staff stopped</span>`;
      return `<span>${Icon('users', 13)} ${c.staff.length} staff</span><span>${c.jobs.length} project${c.jobs.length === 1 ? '' : 's'}</span>`;
    },
    rowRight: c => `${Fmt.money(T().pending(c))}<div class="sub">pending</div>`,

    render(c, s, t) {
      const counts = TD.roles.map((r, i) => {
        const mine = c.staff.filter(x => x.r === i);
        const free = mine.filter(x => !x.p).length;
        return `<button class="item" data-act="open" data-to="itstaff" data-uid="${c.uid}" data-role="${r.id}">
          <div class="badge-ic">${Icon(area(r.area).icon, 20)}</div>
          <div class="grow"><div class="name">${r.name}</div>
            <div class="sub"><span>${mine.length} hired</span><span>${Fmt.count(T().skillSum(mine))} skill</span>${free ? `<span>${free} free</span>` : ''}</div></div>
          <div class="right">${Fmt.money(mine.reduce((a, x) => a + x.w, 0), true)}<div class="sub">per hour</div></div>
          ${Icon('chevron-right', 18)}
        </button>`;
      }).join('');
      return `${View.hero(c, 'IT company', t, { value: Fmt.money(T().pending(c)), label: 'Pending payout', live: 'it:pend' })}
        ${c.strike ? `<div class="banner red">${Icon('alert')}<div class="grow"><b>Staff stopped working</b>You ran out of cash for wages. Projects are paused.</div></div>
          <button class="btn primary" style="margin-bottom:12px" data-act="itresume" data-dis="it:nores">Pay staff &amp; resume <span class="sub">needs ${Fmt.money(T().wagesPerHr(c), true)}</span></button>` : ''}
        <div class="card tight">
          ${View.kv('Wages', `<span class="red">−${Fmt.perHr(T().wagesPerHr(c))}</span>`)}
          ${View.kv('Desks used', `${c.staff.length} / ${c.seats}`)}
          ${View.kv('Projects delivered', `${c.done} · ${Fmt.money(c.paid)}`)}
        </div>
        <button class="btn primary" data-act="open" data-to="itprojects" data-uid="${c.uid}" ${c.strike ? 'disabled' : ''}>${Icon('plus', 18)} Start new project</button>
        ${c.jobs.length ? View.section('In progress', c.jobs.length) + `<div class="list">${c.jobs.map(j => jobRow(c, j, t)).join('')}</div>` : ''}
        ${recentList(c)}
        ${View.section('Employees', `${c.staff.length}/${c.seats}`)}
        <div class="list">${counts}</div>
        <p class="hint">Wages are paid every hour, even when nobody is on a project. If your cash runs out, staff stop working until you pay them.</p>
        ${View.section('Office')}
        <div class="card">
          ${View.kv('Desks', `${c.seats} of ${Fmt.count(TD.seatsMax)} max`)}
          ${c.deskUntil ? View.kv(`Adding ${c.deskAdd} desks`, View.timerPill('itd:t', (c.deskUntil - t) / 1000))
            : `<div class="row2" style="margin-top:8px">${T().packs(c).map((p, i) => `<button class="btn small stack" data-act="itdesk" data-arg="${i}" data-dis="itd:${i}">+${Fmt.count(p.add)} desks<span class="sub">${Fmt.money(p.price, true)} · ${Fmt.time(T().deskMinutes(s, p) * 60)}</span></button>`).join('')}</div>`}
        </div>
        ${View.section('Executives', 'for all your IT companies')}
        <div class="list">${D.execs.map(x => {
          const n = T().execRank(s, x.id), top = n === x.ranks.length;
          return `<button class="item" data-act="itexec" data-arg="${x.id}">
            <div class="badge-ic" style="${n ? '--c:var(--green)' : ''}">${Icon(x.icon, 20)}</div>
            <div class="grow"><div class="name">${x.name}</div>
              <div class="sub"><span>${n ? `${x.what} ${T().execSpeed(s, x.id)}× as fast` : `Makes ${x.what.toLowerCase()} faster`}</span></div></div>
            <div class="right">${n ? `Rank ${n}` : 'Hire'}<div class="sub">${top ? 'top rank' : Fmt.money(x.ranks[n].price, true)}</div></div>
            ${Icon('chevron-right', 18)}</button>`;
        }).join('')}</div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('All wages paid', Fmt.money(c.costsPaid || 0))}
          ${View.kv('Spent on hiring', Fmt.money(c.hiringSpent || 0))}
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'it:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'it:pend': Fmt.money(T().pending(c)), 'it:tax': Fmt.money(c.taxDebt), 'it:nores': !T().canResume(s, c),
                    'itd:t': Fmt.time((c.deskUntil - t) / 1000) };
      for (const j of c.jobs) {
        if (c.strike) continue;
        out['ij:' + j.id] = Fmt.time((j.doneAt - t) / 1000) + ' left';
        out['ijw:' + j.id] = (t - j.startAt) / (j.doneAt - j.startAt);
      }
      TD.seatPacks.forEach((p, i) => { out['itd:' + i] = !T().canExpand(s, c, i); });
      return out;
    },
    actions: {
      itrepeat(c, id) {
        const e = T().recent(c).find(x => x.id === Number(id));
        if (!e) return;
        // Everyone free → straight back to work. Otherwise ask first.
        if (!T().repeatPlan(c, e).exact) return openRepeat(c, e);
        if (T().repeat(c, e.id, UI.now(), UI.state())) started(c, T().project(e.proj));
      },
      itrepeatall(c) {
        const n = T().repeatAll(c, UI.now(), UI.state());
        if (n) UI.toast('laptop', `${n} projects started`, 'With the same teams');
      },
      itexec(c, id) { openExec(id); },
      itrecent(c) { if (!showAll.delete(c.uid)) showAll.add(c.uid); },
      itresume(c) {
        if (T().resume(UI.state(), c, UI.now())) UI.toast('users', 'Back to work', 'Projects carry on');
      },
      itdesk(c, i) {
        const p = TD.seatPacks[i];
        if (T().expand(UI.state(), c, Number(i), UI.now())) UI.toast('users', `Adding ${p.add} desks`, `Ready in ${Fmt.time((c.deskUntil - UI.now()) / 1000)}`);
      },
    },
  };

  /* ---------- An executive: ranks and prices ---------- */
  function openExec(id) {
    const x = D.execs.find(e => e.id === id);
    UI.sheet({
      render(p, s) {
        const n = T().execRank(s, id), next = T().nextRank(s, id);
        return `<div class="center"><div class="badge-ic lg">${Icon(x.icon, 28)}</div><h2>${x.name}</h2>
            <p>${x.what} finish faster in every IT company you own, now and later. No salary, and never lost in a merger.</p></div>
          <div class="list">${x.ranks.map((r, i) => `<div class="item">
            <div class="badge-ic" style="${i < n ? '--c:var(--green)' : ''}">${Icon(i < n ? 'check' : x.icon, 18)}</div>
            <div class="grow"><div class="name">Rank ${i + 1}</div><div class="sub">${i < n ? 'Done' : Fmt.money(r.price)}</div></div>
            <div class="right green">${r.speed}× as fast</div></div>`).join('')}</div>
          <p class="hint">Work that is already running keeps its time. Only what you start after this is faster.</p>
          ${next ? `<button class="btn primary" data-act="go" data-dis="ix:no" ${s.cash < next.price ? 'disabled' : ''}>${n ? `Raise to rank ${n + 1}` : 'Hire'} for ${Fmt.money(next.price)}</button>` : ''}
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live(p, s) { const next = T().nextRank(s, id); return { 'ix:no': !next || s.cash < next.price }; },
      actions: {
        go() {
          const s = UI.state();
          if (T().hireExec(s, id)) UI.toast(x.icon, `${x.short}: rank ${T().execRank(s, id)}`, `${x.what} are now ${T().execSpeed(s, id)}× as fast`);
        },
      },
    }, {});
  }

  /* ---------- Hire the whole team, and start ----------
     Everything shown is worked out on a copy (planTeams), so the price
     is exact: tapping the button hires those very people. */
  function openTeams(uid, projId) {
    const pr = T().project(projId);
    UI.sheet({
      render(p, s) {
        const c = E.byUid(s, uid), plan = p.plan = T().planTeams(s, c, projId, p.n);
        const pref = c.devPref || 'fast', roles = TD.roles.filter(r => plan.roles[r.id]);
        const step = (d, label) => `<button class="btn small" data-act="step" data-arg="${d}">${label}</button>`;
        return `<div class="center"><div class="badge-ic lg">${Icon('users', 28)}</div><h2>${pr.name}</h2>
            <p>Hire everyone who is missing and start right away. Your free staff are used first.</p></div>
          <div class="seg">
            <button class="${pref === 'fast' ? 'on' : ''}" data-act="pref" data-arg="fast">Fastest: seniors</button>
            <button class="${pref === 'cheap' ? 'on' : ''}" data-act="pref" data-arg="cheap">Cheapest: middles</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;margin:10px 0">
            ${step(-1, '−1')}<div class="grow num" style="text-align:center;font-weight:700">${p.n} project${p.n === 1 ? '' : 's'}</div>${step(1, '+1')}${step(10, '+10')}${step('max', 'Max')}
          </div>
          <div class="card tight">
            ${roles.map(r => View.kv(r.name, `+${Fmt.count(plan.roles[r.id])}`)).join('') || View.kv('New staff', 'nobody needed')}
            ${View.kv('Desks', plan.desks ? `<span class="red">${Fmt.count(plan.desks)} too few</span>` : `${Fmt.count(plan.people)} of ${Fmt.count(T().freeSeats(c))} free`)}
            ${View.kv('Takes', Fmt.time(plan.hours * 3600))}
            ${View.kv('Pays', `<span class="green">${Fmt.money(pr.pay * p.n)}</span>`)}
          </div>
          <button class="btn primary" data-act="go" data-dis="ih:no" ${plan.ok ? '' : 'disabled'}>${plan.people ? 'Hire' : 'Start'} for ${Fmt.money(plan.cost)}${plan.people ? ' &amp; start' : ''}</button>
          <button class="btn" data-act="self">Choose staff myself</button>
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live: (p, s) => ({ 'ih:no': !p.plan || !!p.plan.desks || !!E.byUid(s, uid).strike || s.cash < p.plan.cost }),
      actions: {
        pref(k) { E.byUid(UI.state(), uid).devPref = k; return 'keep'; },
        step(d, el, p) {
          const s = UI.state();
          p.n = d === 'max' ? T().planTeams(s, E.byUid(s, uid), projId, 200, true).n : Math.max(1, Math.min(200, p.n + Number(d)));
          return 'keep';
        },
        go(k, el, p) {
          const c = E.byUid(UI.state(), uid), done = T().hireTeams(UI.state(), c, projId, p.n, UI.now());
          if (!done) { UI.toast('alert', 'Not enough cash or desks', '', true); return 'keep'; }
          UI.toast('laptop', `${done.n > 1 ? done.n + ' × ' : ''}${pr.name} started`, done.people ? `${Fmt.count(done.people)} people hired` : 'With your free staff');
        },
        self() {
          const c = E.byUid(UI.state(), uid), k = Object.keys(T().team(c, projId).short)[0] || 'dev';
          UI.closeSheet(); UI.open('itstaff', { uid, role: TD.roles.find(r => r.area === k).id });
        },
      },
    }, { n: 1 });
  }

  /* ---------- Projects list ---------- */
  function needRow(c, pr) {
    return TD.areas.filter(a => pr.need[a.id]).map(a => {
      const have = a.id === 'lead'
        ? (T().freeIn(c, 'lead').some(x => x.s >= pr.need.lead) ? pr.need.lead : 0)
        : T().skillSum(T().freeIn(c, a.id));
      return `<div class="stat"><div class="k">${SHORT[a.id]}</div><div class="v ${have >= pr.need[a.id] ? '' : 'red'}">${Fmt.count(pr.need[a.id])}</div></div>`;
    }).join('');
  }
  // How many copies of a pinned project you picked (remembered while open).
  const howMany = {};

  UI.screen('itprojects', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: 'New project',
    render(p, s) {
      const c = E.byUid(s, p.uid), pins = c.pins || [];
      const free = TD.areas.map(a => `<div class="stat"><div class="k">${SHORT[a.id]}</div><div class="v">${Fmt.count(a.id === 'lead'
        ? Math.max(0, ...T().freeIn(c, 'lead').map(x => x.s)) : T().skillSum(T().freeIn(c, a.id)))}</div></div>`).join('');
      const rank = pr => (pins.includes(pr.id) ? 0 : 100) + TD.projects.indexOf(pr);
      const order = TD.projects.slice().sort((a, b) => rank(a) - rank(b));
      return `<div class="seg">
          <button class="${(c.devPref || 'fast') === 'fast' ? 'on' : ''}" data-act="pref" data-arg="fast">Fastest: seniors first</button>
          <button class="${c.devPref === 'cheap' ? 'on' : ''}" data-act="pref" data-arg="cheap">Cheapest: juniors first</button>
        </div>
        <p class="hint">The game picks each team for you, wasting as little skill as possible. Extra people don't speed a project up; senior developers do.</p>
        ${View.section('Your free staff (skill)')}
        <div class="vehicle"><div class="stats" style="grid-template-columns:1fr 1fr 1fr 1fr;margin-top:0">${free}</div></div>
        ${View.section('Projects', 'pin favourites to the top')}
        ${order.map(pr => {
          const tm = T().team(c, pr.id), pinned = pins.includes(pr.id);
          const n = howMany[c.uid + pr.id] || 1;
          return `<div class="card"${pinned ? ` style="border-color:color-mix(in srgb, var(--accent) 45%, transparent)"` : ''}>
            <div class="item" style="padding:0 0 8px">
              <div class="badge-ic" style="--c:${E.type('it').accent}">${Icon('laptop', 20)}</div>
              <div class="grow"><div class="name">${pr.name}</div>
                <div class="sub"><span>${Icon('clock', 13)} ${tm.ok ? Fmt.time(hrs(tm.hours) * 3600) : Fmt.time(hrs(pr.hours) * 3600) + ' (middles)'}</span>${tm.ok ? `<span>${tm.people} people</span>` : ''}</div></div>
              <div class="right green">${Fmt.money(pr.pay, true)}<div class="sub">${tm.ok ? '<span class="green">Ready</span>' : 'pays'}</div></div>
              <button class="icon-btn" data-act="pin" data-arg="${pr.id}" aria-label="${pinned ? 'Unpin' : 'Pin to top'}" style="color:${pinned ? 'var(--accent)' : 'var(--muted)'}">${Icon('pin', 18)}</button>
            </div>
            <div class="vehicle"><div class="stats" style="grid-template-columns:1fr 1fr 1fr 1fr;margin-top:0">${needRow(c, pr)}</div></div>
            ${pinned ? `<div style="display:flex;align-items:center;gap:8px;margin-top:10px">
                <button class="icon-btn" data-act="many" data-arg="${pr.id}:-1" aria-label="Fewer">${Icon('minus', 18)}</button>
                <div class="num" style="min-width:44px;text-align:center;font-weight:700;font-size:18px">×${n}</div>
                <button class="icon-btn" data-act="many" data-arg="${pr.id}:1" aria-label="More">${Icon('plus', 18)}</button>
                <button class="btn small" data-act="many" data-arg="${pr.id}:max">Max</button>
              </div>
              <button class="btn primary" style="margin-top:8px" data-act="startmany" data-arg="${pr.id}" ${!c.strike && T().maxStarts(c, pr.id, n) >= n ? '' : 'disabled'}>Start ×${n}</button>
              <button class="btn" style="margin-top:8px" data-act="teams" data-arg="${pr.id}" ${c.strike ? 'disabled' : ''}>Hire whole teams</button>`
            : `<button class="btn ${tm.ok ? 'primary' : ''}" style="margin-top:8px" data-act="${tm.ok ? 'pick' : 'teams'}" data-arg="${pr.id}" ${c.strike ? 'disabled' : ''}>${tm.ok ? 'Start' : 'Hire the whole team'}</button>`}
          </div>`;
        }).join('')}`;
    },
    actions: {
      pref(k, el, p) { E.byUid(UI.state(), p.uid).devPref = k; },
      pin(id, el, p) { T().togglePin(E.byUid(UI.state(), p.uid), id); },
      many(arg, el, p) {
        const c = E.byUid(UI.state(), p.uid), [id, d] = arg.split(':'), key = c.uid + id;
        howMany[key] = d === 'max' ? Math.max(1, T().maxStarts(c, id)) : Math.max(1, Math.min(200, (howMany[key] || 1) + Number(d)));
      },
      startmany(id, el, p) {
        const c = E.byUid(UI.state(), p.uid);
        const n = T().startMany(UI.state(), c, id, howMany[c.uid + id] || 1, UI.now());
        if (n) UI.toast('laptop', `${n} × ${T().project(id).name} started`, `${c.jobs.length} projects in progress`);
      },
      pick(id, el, p) { openStart(p.uid, id); },
      teams(id, el, p) { openTeams(p.uid, id); },
    },
  });

  // Start one project (or see what's missing).
  function openStart(uid, projId) {
    const c = E.byUid(UI.state(), uid), pr = T().project(projId);
    UI.sheet({
      render() {
        const tm = T().team(c, projId);
        if (!tm.ok) {
          const short = Object.entries(tm.short).map(([k, n]) => View.kv(area(k).name, `<span class="red">${k === 'lead' ? `a lead with ${n}+ skill` : Fmt.count(n) + ' more skill'}</span>`)).join('');
          return `<div class="center"><div class="badge-ic lg">${Icon('laptop', 28)}</div><h2>${pr.name}</h2><p>Your free staff aren't enough yet. Still missing:</p></div>
            <div class="card tight">${short}</div>
            <button class="btn primary" data-act="hire" data-arg="${Object.keys(tm.short)[0]}">Hire staff</button>
            <button class="btn" data-act="close-sheet">Close</button>`;
        }
        return `<div class="center"><div class="badge-ic lg">${Icon('laptop', 28)}</div><h2>${pr.name}</h2>
            <p>Pays <b class="green">${Fmt.money(pr.pay)}</b> when delivered.</p></div>
          <div class="card tight">
            ${View.kv('Team', `${tm.people} people`)}
            ${View.kv('Takes', Fmt.time(hrs(tm.hours) * 3600))}
            ${View.kv('Their wages meanwhile', `<span class="red">${Fmt.money(tm.wages * hrs(tm.hours))}</span>`)}
          </div>
          <button class="btn primary" data-act="go">Start project</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        go() {
          if (T().start(UI.state(), c, projId, UI.now())) {
            UI.toast('laptop', `${pr.name} started`, `Delivered in ${Fmt.time((c.jobs[c.jobs.length - 1].doneAt - UI.now()) / 1000)}`);
          }
        },
        hire: k => { UI.closeSheet(); UI.open('itstaff', { uid, role: TD.roles.find(r => r.area === k).id }); },
      },
    });
  }

  /* ---------- One role: interviews, advanced hiring, firing ----------
     Every number here is a View.numPicker (slider + type-in + chips).
     Text that depends on those numbers is filled by live(), so it
     follows the slider while you drag. */
  const COUNT_CHIPS = [1, 10, 100, 1000];

  // Fill in this screen's remembered choices (kept in p while it's open).
  function defaults(p, r) {
    p.n = p.n || 1; p.an = p.an || 1;
    p.minS = p.minS ?? Math.round((r.skill[0] + r.skill[1]) / 2);
    p.maxW = p.maxW ?? r.wage[1];
    p.fm = p.fm || 'skill';
    p.fx = p.fx ?? (p.fm === 'skill' ? Math.round((r.skill[0] + r.skill[1]) / 2) : Math.round((r.wage[0] + r.wage[1]) / 2 / 100) * 100);
  }
  // Limits for the bulk-fire number: skill 1…top+1, wage just below the
  // lowest…the highest (steps of $100).
  const fireRange = (r, fm) => (fm === 'skill'
    ? { min: 1, max: r.skill[1] + 1, step: 1 }
    : { min: Math.floor(r.wage[0] / 100) * 100 - 100, max: r.wage[1], step: 100 });

  UI.screen('itstaff', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: p => T().role(p.role).name + 's',
    render(p, s) {
      const c = E.byUid(s, p.uid), r = T().role(p.role), ri = TD.roles.indexOf(r);
      defaults(p, r);
      const mine = c.staff.filter(x => x.r === ri);
      const seats = Math.max(1, T().freeSeats(c));
      const fr = fireRange(r, p.fm);
      // Keep the choices inside what the sliders allow (desks change as you hire).
      p.n = Math.min(p.n, seats); p.an = Math.min(p.an, seats);
      p.fx = Math.max(fr.min, Math.min(fr.max, p.fx));
      const shown = mine.slice().sort((a, b) => value(a) - value(b)).slice(0, 60);
      return `<div class="card tight">
          ${View.kv('Hired', `${mine.length} · ${Fmt.count(T().skillSum(mine))} skill`)}
          ${View.kv('Their wages', `<span class="red">−${Fmt.perHr(mine.reduce((a, x) => a + x.w, 0))}</span>`)}
          ${View.kv('Free desks', T().freeSeats(c))}
          ${View.kv('Applicants usually', `skill ${r.skill[0]}–${r.skill[1]} · ${Fmt.money(r.wage[0], true)}–${Fmt.money(r.wage[1], true)}/hr`)}
          ${r.speed ? View.kv('Work speed', `${r.speed}× a middle developer`) : ''}
        </div>
        ${T().freeSeats(c) < 1 ? `<div class="banner">${Icon('users')}<div class="grow"><b>The office is full</b>Add desks on the company screen.</div></div>` : ''}

        ${View.section('Interviews')}
        <div class="card">
          <p class="hint" style="margin-top:0">Each interview costs ${Fmt.money(r.interview)} and hires one person with random skill and wage.</p>
          ${View.numPicker('n', { label: 'People to interview', value: p.n, min: 1, max: seats, chips: COUNT_CHIPS, maxChip: true })}
          <button class="btn primary" data-act="interview" data-dis="hs:noint">Hire <span data-live="hs:n">${p.n}</span> by interview <span class="sub" data-live="hs:icost"></span></button>
        </div>

        ${View.section('Advanced hiring')}
        <div class="card">
          <p class="hint" style="margin-top:0">A recruiter only brings people who meet your terms. The stricter the terms, the more each hire costs.</p>
          ${View.numPicker('minS', { label: 'Minimum skill', value: p.minS, min: r.skill[0], max: r.skill[1] })}
          ${View.numPicker('maxW', { label: 'Maximum wage per hour', prefix: '$', value: p.maxW, min: r.wage[0], max: r.wage[1], step: 100 })}
          ${View.numPicker('an', { label: 'People to hire', value: p.an, min: 1, max: seats, chips: COUNT_CHIPS, maxChip: true })}
          ${View.kv('Applicants who qualify', '', 'hs:chance')}
          <button class="btn primary" style="margin-top:8px" data-act="advanced" data-dis="hs:noadv">Hire <span data-live="hs:an">${p.an}</span> <span class="sub" data-live="hs:acost"></span></button>
        </div>

        ${mine.length ? `${View.section('Fire in bulk')}
        <div class="card">
          <div class="seg">
            <button class="${p.fm === 'skill' ? 'on' : ''}" data-act="fm" data-arg="skill">Skill below</button>
            <button class="${p.fm === 'wage' ? 'on' : ''}" data-act="fm" data-arg="wage">Wage above</button>
          </div>
          ${View.numPicker('fx', { label: p.fm === 'skill' ? 'Fire everyone with skill below' : 'Fire everyone paid more than', prefix: p.fm === 'wage' ? '$' : '', value: p.fx, ...fr })}
          <button class="btn danger" data-act="firewhere" data-dis="hs:nofire">Fire <span data-live="hs:fn">0</span> matching</button>
          <p class="hint" style="margin-bottom:0">People on a project are never fired.</p>
        </div>

        ${View.section('Your ' + r.name.toLowerCase() + 's', mine.length > 60 ? 'worst 60 shown' : 'worst value first')}
        <div class="list">${shown.map(x => `<div class="item">
            <div class="grow"><div class="name">Skill ${x.s}</div><div class="sub"><span>${Fmt.money(x.w)}/hr</span><span>${value(x).toFixed(1)} per $1K</span>${x.p ? '<span class="pill blue">On a project</span>' : ''}</div></div>
            ${x.p ? '' : `<button class="btn small" data-act="fire" data-arg="${x.id}">Fire</button>`}
          </div>`).join('')}</div>` : ''}`;
    },
    // Everything that follows the pickers while you drag.
    live(p, s) {
      const c = E.byUid(s, p.uid);
      if (!c) return {};
      const r = T().role(p.role);
      defaults(p, r);
      const seats = T().freeSeats(c);
      const icost = T().interviewCost(r.id, p.n);
      const chance = T().chance(r.id, p.minS, p.maxW);
      const acost = T().advancedCost(r.id, p.minS, p.maxW, p.an);
      const fire = T().matches(c, r.id, p.fm, p.fx).length;
      return {
        'hs:n': Fmt.count(p.n), 'hs:icost': Fmt.money(icost, true), 'hs:noint': p.n > seats || s.cash < icost,
        'hs:an': Fmt.count(p.an), 'hs:acost': acost === Infinity ? 'too strict' : Fmt.money(acost, true),
        'hs:noadv': acost === Infinity || p.an > seats || s.cash < acost,
        'hs:chance': chance >= TD.advancedMinChance ? Fmt.pct(chance) : 'almost nobody',
        'hs:fn': Fmt.count(fire), 'hs:nofire': fire < 1,
      };
    },
    actions: {
      fm(k, el, p) { if (p.fm !== k) { p.fm = k; p.fx = undefined; } },
      interview(a, el, p) {
        const c = E.byUid(UI.state(), p.uid), n = T().interview(UI.state(), c, p.role, p.n);
        if (n) UI.toast('users', `${n} hired`, `${c.staff.length}/${c.seats} desks used`);
        else UI.toast('alert', 'Not enough cash or desks', '', true);
      },
      advanced(a, el, p) {
        const c = E.byUid(UI.state(), p.uid), n = T().advancedHire(UI.state(), c, p.role, p.minS, p.maxW, p.an);
        if (n) UI.toast('users', `${n} hired`, `Skill ${p.minS}+, at most ${Fmt.money(p.maxW, true)}/hr`);
        else UI.toast('alert', 'Not enough cash or desks', '', true);
      },
      firewhere(a, el, p) {
        const c = E.byUid(UI.state(), p.uid), n = T().matches(c, p.role, p.fm, p.fx).length;
        UI.confirm({
          icon: 'users', color: 'var(--red)', title: `Fire ${n} ${T().role(p.role).name.toLowerCase()}${n > 1 ? 's' : ''}?`,
          body: `Everyone free with ${p.fm === 'skill' ? `skill below ${p.fx}` : `a wage above ${Fmt.money(p.fx)}/hr`}. Their wages stop now.`,
          ok: `Fire ${n}`, danger: true,
          onOk: () => { const k = T().fireWhere(c, p.role, p.fm, p.fx); UI.toast('users', `${k} let go`, ''); },
        });
      },
      fire(id, el, p) { T().fire(E.byUid(UI.state(), p.uid), Number(id)); },
    },
  });
})();
