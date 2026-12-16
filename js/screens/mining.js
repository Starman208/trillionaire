/* =====================================================================
   screens/mining.js — THE MINING COMPANY'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then one card per crew (what it's digging and how much is
   left). Below: the sites found so far, and surveys for each mineral.
   The rules are in js/biz/mining.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.mining, HOUR = E.HOUR;
  const M = () => E.mechanics.mining;
  const left = ms => Fmt.time(ms / 1000);

  function crewCard(w, i, t) {
    const m = M().mineral((w.dig || w.mine || {}).mineral);
    if (!m) return `<div class="item"><div class="badge-ic" style="--c:var(--amber)">${Icon('pickaxe', 20)}</div>
      <div class="grow"><div class="name">Crew ${i + 1}</div><div class="sub">Waiting for a site</div></div></div>`;
    const share = w.dig ? 1 - (w.dig.until - t) / (m.hours * HOUR) : (w.mine.endsAt - t) / (w.mine.endsAt - w.mine.at);
    return `<div class="item"><div class="badge-ic">${Icon(m.icon, 20)}</div>
      <div class="grow"><div class="name">${m.name} mine</div>
        <div class="sub"><span>Crew ${i + 1}</span><span data-live="mi:t:${i}">${crewText(w, t)}</span></div>
        <div class="bar ${w.dig ? 'amber' : ''}" style="margin-top:7px"><i data-w="mi:w:${i}" style="width:${share * 100}%"></i></div></div>
      <div class="right ${w.dig ? 'muted' : 'green'}">${Fmt.money(M().mineIncome(w.dig || w.mine), true)}<div class="sub">${w.dig ? 'once open' : 'per hour'}</div></div></div>`;
  }
  const crewText = (w, t) => (w.dig ? `Opens in ${left(w.dig.until - t)}` : w.mine ? `Runs dry in ${left(w.mine.endsAt - t)}` : '');

  const incomeText = x => {
    const per = M().mineral(x.mineral).perHr;
    return x.known ? Fmt.perHr(per * x.rich, true) : `${Fmt.money(per * x.rlo, true)} to ${Fmt.perHr(per * x.rhi, true)}`;
  };
  const daysText = x => (x.known ? `${x.days} days` : `${x.lo} to ${x.hi} days`);

  function siteCard(x, t) {
    const m = M().mineral(x.mineral);
    return `<div class="card">
      <div class="item" style="padding:0 0 10px"><div class="badge-ic">${Icon(m.icon, 20)}</div>
        <div class="grow"><div class="name">Site ${x.id}: ${m.name.toLowerCase()}</div>
          <div class="sub">${x.known ? '<span class="green">Exact numbers</span>' : 'Rough estimate'}</div></div>
        <button class="icon-btn" data-act="midrop" data-arg="${x.id}" aria-label="Forget this site">${Icon('trash', 18)}</button></div>
      ${View.kv('Earns', `<span class="green">${incomeText(x)}</span>`)}
      ${View.kv('Lasts', daysText(x))}
      ${x.look ? View.kv('Closer look', View.timerPill('mi:l:' + x.id, (x.look - t) / 1000))
        : `<div class="row2" style="margin-top:8px">
          <button class="btn stack" data-act="milook" data-arg="${x.id}" ${x.known ? 'disabled' : `data-dis="mi:nl:${x.id}"`}>${x.known ? 'Checked' : 'Closer look'}<span class="sub">${x.known ? 'Nothing more to learn' : `${Fmt.money(M().lookCost(x), true)} · ${K.lookTime}h`}</span></button>
          <button class="btn primary stack" data-act="midig" data-arg="${x.id}" data-dis="mi:nd:${x.id}">Open a mine<span class="sub">${Fmt.money(M().digCost(x.mineral), true)} · ${m.hours}h</span></button></div>`}
    </div>`;
  }

  CompanyScreens.mining = {
    status(c, t) {
      const idle = M().idle(c);
      return `<span>${Icon('pickaxe', 13)} ${c.crews.filter(w => w.mine).length}/${c.crews.length} crews digging</span>` +
        (idle ? `<span class="pill amber">${idle} idle</span>` : '');
    },

    render(c, s, t) {
      const price = M().nextCrewPrice(c);
      const full = c.sites.length + K.sitesPerSurvey > K.maxSites;
      return `${View.hero(c, 'Mining', t)}
        ${View.section('Crews', `${c.crews.length}`)}
        <div class="list">${c.crews.map((w, i) => crewCard(w, i, t)).join('')}</div>
        ${price === null ? '' : `<button class="btn" data-act="micrew" data-dis="mi:nc">${Icon('plus', 18)} Hire crew ${c.crews.length + 1} <span class="sub">${Fmt.money(price, true)}</span></button>`}
        ${View.section('Sites found', `${c.sites.length} of ${K.maxSites}`)}
        ${c.sites.length ? c.sites.map(x => siteCard(x, t)).join('')
          : `<div class="card empty">${Icon('search', 32)}<div>No sites yet. Survey for a mineral below.</div></div>`}
        ${View.section('Survey for a mineral')}
        ${c.survey ? `<div class="card tight">${View.kv(`Looking for ${M().mineral(c.survey.mineral).name.toLowerCase()}`, View.timerPill('mi:survey', (c.survey.until - t) / 1000))}</div>` : ''}
        ${!c.survey && full ? `<p class="hint">Your list of sites is full. Open a mine or forget a site to survey again.</p>` : ''}
        <div class="list">${K.minerals.map(m => `<div class="item"><div class="badge-ic">${Icon(m.icon, 20)}</div>
            <div class="grow"><div class="name">${m.name}</div><div class="sub">About ${Fmt.perHr(m.perHr, true)}</div></div>
            <button class="btn small primary" data-act="misurvey" data-arg="${m.id}" data-dis="mi:ns:${m.id}">${Fmt.money(M().surveyCost(m.id), true)}</button></div>`).join('')}</div>
        <p class="hint">A survey takes ${K.surveyTime} hour and finds ${K.sitesPerSurvey} sites. Opening a mine costs about ${K.digHours} hours of its income. Each mine runs dry after ${K.days[0]} to ${K.days[1]} days.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Mines opened', Fmt.count(c.opened))}
          ${View.kv('Spent on surveys and mines', Fmt.money(c.digSpent))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'mi:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'mi:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      const out = { 'mi:earned': Fmt.money(c.earned), 'mi:tax': Fmt.money(c.taxDebt), 'mi:nc': s.cash < (M().nextCrewPrice(c) ?? Infinity) };
      if (c.survey) out['mi:survey'] = left(c.survey.until - t);
      c.crews.forEach((w, i) => {
        out['mi:t:' + i] = crewText(w, t);
        if (w.dig) out['mi:w:' + i] = 1 - (w.dig.until - t) / (M().mineral(w.dig.mineral).hours * HOUR);
        else if (w.mine) out['mi:w:' + i] = (w.mine.endsAt - t) / (w.mine.endsAt - w.mine.at);
      });
      for (const x of c.sites) {
        if (x.look) out['mi:l:' + x.id] = left(x.look - t);
        out['mi:nl:' + x.id] = s.cash < M().lookCost(x);
        out['mi:nd:' + x.id] = s.cash < M().digCost(x.mineral);
      }
      for (const m of K.minerals) out['mi:ns:' + m.id] = !!M().surveyBlocker(s, c, m.id);
      return out;
    },

    actions: {
      misurvey(c, id) {
        if (M().survey(UI.state(), c, id, UI.now())) UI.toast('search', `Looking for ${M().mineral(id).name.toLowerCase()}`, `Sites in ${K.surveyTime}h`);
      },
      milook(c, id) { if (M().look(UI.state(), c, Number(id), UI.now())) UI.toast('search', 'Taking a closer look', `Exact numbers in ${K.lookTime}h`); },
      midrop(c, id) { M().drop(c, Number(id)); },
      micrew(c) { if (M().buyCrew(UI.state(), c)) UI.toast('users', `Crew ${c.crews.length} hired`, 'Find it a site'); },
      midig(c, id) { openDig(c, Number(id)); },
    },
  };

  // Which crew goes? A free one is suggested; a busy one leaves its mine.
  function openDig(c, siteId) {
    const free = c.crews.findIndex(w => !w.mine && !w.dig);
    UI.sheet({
      render(p, s, t) {
        const x = M().site(c, siteId), m = M().mineral(x.mineral), w = c.crews[p.crew];
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('mining').accent}">${Icon(m.icon, 28)}</div>
            <h2>Open ${/^[aeiou]/i.test(m.name) ? 'an' : 'a'} ${m.name.toLowerCase()} mine</h2><p>Site ${x.id}: ${incomeText(x)} for ${daysText(x)}.</p></div>
          <div class="list" style="background:var(--surface-2)">${c.crews.map((y, i) => `<button class="item" data-act="pick" data-arg="${i}" ${y.dig ? 'disabled style="opacity:.45"' : ''}>
            <span class="toggle ${p.crew === i ? 'on' : ''}">${Icon('check', 16)}</span>
            <div class="grow"><div class="name">Crew ${i + 1}</div><div class="sub">${y.dig ? 'Opening a mine' : y.mine ? `${M().mineral(y.mine.mineral).name}, ${left(y.mine.endsAt - t)} left` : 'Free'}</div></div></button>`).join('')}</div>
          ${w && w.mine ? `<p style="color:var(--amber)">Crew ${p.crew + 1} leaves its ${M().mineral(w.mine.mineral).name.toLowerCase()} mine now. What's left in it is lost.</p>` : ''}
          <button class="btn primary" data-act="go" data-dis="md:no" ${w ? '' : 'disabled'}>Open for ${Fmt.money(M().digCost(x.mineral), true)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s) => ({ 'md:no': !!M().digBlocker(s, c, siteId, p.crew) }),
      actions: {
        pick(i, el, p) { p.crew = Number(i); return 'keep'; },
        go(a, el, p) {
          const m = M().mineral(M().site(c, siteId).mineral);
          if (M().dig(UI.state(), c, siteId, p.crew, UI.now())) UI.toast('pickaxe', `Opening a mine: ${m.name.toLowerCase()}`, `Ready in ${m.hours}h`);
          else UI.toast('alert', 'Not enough cash', '', true);
        },
      },
    }, { crew: free });
  }
})();
