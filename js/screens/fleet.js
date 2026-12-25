/* =====================================================================
   screens/fleet.js — TAXI AND SHIPPING COMPANY SCREENS
   ---------------------------------------------------------------------
   CompanyScreens.fleet   the company: capacity packs, fleet health,
                          your vehicles (worn-out ones to replace)
   'vehicles' screen      the shop: real models with photo, income,
                          lifespan and how much they return in total
   buy sheet              choose how many to buy (− / + / Max)
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, HOUR = E.HOUR;
  const F = () => E.mechanics.fleet;
  const vIcon = c => (c.type === 'taxi' ? 'taxi' : 'truck');

  // "48h" for cars; "750,000 km · ~50h" for trucks.
  function lifeText(typeId, m, c) {
    const s = UI.state(), h = F().lifeHours(typeId, m, s, c);
    return m.lifeKm ? `${Fmt.count(Math.round(m.lifeKm * h / F().lifeHours(typeId, m)))} km` : `${Math.round(h)}h`;
  }

  function fleetList(c, s, t) {
    if (!c.batches.length) {
      return `<div class="card empty">${Icon(vIcon(c), 34)}<div>No ${F().cfg(c).vehicleWord}s yet. Buy some to start earning.</div></div>`;
    }
    // Worn-out first, then the ones running out soonest.
    const order = c.batches.map((b, i) => i).sort((i, j) => c.batches[i].endsAt - c.batches[j].endsAt);
    return `<div class="list">${order.map(i => {
      const b = c.batches[i], m = F().model(c.type, b.model), active = F().isActive(b, t);
      const left = (b.endsAt - t) / (b.endsAt - b.boughtAt);
      return `<div class="item">
        ${Media.photo(m.wiki, vIcon(c), 'thumb')}
        <div class="grow"><div class="name">${b.n} × ${m.name}</div>
          ${active
            ? `<div class="sub"><span data-live="fl:${i}">${Fmt.time((b.endsAt - t) / 1000)} left</span></div>
               <div class="bar ${left < 0.15 ? 'amber' : 'green'}" style="margin-top:6px"><i data-w="flw:${i}" style="width:${left * 100}%"></i></div>`
            : `<div class="sub"><span class="pill red">Worn out</span></div>`}
        </div>
        ${active
          ? `<div class="right green">${Fmt.money(b.n * m.incomeHr, true)}<div class="sub">per hour</div></div>`
          : `<div style="display:flex;flex-direction:column;gap:6px">
               <button class="btn small primary" data-act="replace" data-arg="${i}">Replace ${Fmt.money(F().replaceCost(s, c, b), true)}</button>
               <button class="btn small" data-act="scrap" data-arg="${i}">Scrap</button></div>`}
      </div>`;
    }).join('')}</div>`;
  }

  CompanyScreens.fleet = {
    // Line under the name on the Business tab: "5/10 cars · 2 worn out"
    status(c, t) {
      const worn = F().wornCount(c, t);
      return `<span>${Icon(vIcon(c), 13)} ${F().activeCount(c, t)}/${c.capacity} ${F().cfg(c).vehicleWord}s</span>` +
        (worn ? `<span class="pill amber">${worn} worn out</span>` : '');
    },
    render(c, s, t) {
      const f = F().cfg(c), word = f.vehicleWord;
      const worn = F().wornCount(c, t);
      const wornCost = c.batches.filter(b => !F().isActive(b, t)).reduce((a, b) => a + F().replaceCost(s, c, b), 0);
      // Three small packs side by side; the big ones (Shipping) in a row of two below.
      const pack = (p, i) => `<button class="btn stack" data-act="expand" data-arg="${i}" data-dis="pk:${i}">
          +${p.add} places<span class="sub">${Fmt.money(p.price, true)} · ${Fmt.time(E.quick(UI.state(), p.minutes) * 60)}</span>${c.capacity < (p.opensAt || 0) ? `<span class="sub">Opens at ${p.opensAt} places</span>` : ''}</button>`;
      const buttons = F().packs(c).map(pack), more = buttons.slice(3);
      const health = F().health(c, t);
      return `${View.hero(c, `${E.type(c.type).name} · ${Fmt.count(c.capacity)} places`, t)}
        ${worn ? `<div class="banner">${Icon('wrench')}<div class="grow"><b>${worn} ${word}${worn > 1 ? 's' : ''} worn out</b>Replace all for ${Fmt.money(wornCost)}</div>
          <button class="btn small warn" data-act="replace-all">Replace</button></div>` : ''}
        <div class="row2">
          <div class="card" style="margin:0">
            <div class="kv" style="padding-top:0"><span class="k">Fleet health</span><span class="v" data-live="fh:t">${Fmt.pct(health)}</span></div>
            <div class="bar ${health < 0.2 ? 'amber' : 'green'}"><i data-w="fh:w" style="width:${health * 100}%"></i></div>
            <div class="big-money" style="margin-top:12px;font-size:28px" data-live="fh:n">${F().activeCount(c, t)}</div>
            <div class="big-label">${word}s on the road</div>
          </div>
          <div class="card" style="margin:0">
            <div class="kv" style="padding-top:0"><span class="k">Capacity</span>${Icon('parking', 18)}</div>
            <div class="big-money" style="margin-top:24px;font-size:28px">${Fmt.count(c.capacity)}</div>
            <div class="big-label">${Fmt.count(F().free(c))} free · max ${Fmt.count(f.maxCapacity)}</div>
          </div>
        </div>
        <button class="btn primary" style="margin-top:12px" data-act="open" data-to="vehicles" data-uid="${c.uid}" ${F().free(c) ? '' : 'disabled'}>
          ${Icon('plus', 18)} Buy a new ${word}</button>
        ${F().free(c) ? '' : `<p class="hint">All places are taken. Expand capacity below${worn ? ` or scrap worn-out ${word}s` : ''} to buy more.</p>`}
        ${View.section('Expand fleet capacity')}
        ${c.expandUntil ? `<div class="card tight">${View.kv(`Adding ${c.expandAdd} places`, View.timerPill('fx:t', (c.expandUntil - t) / 1000))}</div>`
          : `<div class="row3">${buttons.slice(0, 3).join('')}</div>${more.length ? `<div class="row2" style="margin-top:8px">${more.join('')}</div>` : ''}`}
        ${View.section('Your fleet', `${Fmt.count(F().used(c))}/${Fmt.count(c.capacity)}`)}
        ${fleetList(c, s, t)}
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'fl:tax')}
          ${c.type === 'shipping' ? View.kv('City / long-distance trucks', `${F().activeCount(c, t, 'city')} / ${F().activeCount(c, t, 'long')}`) : ''}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = {
        'fh:t': Fmt.pct(F().health(c, t)), 'fh:w': F().health(c, t), 'fh:n': F().activeCount(c, t),
        'fl:tax': Fmt.money(c.taxDebt),
        'fx:t': Fmt.time((c.expandUntil - t) / 1000),
      };
      F().cfg(c).packs.forEach((p, i) => { out['pk:' + i] = !F().canExpand(s, c, i); });
      c.batches.forEach((b, i) => {
        out['fl:' + i] = Fmt.time((b.endsAt - t) / 1000) + ' left';
        out['flw:' + i] = (b.endsAt - t) / (b.endsAt - b.boughtAt);
      });
      return out;
    },
    actions: {
      expand(c, i) {
        const s = UI.state(), p = F().cfg(c).packs[i];
        if (F().expand(s, c, Number(i), UI.now())) UI.toast('parking', `Adding ${p.add} places`, `Ready in ${Fmt.time(E.quick(UI.state(), p.minutes) * 60)}`);
      },
      replace(c, i) {
        const s = UI.state();
        if (!F().replace(s, c, Number(i), UI.now())) UI.toast('alert', 'Not enough cash', '', true);
      },
      'replace-all'(c) {
        const s = UI.state(), n = F().replaceAll(s, c, UI.now());
        if (n) UI.toast('refresh', 'Fleet renewed', `${n} group${n > 1 ? 's' : ''} replaced`);
        else UI.toast('alert', 'Not enough cash', '', true);
      },
      scrap(c, i) { F().scrap(UI.state(), c, Number(i), UI.now()); },
    },
  };

  /* ---------- The vehicle shop ---------- */
  UI.screen('vehicles', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: (p, s) => 'Choose a ' + F().cfg(E.byUid(s, p.uid)).vehicleWord,
    render(p, s, t) {
      const c = E.byUid(s, p.uid), f = F().cfg(c);
      const cls = p.cls || f.classes[0].id;
      const chips = f.classes.map(k => `<button class="${k.id === cls ? 'on' : ''}" data-act="cls" data-arg="${k.id}">${k.name}</button>`).join('');
      const cards = f.models.filter(m => m.cls === cls).map(m => {
        const ret = F().lifetimeReturn(c.type, m, s, c);
        return `<div class="card vehicle">
          ${Media.photo(m.wiki, vIcon(c), 'wide')}
          <div class="top"><div class="grow"><div class="name" style="font-weight:600;font-size:17px">${m.name}</div>
            <div class="muted" style="font-size:13px">${f.classes.find(k => k.id === m.cls).name}</div></div>
            <div class="money" style="font-weight:700;font-size:17px">${Fmt.money(F().priceOf(s, m))}</div></div>
          <div class="stats">
            <div class="stat"><div class="k">Income</div><div class="v green">${Fmt.money(m.incomeHr, true)}/hr</div></div>
            <div class="stat"><div class="k">Lasts</div><div class="v">${lifeText(c.type, m, c)}</div></div>
            <div class="stat"><div class="k">Returns</div><div class="v">${ret >= 10 ? Math.round(ret) : ret.toFixed(1)}×</div></div>
          </div>
          <button class="btn primary" data-act="pick" data-arg="${m.id}" data-dis="vm:${m.id}">Buy</button>
        </div>`;
      }).join('');
      return `<div class="seg">${chips}</div>
        <p class="hint">${Fmt.count(F().free(c))} free place${F().free(c) === 1 ? '' : 's'}. "Returns" = everything it earns before wearing out, compared with its price.${f.kmPerHour ? ` Trucks drive about ${Fmt.count(f.kmPerHour[cls])} km per hour.` : ''}</p>
        ${cards}
        <p class="hint">Photos: Wikipedia / Wikimedia Commons (see Profile → Photo credits).</p>`;
    },
    live(p, s) {
      const c = E.byUid(s, p.uid), out = {};
      if (c) F().cfg(c).models.forEach(m => { out['vm:' + m.id] = F().maxBuyable(s, c, m.id) < 1; });
      return out;
    },
    actions: {
      cls(k, el, p) { p.cls = k; UI.render(0); },
      pick(modelId, el, p) { openBuySheet(p.uid, modelId); },
    },
  });

  /* ---------- How many? ---------- */
  function openBuySheet(uid, modelId) {
    const s = UI.state(), c = E.byUid(s, uid), m = F().model(c.type, modelId), price = F().priceOf(s, m);
    UI.sheet({
      render(p) {
        const max = F().maxBuyable(s, c, modelId);
        p.n = Math.max(1, Math.min(p.n || 1, max || 1));
        return `${Media.photo(m.wiki, vIcon(c), 'wide')}
          <h2>${m.name}</h2>
          <p>${Fmt.money(price)} each · earns ${Fmt.perHr(m.incomeHr)} · lasts ${lifeText(c.type, m, c)}</p>
          <div class="stepper">
            <button class="icon-btn" data-act="dec">${Icon('minus', 20)}</button>
            <div class="qty">${p.n}</div>
            <button class="icon-btn" data-act="inc">${Icon('plus', 20)}</button>
            <button class="btn small" data-act="max">Max ${max}</button>
          </div>
          <div class="card tight">
            ${View.kv('Total price', Fmt.money(price * p.n))}
            ${View.kv('Extra income', `<span class="green">+${Fmt.perHr(m.incomeHr * p.n)}</span>`)}
          </div>
          <button class="btn primary" data-act="buy" ${max < 1 ? 'disabled' : ''}>Buy ${p.n} for ${Fmt.money(price * p.n)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        dec: (a, el, p) => { p.n = Math.max(1, p.n - (p.n > 10 ? 5 : 1)); return 'keep'; },
        inc: (a, el, p) => { p.n = p.n + (p.n >= 10 ? 5 : 1); return 'keep'; },
        max: (a, el, p) => { p.n = F().maxBuyable(s, c, modelId); return 'keep'; },
        buy: (a, el, p) => {
          if (F().buy(s, c, modelId, p.n, UI.now())) {
            UI.toast(vIcon(c), `${p.n} × ${m.name} bought`, `+${Fmt.perHr(m.incomeHr * p.n)}`);
            UI.back();
          }
        },
      },
    }, { n: 1 });
  }
})();
