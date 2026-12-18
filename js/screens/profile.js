/* =====================================================================
   screens/profile.js — PROFILE AND SETTINGS
   ---------------------------------------------------------------------
   profile     fortune (net worth chart, coloured bar per category), taxes
               card, rich-list rank, company history, statistics, earned by source, badges,
               settings list
   theme       pick a colour theme
   numfmt      pick how money is written ($4.1M / 4,100,199 / 41,00,199)
   backup      copy your save as a code, or paste one to restore
   credits     where each real photo comes from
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
    { id: 'light',    name: 'Light',         bg: '#ffffff', dot: '#2563eb' },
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

  /* Your place on an imaginary world rich list. Roughly how many people
     in the real world have more than a given fortune (a rough guide,
     not real data): about 60 million have $1M, about 2,800 have $1B,
     and nobody has much over $400B. In between we draw a smooth line
     (on a log scale) through these points. */
  const RICH = [[1e3, 3e9], [1e5, 3e8], [1e6, 6e7], [1e7, 2.5e6], [1e8, 1e5], [1e9, 2800], [1e10, 400], [1e11, 15], [4e11, 0]];
  function richRank(w) {
    if (w <= RICH[0][0]) return Math.round(RICH[0][1]);
    for (let i = 1; i < RICH.length; i++) {
      const [w0, n0] = RICH[i - 1], [w1, n1] = RICH[i];
      if (w <= w1) {
        const f = Math.log(w / w0) / Math.log(w1 / w0);
        const n = n1 === 0 ? n0 * (1 - f) : Math.exp(Math.log(n0) + f * (Math.log(n1) - Math.log(n0)));
        return Math.max(1, Math.round(n) + 1);
      }
    }
    return 1;
  }

  let empShown = false;     // is a running Empire boost on screen?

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
        { name: 'Shares', v: Shares.value(s, t), c: '#f472b6' },
      ];
      const bar = parts.filter(x => x.v > 0).map(x => `<i style="width:${x.v / nw * 100}%;background:${x.c}"></i>`).join('');
      const legend = parts.filter(x => x.v > 0 || x.name === 'Real estate').map(x => `<div><i style="background:${x.c}"></i>${x.name}<span class="v">${Fmt.money(x.v, true)}</span></div>`).join('');
      const rank = richRank(nw);
      const vehicles = s.companies.filter(c => c.batches).reduce((a, c) => a + E.mechanics.fleet.activeCount(c, t), 0);
      const earned = Object.entries(s.earnedBy).sort((a, b) => b[1] - a[1])
        .map(([id, v]) => `<div class="item">${View.typeIcon(id, 18)}<div class="grow name">${E.type(id).name}</div><div class="right">${Fmt.money(v)}</div></div>`).join('')
        + (s.rentEarned ? `<div class="item"><div class="badge-ic" style="--c:#2dd4bf">${Icon('building', 18)}</div><div class="grow name">Rent (real estate)</div><div class="right">${Fmt.money(s.rentEarned)}</div></div>` : '')
        + (s.dividends ? `<div class="item"><div class="badge-ic" style="--c:#f472b6">${Icon('bar-chart', 18)}</div><div class="grow name">Dividends (shares)</div><div class="right">${Fmt.money(s.dividends)}</div></div>` : '');
      const due = E.closestTaxDue(s);
      // Empire boosts running: how much, and when the last one ends.
      const empire = E.empireFor(s, t), empireEnd = Math.max(0, ...E.activeBoosts(s, -1, t).map(b => b.endsAt));
      empShown = empire > 0;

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
        </div>

        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="taxes">
          <div class="badge-ic">${Icon('receipt')}</div>
          <div class="grow"><div class="name">Taxes</div>
            <div class="sub">${due === Infinity ? 'Nothing owed' : `Next payment in <span data-live="p:due">${Fmt.time((due - t) / 1000)}</span>`}</div></div>
          <div class="right" data-live="p:debt">${Fmt.money(E.totalTaxDebt(s))}</div>${Icon('chevron-right', 18)}
        </button>

        <button class="card item" style="margin-bottom:10px" data-act="empire">
          <div class="badge-ic" style="--c:var(--amber)">${Icon('zap')}</div>
          <div class="grow"><div class="name">Empire boost</div>
            <div class="sub">${empire ? `+${Math.round(empire * 100)}% · <span data-live="p:emp">${Fmt.time((empireEnd - t) / 1000)}</span> left` : 'Companies, rent and dividends'}</div></div>
          ${Icon('chevron-right', 18)}
        </button>

        <div class="card item" style="margin-bottom:10px">
          <div class="badge-ic" style="--c:var(--amber)">${Icon('trophy')}</div>
          <div class="grow"><div class="name">World rich list</div>
            <div class="sub">${rank === 1 ? 'Richer than anyone alive' : `About ${Fmt.count(rank - 1)} people are richer`}</div></div>
          <div class="right" style="font-size:20px;font-weight:700">#${Fmt.count(rank)}</div>
        </div>

        <button class="card item" style="margin-bottom:10px" data-act="open" data-to="history">
          <div class="badge-ic" style="--c:var(--green)">${Icon('clock')}</div>
          <div class="grow"><div class="name">Company history</div><div class="sub">Companies, milestones, property and more</div></div>
          ${Icon('chevron-right', 18)}
        </button>

        ${View.section('Statistics')}
        <div class="card tight">
          ${View.kv('Companies', `${s.companies.length}`)}
          ${View.kv('Mergers completed', Fmt.count(s.mergersDone || 0))}
          ${View.kv('Vehicles on the road', Fmt.count(vehicles))}
          ${D.items.cats.map(k => View.kv(k.name + ' owned', Fmt.count(Items.owned(s, k.id).length) + (k.unique ? ' / ' + k.list.length : ''))).join('')}
          ${View.kv('Spent on items', Fmt.money(s.itemsSpent || 0))}
          ${View.kv('Properties owned', Fmt.count((s.props || []).length) + ' / ' + RealEstate.all().length)}
          ${View.kv('Rent collected', Fmt.money(s.rentEarned || 0))}
          ${View.kv('Dividends collected', Fmt.money(s.dividends || 0))}
          ${View.kv('Profit on sold shares', Fmt.money(s.sharesGain || 0))}
          ${View.kv('Earned in total', Fmt.money(s.totalEarned), 'p:earned')}
          ${View.kv('Tax paid', Fmt.money(s.totalTaxPaid))}
          ${View.kv('Stars earned', Fmt.count(s.starsEarned || 0))}
          ${View.kv('Playing for', fmtAge(t - s.createdAt), 'p:age')}
        </div>
        ${earned ? View.section('Earned by') + `<div class="list">${earned}</div>` : ''}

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
        <p class="hint" style="text-align:center">Trillionaire v2 · your game is saved on this phone only.</p>`;
    },
    live(p, s, t) {
      const due = E.closestTaxDue(s);
      // The Empire boost just ran out: redraw its card once.
      if (empShown && !E.empireFor(s, t)) { empShown = false; setTimeout(() => UI.render()); }
      return {
        'p:nw': Fmt.money(E.netWorth(s, t)), 'p:debt': Fmt.money(E.totalTaxDebt(s)),
        'p:due': Fmt.time((due - t) / 1000),
        'p:emp': Fmt.time((Math.max(0, ...E.activeBoosts(s, -1, t).map(b => b.endsAt)) - t) / 1000), 'p:earned': Fmt.money(s.totalEarned), 'p:age': fmtAge(t - s.createdAt),
        ...Chart.live(s, t),
      };
    },
    actions: {
      range: id => Chart.setRange(id),
      empire: () => View.openBoost(-1),
      reset() {
        UI.confirm({
          icon: 'trash', color: 'var(--red)', title: 'Start over?',
          body: 'This deletes your companies and money and starts a new game with $10K. Make a backup first if you might want it back.',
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
      return `<div class="list">${THEMES.map(th => `<button class="item" data-act="set" data-arg="${th.id}">
        <div class="swatch" style="background:${th.bg}"><i style="background:${th.dot}"></i></div>
        <div class="grow name">${th.name}</div>
        ${s.settings.theme === th.id ? `<span class="check">${Icon('check', 20)}</span>` : ''}</button>`).join('')}</div>`;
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

  /* ---------- Backup & restore ---------- */
  UI.screen('backup', {
    title: 'Backup & restore',
    render(p, s) {
      return `<div class="card">
          <div class="name" style="font-weight:600;margin-bottom:6px">Your backup code</div>
          <p class="hint" style="margin:0 0 10px">Copy this and keep it somewhere safe (e.g. Notes). It holds your whole game.</p>
          <textarea id="bk-out" readonly>${Save.exportCode(s)}</textarea>
          <button class="btn" style="margin-top:8px" data-act="copy">${Icon('copy', 18)} Copy code</button>
        </div>
        <div class="card">
          <div class="name" style="font-weight:600;margin-bottom:6px">Restore from a code</div>
          <textarea id="bk-in" placeholder="Paste a backup code here"></textarea>
          <button class="btn primary" style="margin-top:8px" data-act="restore">${Icon('upload', 18)} Restore</button>
        </div>`;
    },
    actions: {
      copy() {
        const box = document.getElementById('bk-out');
        const done = () => UI.toast('copy', 'Copied', 'Paste it somewhere safe');
        if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, () => { box.select(); });
        else { box.select(); document.execCommand('copy'); done(); }
        return false;
      },
      restore() {
        const code = document.getElementById('bk-in').value;
        const st = Save.importCode(code);
        if (!st) return UI.toast('alert', "That code didn't work", 'Check you copied all of it', true);
        UI.confirm({
          icon: 'upload', title: 'Replace your game?',
          body: 'Your current game will be replaced by the one in this code.',
          ok: 'Restore', danger: true,
          onOk: () => { Main.replaceState(st); UI.toast('check', 'Game restored'); },
        });
      },
    },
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
