/* =====================================================================
   screens/farm.js — THE FARM'S SCREEN
   ---------------------------------------------------------------------
   Top: all-time sales. Then the fields (growing, ripe or empty), the
   silo with today's crop prices, and the upgrades. Planting opens a
   sheet where you pick the crop. The rules are in js/biz/farm.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.farm, HOUR = E.HOUR;
  const F = () => E.mechanics.farm;
  const left = ms => Fmt.time(ms / 1000);
  const tonnes = x => `${Number(x.toFixed(1))} t`;

  // "+23%" / "−12%" / "usual": how today's price compares.
  const vsUsual = m => (m === 1 ? 'usual' : `${m > 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)}%`);
  const tone = m => (m > 1 ? 'green' : m < 1 ? 'amber' : 'muted');

  function fieldRow(c, f, i, t) {
    if (!f.crop) return `<div class="item"><div class="badge-ic" style="--c:var(--muted)">${Icon('sprout', 20)}</div>
      <div class="grow"><div class="name">Field ${i + 1}</div><div class="sub">Empty${f.last ? `, last ${F().crop(f.last).name.toLowerCase()}` : ''}</div></div>
      <button class="btn small primary" data-act="faplant" data-arg="${i}">Plant</button></div>`;
    const k = F().crop(f.crop), ripe = F().isRipe(f, t);
    return `<div class="item"><div class="badge-ic" style="--c:var(--${ripe ? 'green' : 'accent'})">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">Field ${i + 1}: ${k.name.toLowerCase()}</div>
        ${ripe ? '<div class="sub"><span class="green">Ripe</span></div>'
          : `<div class="sub"><span data-live="fa:t:${i}">Ripe in ${left(f.ripeAt - t)}</span></div>
             <div class="bar" style="margin-top:7px"><i data-w="fa:w:${i}" style="width:${(t - f.at) / (f.ripeAt - f.at) * 100}%"></i></div>`}</div>
      ${ripe ? `<button class="btn small primary" data-act="faharvest" data-arg="${i}">Harvest</button>` : ''}</div>`;
  }

  function marketRow(c, k, t) {
    const have = c.silo[k.id] || 0, m = F().priceMult(c, k.id, t);
    return `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">${k.name}</div>
        <div class="sub"><span>${Fmt.money(F().priceOf(c, k.id, t), true)}/t</span><span class="${tone(m)}">${vsUsual(m)}</span>${have ? `<span>${tonnes(have)} stored</span>` : ''}</div></div>
      ${have ? `<button class="btn small ${m >= 1 ? 'primary' : ''}" data-act="fasell" data-arg="${k.id}">Sell ${Fmt.money(have * F().priceOf(c, k.id, t), true)}</button>` : ''}</div>`;
  }

  // One upgrade row: name, what it does, and a price button (or "Done").
  const upRow = (icon, name, sub, price, act, done) => `<div class="item"><div class="badge-ic">${Icon(icon, 20)}</div>
    <div class="grow"><div class="name">${name}</div><div class="sub">${sub}</div></div>
    ${done ? `<span class="pill green">${Icon('check', 12)} Done</span>` : `<button class="btn small primary" data-act="${act}" data-dis="fa:n:${act}">${Fmt.money(price, true)}</button>`}</div>`;

  CompanyScreens.farm = {
    status(c, t) {
      const ripe = F().ripeCount(c, t), empty = F().emptyCount(c);
      return `<span>${Icon('sprout', 13)} ${c.fields.length - empty}/${c.fields.length} fields planted</span>` +
        (ripe ? `<span class="pill green">${ripe} ripe</span>` : empty ? `<span class="pill amber">${empty} empty</span>` : '');
    },
    rowRight: c => `${Fmt.money(c.sales)}<div class="sub">sales</div>`,

    render(c, s, t) {
      // Remember what's on screen, so we can redraw once when it changes.
      shown = { uid: c.uid, prices: F().nextPriceAt(c, t), ripe: Math.min(Infinity, ...c.fields.filter(f => f.crop && f.ripeAt > t).map(f => f.ripeAt)) };
      const ripe = F().ripeCount(c, t), empty = F().emptyCount(c), store = F().stored(c), cap = F().siloCap(c);
      const field = F().nextFieldPrice(c), silo = F().nextSiloPrice(c);
      return `${View.hero(c, `Farm · ${c.fields.length} fields`, t, { value: Fmt.money(c.sales), label: 'All-time crop sales' })}
        ${View.section('Fields', `${c.fields.length - empty} of ${c.fields.length} planted`)}
        ${ripe || empty ? `<div class="row2" style="margin-bottom:10px">
          <button class="btn ${ripe ? 'primary' : ''}" data-act="faharvestall" ${ripe ? '' : 'disabled'}>${Icon('sprout', 18)} Harvest ${ripe || ''}</button>
          <button class="btn ${!ripe && empty ? 'primary' : ''}" data-act="faplant" data-arg="all" ${empty ? '' : 'disabled'}>${Icon('plus', 18)} Plant ${empty || ''}</button></div>` : ''}
        <div class="list">${c.fields.map((f, i) => fieldRow(c, f, i, t)).join('')}</div>
        ${View.section('Silo', `${tonnes(store)} of ${tonnes(cap)}`)}
        <div class="card tight">
          <div class="bar ${store >= cap ? 'amber' : ''}"><i style="width:${Math.min(100, store / cap * 100)}%"></i></div>
          ${ripe && F().room(c) < F().yieldOf(c) - 1e-9 ? `<p class="hint" style="color:var(--amber);margin:8px 0 0">The silo is full. Sell something to harvest again.</p>` : ''}
          ${View.kv('Each harvest', `${tonnes(F().yieldOf(c))} per field`)}
          ${View.kv('New prices in', left(F().nextPriceAt(c, t) - t), 'fa:prices')}
        </div>
        <div class="list">${K.crops.map(k => marketRow(c, k, t)).join('')}</div>
        ${store ? `<button class="btn" style="margin-top:10px" data-act="fasellall">${Icon('coins', 18)} Sell everything for ${Fmt.money(Object.keys(c.silo).reduce((a, id) => a + c.silo[id] * F().priceOf(c, id, t), 0), true)}</button>` : ''}
        <p class="hint">Prices move up to ${K.swing * 100}% above or below usual, with new ones every ${K.priceHours} hours. Ripe crops wait in the field and never rot.</p>
        ${View.section('Improve the farm')}
        <div class="list">
          ${field === null ? '' : upRow('plus', `Field ${c.fields.length + 1}`, `Up to ${K.startFields + K.fieldPrices.length} fields`, field, 'fafield', false)}
          ${upRow('droplet', 'Irrigation', `Crops planted from now on grow ${Math.round((K.irrigation.speed - 1) * 100)}% faster`, E.up(c, K.irrigation.price), 'fairrigate', c.irrigation)}
          ${upRow('truck', 'Tractors', `Every harvest gives ${Math.round((K.tractors.harvest - 1) * 100)}% more`, E.up(c, K.tractors.price), 'fatractor', c.tractors)}
          ${upRow('box', silo === null ? 'Silo' : `Bigger silo: ${tonnes(K.silo[c.siloLevel + 1])}`, silo === null ? `${tonnes(cap)}, the biggest` : `Now ${tonnes(cap)}`, silo, 'fasilo', silo === null)}
        </div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Fields harvested', Fmt.count(c.harvested))}
          ${View.kv('Spent on seeds', Fmt.money(c.seedSpent))}
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'fa:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // New prices, or a field turned ripe, while you were looking: redraw once.
      if (shown && shown.uid === c.uid && (t >= shown.prices || t >= shown.ripe)) { shown = null; setTimeout(() => UI.render()); }
      const out = {
        'fa:tax': Fmt.money(c.taxDebt), 'fa:prices': left(F().nextPriceAt(c, t) - t),
        'fa:n:fafield': s.cash < (F().nextFieldPrice(c) ?? Infinity), 'fa:n:fasilo': s.cash < (F().nextSiloPrice(c) ?? Infinity),
        'fa:n:fairrigate': s.cash < E.up(c, K.irrigation.price), 'fa:n:fatractor': s.cash < E.up(c, K.tractors.price),
      };
      c.fields.forEach((f, i) => {
        if (!f.crop || f.ripeAt <= t) return;
        out['fa:t:' + i] = 'Ripe in ' + left(f.ripeAt - t);
        out['fa:w:' + i] = (t - f.at) / (f.ripeAt - f.at);
      });
      return out;
    },

    actions: {
      faplant(c, arg) { openPlant(c, arg === 'all' ? null : Number(arg)); },
      faharvest(c, i) {
        const r = F().harvest(UI.state(), c, Number(i), UI.now());
        if (r === 'full') UI.toast('alert', 'The silo is full', 'Sell some crops first', true);
        else if (r === 'ok') UI.toast('sprout', 'Harvested', `${tonnes(F().yieldOf(c))} in the silo`);
      },
      faharvestall(c) {
        const r = F().harvestAll(UI.state(), c, UI.now());
        if (r.n) UI.toast('sprout', `${r.n === 1 ? 'A field' : r.n + ' fields'} harvested`, r.full ? 'The silo is full now' : 'Plant again', r.full);
        else if (r.full) UI.toast('alert', 'The silo is full', 'Sell some crops first', true);
      },
      fasell(c, id) {
        const got = F().sell(UI.state(), c, id, UI.now());
        if (got) UI.toast('coins', `${F().crop(id).name} sold`, Fmt.money(got, true));
      },
      fasellall(c) {
        const got = F().sellAll(UI.state(), c, UI.now());
        if (got) UI.toast('coins', 'Silo sold', Fmt.money(got, true));
      },
      fafield(c) { if (F().buyField(UI.state(), c)) UI.toast('sprout', `Field ${c.fields.length} bought`, 'Plant something in it'); },
      fairrigate(c) { if (F().buyIrrigation(UI.state(), c)) UI.toast('droplet', 'Irrigation installed', 'New crops grow faster'); },
      fatractor(c) { if (F().buyTractors(UI.state(), c)) UI.toast('truck', 'Tractors bought', 'Bigger harvests'); },
      fasilo(c) { if (F().buySilo(UI.state(), c)) UI.toast('box', 'Bigger silo', `Holds ${tonnes(F().siloCap(c))}`); },
    },
  };
  let shown = null;

  /* The crop picker: for one field (i) or every empty field (i = null).
     Each crop shows how long it takes, its seeds, and about what one
     field earns at the usual price. */
  function openPlant(c, i) {
    UI.sheet({
      render(p, s, t) {
        const n = i === null ? F().emptyCount(c) : 1, k = F().crop(p.crop);
        const back = h => { const at = new Date(t + h * HOUR); return at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('farm').accent}">${Icon('sprout', 28)}</div>
            <h2>${i === null ? `Plant ${n === 1 ? 'a field' : n + ' fields'}` : `Plant field ${i + 1}`}</h2>
            <p>Pick a crop that is ripe by the time you're back.</p></div>
          <div class="list" style="background:var(--surface-2)">${K.crops.map(x => {
            const h = F().growHours(c, x.id), worth = F().yieldOf(c) * x.perTonne;
            return `<button class="item" data-act="pick" data-arg="${x.id}">
              <span class="toggle ${p.crop === x.id ? 'on' : ''}">${Icon('check', 16)}</span>
              <div class="grow"><div class="name">${x.name}</div>
                <div class="sub"><span>${Fmt.time(h * 3600)}, ripe at ${back(h)}</span><span>Seeds ${Fmt.money(x.seed, true)}</span></div>
                <div class="sub"><span class="green">About ${Fmt.money(worth, true)} a field</span><span>${Fmt.perHr((worth - x.seed) / h, true)} after seeds</span></div></div></button>`;
          }).join('')}</div>
          <button class="btn primary" data-act="go" data-dis="fp:no" ${k ? '' : 'disabled'}>${k ? `Plant ${k.name.toLowerCase()} for ${Fmt.money(k.seed * n, true)}` : 'Pick a crop'}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s) => ({ 'fp:no': !p.crop || s.cash < F().crop(p.crop).seed }),
      actions: {
        pick(id, el, p) { p.crop = id; return 'keep'; },
        go(a, el, p) {
          const s = UI.state(), now = UI.now(), k = F().crop(p.crop);
          const n = i === null ? F().plantAll(s, c, p.crop, now) : (F().plant(s, c, i, p.crop, now) ? 1 : 0);
          if (n) UI.toast(k.icon, `${k.name} planted`, `${n === 1 ? 'Ripe' : `${n} fields ripe`} in ${Fmt.time(F().growHours(c, k.id) * 3600)}`);
          else UI.toast('alert', 'Not enough cash', '', true);
        },
      },
    }, { crop: (i !== null && c.fields[i].last) || (c.fields.find(f => f.last) || {}).last || null });
  }
})();
