/* =====================================================================
   screens/dealership.js — CAR DEALERSHIP SCREENS
   ---------------------------------------------------------------------
   CompanyScreens.dealership   the dealership: specialisation, service
                               bay + showroom sizes, your cars, skills
   'carmarket'                 used cars on offer (refreshes every 30 min)
   'car'                       one of your cars: parts, diagnostics,
                               repairs, and listing it for sale
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, KD = D.dealership, MIN = 60e3;
  const K = () => E.mechanics.dealership;
  const ACCENT = () => E.type('dealership').accent;

  // A part's condition as a bar: the coloured span is the known range.
  function condBar(lo, hi) {
    const mid = (lo + hi) / 2, cls = mid >= 0.7 ? 'good' : mid >= 0.4 ? 'mid' : 'bad';
    return `<div class="cond"><i class="${cls}" style="left:${lo * 100}%;width:${Math.max(0, hi - lo) * 100}%"></i></div>`;
  }
  const pctRange = (lo, hi) => (Math.abs(hi - lo) < 1e-9 ? Fmt.pct(lo) : `${Fmt.pct(lo)}–${Fmt.pct(hi)}`);
  const moneyRange = (a, b) => (Math.abs(b - a) < 1 ? Fmt.money(a) : `${Fmt.money(a, true)}–${Fmt.money(b, true)}`);

  // The six little bars shown on market offers.
  const miniParts = x => `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 10px;margin:10px 0">
    ${KD.parts.map((p, i) => `<div><div class="muted" style="font-size:11px">${p.name}</div>${condBar(x.lo[i], x.hi[i])}</div>`).join('')}</div>`;

  function carRow(c, x, t) {
    const m = K().model(x.model), [a, b] = K().valueRange(x);
    let sub;
    if (x.state === 'repair') sub = View.timerPill(`dr:${x.id}`, (x.doneAt - t) / 1000) + ' <span>repairing</span>';
    else if (x.state === 'listed') sub = View.timerPill(`ds:${x.id}`, (x.sellAt - t) / 1000) + ' <span>until sold</span>';
    else sub = `<span>Worth ${moneyRange(a, b)}</span>`;
    return `<button class="item" data-act="open" data-to="car" data-uid="${c.uid}" data-car="${x.id}">
      ${Media.photo(m.wiki, 'car', 'thumb')}
      <div class="grow"><div class="name">${m.name}</div><div class="sub">${sub}</div></div>
      <div class="right">${x.state === 'listed' ? `<span class="green">${Fmt.money(x.salePrice, true)}</span><div class="sub">sale</div>`
        : `${Fmt.money(x.paid, true)}<div class="sub">paid</div>`}</div>
    </button>`;
  }

  function capacityCard(c, which, t) {
    const bay = which === 'bay', lot = which === 'lot';
    const used = bay ? K().inBay(c) : lot ? K().market(c, t).length : K().listed(c);
    const size = bay ? K().baySize(c) : lot ? K().lotSize(c) : K().showSize(c);
    const up = K().nextUpgrade(c, which), until = bay ? c.bayUntil : lot ? c.lotUntil : c.showUntil;
    return `<div class="card" style="margin:0">
      <div class="kv" style="padding-top:0"><span class="k">${bay ? 'Service bay' : lot ? 'Car lot' : 'Showroom'}</span>${Icon(bay ? 'wrench' : lot ? 'car' : 'tag', 18)}</div>
      <div class="big-money" style="font-size:26px;margin-top:6px">${used}/${size}</div>
      <div class="big-label">${bay ? 'cars being prepared' : lot ? 'used cars on offer' : 'cars for sale'}</div>
      ${until ? `<div style="margin-top:10px">${View.timerPill(`du:${which}`, (until - t) / 1000)}</div>`
        : up ? `<button class="btn small" style="width:100%;margin-top:10px" data-act="dup" data-arg="${which}" data-dis="dud:${which}">→ ${up.to} · ${Fmt.money(up.price, true)}</button>`
        : `<div class="big-label" style="margin-top:10px">Fully expanded</div>`}
    </div>`;
  }

  CompanyScreens.dealership = {
    status(c, t) {
      const bay = K().inBay(c), lot = K().listed(c);
      return `<span>${Icon('key', 13)} ${K().spec(c.spec).name}</span>` +
        (bay ? `<span>${bay} in bay</span>` : '') + (lot ? `<span class="pill green">${lot} for sale</span>` : '');
    },
    rowRight: c => `${Fmt.money(c.profit)}<div class="sub">profit</div>`,

    render(c, s, t) {
      const sp = K().spec(c.spec);
      const offers = K().market(c, t).length;
      const bayCars = c.cars.filter(x => x.state !== 'listed'), lotCars = c.cars.filter(x => x.state === 'listed');
      const skills = KD.parts.map(p => {
        const lv = K().skillLevel(c, p.id), n = c.skills[p.id] || 0, max = KD.rangeWidth.length - 1;
        return `<div class="stat"><div class="k">${p.name}</div><div class="v">Lv ${lv}${lv < max ? ` <span class="muted" style="font-weight:500">· ${n % KD.skillEvery}/${KD.skillEvery}</span>` : ''}</div></div>`;
      }).join('');
      return `${View.hero(c, 'Car dealership', t, { value: Fmt.money(c.profit), label: 'All-time profit' })}
        <button class="card item" style="margin-bottom:10px" data-act="dspec">
          <div class="badge-ic" style="--c:${ACCENT()}">${Icon('key')}</div>
          <div class="grow"><div class="name">${sp.name}</div>
            <div class="sub">${t < c.switchUntil ? `Switching… ${View.timerPill('dsw', (c.switchUntil - t) / 1000)}` : `Cars worth ${Fmt.money(Math.min(...sp.models.map(m => m.value)), true)}–${Fmt.money(Math.max(...sp.models.map(m => m.value)), true)}`}</div></div>
          <span class="muted">Change</span>${Icon('chevron-right', 18)}
        </button>
        <div class="row2">${capacityCard(c, 'bay', t)}${capacityCard(c, 'show', t)}</div>
        <div style="margin-top:10px">${capacityCard(c, 'lot', t)}</div>
        <button class="btn primary" style="margin-top:12px" data-act="open" data-to="carmarket" data-uid="${c.uid}" ${t < c.switchUntil ? 'disabled' : ''}>
          ${Icon('search', 18)} Browse used cars <span class="sub">${offers} on offer</span></button>
        ${View.section('Service bay', `${bayCars.length}/${K().baySize(c)}`)}
        ${bayCars.length ? `<div class="list">${bayCars.map(x => carRow(c, x, t)).join('')}</div>`
          : `<div class="card empty">${Icon('car', 34)}<div>No cars yet. Buy one from the market.</div></div>`}
        ${lotCars.length ? View.section('Showroom', `${lotCars.length}/${K().showSize(c)}`) + `<div class="list">${lotCars.map(x => carRow(c, x, t)).join('')}</div>` : ''}
        ${View.section('Repair skills')}
        <div class="vehicle"><div class="stats" style="margin-top:0">${skills}</div></div>
        <p class="hint">Every ${KD.skillEvery} repairs of a part type raise that skill. Higher skills show narrower condition ranges on new offers.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Cars sold', Fmt.count(c.sold))}
          ${View.kv('All-time sales', Fmt.money(c.sales))}
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'dl:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'dl:tax': Fmt.money(c.taxDebt), dsw: Fmt.time((c.switchUntil - t) / 1000) };
      for (const x of c.cars) {
        out['dr:' + x.id] = Fmt.time((x.doneAt - t) / 1000);
        out['ds:' + x.id] = Fmt.time((x.sellAt - t) / 1000);
      }
      for (const w of ['bay', 'show', 'lot']) {
        const up = K().nextUpgrade(c, w);
        out['dud:' + w] = !up || s.cash < up.price;
        out['du:' + w] = Fmt.time(((w === 'bay' ? c.bayUntil : w === 'lot' ? c.lotUntil : c.showUntil) - t) / 1000);
      }
      return out;
    },
    rowLive(c, t, out) {
      for (const x of c.cars) {
        out['dr:' + x.id] = Fmt.time((x.doneAt - t) / 1000);
        out['ds:' + x.id] = Fmt.time((x.sellAt - t) / 1000);
      }
    },
    actions: {
      dup(c, which) {
        if (K().upgrade(UI.state(), c, which, UI.now())) UI.toast('clock', `${which === 'bay' ? 'Service bay' : which === 'lot' ? 'Car lot' : 'Showroom'} expanding`, `Ready in ${KD.upgradeMinutes} min`);
      },
      dspec(c) {
        UI.sheet({
          render: () => `<h2>Specialisation</h2>
            <p>Which cars your market offers. Switching closes the market for ${KD.switchHours} hour; cars you already own are kept.</p>
            <div class="list">${KD.specialisations.map(sp => `<button class="item" data-act="pick" data-arg="${sp.id}">
              <div class="grow"><div class="name">${sp.name}</div>
              <div class="sub">${sp.models.slice(0, 3).map(m => m.name).join(', ')}…</div></div>
              ${c.spec === sp.id ? `<span class="check">${Icon('check', 20)}</span>` : `<span class="muted">${Fmt.money(Math.min(...sp.models.map(m => m.value)), true)}+</span>`}
            </button>`).join('')}</div>
            <button class="btn" data-act="close-sheet">Cancel</button>`,
          actions: {
            pick: id => { if (K().setSpec(c, id, UI.now())) UI.toast('key', `Now dealing in ${K().spec(id).name.toLowerCase()}`, `Market opens in ${KD.switchHours}h`); },
          },
        });
      },
    },
  };

  /* ---------- The used-car market ---------- */
  UI.screen('carmarket', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: 'Used cars',
    render(p, s, t) {
      const c = E.byUid(s, p.uid), offers = K().market(c, t);
      const full = K().inBay(c) >= K().baySize(c);
      return `<p class="hint">New offers in <span data-live="mk:next">${Fmt.time((c.marketUntil - t) / 1000)}</span>.
          Bars show each part's condition range. The asking price is based on the worst case, so every car is worth at least what you pay.</p>
        ${full ? `<div class="banner">${Icon('wrench')}<div class="grow"><b>Service bay is full</b>List or repair cars, or expand the bay.</div></div>` : ''}
        ${offers.map((o, i) => {
          const m = K().model(o.model), [a, b] = K().valueRange(o);
          return `<div class="card vehicle">
            <div class="top">${Media.photo(m.wiki, 'car', 'thumb')}
              <div class="grow"><div class="name" style="font-weight:600">${m.name}</div>
                <div class="muted" style="font-size:13px">Worth ${moneyRange(a, b)}</div></div>
              <div class="right money" style="font-weight:700">${Fmt.money(o.price, true)}</div></div>
            ${miniParts(o)}
            <button class="btn primary" data-act="buy" data-arg="${i}" data-dis="mb:${i}">Buy for ${Fmt.money(o.price)}</button>
          </div>`;
        }).join('') || `<div class="card empty">${Icon('car', 34)}<div>Sold out. New offers soon.</div></div>`}`;
    },
    live(p, s, t) {
      const c = E.byUid(s, p.uid);
      if (!c) return {};
      if (t >= c.marketUntil) { UI.render(); return {}; }      // offers refreshed
      const out = { 'mk:next': Fmt.time((c.marketUntil - t) / 1000) };
      c.market.forEach((o, i) => { out['mb:' + i] = !K().canBuy(s, c, i); });
      return out;
    },
    actions: {
      buy(i, el, p) {
        const s = UI.state(), c = E.byUid(s, p.uid);
        const x = K().buy(s, c, Number(i), UI.now());
        if (x) { UI.toast('car', `${K().model(x.model).name} bought`, 'Inspect it in the service bay'); UI.open('car', { uid: c.uid, car: x.id }); }
      },
    },
  });

  /* ---------- One car: inspect, repair, sell ---------- */
  UI.screen('car', {
    valid: (p, s) => { const c = E.byUid(s, p.uid); return !!(c && K().car(c, Number(p.car))); },
    title: (p, s) => K().model(K().car(E.byUid(s, p.uid), Number(p.car)).model).name,
    render(p, s, t) {
      const c = E.byUid(s, p.uid), x = K().car(c, Number(p.car)), m = K().model(x.model);
      const [a, b] = K().valueRange(x);
      // Parts ticked for repair. First time: those known to be worth it.
      if (!p.sel) p.sel = KD.parts.map((_, i) => i).filter(i => K().worthRepairing(x, i));
      p.sel = p.sel.filter(i => x.cond[i] < 1);
      const busy = x.state !== 'bay';

      const rows = KD.parts.map((part, i) => {
        const known = x.known[i], perfect = known && x.cond[i] >= 1;
        const [gLo, gHi] = K().repairGainRange(x, i), [cLo, cHi] = K().repairCostRange(x, i);
        const hint = perfect ? '<span class="green">Perfect</span>'
          : known ? (K().worthRepairing(x, i)
              ? `<span class="green">Repair: +${Fmt.money(K().repairGain(x, i), true)} value for ${Fmt.money(K().repairCost(x, i), true)}</span>`
              : `<span>Not worth repairing (${Fmt.money(K().repairCost(x, i), true)} for +${Fmt.money(K().repairGain(x, i), true)})</span>`)
          : `<span>Repair ${moneyRange(cLo, cHi)} for +${moneyRange(gLo, gHi)}</span>`;
        return `<div class="item" style="align-items:flex-start">
          <div class="badge-ic" style="width:34px;height:34px;border-radius:10px">${Icon(part.icon, 18)}</div>
          <div class="grow">
            <div style="display:flex;justify-content:space-between"><span class="name">${part.name}</span>
              <span class="num" style="font-weight:600">${pctRange(x.lo[i], x.hi[i])}</span></div>
            ${condBar(x.lo[i], x.hi[i])}
            <div class="sub" style="margin-top:6px">${hint}</div>
            ${!known && !busy ? `<button class="btn small" style="margin-top:8px" data-act="diag" data-arg="${i}">${Icon('search', 14)} Diagnose · ${Fmt.money(K().diagnoseCost(x), true)}</button>` : ''}
          </div>
          ${!perfect && !busy ? `<button class="toggle ${p.sel.includes(i) ? 'on' : ''}" data-act="tog" data-arg="${i}" aria-label="Repair ${part.name}">${Icon('check', 16)}</button>` : ''}
        </div>`;
      }).join('');

      const selCost = p.sel.reduce((acc, i) => [acc[0] + K().repairCostRange(x, i)[0], acc[1] + K().repairCostRange(x, i)[1]], [0, 0]);
      const selGain = p.sel.reduce((acc, i) => [acc[0] + K().repairGainRange(x, i)[0], acc[1] + K().repairGainRange(x, i)[1]], [0, 0]);
      const unknown = K().unknownParts(x).length;

      let actions = '';
      if (x.state === 'repair') {
        actions = `<div class="card">${View.kv('Repairing', View.timerPill('cr:t', (x.doneAt - t) / 1000))}
          <p class="hint" style="margin:6px 0 0">${x.repairing.map(i => KD.parts[i].name).join(', ')}</p></div>`;
      } else if (x.state === 'listed') {
        actions = `<div class="card">${View.kv('For sale at', `<span class="green">${Fmt.money(x.salePrice)}</span>`)}
          ${View.kv('Sells in', View.timerPill('cs:t', (x.sellAt - t) / 1000))}
          ${View.kv('Profit', `<span class="green">+${Fmt.money(x.salePrice - x.spent)}</span>`)}</div>`;
      } else {
        actions = `
          ${unknown ? `<button class="btn" data-act="diagall">${Icon('search', 18)} Diagnose all ${unknown} <span class="sub">${Fmt.money(K().diagnoseCost(x) * unknown, true)}</span></button>` : ''}
          <div class="card" style="margin-top:10px">
            ${View.kv('Selected repairs', p.sel.length ? `${p.sel.length} part${p.sel.length > 1 ? 's' : ''} · ${KD.repairMinutes * p.sel.length} min` : 'None')}
            ${p.sel.length ? View.kv('Cost', moneyRange(selCost[0], selCost[1])) + View.kv('Adds value', `<span class="green">+${moneyRange(selGain[0], selGain[1])}</span>`) : ''}
            <button class="btn primary" style="margin-top:8px" data-act="repair" ${p.sel.length ? '' : 'disabled'}>${Icon('wrench', 18)} Repair selected</button>
          </div>
          <button class="btn primary" data-act="list" data-dis="cl:no">${Icon('tag', 18)} List for sale <span class="sub">${moneyRange(a, b)}</span></button>
          <p class="hint">Listed cars sell after ${KD.sellMinutes} minutes for their true value.${K().listed(c) >= K().showSize(c) ? ' <b class="amber">The showroom is full.</b>' : ''}</p>`;
      }

      return `${Media.photo(m.wiki, 'car', 'wide')}
        <div class="card tight">
          ${View.kv('Worth now', moneyRange(a, b))}
          ${View.kv('Paid', Fmt.money(x.paid))}
          ${View.kv('Spent in total', Fmt.money(x.spent))}
        </div>
        ${actions}
        ${View.section('Parts')}
        <div class="list">${rows}</div>
        <p class="hint">Diagnostics show a part's exact condition. A repair brings the part to 100%, but on parts that are already good it can cost more than it adds.</p>`;
    },
    live(p, s, t) {
      const c = E.byUid(s, p.uid), x = c && K().car(c, Number(p.car));
      if (!x) return {};
      return { 'cr:t': Fmt.time((x.doneAt - t) / 1000), 'cs:t': Fmt.time((x.sellAt - t) / 1000), 'cl:no': !K().canList(c, x) };
    },
    actions: {
      tog(i, el, p) {
        i = Number(i);
        p.sel = p.sel.includes(i) ? p.sel.filter(k => k !== i) : [...p.sel, i];
      },
      diag(i, el, p) {
        const s = UI.state(), c = E.byUid(s, p.uid), x = K().car(c, Number(p.car));
        if (K().diagnose(s, c, x.id, Number(i))) {
          i = Number(i);
          // Tick or untick it now that we know whether it's worth it.
          p.sel = p.sel.filter(k => k !== i);
          if (K().worthRepairing(x, i)) p.sel.push(i);
        }
      },
      diagall(a, el, p) {
        const s = UI.state(), c = E.byUid(s, p.uid), x = K().car(c, Number(p.car));
        if (K().diagnoseAll(s, c, x.id)) p.sel = KD.parts.map((_, i) => i).filter(i => K().worthRepairing(x, i));
        else UI.toast('alert', 'Not enough cash', '', true);
      },
      repair(a, el, p) {
        const s = UI.state(), c = E.byUid(s, p.uid), x = K().car(c, Number(p.car));
        if (K().repair(s, c, x.id, p.sel, UI.now())) UI.toast('wrench', 'Repairs started', `Ready in ${Fmt.time((x.doneAt - UI.now()) / 1000)}`);
        else UI.toast('alert', 'Not enough cash', '', true);
      },
      list(a, el, p) {
        const s = UI.state(), c = E.byUid(s, p.uid), x = K().car(c, Number(p.car));
        if (K().list(s, c, x.id, UI.now())) UI.toast('tag', `Listed for ${Fmt.money(x.salePrice)}`, `Sells in ${KD.sellMinutes} min`);
      },
    },
  });
})();
