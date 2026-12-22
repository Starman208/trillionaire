/* =====================================================================
   screens/robots.js — THE ROBOT MAKER'S SCREEN, AND ROBOT TEAMS
   ---------------------------------------------------------------------
   A card for every kind of robot you build (its price, its store, sell),
   the kinds you could start, and the teams at work in your companies.
   RobotView.line(c) shows the teams on the page of the company they work
   in. The rules are in js/biz/robots.js and js/teams.js.
   ===================================================================== */

const RobotView = (() => {
  const E = Economy, K = E.D.robots.team;
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const pct = n => `+${Math.round(n * K.pct * 100)}%`;
  const ends = (c, t) => Math.min(...Teams.list(c).filter(x => x > t));

  // On a customer's page.
  function line(c) {
    const t = UI.now(), n = Teams.active(c, t), worn = Teams.worn(c, t);
    if (!n && !worn) return '';
    return `<div class="perk on" style="text-align:left">${Icon('robot', 16)}<span class="grow">${n ? `<b>${plural(n, 'robot team')}</b> ${pct(n)} income. The next one wears out in ${Fmt.time((ends(c, t) - t) / 1000)}` : ''}${worn ? `${n ? '<br>' : ''}${plural(worn, 'robot team')} worn out` : ''}</span>
      ${worn ? `<button class="btn small" data-act="bots-clear" data-arg="${c.uid}">Clear away</button>` : ''}</div>`;
  }
  function clear(uid) {
    const c = E.byUid(UI.state(), Number(uid));
    if (c && Teams.clear(c, UI.now())) UI.toast('robot', 'Cleared away', c.name);
  }
  return { line, clear, plural, pct, ends };
})();

