/* =====================================================================
   screens/mergers.js — MERGERS AND THE MERGED COMPANIES
   ---------------------------------------------------------------------
   mergers                 every merger, and the super mergers below them: each requirement with a
                           progress bar, the fee, "Potential effect",
                           and the Merge button (+ its confirm sheet).
                           Building levels have a "Skip for $X" button;
                           what you picked is kept in the screen's p.skips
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
    if (r.kind === 'cars' || r.kind === 'sold' || r.kind === 'fields') {
      const c = p.uid && E.byUid(s, p.uid);
      const what = r.kind === 'fields' ? 'fields' : r.type === 'shipping' ? 'trucks' : 'cars';
      return c ? `${c.name}: ${Fmt.count(p.have)}/${Fmt.count(p.need)} ${what}${r.kind === 'sold' ? ' sold' : ''}` : 'None yet';
    }
    if (['doctors', 'channels', 'plots', 'flights', 'branches', 'cities'].includes(r.kind)) {
      const c = p.uid && E.byUid(s, p.uid);
      return c ? `${c.name}: ${Fmt.count(p.have)}/${Fmt.count(p.need)} ${r.kind}` : 'None yet';
    }
    if (r.kind === 'built') {
      const c = p.uid && E.byUid(s, p.uid);
      return c ? `${c.name}: ${p.steps.map(x => `${x.label.toLowerCase()} ${Fmt.count(x.have)}/${Fmt.count(x.need)}`).join(' · ')}` : 'None yet';
    }
    if (r.kind === 'grid') return p.uid ? `${Fmt.count(p.have)} / ${Fmt.count(p.need)} MW` : 'None yet';
    if (r.kind === 'node') return p.uid ? `Makes ${D.chips.steps[p.have].name} chips now` : 'None yet';
    if (r.kind === 'hotel') return p.ok ? 'You own one' : 'None yet';
    if (r.kind === 'shares') return `${Fmt.money(p.have, true)} / ${Fmt.money(p.need, true)}`;
    const c = p.uid && E.byUid(s, p.uid);
    return c ? `${Fmt.money(p.have, true)} / ${Fmt.money(p.need, true)}` : 'None yet';
  }

  // The requirements the player chose to skip for one merger, e.g. [0, 1].
  const skipsOf = (p, id) => (p.skips && p.skips[id]) || [];

  // One merger's card: what it needs, the fee, the perk and the Merge button.
  function mergerCard(m, p, s, t) {
    const ty = E.type(m.type), skips = skipsOf(p, m.id), prog = Mergers.progress(s, m, t, skips);
    const skipSum = Mergers.skipTotal(s, m, t, skips);
    const owned = s.companies.filter(c => c.type === m.type).length;
    return `<div class="card">
      <div class="item" style="padding:0 0 8px">${View.typeIcon(m.type)}
        <div class="grow"><div class="name">${ty.name}</div><div class="sub">Opening fee ${Fmt.money(Mergers.fee(s, m))}</div></div>
        ${owned ? `<span class="pill green">${Icon('check', 12)} Owned${owned > 1 ? ' ×' + owned : ''}</span>` : ''}</div>
      ${prog.map((x, i) => `<div class="req" style="flex-direction:column;gap:6px">
          <div style="display:flex;gap:10px;width:100%">
            <span class="${x.done ? 'green' : 'muted'}">${Icon(x.done ? 'check' : 'lock', 16)}</span>
            <span class="grow">${x.req.label}</span>
            ${x.skipCost ? `<button class="skip-btn ${x.skipped ? 'on' : ''}" data-act="skip" data-arg="${m.id}:${i}" aria-pressed="${x.skipped}">${x.skipped ? `${Icon('check', 13)} Skipping` : 'Skip for'} ${Fmt.money(x.skipCost, true)}</button>` : ''}</div>
          <div class="bar" style="width:100%"><i data-w="mg:${m.id}:${i}:w" style="width:${x.frac * 100}%"></i></div>
          <div class="sub muted" style="font-size:12px" data-live="mg:${m.id}:${i}">${progressText(x, s)}</div>
        </div>`).join('')}
      <div class="perk ${s.perks[m.type] ? 'on' : ''}">${Icon('award', 16)}<span><b>${s.perks[m.type] ? 'Your perk' : 'Perk'}</b> ${D.perks[m.type].text}</span></div>
      <details class="effect"><summary>${Icon('info', 14)} Potential effect</summary><p>${m.effect}</p></details>
      ${skipSum ? `<div style="margin-top:8px">
        ${View.kv('Level skips', Fmt.money(skipSum, true))}
        ${View.kv('Total with fee and unpaid tax', Fmt.money(Mergers.cost(s, m, t, skips), true), `mg:${m.id}:total`)}</div>` : ''}
      <button class="btn primary" style="margin-top:10px" data-act="ask" data-arg="${m.id}" data-dis="mg:${m.id}:no">${Icon('merge', 18)} Merge</button>
    </div>`;
  }

  // "Clothing brand is Continental" for the steps that move into a super merger.
  const stepsOf = c => (c.expand ? `${E.type(c.type).name}: ${c.expand.n ? Expansion.stepOf(c.type, c.expand.n - 1).name : 'going National'}${c.expand.n ? `, +${Fmt.perHr(Expansion.income(c))}` : ''}` : '');

  // What a super merger uses up and what you keep (for its confirm sheet).
  function superText(used) {
    const names = used.map(c => c.name).join(' and '), steps = used.map(stepsOf).filter(Boolean);
    const managed = used.filter(c => Managers.has(c)).map(c => c.name);
    return `<b>Used up:</b> ${names}${managed.length ? `, and the manager${managed.length > 1 ? 's' : ''} you hired there` : ''}. One business slot comes free.<br><br>
      <b>Kept for good:</b> both perks (${used.map(c => D.perks[c.type].text.toLowerCase()).join('; ')}).<br><br>
      ${steps.length ? `<b>Moves along:</b> your expansions (${steps.join('; ')}). They keep paying here, and you can still buy the missing steps.<br><br>` : '<b>Expansions:</b> you can still buy the steps of both companies here.<br><br>'}
      You can start either company again, but only one of each type can expand.<br><br>`;
  }

  UI.screen('mergers', {
    title: 'Mergers',
    render(p, s, t) {
      const card = m => mergerCard(m, p, s, t);
      return `<p class="hint">A merger <b>uses up</b> the companies listed and opens one exclusive company in their place that earns far more. Requirements are checked against your companies automatically. Short on levels? Pay to skip them: every upgrade you do makes the skip cheaper.</p>
        <p class="hint">Each kind of merger also gives a small <b>perk</b>. You keep it for good, even if you close the company or use it up later.</p>
        ${D.mergers.filter(m => !m.super).map(card).join('')}
        ${View.section('Super mergers', 'Mergers of mergers')}
        <p class="hint">Made from two merged companies that are <b>fully built</b>. Both are used up, but you keep their perks and their expansions move into the new company. What you get never merges again.</p>
        ${D.mergers.filter(m => m.super).map(card).join('')}`;
    },
    live(p, s, t) {
      const out = {};
      for (const m of D.mergers) {
        Mergers.progress(s, m, t).forEach((x, i) => {
          out[`mg:${m.id}:${i}`] = progressText(x, s);
          out[`mg:${m.id}:${i}:w`] = x.frac;
        });
        const skips = skipsOf(p, m.id);
        out[`mg:${m.id}:no`] = !!Mergers.blocker(s, m, t, skips);
        out[`mg:${m.id}:total`] = Fmt.money(Mergers.cost(s, m, t, skips), true);
      }
      return out;
    },
    actions: {
      // Pick or un-pick a level skip. Nothing is paid until you merge.
      skip(arg, el, p) {
        const [id, n] = arg.split(':'), i = Number(n), cur = skipsOf(p, id);
        p.skips = { ...p.skips, [id]: cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i] };
      },
      ask(id, el, p) {
        const s = UI.state(), t = UI.now(), m = Mergers.byId(id), skips = skipsOf(p, id);
        if (Mergers.blocker(s, m, t, skips) === 'needs') return UI.toast('lock', 'Not ready yet', 'Meet every requirement first', true);
        const used = Mergers.inputs(s, m, t, skips), cost = Mergers.cost(s, m, t, skips);
        const skip = Mergers.skipTotal(s, m, t, skips), tax = used.reduce((a, c) => a + c.taxDebt, 0);
        // What the total is made of (only worth listing if it's more than the fee).
        const strong = used.filter(c => c.strength);
        const onPath = used.filter(c => c.path);
        const parts = [`fee ${Fmt.money(Mergers.fee(s, m))}`];
        if (skip > 0) parts.push(`level skips ${Fmt.money(skip)}`);
        if (tax > 0) parts.push(`their unpaid tax ${Fmt.money(tax)}`);
        // A skipped building with an upgrade running gets cheaper if you wait.
        const soon = Mergers.progress(s, m, t, skips).filter(x => x.skipped).map(x => E.byUid(s, x.uid)).filter(c => c.busyUntil);
        UI.confirm({
          icon: 'merge', title: `Open ${/^[AEIOU]/.test(E.type(m.type).name) ? 'an' : 'a'} ${E.type(m.type).name}?`,
          body: `${m.super ? superText(used) : `These companies will be <b>used up</b>: ${used.map(c => c.name).join(', ')}.<br><br>`}
            Cost: <b>${Fmt.money(cost)}</b>${parts.length > 1 ? ` (${parts.join(' + ')})` : ''}.${
            strong.length ? `<br><br><b>Careful:</b> ${strong.map(c => `${c.name} loses its strength (${D.takeovers.strengths[c.strength].name})`).join(', ')}.` : ''}${
            onPath.length ? `<br><br><b>Careful:</b> ${onPath.map(c => `${c.name} loses its path (${D.paths[c.path].name})`).join(', ')}.` : ''}${
            skip > 0 ? '<br><br>Skip money is spent for good: it does not count toward the new company\'s value.' : ''}${
            soon.length ? `<br><br>${soon.map(c => c.name).join(' and ')} ${soon.length > 1 ? 'have upgrades' : 'has an upgrade'} running. Skipping costs less once it finishes.` : ''}`,
          ok: 'Merge',
          onOk: () => {
            const fresh = !s.perks[m.type];          // the first of its kind brings a perk
            const c = Mergers.merge(s, id, UI.now(), skips);
            if (!c) return UI.toast('alert', 'Not enough cash', '', true);
            UI.toast('merge', `${c.name} is open`, fresh ? `New perk: ${D.perks[m.type].text}` : 'Merger complete');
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
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'cl:tax')}
        </div>
        <p class="hint">Each collection pays back what you put in × a multiple, spread over ${CD.sellHours} hours: ${CD.mult.map((m, i) => `${i} right ×${m}`).join(', ')}.</p>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = {
        'cl:trends': Fmt.time((CL().nextTrendsAt(t) - t) / 1000),
        'cl:cool': Fmt.time(Math.max(0, c.nextLaunch - t) / 1000),
        'cl:tax': Fmt.money(c.taxDebt),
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
        return `<div class="item" style="${!done && !now ? 'opacity:.75' : ''}">
          <div class="badge-ic" style="${done ? '--c:var(--green)' : ''}">${Icon(done ? 'check' : now ? E.type(c.type).icon : 'lock', 18)}</div>
          <div class="grow"><div class="name">${name}</div><div class="sub">${Fmt.money(E.up(c, st.cost), true)} · ${Fmt.time(E.quick(UI.state(), st.hours) * 3600)}</div></div>
          <div class="right green">+${Fmt.perHr(st.gain)}</div></div>`;
      }).join('');
      const card = !x ? `<div class="card center">${Icon('trophy', 30)}<h3 style="margin:8px 0 4px">Programme complete</h3>
            <div class="muted">All ${n} stages are done.</div></div>`
        : c.busyUntil ? `<div class="card">
            ${View.kv(x.name, `<span data-live="pr:left">${Fmt.time((c.busyUntil - t) / 1000)}</span>`)}
            <div class="bar" style="margin-top:6px"><i data-w="pr:prog" style="width:${(1 - (c.busyUntil - t) / (E.quick(s, x.hours) * HOUR)) * 100}%"></i></div>
            <p class="hint" style="margin:10px 0 0">Income goes up when this stage is done.</p></div>`
        : `<div class="card">
            <div class="name" style="font-weight:600;font-size:17px;margin-bottom:6px">${x.name}</div>
            ${View.kv('Required investment', Fmt.money(x.cost))}
            ${View.kv('Extra income', `<span class="green">+${Fmt.perHr(x.gain)}</span>`)}
            ${View.kv('Takes', Fmt.time(E.quick(s, x.hours) * 3600))}
            ${View.kv('Pays back in', Fmt.time(x.cost / x.gain * 3600))}
            <button class="btn primary" style="margin-top:8px" data-act="prgo" data-dis="pr:no">Start stage ${c.stage + 1}</button></div>`;
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : E.type(c.type).name, t)}
        <div class="card">
          <div class="kv" style="padding-top:0"><span class="k">Programme</span><span class="v">${c.stage} of ${n} stages</span></div>
          <div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < c.stage ? 'on' : i === c.stage && c.busyUntil ? 'busy' : ''}"></i>`).join('')}</div>
        </div>
        ${LaunchView.card(c, s, t)}
        ${View.section(x ? 'Next stage' : 'Programme')}
        ${card}
        ${View.section('All stages')}
        <div class="list">${rows}</div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'pr:tax')}
          ${View.kv('Income when complete', Fmt.perHr(PR().incomeWith(c, n)))}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'pr:tax': Fmt.money(c.taxDebt), ...LaunchView.live(c, s, t) };
      const x = PR().next(c);
      if (x && c.busyUntil) {
        out['pr:left'] = Fmt.time((c.busyUntil - t) / 1000);
        out['pr:prog'] = 1 - (c.busyUntil - t) / (E.quick(s, x.hours) * HOUR);
      } else if (x) out['pr:no'] = s.cash < x.cost;
      return out;
    },
    actions: {
      ...LaunchView.actions,                  // the Space agency's launch pads (screens/launches.js)
      prgo(c) {
        const s = UI.state();
        if (PR().startStage(s, c, UI.now())) UI.toast('clock', 'Stage started', `Ready in ${Fmt.time((c.busyUntil - UI.now()) / 1000)}`);
        else UI.toast('alert', 'Not enough cash', '', true);
      },
    },
  };
})();
