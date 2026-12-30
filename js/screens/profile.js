/* =====================================================================
   screens/profile.js — PROFILE AND SETTINGS
   ---------------------------------------------------------------------
   profile     fortune (net worth chart, coloured bar per category), taxes
               card, rich-list rank, company history, statistics, earned by source, badges,
               settings list
   theme       pick a colour theme
   numfmt      pick how money is written ($4.1M / 4,100,199 / 41,00,199)
   credits     where each real photo comes from
   (Backup & restore has its own file: backup.js)
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, HOUR = E.HOUR;

  // Themes offered in Settings. `bg` and `dot` are only for the preview.
  const THEMES = [
    { id: 'graphite', name: 'Graphite',      bg: '#151518', dot: '#3b82f6' },
    { id: 'oled',     name: 'OLED Black',    bg: '#000000', dot: '#3b82f6' },
    { id: 'midnight', name: 'Midnight Blue', bg: '#0f1628', dot: '#4c8dff' },
    { id: 'forest',   name: 'Forest',        bg: '#0f1a15', dot: '#2fb87f' },
    { id: 'plum',     name: 'Plum',          bg: '#18111d', dot: '#a274f5' },
    { id: 'gold',     name: 'Black & Gold',  bg: '#171510', dot: '#d9b04c' },
    { id: 'ember',    name: 'Ember',         bg: '#1b1411', dot: '#e8703a' },
    { id: 'rosewood', name: 'Rosewood',      bg: '#1d1015', dot: '#f07fa4' },
    { id: 'ocean',    name: 'Ocean',         bg: '#0b1c1f', dot: '#2cc8d6' },
    { id: 'espresso', name: 'Espresso',      bg: '#1c1714', dot: '#d9b796' },
    { id: 'mono',     name: 'Mono',          bg: '#171717', dot: '#f0f0f0' },
    { id: 'light',    name: 'Light',         bg: '#ffffff', dot: '#2563eb', light: true },
    { id: 'ivory',    name: 'Ivory',         bg: '#fffdf7', dot: '#1f5c42', light: true },
    { id: 'blush',    name: 'Blush',         bg: '#ffffff', dot: '#a81e5b', light: true },
  ];
  const NUMFMTS = [
    { id: 'short',  name: 'Short',          ex: '$4.1M' },
    { id: 'intl',   name: 'Full',           ex: '$4,100,199' },
    { id: 'indian', name: 'Full (Indian)',  ex: '$41,00,199' },
  ];

  // Applies the saved theme and number style (also used by main.js).
  window.applySettings = s => {
    document.documentElement.dataset.theme = s.settings.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0a0a0b';
    Fmt.setStyle(s.settings.numFmt);
  };

  const fmtAge = ms => Fmt.time(ms / 1000);

  /* ---------- Profile home ---------- */
  UI.screen('profile', {
    title: 'Profile',
    big: true,
    render(p, s, t) {
      const nw = E.netWorth(s, t), biz = E.businessValue(s, t);
      // One colour per part of your fortune; items split by kind.
      const parts = [
        { name: 'Balance',    v: s.cash, c: '#3b82f6' },
        { name: 'Businesses', v: biz,    c: '#34d399' },
        ...D.items.cats.map(k => ({ name: k.name, v: Items.value(s, k.id), c: k.color })),
        { name: 'Real estate', v: RealEstate.value(s), c: '#2dd4bf' },
        { name: 'Headquarters', v: HQ.value(s), c: '#a78bfa' },
        { name: 'Shares', v: Shares.value(s, t), c: '#f472b6' },
        { name: 'Countries', v: E.portfolioValue(s, 'abroad', t), c: '#2fb0a8' },
      ];
      const whole = parts.reduce((a, x) => a + Math.max(0, x.v), 0);       // more than your fortune when you have loans
      const bar = parts.filter(x => x.v > 0).map(x => `<i style="width:${x.v / Math.max(nw, whole) * 100}%;background:${x.c}"></i>`).join('');
      const legend = parts.filter(x => x.v > 0 || x.name === 'Real estate').map(x => `<div><i style="background:${x.c}"></i>${x.name}<span class="v">${Fmt.money(x.v, true)}</span></div>`).join('');
      const rank = Weekly.richRank(nw);
      const vehicles = s.companies.filter(c => c.batches).reduce((a, c) => a + E.mechanics.fleet.activeCount(c, t), 0);
      // Who earned the most: businesses, rent and dividends in one list, biggest first.
      // Only the top 3 show until "Show all" is tapped (p.allEarners remembers that).
      const badge = (icon, color) => `<div class="badge-ic" style="--c:${color}">${Icon(icon, 18)}</div>`;
      const earners = [
        ...Object.entries(s.earnedBy).map(([id, v]) => ({ icon: View.typeIcon(id, 18), name: E.type(id).name, v })),
        { icon: badge('building', '#2dd4bf'), name: 'Rent (real estate)', v: s.rentEarned || 0 },
        { icon: badge('bar-chart', '#f472b6'), name: 'Dividends (shares)', v: s.dividends || 0 },
      ].filter(x => x.v > 0).sort((a, b) => b.v - a.v);
      const earned = (p.allEarners ? earners : earners.slice(0, 3))
        .map(x => `<div class="item">${x.icon}<div class="grow name">${x.name}</div><div class="right">${Fmt.money(x.v)}</div></div>`).join('');
      const due = E.closestTaxDue(s);
      const badges = D.badges.map(b => `<div class="badge ${s.badges[b.id] ? 'got' : ''}">${Icon(b.icon, 24)}${b.name}</div>`).join('');

      const setting = (to, icon, name, value) => `<button class="item" data-act="open" data-to="${to}">
        <div class="badge-ic" style="width:34px;height:34px;border-radius:10px">${Icon(icon, 18)}</div>
        <div class="grow name">${name}</div><span class="muted">${value || ''}</span>${Icon('chevron-right', 18)}</button>`;

      return `<div class="card">
          <div class="big-money" data-live="p:nw">${Fmt.money(nw)}</div>
          <div class="big-label">Fortune</div>
          ${Chart.block(s, t)}
          <div class="stackbar">${bar}</div>
          <div class="legend">${legend}</div>
          ${Loans.debt(s) ? View.kv('Loans, taken off your fortune', `<span class="red">−${Fmt.money(Loans.debt(s), true)}</span>`) : ''}
        </div>

        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="taxes">
          <div class="badge-ic">${Icon('receipt')}</div>
          <div class="grow"><div class="name">Taxes</div>
            <div class="sub">${due === Infinity ? 'Nothing owed' : `Next payment in <span data-live="p:due">${Fmt.time((due - t) / 1000)}</span>`}</div></div>
          <div class="right" data-live="p:debt">${Fmt.money(E.totalTaxDebt(s))}</div>${Icon('chevron-right', 18)}
        </button>

        ${TakeoverView.card(s, t, rank)}

        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="history">
          <div class="badge-ic" style="--c:var(--green)">${Icon('clock')}</div>
          <div class="grow"><div class="name">Company history</div><div class="sub">Companies, milestones, property and more</div></div>
          ${Icon('chevron-right', 18)}
        </button>

        ${View.section('Your legacy')}
        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="hq">
          <div class="badge-ic">${Icon('building')}</div>
          <div class="grow"><div class="name">Headquarters</div><div class="sub">${s.hq ? `${HQ.city(s.hq.city).name}${s.hq.work ? `. ${HQ.dept(s.hq.work.dept).name}: <span data-live="p:hq">${Fmt.time((s.hq.work.endsAt - t) / 1000)}</span>` : ''}` : 'A building of your own'}</div></div>
          ${Icon('chevron-right', 18)}
        </button>
        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="giving">
          <div class="badge-ic" style="--c:var(--red)">${Icon('heart')}</div>
          <div class="grow"><div class="name">Charitable foundation</div><div class="sub">${s.giving.lives ? `${Fmt.count(s.giving.lives)} lives changed` : 'Give money, change lives'}</div></div>
          ${Icon('chevron-right', 18)}
        </button>

        ${View.section('Statistics')}
        <div class="card tight">
          ${View.kv('Companies', `${s.companies.length}`)}
          ${s.takeovers.done ? View.kv('Companies taken over', Fmt.count(s.takeovers.done)) : ''}
          ${View.kv('Mergers completed', Fmt.count(s.mergersDone || 0))}
          ${s.orders.done ? View.kv('Big orders completed', Fmt.count(s.orders.done)) : ''}
          ${s.rival.n ? View.kv('Weekly races won', `${Fmt.count(s.rival.wins)} of ${Fmt.count(s.rival.n)}`) : ''}
          ${s.rockets.n ? View.kv('Rockets launched', `${Fmt.count(s.rockets.n)} (${Fmt.count(s.rockets.ok)} worked)`) : ''}
          ${s.prizes ? View.kv('Prize money', Fmt.money(s.prizes)) : ''}
          ${View.kv('Vehicles on the road', Fmt.count(vehicles))}
          ${D.items.cats.map(k => View.kv(k.name + ' owned', Fmt.count(Items.owned(s, k.id).length) + (k.unique ? ' / ' + k.list.length : ''))).join('')}
          ${View.kv('Spent on items', Fmt.money(s.itemsSpent || 0))}
          ${View.kv('Properties owned', Fmt.count((s.props || []).length) + ' / ' + RealEstate.all().length)}
          ${View.kv('Rent collected', Fmt.money(s.rentEarned || 0))}
          ${View.kv('Dividends collected', Fmt.money(s.dividends || 0))}
          ${View.kv('Profit on sold shares', Fmt.money(s.sharesGain || 0))}
          ${View.kv('Earned in total', Fmt.money(s.totalEarned), 'p:earned')}
          ${s.giving.given ? View.kv('Given to charity', Fmt.money(s.giving.given)) : ''}
          ${View.kv('Tax paid', Fmt.money(s.totalTaxPaid))}
          ${View.kv('Stars earned', Fmt.count(s.starsEarned || 0))}
          ${View.kv('Playing for', fmtAge(t - s.createdAt), 'p:age')}
        </div>
        ${earned ? View.section('Earned by') + `<div class="list">${earned}</div>` : ''}
        ${earners.length > 3 ? `<button class="btn" style="margin-top:10px" data-act="earners">${p.allEarners ? 'Show top 3' : `Show all ${earners.length}`}</button>` : ''}

        <div class="list" style="margin-top:12px">${setting('stars', 'star', 'Stars & milestones', Fmt.count(s.stars || 0))}</div>

        ${View.section('Badges', `${Object.keys(s.badges).length}/${D.badges.length}`)}
        <div class="badges">${badges}</div>

        ${View.section('Settings')}
        <div class="list">
          ${setting('theme', 'palette', 'Theme', THEMES.find(x => x.id === s.settings.theme).name)}
          ${setting('numfmt', 'hash', 'Number format', NUMFMTS.find(x => x.id === s.settings.numFmt).ex)}
          ${setting('backup', 'download', 'Backup & restore')}
          ${setting('credits', 'image', 'Photo credits')}
          ${setting('devmode', 'wrench', 'Developer mode', s.dev ? 'On' : 'Off')}
        </div>
        <button class="btn danger" data-act="reset">${Icon('trash', 18)} Start over</button>
        <p class="hint" style="text-align:center">Version 4.0 beta · your game is saved on this phone only.</p>`;
    },
    live(p, s, t) {
      const due = E.closestTaxDue(s);
      return {
        'p:nw': Fmt.money(E.netWorth(s, t)), 'p:debt': Fmt.money(E.totalTaxDebt(s)),
        'p:hq': s.hq && s.hq.work ? Fmt.time((s.hq.work.endsAt - t) / 1000) : '',
        'p:due': Fmt.time((due - t) / 1000),
        'p:earned': Fmt.money(s.totalEarned), 'p:age': fmtAge(t - s.createdAt),
        ...Chart.live(s, t),
      };
    },
    actions: {
      range: id => Chart.setRange(id),
      earners(arg, el, p) { p.allEarners = !p.allEarners; },
      reset() {
        UI.confirm({
          icon: 'trash', color: 'var(--red)', title: 'Start over?',
          body: 'This deletes your companies and money and starts a new game with $10K. Make a backup first if you might want it back.' + (UI.state().dev ? '' : ' Your daily copies are kept.'),
          ok: 'Delete everything', danger: true,
          onOk: () => (UI.state().dev ? Main.resetDev() : Main.replaceState(E.newGame(Date.now()))),
        });
      },
    },
  });

  /* ---------- Theme ---------- */
  UI.screen('theme', {
    title: 'Theme',
    render(p, s) {
      // One list per heading; `light: true` decides which one a theme is in.
      const list = themes => `<div class="list">${themes.map(th => `<button class="item" data-act="set" data-arg="${th.id}">
        <div class="swatch" style="background:${th.bg}"><i style="background:${th.dot}"></i></div>
        <div class="grow name">${th.name}</div>
        ${s.settings.theme === th.id ? `<span class="check">${Icon('check', 20)}</span>` : ''}</button>`).join('')}</div>`;
      return View.section('Dark') + list(THEMES.filter(x => !x.light)) + View.section('Light') + list(THEMES.filter(x => x.light));
    },
    actions: { set(id) { const s = UI.state(); s.settings.theme = id; applySettings(s); } },
  });

  /* ---------- Number format ---------- */
  UI.screen('numfmt', {
    title: 'Number format',
    render(p, s) {
      return `<div class="list">${NUMFMTS.map(f => `<button class="item" data-act="set" data-arg="${f.id}">
        <div class="grow"><div class="name">${f.name}</div><div class="sub">${f.ex}</div></div>
        ${s.settings.numFmt === f.id ? `<span class="check">${Icon('check', 20)}</span>` : ''}</button>`).join('')}</div>
        <p class="hint">Amounts over a quadrillion always use the short form.</p>`;
    },
    actions: { set(id) { const s = UI.state(); s.settings.numFmt = id; applySettings(s); } },
  });

  /* ---------- Developer mode ----------
     A separate test game with $1 quadrillion and every slot unlocked,
     plus buttons to refill cash and fast-forward time. Your real game is
     kept safe in its own save and comes back when you switch off. */
  UI.screen('devmode', {
    title: 'Developer mode',
    render(p, s) {
      const on = !!s.dev;
      const skip = h => `<button class="btn stack" data-act="skip" data-arg="${h}">${Icon('clock', 18)}<span class="sub">+${h}h</span></button>`;
      return `<div class="card">
          <div class="item" style="padding:0">
            <div class="badge-ic" style="--c:var(--amber)">${Icon('wrench')}</div>
            <div class="grow"><div class="name">Developer mode</div>
              <div class="sub">${on ? 'On: you are playing the test game' : 'Off: you are playing your real game'}</div></div>
          </div>
          <button class="btn ${on ? '' : 'primary'}" style="margin-top:14px" data-act="toggle">${on ? 'Switch off and go back to my game' : 'Switch on'}</button>
        </div>
        <p class="hint">Developer mode is a separate test game: $1 quadrillion to spend and every business slot unlocked, so you can try anything. Your real game is saved separately and comes back exactly as it was when you switch off (it keeps earning meanwhile, as if the app were closed).</p>
        ${on ? `${View.section('Tools')}
          <button class="btn" data-act="refill">${Icon('coins', 18)} Refill to $1 quadrillion</button>
          ${View.section('Fast-forward time')}
          <div class="row3">${skip(1)}${skip(24)}${skip(72)}</div>
          <p class="hint">Jumps the test game ahead: upgrades finish, cars wear out and tax deadlines pass, as if you'd been away.</p>
          <button class="btn danger" data-act="reset">${Icon('trash', 18)} Start the test game over</button>` : ''}`;
    },
    actions: {
      toggle() {
        const on = !UI.state().dev;
        Main.setDevMode(on);
        UI.openIn('profile', 'devmode');
        UI.toast('wrench', on ? 'Developer mode on' : 'Back to your game', on ? 'Test game with $1 quadrillion' : 'Developer mode off');
      },
      refill() { Main.refillDev(); UI.toast('coins', 'Cash refilled'); },
      skip(h) {
        const r = Main.skipTime(Number(h));
        if (r) UI.toast('clock', `Skipped ${h}h`, `Earned ${Fmt.money(r.earned)}`);
      },
      reset() {
        UI.confirm({
          icon: 'trash', color: 'var(--red)', title: 'Start the test game over?',
          body: 'Only the developer test game is reset. Your real game is not touched.',
          ok: 'Reset test game', danger: true,
          onOk: () => { Main.resetDev(); UI.openIn('profile', 'devmode'); },
        });
      },
    },
  });

  /* ---------- Photo credits ---------- */
  UI.screen('credits', {
    title: 'Photo credits',
    render() {
      const list = Media.credits();
      return `<p class="hint">Vehicle photos are loaded from Wikipedia articles and are hosted by Wikimedia Commons, mostly under free licences (CC BY-SA and similar). Tap one to see its author and licence.</p>
        ${list.length ? `<div class="list">${list.map(([title, v]) => `<a class="item" href="${v.file || v.page}" target="_blank" rel="noopener">
          ${Media.photo(title, 'image', 'thumb')}
          <div class="grow"><div class="name">${v.name || title.replace(/_/g, ' ')}</div><div class="sub">${v.file ? 'Wikimedia Commons' : 'Wikipedia'}</div></div>
          ${Icon('external', 18)}</a>`).join('')}</div>`
        : `<div class="card empty">${Icon('image', 34)}<div>No photos loaded yet.</div></div>`}`;
    },
  });


})();