(() => {
  const E = Economy, K = E.D.robots, R = () => E.mechanics.robots, V = RobotView;
  let shown = '';
  // The screen changes shape when one of these does.
  const key = (c, s, t) => [c.uid, R().round(c, t), JSON.stringify(c.lines), c.work.length, Teams.total(s, t), Teams.wornIn(s, t).length].join();
  const left = ms => Fmt.time(Math.max(0, ms) / 1000);

  // "+23%" in green, "−15%" in amber
  function priceTag(c, id, t) {
    const d = Math.round((R().priceOf(c, id, t) - 1) * 100);
    return `<span class="${d >= 0 ? 'green' : 'amber'}">${d >= 0 ? '+' : '−'}${Math.abs(d)}%</span>`;
  }
  const storeText = (c, id, t) => { const x = R().fullAt(c, id, t); return x === Infinity ? 'Store is full' : `Full in ${left(x - t)}`; };

  function lineButton(c, k) {
    const p = R().linePrice(c, k.id);
    return p === null ? `<span class="green">${Icon('check', 18)}</span>`
      : `<button class="btn small" data-act="rbline" data-arg="${k.id}" data-dis="rb:n:${k.id}" aria-label="Build a line for ${k.name.toLowerCase()}">${Icon('plus', 13)} ${Fmt.money(p, true)}</button>`;
  }
  const comingText = (c, k) => { const n = R().coming(c, k.id); return n ? `<span>+${n} being built</span>` : ''; };

  function kindCard(c, k, t) {
    return `<div class="card">
      <div style="display:flex;align-items:center;gap:10px"><div class="badge-ic">${Icon(k.icon, 20)}</div>
        <div class="grow"><div class="name">${k.name}</div>
          <div class="sub"><span>${V.plural(R().lines(c, k.id), 'line')}</span>${comingText(c, k)}<span>Price ${priceTag(c, k.id, t)}</span></div></div>${lineButton(c, k)}</div>
      <div class="bar" style="margin-top:12px"><i data-w="rb:w:${k.id}" style="width:${R().stockOf(c, k.id, t) / R().room(c, k.id) * 100}%"></i></div>
      <div class="sub muted" style="font-size:13px;margin:8px 0 10px" data-live="rb:f:${k.id}">${storeText(c, k.id, t)}</div>
      <button class="btn" data-act="rbsell" data-arg="${k.id}" data-dis="rb:s:${k.id}">Sell all <span class="sub" data-live="rb:v:${k.id}">${Fmt.money(R().worth(c, k.id, t), true)}</span></button>
    </div>`;
  }

  function teamsPart(s, t) {
    const at = Teams.places(s).filter(x => Teams.list(x).length);
    return `${View.section('Robot teams', `${Teams.total(s, t)} of ${K.team.total}`)}
      ${at.length ? `<div class="list">${at.map(x => `<button class="item" data-act="open" data-to="company" data-uid="${x.uid}">${View.logo(x)}
        <div class="grow"><div class="name">${x.name}</div><div class="sub">${Teams.active(x, t) ? `<span class="green">${V.pct(Teams.active(x, t))} income</span><span>next wears out in ${left(V.ends(x, t) - t)}</span>` : ''}${Teams.worn(x, t) ? `<span class="amber">${Teams.worn(x, t)} worn out</span>` : ''}</div></div>
        <div class="right">${V.plural(Teams.active(x, t), 'team')}</div></button>`).join('')}</div>` : ''}
      <button class="btn primary" data-act="rbteam">${Icon('robot', 18)} Put a team to work</button>
      <p class="hint">A team uses ${Fmt.money(K.team.worth, true)} of robots (at the usual price) of any kind. The company it works in earns 2% more, up to ${K.team.perCompany} teams each. Teams wear out after ${K.team.days} days. Cheap robots work just as well as dear ones.</p>`;
  }

  // Which robots, and where?
  function openTeams(c) {
    const pick = (p, t) => (p.kind && R().canStaff(c, p.kind, t) ? p.kind : (R().spare(c, t) || {}).id || null);
    UI.sheet({
      render(p, s, t) {
        const id = p.kind = pick(p, t), list = Teams.places(s);
        return `<div class="center">${View.logo(c, 28, 'lg')}<h2>Put a team to work</h2><p>${Teams.total(s, t)} of ${K.team.total} teams at work</p></div>
          <div class="list" style="background:var(--surface-2)">${R().mine(c).map(k => { const ok = R().canStaff(c, k.id, t);
            return `<button class="item" data-act="kind" data-arg="${k.id}" ${ok ? '' : 'disabled style="opacity:.5"'}><div class="badge-ic" style="margin:0">${Icon(k.icon, 20)}</div>
              <div class="grow"><div class="name">${k.name}</div><div class="sub"><span>${ok ? `Enough for ${V.plural(Math.floor((R().stockOf(c, k.id, t) + 1000) / K.team.worth), 'team')}` : 'Not enough yet'}</span><span>Price ${priceTag(c, k.id, t)}</span></div></div>
              ${k.id === id ? `<span class="green">${Icon('check', 18)}</span>` : ''}</button>`; }).join('')}</div>
          ${list.length ? `<div class="list" style="background:var(--surface-2)">${list.map(x => { const why = Teams.blocker(s, x, t), n = Teams.active(x, t);
            return `<div class="item">${View.logo(x)}<div class="grow"><div class="name">${x.name}</div><div class="sub"><span>${V.plural(n, 'team')}${n ? `, ${V.pct(n)}` : ''}</span>${Teams.worn(x, t) ? `<span class="amber">${Teams.worn(x, t)} worn out</span>` : ''}</div></div>
              <button class="btn small ${why || !id ? '' : 'primary'}" data-act="send" data-arg="${x.uid}" ${why || !id ? 'disabled' : ''}>${why === 'max' ? 'Full' : 'Send'}</button></div>`; }).join('')}</div>`
            : '<div class="card"><p style="margin:0">You need another company for them to work in.</p></div>'}
          <button class="btn" data-act="close-sheet">Done</button>`;
      },
      actions: {
        kind(id, el, p) { p.kind = id; return 'keep'; },
        send(uid, el, p) {
          const s = UI.state(), to = E.byUid(s, Number(uid)), t = UI.now();
          if (R().staff(s, c, p.kind, to, t)) UI.toast('robot', `A team works at ${to.name}`, `${V.pct(Teams.active(to, t))} income`);
          return 'keep';
        },
      },
    }, {});
  }

  CompanyScreens.robots = {
    status(c, t) {
      const n = R().mine(c).filter(k => R().isFull(c, k.id, t)).length;
      return `<span>${Icon('robot', 13)} ${n ? `${V.plural(n, 'store')} full` : `${R().mine(c).length} of ${K.kinds.length} kinds`}</span>`;
    },
    rowRight: c => `${Fmt.money(R().average(c))}<div class="sub">per hour, about</div>`,
    render(c, s, t) {
      shown = key(c, s, t);
      const rest = K.kinds.filter(k => !R().lines(c, k.id)), n = Object.values(c.lines).reduce((a, x) => a + x, 0);
      return `${View.hero(c, `Robot maker · ${V.plural(n, 'line')}`, t, { value: Fmt.perHr(R().average(c) * (1 + E.boostFor(s, c, t)) * E.perkIncome(s, c)), label: 'Made per hour, at the usual prices' })}
        ${View.section('Your robots', `New prices in <span data-live="rb:next">${left(R().nextPricesAt(c, t) - t)}</span>`)}
        ${R().mine(c).map(k => kindCard(c, k, t)).join('')}
        <p class="hint">Prices are compared with usual and change every ${K.priceHours} hours. The store holds ${K.storeHours} hours of work; when it's full, that kind stops. Servicing robots pays ${Fmt.perHr(K.base, true)} on top, whatever you do.</p>
        ${c.work.length ? `${View.section('Being built', `${c.work.length} of ${K.builders} at once`)}
        <div class="list">${c.work.map((w, i) => `<div class="item"><div class="badge-ic">${Icon(R().kind(w.id).icon, 20)}</div>
          <div class="grow"><div class="name">Line for ${R().kind(w.id).name.toLowerCase()}</div></div>
          <div class="right" data-live="rb:b:${i}">${left(w.endsAt - t)}</div></div>`).join('')}</div>` : ''}
        ${rest.length ? `${View.section('New kinds', `${K.kinds.length - rest.length} of ${K.kinds.length}`)}
        <div class="list">${rest.map(k => `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
          <div class="grow"><div class="name">${k.name}</div><div class="sub"><span class="green">${Fmt.perHr(k.perLine, true)} a line</span>${comingText(c, k)}</div></div>${lineButton(c, k)}</div>`).join('')}</div>` : ''}
        <p class="hint">A line takes ${View.hours(K.lineHours)}. At most ${K.linePrice.length} for each kind.</p>
        ${teamsPart(s, t)}
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Robots sold', Fmt.money(c.sales))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rb:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shown && key(c, s, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
      const out = { 'rb:next': left(R().nextPricesAt(c, t) - t), 'rb:tax': Fmt.money(c.taxDebt) };
      c.work.forEach((w, i) => { out['rb:b:' + i] = left(w.endsAt - t); });
      for (const k of K.kinds) out['rb:n:' + k.id] = !!R().buildBlocker(s, c, k.id);
      for (const k of R().mine(c)) {
        out['rb:w:' + k.id] = R().stockOf(c, k.id, t) / R().room(c, k.id);
        out['rb:f:' + k.id] = storeText(c, k.id, t);
        out['rb:v:' + k.id] = Fmt.money(R().worth(c, k.id, t), true);
        out['rb:s:' + k.id] = R().worth(c, k.id, t) < 1;
      }
      return out;
    },
    actions: {
      rbsell(c, id) {
        const t = UI.now(), frozen = E.isFrozen(c, t), got = R().sell(UI.state(), c, id, t);
        if (got) UI.toast('robot', `${R().kind(id).name} sold`, frozen ? 'The money waits until you pay the tax' : `About ${Fmt.money(got, true)}, before boosts`);
      },
      rbline(c, id) { if (R().build(UI.state(), c, id, UI.now())) UI.toast('robot', `Building a line for ${R().kind(id).name.toLowerCase()}`, `Ready in ${View.hours(K.lineHours)}`); },
      rbteam(c) { openTeams(c); },
    },
  };
})();
