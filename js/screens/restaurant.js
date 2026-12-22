/* =====================================================================
   screens/restaurant.js — THE RESTAURANT CHAIN'S SCREEN
   Top: how today's menu does (guests, kitchen, profit). Then all dishes:
   tap one to put it on the menu or take it off. Then the branches.
   The rules are in js/biz/restaurant.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.restaurant, R = () => E.mechanics.restaurant;
  const pct = x => Math.round(x * 100) + '%';
  let shownDay = 0, shownOpen = 0;       // when the screen must change shape: a new day, a new branch

  const trendPill = n => (n >= K.trend ? '<span class="green">In fashion</span>' : n <= -K.trend ? '<span style="color:var(--amber)">Out of fashion</span>' : '');
  function dishRow(c, d, t) {
    const on = c.menu.includes(d.id);
    return `<button class="item" data-act="rtdish" data-arg="${d.id}" aria-pressed="${on}">
      <span class="toggle ${on ? 'on' : ''}">${Icon('check', 16)}</span>
      <div class="grow"><div class="name">${d.name}</div>
        <div class="sub"><span>Costs $${d.cost}</span><span>${d.mins} min</span>${trendPill(R().trend(c, d, t))}</div></div>
      <div class="right">${R().popularity(c, d, t)}<div class="sub">popularity</div></div></button>`;
  }

  // One sentence of advice about the menu.
  function advice(c, x, t) {
    if (!c.menu.length) return 'An empty menu brings no guests. Choose some dishes below.';
    if (c.menu.length < K.menuSize) return `Room for ${K.menuSize - c.menu.length} more on the menu. A full menu brings more guests.`;
    if (x.load > 1.02) return 'The kitchen can\'t keep up, so some guests leave. Swap a slow dish for a quick one.';
    if (R().quality(c, t) >= 0.98) return 'This is about as good as a menu gets today.';
    if (x.load < 0.85) return 'The kitchen has time to spare. A slower, more popular dish could bring more guests.';
    return 'A good balance. Cheaper or more popular dishes could still earn a little more.';
  }

  CompanyScreens.restaurant = {
    status: (c, t) => `<span>${Icon('utensils', 13)} ${R().quality(c, t) < K.todoAt ? 'Menu out of fashion' : `${c.open} ${c.open === 1 ? 'branch' : 'branches'}`}</span>`,
    render(c, s, t) {
      shownDay = R().nextDay(t); shownOpen = c.open;
      const x = R().menuRate(c, t), next = R().nextBranch(c), n = K.branches.length;
      const dishes = K.dishes.slice().sort((a, b) => R().popularity(c, b, t) - R().popularity(c, a, t));
      return `${View.hero(c, `Restaurant chain · ${c.open} of ${n} branches`, t)}
        ${View.section('Today\'s menu', `${c.menu.length} of ${K.menuSize} dishes`)}
        <div class="card">
          ${View.kv('Guests who want to come', Fmt.count(R().guests(c) * x.come) + ' an hour')}
          ${View.kv('Kitchen', `<span ${x.load > 1.02 ? 'style="color:var(--amber)"' : ''}>${pct(x.load)} busy</span>`)}
          ${View.kv('Guests who get a meal', Fmt.count(R().guests(c) * x.served) + ' an hour')}
          ${View.kv('Profit per meal', x.served ? `$${(K.bill - x.cost).toFixed(2)} of $${K.bill}` : '$0')}
          <p class="hint" style="margin-bottom:0">${advice(c, x, t)}</p>
        </div>
        ${View.section('Dishes', `New tastes in <span data-live="rt:day">${Fmt.time((shownDay - t) / 1000)}</span>`)}
        <div class="list">${dishes.map(d => dishRow(c, d, t)).join('')}</div>
        <p class="hint">Every guest pays $${K.bill}, whatever they eat. The menu is the same in every branch.</p>
        ${View.section('Branches', `${c.open} of ${n}`)}
        ${next ? `<div class="list"><div class="item"><div class="badge-ic">${Icon('store', 20)}</div>
          <div class="grow"><div class="name">${next.name}</div>
            <div class="sub">${c.until ? `<span>Opens in <span data-live="rt:until">${Fmt.time((c.until - t) / 1000)}</span></span>`
              : `<span>${View.hours(next.hours)}</span><span class="green">about ${Fmt.perHr(next.guests * x.profit, true)}</span>`}</div></div>
          ${c.until ? '' : `<button class="btn small primary" data-act="rtopen" data-dis="rt:no">${Fmt.money(next.price, true)}</button>`}</div></div>`
          : '<p class="hint">Every branch is open. This is as big as the chain gets.</p>'}
        <div class="list" style="margin-top:10px">${K.branches.slice(0, c.open).reverse().map(b => `<div class="item"><div class="badge-ic">${Icon('utensils', 20)}</div>
          <div class="grow"><div class="name">${b.name}</div><div class="sub">Up to ${Fmt.count(b.guests)} guests an hour</div></div>
          <div class="right">${Fmt.perHr(b.guests * x.profit, true)}</div></div>`).join('')}</div>
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rt:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shownDay && (t >= shownDay || c.open !== shownOpen)) { shownDay = 0; setTimeout(() => UI.render()); }
      return { 'rt:day': Fmt.time((R().nextDay(t) - t) / 1000), 'rt:until': Fmt.time(Math.max(0, c.until - t) / 1000),
        'rt:tax': Fmt.money(c.taxDebt), 'rt:no': !!R().branchBlocker(s, c) };
    },
    actions: {
      rtdish(c, id) {
        if (R().toggle(UI.state(), c, id, UI.now()) === 'full') UI.toast('utensils', 'The menu is full', 'Take a dish off first', true);
      },
      rtopen(c) {
        const b = R().nextBranch(c), s = UI.state();
        if (R().openBranch(s, c, UI.now())) UI.toast('store', `Building: ${b.name}`, `Opens in ${View.hours(b.hours)}`);
      },
    },
  };
})();
