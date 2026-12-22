/* =====================================================================
   screens/realestate.js — THE INVESTING TAB AND REAL ESTATE
   ---------------------------------------------------------------------
   investing   the tab's home: income per hour, the property market, your
               property, and the way in to shares (screens/shares.js)
   remarket    every property for sale, by category, cheapest first
   myprops     the properties you own
   prop        one property: rent, improvements, sell
   The rules (rent, improvements, selling) are in js/realestate.js.
   ===================================================================== */

(() => {
  const E = Economy, R = E.D.realEstate, RE = RealEstate;
  const HOUR = E.HOUR;

  // "1h 30m" for an improvement's build time.
  const dur = ms => Fmt.time(ms / 1000);
  // A small pin + city line.
  const where = m => `<span class="re-where">${Icon('map-pin', 14)}${m.where}</span>`;
  // Category chips: "All", "Apartments", …  (counts = how many of each)
  function catChips(p, counts) {
    const chip = (id, name, n) => `<button class="${p.cat === id ? 'on' : ''}" data-act="cat" data-arg="${id}">${name}${n !== undefined ? ` ${n}` : ''}</button>`;
    const cats = counts ? R.cats.filter(c => counts[c.id]) : R.cats;
    return `<div class="seg">${chip('all', 'All')}${cats.map(c => chip(c.id, c.name, counts && counts[c.id])).join('')}</div>`;
  }

  /* ---------- Investing tab home ---------- */
  UI.screen('investing', {
    title: 'Investing',
    big: true,
    render(p, s, t) {
      const mine = RE.owned(s), total = RE.all().length;
      // Photo on the market card: the cheapest place still for sale.
      const forSale = RE.all().filter(m => !RE.find(s, m.id)).sort((a, b) => a.price - b.price);
      const marketPic = (forSale[0] || RE.all()[0]).wiki;
      // Photo on "My property": your most valuable place.
      const best = mine.slice().sort((a, b) => b.spent - a.spent)[0];
      const minePic = best ? RE.model(best.id).wiki : RE.model('painted').wiki;
      const busy = mine.filter(x => x.work).length;
      return `<div class="card">
          <div class="big-money green" data-live="re:rent">${Fmt.perHr(E.portfolioIncome(s, t))}</div>
          <div class="big-label">Investment income per hour</div>
          <div style="margin-top:8px">
            ${View.kv(`Rent · ${mine.length} of ${total} properties`, Fmt.perHr(RE.totalRent(s)))}
            ${View.kv(`Dividends · ${Shares.held(s).length} of ${Shares.list.length} companies`, Fmt.perHr(Shares.income(s)))}
          </div>
        </div>
        <button class="re-card" data-act="open" data-to="remarket">
          ${Media.photo(marketPic, 'building', 'fill')}
          <div class="re-text"><b>Real estate market</b><span>Buy property around the world and earn rent every hour</span></div>
        </button>
        <button class="re-card" data-act="open" data-to="myprops">
          ${Media.photo(minePic, 'home', 'fill')}
          <div class="re-text"><b>My property${mine.length ? ` (${mine.length})` : ''}</b><span>${busy ? `${busy} improvement${busy === 1 ? '' : 's'} under way` : 'Your properties and their improvements'}</span></div>
        </button>
        <div class="list" style="margin-top:12px">
          <button class="item" data-act="open" data-to="shares"><div class="badge-ic" style="--c:#f472b6">${Icon('bar-chart')}</div>
            <div class="grow"><div class="name">Share market</div><div class="sub">Dividends, or buy low and sell high</div></div>${Icon('chevron-right', 18)}</button>
          <button class="item" data-act="open" data-to="myshares"><div class="badge-ic" style="--c:#f472b6">${Icon('briefcase')}</div>
            <div class="grow"><div class="name">My shares</div><div class="sub">${Shares.held(s).length ? 'Worth' : 'None yet'}${Shares.held(s).length ? ` <span data-live="sh:total">${Fmt.money(Shares.value(s, t))}</span>` : ''}</div></div>${Icon('chevron-right', 18)}</button>
        </div>
        <p class="hint">Property needs no business slot and pays rent with no tax bill. Improvements raise the rent. Selling returns the market value minus ${Math.round(R.salesTax * 100)}% sales tax. Shares pay less but need no work, and you can sell them at any time.</p>`;
    },
    live: (p, s, t) => ({ 're:rent': Fmt.perHr(E.portfolioIncome(s, t)), 'sh:total': Fmt.money(Shares.value(s, t)) }),
  });

  /* ---------- The market ---------- */
  UI.screen('remarket', {
    title: 'Real estate',
    render(p, s) {
      p.cat = p.cat || 'all';
      p.sort = p.sort || 'cheap';
      let list = RE.all().filter(m => !RE.find(s, m.id));
      if (p.cat !== 'all') list = list.filter(m => RE.catOf(m.id).id === p.cat);
      list.sort((a, b) => (p.sort === 'cheap' ? a.price - b.price : b.price - a.price));
      const card = m => {
        const c = RE.catOf(m.id);
        return `<div class="card vehicle">
          ${Media.photo(m.wiki, c.icon, 'wide')}
          <div class="re-row"><div class="name" style="font-weight:600;font-size:17px">${m.name}</div><span class="pill" style="color:${c.color}">${c.name}</span></div>
          ${where(m)}
          <div class="re-row" style="margin-top:10px">
            <div><div style="font-size:20px;font-weight:700">${Fmt.money(m.price, true)}</div>
              <div class="sub"><span class="green">${Fmt.perHr(RE.baseRent(m.id, s), true)}</span> · pays back in ${c.payback}h</div></div>
            <button class="btn primary small" style="min-width:96px" data-act="buy" data-arg="${m.id}" data-dis="rb:${m.id}" ${s.cash < m.price ? 'disabled' : ''}>Buy</button>
          </div>
        </div>`;
      };
      return `${catChips(p)}
        <div class="seg">${[['cheap', 'Cheap first'], ['dear', 'Expensive first']].map(([k, n]) => `<button class="${p.sort === k ? 'on' : ''}" data-act="sort" data-arg="${k}">${n}</button>`).join('')}</div>
        ${list.length ? list.map(card).join('')
          : `<div class="card empty">${Icon('building', 34)}<div>You own everything here.</div></div>`}`;
    },
    // Buy buttons switch on by themselves once you can afford them.
    live(p, s) {
      const out = {};
      for (const m of RE.all()) out['rb:' + m.id] = s.cash < m.price;
      return out;
    },
    actions: {
      cat: (id, el, p) => { p.cat = id; },
      sort: (k, el, p) => { p.sort = k; },
      buy: id => openBuy(id),
    },
  });

  // "Buy this property?" sheet with what it earns and what it can become.
  function openBuy(id) {
    const m = RE.model(id), c = RE.catOf(id);
    const maxAdd = c.ups.reduce((a, u) => a + u.add, 0);
    UI.sheet({
      render(p, s) {
        return `${Media.photo(m.wiki, c.icon, 'wide')}
          <h2 style="margin:0 0 2px">${m.name}</h2>
          <p class="muted" style="margin:0 0 10px">${c.name} · ${m.where}</p>
          <div class="card tight">
            ${View.kv('Price', Fmt.money(m.price))}
            ${View.kv('Rent', `<span class="green">${Fmt.perHr(RE.baseRent(id, s))}</span>`)}
            ${View.kv('Pays for itself in', `${c.payback} hours`)}
            ${View.kv('Improvements', `${c.ups.length}, up to +${Math.round(maxAdd * 100)}% rent`)}
            ${View.kv('If you sell it', `${Fmt.money(m.price * (1 - R.salesTax))} (after ${Math.round(R.salesTax * 100)}% tax)`)}
          </div>
          <button class="btn primary" data-act="ok" ${RE.canBuy(s, id) ? '' : 'disabled'}>Buy for ${Fmt.money(m.price, true)}</button>
          ${s.cash < m.price ? `<p class="hint" style="text-align:center">You need ${Fmt.money(m.price - s.cash, true)} more.</p>` : ''}
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        ok() {
          if (!RE.buy(UI.state(), id, UI.now())) { UI.toast('alert', 'Not enough cash', '', true); return 'keep'; }
          UI.toast(c.icon, `${m.name} is yours`, `+${Fmt.perHr(RE.baseRent(id, UI.state()))} rent`);
        },
      },
    });
  }

  /* ---------- Your properties ---------- */
  UI.screen('myprops', {
    title: 'My property',
    render(p, s, t) {
      p.cat = p.cat || 'all';
      p.sort = p.sort || 'rent';
      const mine = RE.owned(s);
      if (!mine.length) {
        return `<div class="card empty">${Icon('home', 36)}<div>You don't own any property yet.</div></div>
          <button class="btn primary" data-act="open" data-to="remarket">Go to the market</button>`;
      }
      const counts = {};
      for (const x of mine) { const id = RE.catOf(x.id).id; counts[id] = (counts[id] || 0) + 1; }
      const sorts = { rent: (a, b) => RE.rent(b, s) - RE.rent(a, s), value: (a, b) => b.spent - a.spent, new: (a, b) => b.at - a.at };
      const list = (p.cat === 'all' ? mine : RE.owned(s, p.cat)).slice().sort(sorts[p.sort]);
      const row = x => {
        const m = RE.model(x.id), c = RE.catOf(x.id);
        const status = x.work
          ? `<span class="pill blue">${Icon(RE.up(x.id, x.work.id).icon, 12)} <span data-live="rw:${x.id}">${Fmt.time((x.work.endsAt - t) / 1000)}</span></span>`
          : `${x.ups.length}/${c.ups.length} improvements`;
        return `<button class="item" data-act="open" data-to="prop" data-id="${x.id}">
          ${Media.photo(m.wiki, c.icon, 'thumb')}
          <div class="grow"><div class="name">${m.name}</div><div class="sub">${status}</div></div>
          <div class="right"><span class="green">${Fmt.money(RE.rent(x, s), true)}</span><div class="sub">per hour</div></div></button>`;
      };
      return `<div class="card">
          <div class="big-money green" data-live="re:rent">${Fmt.perHr(RE.totalRent(s))}</div>
          <div class="big-label">Rent from ${mine.length} propert${mine.length === 1 ? 'y' : 'ies'}</div>
          <div class="card tight" style="margin:10px 0 0;background:var(--bg)">
            ${View.kv('Market value', Fmt.money(RE.value(s)))}
            ${View.kv('Rent collected so far', Fmt.money(s.rentEarned || 0), 're:earned')}
          </div>
        </div>
        ${catChips(p, counts)}
        <div class="seg">${[['rent', 'Highest rent'], ['value', 'Most valuable'], ['new', 'Newest']].map(([k, n]) => `<button class="${p.sort === k ? 'on' : ''}" data-act="sort" data-arg="${k}">${n}</button>`).join('')}</div>
        ${list.length ? `<div class="list">${list.map(row).join('')}</div>` : `<div class="card empty">${Icon('building', 34)}<div>None of this kind yet.</div></div>`}
        <button class="btn" style="margin-top:12px" data-act="open" data-to="remarket">${Icon('plus', 18)} Real estate market</button>`;
    },
    live(p, s, t) {
      const out = { 're:rent': Fmt.perHr(RE.totalRent(s)), 're:earned': Fmt.money(s.rentEarned || 0) };
      for (const x of RE.owned(s)) if (x.work) out['rw:' + x.id] = Fmt.time(Math.max(0, x.work.endsAt - t) / 1000);
      return out;
    },
    actions: {
      cat: (id, el, p) => { p.cat = id; },
      sort: (k, el, p) => { p.sort = k; },
    },
  });

  /* ---------- One property ---------- */
  UI.screen('prop', {
    valid: (p, s) => !!RE.find(s, p.id),
    title: p => RE.catOf(p.id).name,
    render(p, s, t) {
      const x = RE.find(s, p.id), m = RE.model(x.id), c = RE.catOf(x.id);
      const done = c.ups.filter(u => x.ups.includes(u.id));
      const w = x.work && RE.up(x.id, x.work.id);

      // Finished improvements as a row of little icons (like the mockup).
      const doneRow = done.length
        ? `<div class="re-ups">${done.map(u => `<span title="${u.name}">${Icon(u.icon, 20)}</span>`).join('')}</div>`
        : `<p class="hint" style="margin:4px 0 0">None yet. Each one raises the rent for good.</p>`;

      // The improvement being built right now.
      const working = w ? `<div class="card item">
          <div class="badge-ic" style="--c:var(--accent)">${Icon(w.icon)}</div>
          <div class="grow"><div class="name">${w.name}</div>
            <div class="sub">Adds ${Fmt.perHr(RE.upRent(x.id, w.id, s), true)} when done</div></div>
          <div class="right">${View.timerPill('pw', (x.work.endsAt - t) / 1000)}
            <button class="btn small" style="margin-top:6px" data-act="rush" data-dis="prush" ${(s.stars || 0) >= RE.rushCost(x, t, s) ? '' : 'disabled'}>Finish ${View.starCost(RE.rushCost(x, t, s))}</button></div>
        </div>` : '';

      // What's left to do.
      const left = c.ups.filter(u => !x.ups.includes(u.id) && (!w || u.id !== w.id, s));
      const offer = u => {
        const cost = RE.upCost(x.id, u.id);
        return `<div class="item">
          <div class="badge-ic">${Icon(u.icon)}</div>
          <div class="grow"><div class="name">${u.name}</div>
            <div class="sub"><span class="green">+${Fmt.perHr(RE.upRent(x.id, u.id, s), true)} rent</span></div>
            <div class="sub">${dur(RE.upTime(x.id, u.id, s))} to build · pays back in ${Math.round(cost / RE.upRent(x.id, u.id, s))}h</div></div>
          <button class="btn small primary" data-act="up" data-arg="${u.id}" data-dis="ub:${u.id}" ${RE.upBlocker(s, x, u.id) ? 'disabled' : ''}>${Fmt.money(cost, true)}</button>
        </div>`;
      };

      return `${Media.photo(m.wiki, c.icon, 'wide')}
        <h2 style="margin:0 0 8px">${m.name}</h2>
        <div class="re-row">
          <div><div class="big-money green" style="text-align:left">${Fmt.perHr(RE.rent(x, s))}</div><div class="big-label" style="text-align:left">Rent per hour</div></div>
          ${where(m)}
        </div>

        ${View.section('Improvements', `${done.length}/${c.ups.length}`)}
        ${doneRow}
        ${working}
        ${left.length ? `${View.section('Available improvements')}
          ${w ? `<p class="hint" style="margin-top:0">One improvement at a time: wait for the ${w.name.toLowerCase()} to finish.</p>` : ''}
          <div class="list">${left.map(offer).join('')}</div>` : ''}

        <div class="card tight" style="margin-top:14px">
          ${View.kv('Market value', Fmt.money(RE.marketValue(x)))}
          ${View.kv('Rent without improvements', Fmt.perHr(RE.baseRent(x.id, s)))}
          ${View.kv('Owned for', `<span data-live="pown">${Fmt.time((t - x.at) / 1000)}</span>`)}
        </div>
        <button class="btn danger" data-act="sell">Sell for ${Fmt.money(RE.sellPrice(x), true)} <span class="sub">· sales tax ${Math.round(R.salesTax * 100)}%</span></button>`;
    },
    live(p, s, t) {
      const x = RE.find(s, p.id);
      if (!x) return {};
      const out = { pown: Fmt.time((t - x.at) / 1000) };
      if (x.work) {
        out.pw = Fmt.time(Math.max(0, x.work.endsAt - t) / 1000);
        out.prush = (s.stars || 0) < RE.rushCost(x, t, s);
      }
      for (const u of RE.catOf(x.id).ups) out['ub:' + u.id] = !!RE.upBlocker(s, x, u.id);
      return out;
    },
    actions: {
      up(upId, el, p) {
        const s = UI.state(), u = RE.up(p.id, upId);
        if (RE.startUp(s, p.id, upId, UI.now())) UI.toast(u.icon, `${u.name} started`, `Ready in ${dur(RE.upTime(p.id, upId, s))}`);
        else UI.toast('alert', 'Not possible right now', '', true);
      },
      rush(a, el, p) {
        if (RE.rush(UI.state(), p.id, UI.now())) UI.toast('clock', 'Finished', '');
      },
      sell(a, el, p) {
        const s = UI.state(), x = RE.find(s, p.id), m = RE.model(p.id);
        UI.confirm({
          icon: 'coins', color: 'var(--red)', title: `Sell ${m.name}?`,
          body: `Market value ${Fmt.money(RE.marketValue(x))}, minus ${Math.round(R.salesTax * 100)}% sales tax: you get <b>${Fmt.money(RE.sellPrice(x))}</b>. You lose ${Fmt.perHr(RE.rent(x, s))} of rent.`,
          ok: 'Sell', danger: true,
          onOk: () => { const got = RE.sell(UI.state(), p.id, UI.now()); if (got) UI.toast('coins', `Sold ${m.name}`, `+${Fmt.money(got)}`); },
        });
      },
    },
  });
})();
