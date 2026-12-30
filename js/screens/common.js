/* =====================================================================
   screens/common.js — SMALL HTML PIECES USED BY MANY SCREENS
   ===================================================================== */

const View = (() => {
  const E = Economy;

  // Coloured square with a business type's icon.
  const typeIcon = (typeId, size = 22, cls = '') => {
    const ty = E.type(typeId);
    return `<div class="badge-ic ${cls}" style="--c:${ty.accent}">${Icon(ty.icon, size)}</div>`;
  };

  // The same for one of your companies: its own logo if you gave it one.
  const logo = (c, size = 22, cls = '') => {
    const k = Names.look(c);
    return `<div class="badge-ic ${cls}" style="--c:${k.color}">${Icon(k.icon, size)}</div>`;
  };

  // The coloured top band of a company's own screen. Businesses that earn
  // by selling pass `big` = { value, label, live } to show something
  // other than income per hour (e.g. all-time sales).
  function hero(c, subtitle, t, big) {
    const s = UI.state();
    big = big || { value: Fmt.perHr(E.incomePerHr(c, t, s)), label: 'Income per hour', live: 'c:income' };
    const boost = E.bonusFor(s, c, t);
    return `<div class="hero" style="--c:${Names.look(c).color}">
      ${logo(c, 28, 'lg')}
      <h2>${c.name}</h2>
      <button class="pill hero-edit" data-act="look-co" data-arg="${c.uid}" aria-label="Edit name and logo">${Icon('pencil', 12)} Edit</button>
      <div class="muted">${subtitle}</div>
      <div class="card">
        <div class="big-money"${big.live ? ` data-live="${big.live}"` : ''}>${big.value}</div>
        <div class="big-label">${big.label}</div>
        ${boost ? `<div style="margin-top:8px"><span class="pill amber">${Icon('zap', 12)} +${Math.round(boost * 100)}% boost</span></div>` : ''}
      </div>
      <div class="row2" style="margin-top:10px">
        <button class="btn small" data-act="boost-co" data-arg="${c.uid}">${Icon('zap', 16)} Boost</button>
        <button class="btn small" data-act="rush-co" data-arg="${c.uid}" ${E.timers(c, t).length ? '' : 'disabled'}>${Icon('clock', 16)} Finish now</button>
      </div>
      ${TakeoverView.line(c)}
      ${OrderView.line(c)}
      ${PathView.line(c)}
      ${SupplierView.line(c)}
      ${ChainView.line(c)}
      ${RobotView.line(c)}
      ${ManagerView.button(c)}
      ${SupplierView.button(c)}
      ${PathView.button(c)}
      ${ExpandView.button(c, t)}
      ${DisasterView.line(c, t)}
      ${taxLine(c, t)}
    </div>`;
  }

  // Shown under the income card when tax is overdue or nearly due.
  function taxLine(c, t) {
    if (E.isFrozen(c, t)) {
      return `<button class="banner red" style="margin-top:10px" data-act="pay-tax-here" data-arg="${c.uid}">
        ${Icon('alert')}<div class="grow"><b>Tax overdue: earnings stopped</b>Pay ${Fmt.money(c.taxDebt)} to restart${c.held ? ` and receive ${Fmt.money(c.held)} held back` : ''}</div>${Icon('chevron-right')}</button>`;
    }
    return '';
  }

  // The screen file for a company's mechanic (screens/leveled.js etc.).
  const screenFor = c => CompanyScreens[E.type(c.type).mechanic];

  // The status line under a company's name in lists. Each mechanic's
  // screen file provides its own status(c, t).
  function status(c, t) {
    if (E.isFrozen(c, t)) return `<span class="pill red">${Icon('alert', 12)} Tax overdue</span>`;
    const scr = screenFor(c);
    return scr.status ? scr.status(c, t) : '';
  }

  // A tappable company row for the Business tab. The right-hand side is
  // income per hour, unless the mechanic shows something else (rowRight).
  // dot = it has something on the to-do list.
  function companyRow(c, t, dot) {
    const scr = screenFor(c);
    const right = scr.rowRight ? scr.rowRight(c, t)
      : `<span data-live="inc:${c.uid}">${Fmt.money(E.incomePerHr(c, t, UI.state()))}</span><div class="sub">per hour</div>`;
    return `<button class="item" data-act="open" data-to="company" data-uid="${c.uid}">
      <span class="with-dot">${logo(c)}<i class="todo-dot" role="img" aria-label="Has something to do" data-show="todo:${c.uid}" ${dot ? '' : 'hidden'}></i></span>
      <div class="grow"><div class="name">${c.name}</div><div class="sub">${status(c, t)}</div></div>
      <div class="right">${right}</div>
    </button>`;
  }

  // Live values for the rows above (mechanics can add their own: rowLive).
  function companyRowLive(s, t, out) {
    for (const c of s.companies) {
      out['inc:' + c.uid] = Fmt.money(E.incomePerHr(c, t, s));
      if (c.busyUntil) out['busy:' + c.uid] = Fmt.time((c.busyUntil - t) / 1000);
      const scr = screenFor(c);
      if (scr.rowLive) scr.rowLive(c, t, out);
    }
    return out;
  }

  /* A "how many?" sheet for buying things by the unit (materials,
     builders…). opts: { icon, title, sub (text or function), unitPrice, unit, max(), buy(n) }
     Chips add +1 / +10 / +100 / +1K / +10K; Max fills up to what you can
     afford. */
  function qtySheet(opts) {
    const steps = [1, 10, 100, 1000, 10000];
    UI.sheet({
      render(p) {
        const max = opts.max();
        p.n = Math.max(0, Math.min(p.n, max));
        return `<div class="center"><div class="badge-ic lg">${Icon(opts.icon, 28)}</div>
            <h2>${opts.title}</h2><p>${typeof opts.sub === 'function' ? opts.sub() : opts.sub || Fmt.money(opts.unitPrice) + ' each'}</p></div>
          <div class="stepper"><div class="qty">${Fmt.count(p.n)}${opts.unit ? ' ' + opts.unit : ''}</div></div>
          <div class="qty-chips">
            ${steps.map(k => `<button data-act="add" data-arg="${k}">+${Fmt.short(k)}</button>`).join('')}
            <button data-act="zero">Clear</button><button data-act="max">Max</button>
          </div>
          <div class="card tight">${kv('Total price', Fmt.money(opts.unitPrice * p.n))}${kv('You can afford', Fmt.count(max) + (opts.unit ? ' ' + opts.unit : ''))}</div>
          <button class="btn primary" data-act="buy" ${p.n < 1 ? 'disabled' : ''}>Buy for ${Fmt.money(opts.unitPrice * p.n)}</button>
          <button class="btn" data-act="close-sheet">Done</button>`;
      },
      actions: {
        add: (k, el, p) => { p.n += Number(k); return 'keep'; },
        max: (a, el, p) => { p.n = opts.max(); return 'keep'; },
        zero: (a, el, p) => { p.n = 0; return 'keep'; },
        buy: (a, el, p) => { if (opts.buy(p.n)) { p.n = 0; } return 'keep'; },
      },
    }, { n: opts.start || 0 });
  }

  /* A number you can pick three ways: drag the slider, type it in, or tap
     a quick-pick chip. key = where the value lives in the screen's p.
     opts: { label, value, min, max, step, chips: [1, 10, 100], max chip,
             fmt (how to show chip values), prefix ('$'), suffix ('M') }
     Text that depends on the value should use data-live keys, so it
     follows the slider while you drag. */
  function numPicker(key, o) {
    const step = o.step || 1, v = Math.max(o.min, Math.min(o.max, o.value));
    const fmt = o.fmt || Fmt.short;
    // A long range (e.g. 0…1,000,000) uses a "log" slider: the first part
    // of the track covers small numbers, the end the huge ones.
    const log = (o.max - o.min) / step > 200;
    const range = log
      ? `min="0" max="1000" step="1" value="${UI.logPos(v, o.min, o.max)}" data-log="${o.min}:${o.max}:${step}"`
      : `min="${o.min}" max="${o.max}" step="${step}" value="${v}"`;
    // The box is wide enough for the biggest number that can go in it.
    return `<div class="picker">
      <div class="picker-top"><span class="k">${o.label}</span>
        <label class="num-box">${o.prefix || ''}<input type="number" inputmode="numeric" data-num="${key}" min="${o.min}" max="${o.max}" step="${step}" value="${v}" style="width:${Math.max(84, String(Math.ceil(o.max)).length * 12)}px">${o.suffix ? `<span class="unit">${o.suffix}</span>` : ''}</label></div>
      <input type="range" data-num="${key}" ${range} ${o.min >= o.max ? 'disabled' : ''}>
      ${o.chips ? `<div class="qty-chips">${o.chips.map(k => `<button data-act="setnum" data-arg="${key}:${Math.max(o.min, Math.min(o.max, k))}" class="${k === v ? 'on' : ''}">${fmt(k)}</button>`).join('')}${o.maxChip ? `<button data-act="setnum" data-arg="${key}:${o.max}" class="${v === o.max ? 'on' : ''}">Max</button>` : ''}</div>` : ''}
    </div>`;
  }

  /* A number picker for big amounts of money. You can type "20B" or "500M".
     rich = roughly how much money you have to do with: the slider and the
     chips are built around it, so they fit a $1M game and a $1T game.
     Typing may go above the slider's end. */
  function moneyPicker(key, o) {
    const v = o.value, p10 = Math.pow(10, Math.floor(Math.log10(Math.max(1e4, o.rich)) + 1e-9));
    const max = Math.max(p10 * 100, v), from = p10 / 1000;
    const chips = [0, p10 / 100, p10 / 10, p10, p10 * 10];
    return `<div class="picker">
      <div class="picker-top"><span class="k">${o.label}</span>
        <label class="num-box">$<input type="text" autocomplete="off" autocapitalize="characters" data-num="${key}" data-money="1e18" value="${Fmt.short(v)}" style="width:110px"></label></div>
      <input type="range" data-num="${key}" min="0" max="1000" step="1" value="${UI.logPos(v, 0, max, from)}" data-log="0:${max}:1:${from}">
      <div class="qty-chips">${chips.map(k => `<button data-act="setnum" data-arg="${key}:${k}" class="${k === v ? 'on' : ''}">${k ? '$' + Fmt.short(k) : 'None'}</button>`).join('')}</div>
      <p class="hint">Type an amount like 500M, 20B or 1.5T.</p>
    </div>`;
  }

  // How long something takes if you start it now (headquarters → Research): '8h', '6h 48m'.
  const hours = h => { const x = E.quick(UI.state(), h); return Number.isInteger(x) ? x + 'h' : Fmt.time(x * 3600); };
  const kv = (k, v, live) => `<div class="kv"><span class="k">${k}</span><span class="v"${live ? ` data-live="${live}"` : ''}>${v}</span></div>`;
  // Invested / Earned / Paid back: the same three lines on every company
  // screen. The company screen's live() keeps Earned and Paid back moving.
  // (Live values are plain text, so the green colour sits on a span around them.)
  const money3 = c => kv('Invested', Fmt.money(E.invested(c)))
    + kv('Earned', Fmt.money(c.earned), 'pb:e')
    + kv('Paid back', `<span class="${E.paidBack(c) >= 1 ? 'green' : ''}" data-live="pb:p">${Fmt.pct(E.paidBack(c))}</span>`);
  const section = (title, aside = '') => `<div class="section"><h3>${title}</h3><span class="aside">${aside}</span></div>`;

  // "Close company" button + its confirm sheet (used by every company).
  function closeButton(c) {
    return `${PathView.progress(c)}${ExpandView.progress(c)}<button class="btn danger" data-act="close-co" data-arg="${c.uid}">${Icon('trash', 18)} Close company</button>`;
  }
  function askClose(uid) {
    const s = UI.state(), c = E.byUid(s, uid);
    UI.confirm({
      icon: 'trash', color: 'var(--red)', title: `Close ${c.name}?`,
      body: `You get back 30% of its value (after its unpaid tax): <b>${Fmt.money(E.closeValue(s, c, UI.now()))}</b>. ${Expansion.typesOf(c).some(type => Expansion.rec(c, type)) ? 'Its expansion is lost too. ' : ''}${Loans.loanOf(s, uid) ? 'You still have to pay back its loan. ' : ''}This can't be undone.`,
      ok: 'Close company', danger: true,
      onOk: () => { E.closeCompany(s, uid, UI.now()); UI.toast('trash', `${c.name} closed`); },
    });
  }

  // Shared "pay this company's tax" action.
  function payTaxHere(uid) {
    const s = UI.state(), c = E.byUid(s, uid);
    if (E.payTax(s, uid, UI.now())) UI.toast('receipt', 'Tax paid', `${c.name} is earning again`);
    else UI.toast('alert', 'Not enough cash', `You need ${Fmt.money(c.taxDebt)}`, true);
  }

  // A chip that shows a countdown, updated live: pill('clock', 'key', secs)
  const timerPill = (key, secs) => `<span class="pill blue">${Icon('clock', 12)} <span data-live="${key}">${Fmt.time(secs)}</span></span>`;

  /* ---------- Stars: boost a company, finish its timers ---------- */
  // "☆ 25": a star icon and a number that never split across lines.
  const starCost = n => `<span class="star-cost">${Icon('star', 14)}${Fmt.count(n)}</span>`;
  const ST = E.D.stars;

  // Boost sheet. uid = a company, 0 for every business, -1 for the Empire boost.
  function openBoost(uid) {
    const s = UI.state(), c = uid > 0 ? E.byUid(s, uid) : null, empire = uid === -1;
    const tiers = E.boostTiers(uid);
    const title = c ? 'Boost ' + c.name : empire ? 'Empire boost' : 'Boost every business';
    const about = c ? 'Extra income for this company only. Bigger and longer than an all-business boost.'
      : empire ? 'Extra income for all your companies, and more rent and dividends too.'
      : 'Extra income for all your companies. Smaller and shorter than a company boost.';
    UI.sheet({
      render() {
        const t = UI.now(), mine = E.activeBoosts(s, uid, t), all = c ? E.activeBoosts(s, 0, t) : [];
        const row = (b, i, who) => kv(`+${Math.round(b.pct * 100)}% ${who}`, `<span data-live="bo:${who}${i}">${Fmt.time((b.endsAt - t) / 1000)} left</span>`);
        const full = E.boostsFull(s, uid, t);
        return `<div class="center"><div class="badge-ic lg" style="--c:var(--amber)">${Icon('zap', 28)}</div>
            <h2>${title}</h2>
            <p>${about} Boosts stack${c ? `, up to ${ST.companyBoostMax} at a time` : ''}.</p></div>
          ${mine.length || all.length ? `<div class="card tight">${mine.map((b, i) => row(b, i, 'here')).join('')}${all.map((b, i) => row(b, i, 'everywhere')).join('')}</div>` : ''}
          <p class="amber" data-show="bo:full" ${full ? '' : 'hidden'}>This company already has ${ST.companyBoostMax} boosts. The next one ends in <span data-live="bo:free"></span>.</p>
          ${tiers.map(x => `<button class="btn ${s.stars >= x.stars ? 'primary' : ''}" data-act="buy" data-arg="${x.id}" data-dis="bo:no:${x.id}" ${s.stars >= x.stars && !full ? '' : 'disabled'}>
              +${Math.round(x.pct * 100)}% for ${E.boostHours(s, x)}h <span class="sub">${starCost(x.stars)}</span></button>`).join('')}
          <p class="hint" style="text-align:center">You have ${starCost(s.stars)} Stars. Earn more from check-ins, goals and milestones.</p>
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live() {
        const t = UI.now(), full = E.boostsFull(s, uid, t), out = { 'bo:full': full };
        if (full) out['bo:free'] = Fmt.time((Math.min(...E.activeBoosts(s, uid, t).map(b => b.endsAt)) - t) / 1000);
        for (const x of tiers) out['bo:no:' + x.id] = full || s.stars < x.stars;
        E.activeBoosts(s, uid, t).forEach((b, i) => { out['bo:here' + i] = Fmt.time((b.endsAt - t) / 1000) + ' left'; });
        if (c) E.activeBoosts(s, 0, t).forEach((b, i) => { out['bo:everywhere' + i] = Fmt.time((b.endsAt - t) / 1000) + ' left'; });
        return out;
      },
      actions: {
        buy(id) {
          if (E.buyBoost(s, uid, id, UI.now())) UI.toast('zap', 'Boost started', c ? c.name : empire ? 'Your whole empire' : 'Every business');
          return 'keep';
        },
      },
    });
  }

  // "Finish now" sheet: every running timer of a company, with its price.
  function openRush(uid) {
    const s = UI.state(), c = E.byUid(s, uid);
    UI.sheet({
      render() {
        const t = UI.now(), list = E.timers(c, t);
        if (!list.length) return `<div class="center"><h2>Nothing to finish</h2><p>No timers are running here.</p></div><button class="btn" data-act="close-sheet">Close</button>`;
        const all = E.rushAllCost(c, t, s);
        return `<div class="center"><div class="badge-ic lg" style="--c:var(--amber)">${Icon('clock', 28)}</div>
            <h2>Finish now</h2><p>The smaller the job, the more time 1 Star buys.${E.perk(s, 'robots').rush ? ' Your Robot maker perk takes 20% off these prices.' : ''}</p></div>
          <div class="list">${list.map(x => `<div class="item">
              <div class="grow"><div class="name">${x.label}</div><div class="sub">${Fmt.time((x.endsAt - t) / 1000)} left · ${E.starMinutes(x.rate)} min per Star</div></div>
              <button class="btn small ${s.stars >= E.timerCost(x, t, s) ? 'primary' : ''}" data-act="one" data-arg="${x.key}" ${s.stars >= E.timerCost(x, t, s) ? '' : 'disabled'}>${starCost(E.timerCost(x, t, s))}</button>
            </div>`).join('')}</div>
          ${list.length > 1 ? `<button class="btn primary" data-act="all" ${s.stars >= all ? '' : 'disabled'}>Finish all ${list.length} <span class="sub">${starCost(all)}</span></button>` : ''}
          <p class="hint" style="text-align:center">You have ${starCost(s.stars)} Stars.</p>
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      actions: {
        one(key) { if (E.rush(s, c, key, UI.now())) UI.toast('clock', 'Finished', ''); return 'keep'; },
        all() { if (E.rushAll(s, c, UI.now())) UI.toast('clock', 'All finished', ''); },
      },
    });
  }

  return { typeIcon, logo, hero, status, screenFor, timerPill, qtySheet, numPicker, moneyPicker, openBoost, openRush, starCost, companyRow, companyRowLive, hours, kv, money3, section, closeButton, askClose, payTaxHere };
})();
