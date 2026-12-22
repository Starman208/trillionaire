/* =====================================================================
   screens/construction.js — THE CONSTRUCTION COMPANY'S SCREEN
   ---------------------------------------------------------------------
   Top: all-time sales, and a "Sell all" banner when buildings are done.
   Then: buildings under way (with timers), your resources (buy more),
   and the list of buildings you can build, each with what it needs.
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, CD = D.construction, HOUR = E.HOUR;
  const C = () => E.mechanics.construction;

  // A flat icon for each building.
  const ICONS = { house: 'home', office: 'building', trade: 'store', apartment: 'building',
                  tower: 'building', hotel: 'building', tower68: 'building', district: 'grid' };

  // "2,900" or "18,000 t"
  const amount = (r, n) => Fmt.count(Math.ceil(n)) + (r.unit ? ' ' + r.unit : '');

  function underway(c, t) {
    if (!c.builds.length) return '';
    const order = c.builds.map((b, i) => i).sort((i, j) => c.builds[i].endsAt - c.builds[j].endsAt);
    return View.section('Your buildings', `${c.builds.length}`) + `<div class="list">${order.map(i => {
      const b = c.builds[i], bld = C().building(b.id);
      const prog = (t - b.startAt) / (b.endsAt - b.startAt);
      return `<div class="item">
        <div class="badge-ic" style="--c:${E.type('construction').accent}">${Icon(ICONS[b.id], 20)}</div>
        <div class="grow"><div class="name">${bld.name}</div>
          ${b.ready ? `<div class="sub"><span class="pill green">${Icon('check', 12)} Finished</span></div>`
            : `<div class="sub"><span data-live="cb:${i}">${Fmt.time((b.endsAt - t) / 1000)} left</span></div>
               <div class="bar" style="margin-top:6px"><i data-w="cbw:${i}" style="width:${prog * 100}%"></i></div>`}
        </div>
        ${b.ready ? `<button class="btn small primary" data-act="sell" data-arg="${i}">Sell ${Fmt.money(bld.sale, true)}</button>`
          : `<div class="right green">${Fmt.money(bld.sale, true)}<div class="sub">on sale</div></div>`}
      </div>`;
    }).join('')}</div>`;
  }

  function resources(c) {
    return View.section('Resources') + `<div class="list">${CD.resources.map(r => {
      const have = r.id === 'builders'
        ? `${Fmt.count(c.stock.builders)} hired · ${Fmt.count(C().freeBuilders(c))} free`
        : amount(r, c.stock[r.id]);
      return `<div class="item">
        <div class="badge-ic">${Icon(r.icon, 20)}</div>
        <div class="grow"><div class="name">${r.name}</div><div class="sub">${have}</div></div>
        <button class="btn small" data-act="res" data-arg="${r.id}">${r.id === 'builders' ? 'Hire' : 'Buy'} · ${Fmt.money(r.price, true)}</button>
      </div>`;
    }).join('')}</div>
    <p class="hint">Builders are hired once and come back when a building is finished. Materials are used up.</p>`;
  }

  function buildingCard(c, s, bld) {
    const cost = C().materialCost(bld), profit = bld.sale - cost;
    if (!C().isUnlocked(c, bld)) {
      const [need, n] = bld.unlock, have = c.built[need] || 0;
      return `<div class="card tight" style="opacity:.75">
        <div class="item" style="padding:0">
          <div class="badge-ic">${Icon(ICONS[bld.id], 20)}</div>
          <div class="grow"><div class="name">${bld.name}</div>
            <div class="sub">Finish ${n} × ${C().building(need).name.toLowerCase()} to unlock (${have}/${n})</div></div>
          <span class="pill">${Icon('lock', 12)}</span></div>
      </div>`;
    }
    const short = C().missing(c, bld);
    const needs = CD.resources.map(r => {
      const ok = !short[r.id];
      return `<div class="stat"><div class="k">${r.name}</div>
        <div class="v ${ok ? '' : 'red'}">${amount(r, bld.needs[r.id])}</div></div>`;
    }).join('');
    const canNow = C().canBuild(s, c, bld.id, false);
    const pinned = (c.pins || []).includes(bld.id);
    return `<div class="card"${pinned ? ` style="border-color:color-mix(in srgb, var(--accent) 45%, transparent)"` : ''}>
      <div class="item" style="padding:0 0 10px">
        <div class="badge-ic" style="--c:${E.type('construction').accent}">${Icon(ICONS[bld.id], 20)}</div>
        <div class="grow"><div class="name">${bld.name}</div>
          <div class="sub"><span>${Icon('clock', 13)} ${View.hours(bld.hours)}</span><span>Built ${c.built[bld.id] || 0}</span></div></div>
        <div class="right">${Fmt.money(bld.sale, true)}<div class="sub">sells for</div></div>
        <button class="icon-btn ${pinned ? 'on' : ''}" data-act="pin" data-arg="${bld.id}" aria-label="${pinned ? 'Unpin' : 'Pin to top'}" style="${pinned ? 'color:var(--accent)' : 'color:var(--muted)'}">${Icon('pin', 18)}</button>
      </div>
      <div class="vehicle"><div class="stats" style="grid-template-columns:1fr 1fr;margin-top:0">${needs}</div></div>
      ${View.kv('Materials cost', Fmt.money(cost))}
      ${View.kv('Profit', `<span class="green">+${Fmt.money(profit)} (${Fmt.pct(profit / cost)})</span>`)}
      ${pinned ? manyRow(c, s, bld) : canNow
        ? `<button class="btn primary" style="margin-top:8px" data-act="build" data-arg="${bld.id}">${Icon('crane', 18)} Build</button>`
        : `<button class="btn primary" style="margin-top:8px" data-act="refill" data-arg="${bld.id}" data-dis="cr:${bld.id}">
             Buy what's missing & build <span class="sub">${Fmt.money(C().missingCost(c, bld), true)} incl. ${Fmt.pct(CD.refillFee)} fee</span></button>`}
    </div>`;
  }

  /* Pinned buildings: build several at once. How many you picked is
     remembered while the app is open (not saved). */
  const howMany = {};
  const countFor = (c, id) => howMany[c.uid + ':' + id] || 1;
  function manyRow(c, s, bld) {
    const n = countFor(c, bld.id), p = C().plan(s, c, bld.id, n);
    return `<div style="display:flex;align-items:center;gap:8px;margin-top:10px">
        <button class="icon-btn" data-act="many" data-arg="${bld.id}:-1" aria-label="Fewer">${Icon('minus', 18)}</button>
        <div class="num" style="min-width:44px;text-align:center;font-weight:700;font-size:18px">×${n}</div>
        <button class="icon-btn" data-act="many" data-arg="${bld.id}:1" aria-label="More">${Icon('plus', 18)}</button>
        <button class="btn small" data-act="many" data-arg="${bld.id}:max">Max</button>
      </div>
      <button class="btn primary" style="margin-top:8px" data-act="buildmany" data-arg="${bld.id}" data-dis="cm:${bld.id}">
        ${Icon('crane', 18)} Build ×${n} <span class="sub">${p.cost ? Fmt.money(p.cost, true) + ' for missing materials' : 'from your stock'}</span></button>`;
  }

  // Pinned (and unlocked) buildings first, the rest in their usual order.
  const pinRank = (c, b) => ((c.pins || []).includes(b.id) && C().isUnlocked(c, b) ? 0 : 1) * 100 + CD.buildings.indexOf(b);

  CompanyScreens.construction = {
    status(c, t) {
      const going = c.builds.filter(b => !b.ready).length, ready = C().readyCount(c);
      return `<span>${Icon('crane', 13)} ${going ? going + ' under way' : 'Idle'}</span>` +
        (ready ? `<span class="pill green">${ready} ready to sell</span>` : '');
    },
    rowRight: c => `${Fmt.money(c.sales)}<div class="sub">sales</div>`,

    render(c, s, t) {
      const ready = C().readyCount(c);
      return `${View.hero(c, 'Construction company', t, { value: Fmt.money(c.sales), label: 'All-time sales' })}
        ${ready ? `<div class="banner" style="color:var(--green);background:color-mix(in srgb, var(--green) 12%, var(--surface))">
            ${Icon('check')}<div class="grow"><b>${ready} building${ready > 1 ? 's' : ''} finished</b>Worth ${Fmt.money(C().readyValue(c))}</div>
            <button class="btn small primary" data-act="sell-all">Sell all</button></div>` : ''}
        ${underway(c, t)}
        ${resources(c)}
        ${View.section('Buildings', 'pin favourites to the top')}
        ${CD.buildings.slice().sort((a, b) => pinRank(c, a) - pinRank(c, b)).map(b => buildingCard(c, s, b)).join('')}
        <p class="hint">Any number of buildings can go up at once. Buying missing materials automatically adds a ${Fmt.pct(CD.refillFee)} convenience fee; buying them yourself under Resources has no fee. Sales are taxed at ${Fmt.pct(CD.lumpTaxRate)}.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Buildings sold', Fmt.count(c.sold || 0))}
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'co:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'co:tax': Fmt.money(c.taxDebt) };
      c.builds.forEach((b, i) => {
        if (b.ready) return;
        out['cb:' + i] = Fmt.time((b.endsAt - t) / 1000) + ' left';
        out['cbw:' + i] = (t - b.startAt) / (b.endsAt - b.startAt);
      });
      for (const b of CD.buildings) out['cr:' + b.id] = !C().canBuild(s, c, b.id, true);
      for (const id of c.pins || []) out['cm:' + id] = C().plan(s, c, id, countFor(c, id)).count < countFor(c, id);
      return out;
    },
    actions: {
      pin(c, id) { C().togglePin(c, id); },
      many(c, arg) {
        const [id, d] = arg.split(':'), key = c.uid + ':' + id;
        howMany[key] = d === 'max' ? Math.max(1, C().plan(UI.state(), c, id, 999).count)
          : Math.max(1, Math.min(999, countFor(c, id) + Number(d)));
      },
      buildmany(c, id) {
        const n = C().buildMany(UI.state(), c, id, countFor(c, id), UI.now());
        if (n) UI.toast('crane', `${n} × ${C().building(id).name} started`, `Ready in ${View.hours(C().building(id).hours)}`);
      },
      build(c, id) {
        if (C().build(UI.state(), c, id, UI.now(), false)) UI.toast('crane', `${C().building(id).name} started`, `Ready in ${View.hours(C().building(id).hours)}`);
      },
      refill(c, id) {
        if (C().build(UI.state(), c, id, UI.now(), true)) UI.toast('crane', `${C().building(id).name} started`, `Ready in ${View.hours(C().building(id).hours)}`);
      },
      sell(c, i) {
        const name = C().building(c.builds[i].id).name, price = C().building(c.builds[i].id).sale;
        const r = C().sell(UI.state(), c, Number(i), UI.now());
        if (r === 'held') UI.toast('alert', 'Sale held by the tax office', 'Pay this company\'s tax to receive it', true);
        else if (r) UI.toast('tag', `${name} sold`, `+${Fmt.money(price)}`);
      },
      'sell-all'(c) {
        const s = UI.state(), frozen = E.isFrozen(c, UI.now());
        const total = C().sellAll(s, c, UI.now());
        if (frozen) UI.toast('alert', 'Sales held by the tax office', 'Pay this company\'s tax to receive them', true);
        else UI.toast('tag', 'Buildings sold', `+${Fmt.money(total)}`);
      },
      res(c, id) {
        const s = UI.state(), r = C().resource(id);
        View.qtySheet({
          icon: r.icon, title: r.id === 'builders' ? 'Hire builders' : 'Buy ' + r.name.toLowerCase(),
          sub: () => `${Fmt.money(r.price)} ${r.unit ? 'per ' + r.unit : 'each'} · you have ${amount(r, c.stock[r.id])}`,
          unitPrice: r.price, unit: r.unit,
          max: () => C().maxBuyable(s, id),
          buy: n => {
            if (!C().buyResource(s, c, id, n)) return false;
            UI.toast(r.icon, `+${amount(r, n)} ${r.name.toLowerCase()}`, `Now ${amount(r, c.stock[r.id])}`);
            return true;
          },
        });
      },
    },
  };
})();
