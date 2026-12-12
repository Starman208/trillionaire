/* =====================================================================
   screens/mergers.js — MERGERS AND THE MERGED COMPANIES
   ---------------------------------------------------------------------
   mergers                 the three mergers: each requirement with a
                           progress bar, the fee, "Potential effect",
                           and the Merge button (+ its confirm sheet)
   CompanyScreens.clothing the Clothing brand: trends, the collection
                           configurator sheet, collections on sale
   CompanyScreens.programme  Space agency / Holding company: the staged
                           programme, one stage at a time
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, HOUR = E.HOUR;

  /* ---------- How a requirement's progress is written ---------- */
  function progressText(p, s) {
    const r = p.req;
    if (r.kind === 'level') {
      const c = p.uid && E.byUid(s, p.uid);
      return c ? `${c.name}: ${p.have}/${p.need}` : 'None yet';
    }
    if (r.kind === 'trucks') {
      const c = p.uid && E.byUid(s, p.uid);
      return c ? `${Fmt.count(p.long)}/${Fmt.count(r.long)} long · ${Fmt.count(p.city)}/${Fmt.count(r.city)} city` : 'None yet';
    }
    if (r.kind === 'networth') return `${Fmt.money(p.have, true)} / ${Fmt.money(p.need, true)}`;
    const c = p.uid && E.byUid(s, p.uid);
    return c ? `${Fmt.money(p.have, true)} / ${Fmt.money(p.need, true)}` : 'None yet';
  }

  UI.screen('mergers', {
    title: 'Mergers',
    render(p, s, t) {
      return `<p class="hint">A merger <b>uses up</b> the companies listed and opens one exclusive company in their place that earns far more. Requirements are checked against your companies automatically.</p>
        ${D.mergers.map(m => {
          const ty = E.type(m.type), prog = Mergers.progress(s, m, t);
          const owned = s.companies.filter(c => c.type === m.type).length;
          return `<div class="card">
            <div class="item" style="padding:0 0 8px">${View.typeIcon(m.type)}
              <div class="grow"><div class="name">${ty.name}</div><div class="sub">Opening fee ${Fmt.money(m.fee)}</div></div>
              ${owned ? `<span class="pill green">${Icon('check', 12)} Owned${owned > 1 ? ' ×' + owned : ''}</span>` : ''}</div>
            ${prog.map((x, i) => `<div class="req" style="flex-direction:column;gap:6px">
                <div style="display:flex;gap:10px;width:100%">
                  <span class="${x.ok ? 'green' : 'muted'}">${Icon(x.ok ? 'check' : 'lock', 16)}</span>
                  <span class="grow">${x.req.label}</span></div>
                <div class="bar" style="width:100%"><i data-w="mg:${m.id}:${i}:w" style="width:${x.frac * 100}%"></i></div>
                <div class="sub muted" style="font-size:12px" data-live="mg:${m.id}:${i}">${progressText(x, s)}</div>
              </div>`).join('')}
            <details class="effect"><summary>${Icon('info', 14)} Potential effect</summary><p>${m.effect}</p></details>
            <button class="btn primary" style="margin-top:10px" data-act="ask" data-arg="${m.id}" data-dis="mg:${m.id}:no">${Icon('merge', 18)} Merge</button>
          </div>`;
        }).join('')}`;
    },
    live(p, s, t) {
      const out = {};
      for (const m of D.mergers) {
        Mergers.progress(s, m, t).forEach((x, i) => {
          out[`mg:${m.id}:${i}`] = progressText(x, s);
          out[`mg:${m.id}:${i}:w`] = x.frac;
        });
        out[`mg:${m.id}:no`] = !!Mergers.blocker(s, m, t);
      }
      return out;
    },
    actions: {
      ask(id) {
        const s = UI.state(), t = UI.now(), m = Mergers.byId(id);
        if (Mergers.blocker(s, m, t) === 'needs') return UI.toast('lock', 'Not ready yet', 'Meet every requirement first', true);
        const used = Mergers.inputs(s, m, t), cost = Mergers.cost(s, m, t), tax = cost - m.fee;
        UI.confirm({
          icon: 'merge', title: `Open a ${E.type(m.type).name}?`,
          body: `These companies will be <b>used up</b>: ${used.map(c => c.name).join(', ')}.<br><br>
            Cost: <b>${Fmt.money(cost)}</b>${tax > 0 ? ` (fee ${Fmt.money(m.fee)} + their unpaid tax ${Fmt.money(tax)})` : ''}.`,
          ok: 'Merge',
          onOk: () => {
            const c = Mergers.merge(s, id, UI.now());
            if (!c) return UI.toast('alert', 'Not enough cash', '', true);
            UI.toast('merge', `${c.name} is open`, 'Merger complete');
            UI.openIn('business', 'company', { uid: c.uid });
          },
        });
      },
    },
  });

  /* =================== Clothing brand =================== */
  const CD = D.clothing;
  const CL = () => E.mechanics.clothing;
  const KEYS = Object.keys(CD.choices);

  // "Audience: Teens · Price: Low" (what the analyst says)
  const hintText = tr => tr.hints.map(k => `${CD.choices[k].name}: <b>${CD.choices[k].options[tr.a[KEYS.indexOf(k)]]}</b>`).join(' · ');

  CompanyScreens.clothing = {
    status(c, t) {
      const n = CL().active(c, t).length;
      return `<span>${Icon('shirt', 13)} ${n} collection${n === 1 ? '' : 's'} on sale</span>` +
        (c.nextLaunch > t ? View.timerPill('cl:' + c.uid, (c.nextLaunch - t) / 1000) : '');
    },
    rowLive(c, t, out) { if (c.nextLaunch > t) out['cl:' + c.uid] = Fmt.time((c.nextLaunch - t) / 1000); },

    render(c, s, t) {
      const trends = CL().trends(c, t), act = CL().active(c, t);
      const cool = c.nextLaunch > t;
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Clothing brand', t)}
        <div class="card tight">
          ${View.kv('Base income', Fmt.perHr(CD.base))}
          ${View.kv('Next collection', cool ? View.timerPill('cl:cool', (c.nextLaunch - t) / 1000) : '<span class="green">Ready to launch</span>')}
        </div>
        ${View.section('Current trends', `New in <span data-live="cl:trends">${Fmt.time((CL().nextTrendsAt(t) - t) / 1000)}</span>`)}
        ${trends.map(tr => {
          const done = CL().launched(c, tr.id);
          return `<div class="card">
            <div class="name" style="font-weight:600;font-size:17px">${tr.name}</div>
            <p class="hint" style="margin:4px 0 8px">${tr.desc}</p>
            ${View.kv('Investment', `${Fmt.money(tr.min, true)} – ${Fmt.money(tr.max, true)}`)}
            <div class="req" style="border:0;padding:6px 0">${Icon('user', 16)}<span>Analyst: ${hintText(tr)}</span></div>
            <button class="btn ${done || cool ? '' : 'primary'}" data-act="clset" data-arg="${tr.id}" ${done || cool ? 'disabled' : ''}>
              ${done ? `${Icon('check', 18)} Collection launched` : cool ? 'Wait for the next launch' : 'Set up collection'}</button>
          </div>`;
        }).join('')}
        ${View.section('Collections on sale', `${act.length}`)}
        ${act.length ? `<div class="list">${act.map((x, i) => `<div class="item">
            <div class="badge-ic">${Icon('shirt', 18)}</div>
            <div class="grow"><div class="name">${x.name}</div>
              <div class="sub">${x.right}/4 right · invested ${Fmt.money(x.invest, true)}</div></div>
            <div class="right"><span class="green">+${Fmt.perHr(CL().extraPerHr(x))}</span>
              <div class="sub" data-live="cl:x${i}">${Fmt.time((x.endsAt - t) / 1000)} left</div></div>
          </div>`).join('')}</div>`
          : `<div class="card empty">${Icon('shirt', 32)}<div>No collections on sale. Pick a trend above.</div></div>`}
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Collections launched', Fmt.count(c.launches || 0))}
          ${View.kv('Invested in collections', Fmt.money(c.spent || 0))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'cl:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'cl:tax')}
        </div>
        <p class="hint">Each collection pays back what you put in × a multiple, spread over ${CD.sellHours} hours: ${CD.mult.map((m, i) => `${i} right ×${m}`).join(', ')}.</p>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = {
        'cl:trends': Fmt.time((CL().nextTrendsAt(t) - t) / 1000),
        'cl:cool': Fmt.time(Math.max(0, c.nextLaunch - t) / 1000),
        'cl:earned': Fmt.money(c.earned), 'cl:tax': Fmt.money(c.taxDebt),
      };
      CL().active(c, t).forEach((x, i) => { out['cl:x' + i] = Fmt.time((x.endsAt - t) / 1000) + ' left'; });
      return out;
    },
    actions: {
      clset(c, trendId) { openCollection(c, trendId); },
    },
  };

  // The collection configurator: style, quality, audience, price + amount.
  function openCollection(c, trendId) {
    const tr = CL().trends(c, UI.now()).find(x => x.id === trendId);
    if (!tr) return;
    // The amount is picked in millions ($10M…$120M) so the box stays short.
    const M = 1e6;
    UI.sheet({
      render(p, s) {
        const chosen = KEYS.filter(k => p[k] !== undefined).length;
        const inv = p.invM * M, best = inv * CD.mult[4];
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('clothing').accent}">${Icon('shirt', 28)}</div>
            <h2>${tr.name}</h2><p>${tr.desc}</p></div>
          <div class="card tight" style="margin-bottom:12px">
            <div class="req" style="border:0;padding:4px 0">${Icon('user', 16)}<span>Analyst: ${hintText(tr)}</span></div></div>
          ${KEYS.map(k => `<div class="k" style="font-size:13px;color:var(--muted);margin:6px 2px 0">${CD.choices[k].name}</div>
            <div class="seg">${CD.choices[k].options.map((o, i) => `<button class="${p[k] === i ? 'on' : ''}" data-act="pick" data-arg="${k}:${i}">${o}</button>`).join('')}</div>`).join('')}
          ${View.numPicker('invM', { label: 'Invest', value: p.invM, min: tr.min / M, max: tr.max / M, step: 1, prefix: '$', suffix: 'M' })}
          <div class="card tight">
            ${View.kv('Chosen', `${chosen} of 4`)}
            ${View.kv('If all 4 are right', `<span class="green" data-live="cc:best">${Fmt.money(best, true)}</span>`)}
            ${View.kv('Sells for', `${CD.sellHours}h`)}
          </div>
          <button class="btn primary" data-act="go" data-dis="cc:no" ${chosen < 4 ? 'disabled' : ''}>Launch for <span data-live="cc:cost">${Fmt.money(inv, true)}</span></button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s) => ({
        'cc:best': Fmt.money(p.invM * M * CD.mult[4], true), 'cc:cost': Fmt.money(p.invM * M, true),
        'cc:no': KEYS.some(k => p[k] === undefined) || !!CL().blocker(s, c, tr, p.invM * M, UI.now()),
      }),
      actions: {
        pick(arg, el, p) { const [k, i] = arg.split(':'); p[k] = Number(i); return 'keep'; },
        go(a, el, p) {
          const s = UI.state(), x = CL().launch(s, c, trendId, p, p.invM * M, UI.now());
          if (!x) { UI.toast('alert', 'Not enough cash', '', true); return 'keep'; }
          UI.toast('shirt', `${x.right} of 4 right`, `Pays back ${Fmt.money(x.invest * x.mult, true)} over ${CD.sellHours}h`, x.right < 2);
        },
      },
    }, { invM: Math.round((tr.min + tr.max) / 2 / M) });
  }

  /* =================== Space agency / Holding company =================== */
  const PR = () => E.mechanics.programme;

  CompanyScreens.programme = {
    status(c, t) {
      return `<span>${Icon('layers', 13)} Stage ${c.stage}/${PR().count(c)}</span>` +
        (c.busyUntil ? View.timerPill('busy:' + c.uid, (c.busyUntil - t) / 1000) : '');
    },
    render(c, s, t) {
      const n = PR().count(c), x = PR().next(c);
      const rows = PR().cfg(c).stages.map((name, k) => {
        const st = PR().stage(c, k), done = k < c.stage, now = k === c.stage;
        return `<div class="item" style="${!done && !now ? 'opacity:.5' : ''}">
          <div class="badge-ic" style="${done ? '--c:var(--green)' : ''}">${Icon(done ? 'check' : now ? E.type(c.type).icon : 'lock', 18)}</div>
          <div class="grow"><div class="name">${name}</div><div class="sub">${Fmt.money(st.cost, true)} · ${Fmt.time(st.hours * 3600)}</div></div>
          <div class="right green">+${Fmt.perHr(st.gain)}</div></div>`;
      }).join('');
      const card = !x ? `<div class="card center">${Icon('trophy', 30)}<h3 style="margin:8px 0 4px">Programme complete</h3>
            <div class="muted">All ${n} stages are done.</div></div>`
        : c.busyUntil ? `<div class="card">
            ${View.kv(x.name, `<span data-live="pr:left">${Fmt.time((c.busyUntil - t) / 1000)}</span>`)}
            <div class="bar" style="margin-top:6px"><i data-w="pr:prog" style="width:${(1 - (c.busyUntil - t) / (x.hours * HOUR)) * 100}%"></i></div>
            <p class="hint" style="margin:10px 0 0">Income goes up when this stage is done.</p></div>`
        : `<div class="card">
            <div class="name" style="font-weight:600;font-size:17px;margin-bottom:6px">${x.name}</div>
            ${View.kv('Required investment', Fmt.money(x.cost))}
            ${View.kv('Extra income', `<span class="green">+${Fmt.perHr(x.gain)}</span>`)}
            ${View.kv('Takes', Fmt.time(x.hours * 3600))}
            ${View.kv('Pays back in', Fmt.time(x.cost / x.gain * 3600))}
            <button class="btn primary" style="margin-top:8px" data-act="prgo" data-dis="pr:no">Start stage ${c.stage + 1}</button></div>`;
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : E.type(c.type).name, t)}
        <div class="card">
          <div class="kv" style="padding-top:0"><span class="k">Programme</span><span class="v">${c.stage} of ${n} stages</span></div>
          <div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < c.stage ? 'on' : i === c.stage && c.busyUntil ? 'busy' : ''}"></i>`).join('')}</div>
        </div>
        ${View.section(x ? 'Next stage' : 'Programme')}
        ${card}
        ${View.section('All stages')}
        <div class="list">${rows}</div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Earned so far', Fmt.money(c.earned), 'pr:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'pr:tax')}
          ${View.kv('Income when complete', Fmt.perHr(PR().incomeWith(c, n)))}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'pr:earned': Fmt.money(c.earned), 'pr:tax': Fmt.money(c.taxDebt) };
      const x = PR().next(c);
      if (x && c.busyUntil) {
        out['pr:left'] = Fmt.time((c.busyUntil - t) / 1000);
        out['pr:prog'] = 1 - (c.busyUntil - t) / (x.hours * HOUR);
      } else if (x) out['pr:no'] = s.cash < x.cost;
      return out;
    },
    actions: {
      prgo(c) {
        const s = UI.state();
        if (PR().startStage(s, c, UI.now())) UI.toast('clock', 'Stage started', `Ready in ${Fmt.time((c.busyUntil - UI.now()) / 1000)}`);
        else UI.toast('alert', 'Not enough cash', '', true);
      },
    },
  };
})();
