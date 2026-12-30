/* =====================================================================
   screens/systems/abroad.js — OTHER COUNTRIES
   abroad    every country, yours first
   country   one country: what it earns, its tax, tariff and currency
   The rules are in js/systems/abroad.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.abroad, A = Abroad, G = GroupView, DAY = 24 * E.HOUR;
  const left = (x, t) => Fmt.time(Math.max(0, x.work.endsAt - t) / 1000);
  const badge = (id, on) => `<div class="badge-ic" style="font-weight:700;font-size:14px;--c:${on ? 'var(--accent)' : 'var(--muted)'}">${id.toUpperCase()}</div>`;
  const pc = x => Fmt.pct(x);
  // An amount in the country's own money.
  const local = (id, x) => A.country(id).sign + Fmt.money(x * A.country(id).per, true).slice(1);
  const rateText = (s, id, t) => (A.country(id).swing ? G.change(A.rate(s, id, t)) : 'Always the same');

  G.tile({ to: 'abroad', icon: 'globe', color: '#2fb0a8', name: 'Countries', sub: (s, t) => (s.abroad.list.length ? `${Fmt.money(A.total(s, t), true)}/hr from ${s.abroad.list.length === 1 ? 'one country' : `${s.abroad.list.length} countries`}` : 'Go abroad') });
  G.word('rate', (x, s, t) => { const c = A.country(x.to), y = A.at(s, x.to); return { icon: 'globe', tone: 'accent', go: `data-act="open" data-to="country" data-id="${x.to}"`, title: `A good day for the ${c.money}`, sub: `Bring ${Fmt.money(y.pot * A.rate(s, x.to, t), true)} home from ${c.name}.` }; });

  UI.screen('abroad', {
    title: 'Countries',
    render(p, s, t) {
      const mine = s.abroad.list, pots = mine.reduce((a, x) => a + x.pot * A.rate(s, x.id, t), 0), rest = K.countries.filter(c => !A.at(s, c.id));
      return `<div class="card"><div class="big-money ${mine.length ? 'green' : ''}">${Fmt.money(A.total(s, t))}</div><div class="big-label">From other countries per hour, after their tax</div></div>
        <button class="card item" style="margin-bottom:10px" data-act="auto"><div class="badge-ic">${Icon('refresh')}</div><div class="grow"><div class="name">Bring money home by itself</div>
          <div class="sub">${s.abroad.auto ? 'It arrives all the time, at the rate of the day' : `It waits there until you like the rate${pots ? `: ${Fmt.money(pots, true)}` : ''}`}</div></div><span class="pill ${s.abroad.auto ? 'green' : ''}">${s.abroad.auto ? 'On' : 'Off'}</span></button>
        ${mine.length ? `${View.section('Where you are')}<div class="list">${mine.map(x => `<button class="item" data-act="open" data-to="country" data-id="${x.id}">${badge(x.id, true)}<div class="grow"><div class="name">${A.country(x.id).name}</div>
          <div class="sub">${Sectors.byId(x.sector).name}, ${x.work ? `<span data-live="ab:${x.id}">${left(x, t)}</span>` : x.level ? K.steps[x.level - 1].name.toLowerCase() : ''}</div></div><div class="right green">${Fmt.money(A.perHr(s, x, t), true)}</div></button>`).join('')}</div>` : ''}
        ${rest.length ? `${View.section('Where you could go')}<div class="list">${rest.map(c => `<button class="item" data-act="open" data-to="country" data-id="${c.id}">${badge(c.id)}<div class="grow"><div class="name">${c.name}</div>
          <div class="sub">Tax ${pc(c.tax)}, tariff ${pc(A.tariff(s, c.id, t))}</div></div><div class="right">${Fmt.money(c.price, true)}</div></button>`).join('')}</div>` : ''}
        <p class="hint">Take a kind of business you know to another country. It needs no slot, and you owe no tax at home on what it makes there.</p>`;
    },
    live(p, s, t) { const out = {}; for (const x of s.abroad.list) if (x.work) out['ab:' + x.id] = left(x, t); return out; },
    actions: { auto() { const s = UI.state(); A.setAuto(s, !s.abroad.auto, UI.now()); } },
  });

  // Its currency: the last two weeks, with a line for "normal".
  function chart(s, id, t) {
    const c = A.country(id);
    if (!c.swing) return `<p class="hint" style="margin-bottom:0">The ${c.money} is tied to the dollar, so it never moves.</p>`;
    const y = d => 50 - (A.rate(s, id, t - d * DAY) - 1) / c.swing * 42, pts = Array.from({ length: 15 }, (_, i) => `${(i / 14 * 100).toFixed(1)},${y(14 - i).toFixed(1)}`).join(' ');
    return `<div class="rate"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="100" y1="50" y2="50"/><polyline points="${pts}"/></svg></div>
      <div class="big-label" style="text-align:center">The ${c.money}, last two weeks. The line is its normal value.</div>`;
  }
  function facts(s, c, sector, plant, t) {
    const goods = A.isGoods(sector), days = Math.max(1, Math.ceil(A.dealIn(c.id, t)));
    return `<div class="card tight">${View.kv('Its tax', pc(c.tax))}${View.kv('Tariff on goods', goods ? (plant ? '<span class="green">None: made there</span>' : pc(A.tariff(s, c.id, t))) : '<span class="green">None: a service</span>')}
      ${goods && !plant ? View.kv('Next trade deal in', `${days} day${days === 1 ? '' : 's'}`) : ''}${View.kv(`The ${c.money} today`, rateText(s, c.id, t))}${chart(s, c.id, t)}</div>`;
  }

  UI.screen('country', {
    title: p => A.country(p.id).name,
    render(p, s, t) {
      const c = A.country(p.id), x = A.at(s, p.id);
      if (!x) {
        const can = A.sectors(s);
        if (!can.some(y => y.id === p.sec)) p.sec = (can.find(y => c.best.includes(y.id)) || can[0] || {}).id;
        const per = p.sec ? A.net(s, c.id, p.sec, 1, false, t) * A.rate(s, c.id, t) : 0;
        return `<div class="card"><p style="margin:0">Best for ${c.best.map(y => `<b>${Sectors.byId(y).name}</b>`).join(' and ')}: ${pc(K.best - 1)} more income.</p></div>
          ${can.length ? `${View.section('What do you take there?')}<div class="seg">${can.map(y => `<button class="${y.id === p.sec ? 'on' : ''}" data-act="sec" data-arg="${y.id}">${y.name}</button>`).join('')}</div>
          <div class="card tight">${View.kv('Earns at first', `<span class="green">${Fmt.money(per, true)} per hour</span>`)}${View.kv('Pays for itself in', Fmt.time(c.price / per * 3600))}${View.kv('Opens in', Fmt.time(E.quick(s, K.steps[0].hours) * 3600))}</div>
          <button class="btn primary" data-act="go" data-dis="ct:open">Open for ${Fmt.money(c.price, true)}</button>` : '<p class="hint">Open a company at home first. You can only take abroad what you know.</p>'}
          ${p.sec ? `${View.section('The country')}${facts(s, c, p.sec, false, t)}<p class="hint">Goods made at home pay the tariff. Services pay none, but earn ${pc(1 - K.services)} less far from home.</p>` : ''}`;
      }
      const n = A.nextStep(x), sec = Sectors.byId(x.sector), more = n ? (A.net(s, x.id, x.sector, x.level + 1, x.plant, t) - A.net(s, x.id, x.sector, x.level, x.plant, t)) * A.rate(s, x.id, t) : 0;
      const plantMore = (A.net(s, x.id, x.sector, x.level, true, t) - A.net(s, x.id, x.sector, x.level, false, t)) * A.rate(s, x.id, t), pot = x.pot * A.rate(s, x.id, t), cost = A.rushCost(s, x.id, t);
      return `<div class="card"><div class="big-money green">${Fmt.money(A.perHr(s, x, t))}</div><div class="big-label">Per hour after its tax, ${local(x.id, A.perHr(s, x, t) / A.rate(s, x.id, t))} in its own money</div>
          <div style="margin-top:12px">${View.kv('Business', `${sec.name}${c.best.includes(x.sector) ? ` <span class="green">+${pc(K.best - 1)}</span>` : ''}`)}${View.kv('Size', x.level ? `${K.steps[x.level - 1].name} (${x.level} of ${K.steps.length})` : 'Opening')}</div></div>
        ${x.pot > 0 || !s.abroad.auto ? `<div class="card tight">${View.kv('Waiting there', `<span data-live="ct:loc">${local(x.id, x.pot)}</span>`)}${View.kv('Worth today', Fmt.money(pot, true), 'ct:pot')}
          <button class="btn primary" style="margin-top:8px" data-act="bring" data-dis="ct:nopot">Bring it home</button></div>` : ''}
        ${x.work ? `<div class="card tight">${View.kv(x.work.kind === 'plant' ? 'Building a plant' : n.name, left(x, t), 'ct:left')}<button class="btn" style="margin-top:8px" data-act="rush" ${s.stars < cost ? 'disabled' : ''}>Finish now ${View.starCost(cost)}</button></div>` : `
          ${n ? `<div class="card tight"><b>${n.name}</b>${View.kv('Earns more per hour', `<span class="green">+${Fmt.money(more, true)}</span>`)}${View.kv('Takes', Fmt.time(E.quick(s, n.hours) * 3600))}
            <button class="btn primary" style="margin-top:8px" data-act="grow" data-dis="ct:grow">Grow for ${Fmt.money(A.stepPrice(x), true)}</button></div>` : '<p class="hint green">You are as big here as you can be.</p>'}
          ${A.isGoods(x.sector) && !x.plant ? `<div class="card tight"><b>Build a plant there</b><p class="hint" style="margin:4px 0">You make it on the spot, so you never pay the tariff again. Worth more the bigger you are.</p>${View.kv('Earns more now', `<span class="green">+${Fmt.money(plantMore, true)}</span>`)}
            <button class="btn" style="margin-top:8px" data-act="plant" data-dis="ct:plant">Build for ${Fmt.money(A.plantPrice(x.id), true)}</button></div>` : ''}`}
        ${View.section('The country')}${facts(s, c, x.sector, x.plant, t)}
        <div class="card tight">${View.kv('Put in', Fmt.money(x.invested, true))}${View.kv('Earned so far', Fmt.money(x.earned, true))}</div>
        <button class="btn danger" data-act="leave">Leave ${c.name}</button>`;
    },
    live(p, s, t) {
      const x = A.at(s, p.id), c = A.country(p.id);
      if (!x) return { 'ct:open': s.cash < c.price };
      return { 'ct:grow': s.cash < A.stepPrice(x), 'ct:plant': s.cash < A.plantPrice(x.id), 'ct:nopot': !(x.pot > 0), 'ct:loc': local(x.id, x.pot), 'ct:pot': Fmt.money(x.pot * A.rate(s, x.id, t), true), ...(x.work ? { 'ct:left': left(x, t) } : {}) };
    },
    actions: {
      sec(id, el, p) { p.sec = id; },
      go(a, el, p) { if (A.open(UI.state(), p.id, p.sec, UI.now())) UI.toast('globe', `Hello, ${A.country(p.id).name}`); else UI.toast('alert', 'Not enough cash', '', true); },
      grow(a, el, p) { if (A.grow(UI.state(), p.id, UI.now())) UI.toast('globe', 'Work has started'); },
      plant(a, el, p) { if (A.build(UI.state(), p.id, UI.now())) UI.toast('factory', 'Building has started'); },
      rush(a, el, p) { if (A.rush(UI.state(), p.id, UI.now())) UI.toast('clock', 'Finished', ''); },
      bring(a, el, p) { const got = A.bring(UI.state(), p.id, UI.now()); if (got) UI.toast('coins', `${Fmt.money(got, true)} came home`); },
      leave(a, el, p) {
        const c = A.country(p.id);
        UI.confirm({ icon: 'trash', color: 'var(--red)', title: `Leave ${c.name}?`, body: `You get back <b>${Fmt.money(A.leaveValue(UI.state(), p.id, UI.now()))}</b>: ${pc(K.back)} of what you put in, plus any money waiting there. This can't be undone.`, ok: 'Leave', danger: true,
          onOk: () => { if (A.leave(UI.state(), p.id, UI.now())) UI.toast('globe', `You left ${c.name}`); } });
      },
    },
  });
})();
