/* =====================================================================
   screens/airline.js — AIRLINE SCREENS
   ---------------------------------------------------------------------
   CompanyScreens.airline  maintenance, world coverage, the regions,
                           the fleet (buy planes)
   'airregion'             one region: licence, its airports (hubs) and
                           every domestic flight (or the long-haul ones)
   ===================================================================== */

(() => {
  const E = Economy, AD = E.D.airline;
  const A = () => E.mechanics.airline;
  const pctOf = (a, b) => Math.round(a / b * 100) + '%';

  // Launched / total flights in a region ('intl' = long-haul).
  const progress = (c, rid) => {
    const all = A().inRegion(rid);
    return { done: all.filter(f => A().launched(c, f.id)).length, total: all.length };
  };

  // "Buy planes" sheet for one size.
  function buyPlanes(c, size, start) {
    const s = UI.state(), pl = A().plane(size);
    View.qtySheet({
      icon: 'plane', title: pl.name, sub: `${pl.sizeName} · ${Fmt.money(pl.price, true)} each`,
      unitPrice: pl.price, unit: 'planes', start,
      max: () => A().maxPlanes(s, size),
      buy: n => {
        if (!A().buyPlanes(s, c, size, n)) return false;
        UI.toast('plane', `${n} × ${pl.name} bought`, `${c.planes[size]} waiting at the hangar`);
        return true;
      },
    });
  }

  CompanyScreens.airline = {
    status(c, t) {
      const n = c.flights.length;
      return (A().grounded(c, t) && n ? `<span class="pill red">${Icon('alert', 12)} Needs maintenance</span>` : '') +
        `<span>${Icon('plane', 13)} ${n} flight${n === 1 ? '' : 's'}</span>`;
    },

    render(c, s, t) {
      const all = A().FLIGHTS.length, n = c.flights.length, grounded = A().grounded(c, t);
      const fleet = A().fleet(c);
      const regionRow = (rid, name, extra) => {
        const pr = progress(c, rid), has = A().hasLicence(c, rid);
        return `<button class="item" data-act="open" data-to="airregion" data-uid="${c.uid}" data-rid="${rid}">
          <div class="badge-ic">${Icon(rid === 'intl' ? 'globe' : 'map-pin', 20)}</div>
          <div class="grow"><div class="name">${name}</div>
            <div class="sub">${has ? `<span>${pr.done}/${pr.total} flights</span>` : `<span class="muted">${extra}</span>`}</div>
            ${has ? `<div class="bar" style="margin-top:6px"><i style="width:${pr.done / pr.total * 100}%"></i></div>` : ''}</div>
          ${Icon('chevron-right', 18)}
        </button>`;
      };
      return `${View.hero(c, 'Airline', t)}
        ${grounded && n ? `<div class="banner red">${Icon('alert')}<div class="grow"><b>Fleet maintenance overdue</b>Flights earn nothing until the fleet is serviced.</div></div>` : ''}
        <div class="card">
          ${View.kv('Next maintenance', grounded ? '<span class="red">Overdue</span>' : View.timerPill('al:svc', (c.serviceDue - t) / 1000))}
          <p class="hint" style="margin:6px 0 10px">Service the fleet at least every ${AD.serviceHours}h, otherwise flight income stops. Servicing early is fine: the clock restarts.</p>
          <button class="btn ${grounded ? 'primary' : ''}" data-act="alsvc" data-dis="al:nosvc">${Icon('wrench', 18)} Perform maintenance <span class="sub">${Fmt.money(A().serviceCost(c), true)}</span></button>
        </div>

        ${View.section('Flights', `${pctOf(n, all)} of the world`)}
        <div class="card tight">
          <div class="bar"><i style="width:${n / all * 100}%"></i></div>
          ${View.kv('Launched', `${n} / ${all}`)}
        </div>
        <div class="list">
          ${AD.regions.map(r => regionRow(r.id, r.name, `Licence ${Fmt.money(r.licence, true)}`)).join('')}
          ${regionRow('intl', 'International', `${A().domesticDone(c)}/${A().DOMESTIC} domestic flights needed`)}
        </div>

        ${View.section('Fleet', `${Object.values(fleet).reduce((a, x) => a + x, 0)} aircraft`)}
        <div class="list">${AD.planes.map(p => `<div class="item">
            ${Media.photo(p.wiki, 'plane', 'thumb')}
            <div class="grow"><div class="name">${p.name}</div>
              <div class="sub"><span>${p.sizeName}</span><span>${c.planes[p.size] || 0} at hangar</span><span>${(fleet[p.size] || 0) - (c.planes[p.size] || 0)} flying</span></div></div>
            <button class="btn small" data-act="albuy" data-arg="${p.size}">Buy</button>
          </div>`).join('')}</div>

        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Fleet worth', Fmt.money(A().fleetValue(c)))}
          ${View.kv('Spent on maintenance', Fmt.money(c.costsPaid || 0))}
          ${View.kv('Earned so far', Fmt.money(c.earned))}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'al:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      return { 'al:svc': Fmt.time((c.serviceDue - t) / 1000), 'al:nosvc': !A().canService(s, c), 'al:tax': Fmt.money(c.taxDebt) };
    },
    actions: {
      alsvc(c) { if (A().service(UI.state(), c, UI.now())) UI.toast('wrench', 'Fleet serviced', `Next in ${AD.serviceHours}h`); },
      albuy(c, size) { buyPlanes(c, size); },
    },
  };

  /* ---------- One region ---------- */
  UI.screen('airregion', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: p => (p.rid === 'intl' ? 'International' : A().region(p.rid).name),
    render(p, s, t) {
      const c = E.byUid(s, p.uid), rid = p.rid, intl = rid === 'intl';
      const has = A().hasLicence(c, rid), pr = progress(c, rid);
      const price = intl ? AD.intlLicence : A().region(rid).licence;
      // Airports: the region's own, or every region's main hub.
      const codes = intl ? AD.regions.map(r => r.airports[0][0]) : A().region(rid).airports.map(a => a[0]);
      // Flights not launched first (cheapest first), launched ones after.
      const cost = f => f.planes * A().plane(f.size).price + f.fee;
      const list = A().inRegion(rid).slice().sort((a, b) =>
        (A().launched(c, a.id) ? 1 : 0) - (A().launched(c, b.id) ? 1 : 0) || cost(a) - cost(b));

      const card = f => {
        const pl = A().plane(f.size), mine = A().launched(c, f.id), why = A().blocker(s, c, f.id);
        const short = f.planes - (c.planes[f.size] || 0);
        let foot;
        if (mine && mine.readyAt > t) foot = View.kv('Launching', View.timerPill('ar:' + f.id, (mine.readyAt - t) / 1000));
        else if (mine) foot = `<div class="kv"><span class="k">Status</span><span class="v green">${Icon('check', 14)} Flying</span></div>`;
        else if (why === 'planes') foot = `<button class="btn" style="margin-top:8px" data-act="buyfor" data-arg="${f.size}:${short}">Buy ${short} more ${pl.sizeName.toLowerCase()} plane${short > 1 ? 's' : ''} <span class="sub">${Fmt.money(short * pl.price, true)}</span></button>`;
        else foot = `<button class="btn primary" style="margin-top:8px" data-act="launch" data-arg="${f.id}" ${why ? 'disabled' : ''}>Launch flight <span class="sub">${Fmt.money(f.fee, true)}</span></button>`;
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <div class="name" style="font-size:18px;font-weight:700">${f.from} → ${f.to}</div>
            <div class="green">+${Fmt.perHr(f.income)}</div></div>
          <div class="sub muted" style="font-size:13px;margin-top:2px">${A().AIRPORTS[f.from].city} to ${A().AIRPORTS[f.to].city} · ${Fmt.count(Math.round(f.km))} km</div>
          ${View.kv('Needs', `${f.planes} × ${pl.sizeName.toLowerCase()} (${pl.name})`)}
          ${mine ? '' : View.kv('Launch takes', Fmt.time(f.hours * 3600))}
          ${foot}
        </div>`;
      };

      return `<div class="card">
          ${View.kv('Coverage', `${pr.done}/${pr.total} flights · ${pctOf(pr.done, pr.total)}`)}
          <div class="bar" style="margin-top:6px"><i style="width:${pr.done / pr.total * 100}%"></i></div>
          ${has ? '' : `<p class="hint" style="margin:10px 0">${intl
            ? `Long-haul flights between the main hub of every region. Needs all ${A().DOMESTIC} domestic flights launched (${A().domesticDone(c)} so far).`
            : 'A domestic licence lets you launch flights between this region\'s airports.'}</p>
            <button class="btn primary" data-act="licence" ${A().canBuyLicence(s, c, rid) ? '' : 'disabled'}>Buy ${intl ? 'International' : 'domestic'} licence <span class="sub">${Fmt.money(price, true)}</span></button>`}
        </div>
        ${View.section(intl ? 'Main hubs' : 'Hubs', codes.length)}
        <div class="hub-strip">${codes.map(code => { const ap = A().AIRPORTS[code]; return `<div class="hub">
            ${Media.photo(ap.wiki, 'plane', 'thumb')}
            <div class="name">${ap.code}</div><div class="sub">${ap.city}</div></div>`; }).join('')}</div>
        ${View.section('Flights', `${pr.done}/${pr.total}`)}
        ${list.map(card).join('')}`;
    },
    live(p, s, t) {
      const c = E.byUid(s, p.uid), out = {};
      if (c) for (const f of c.flights) if (f.readyAt > t) out['ar:' + f.id] = Fmt.time((f.readyAt - t) / 1000);
      return out;
    },
    actions: {
      licence(a, el, p) {
        const c = E.byUid(UI.state(), p.uid);
        if (A().buyLicence(UI.state(), c, p.rid)) UI.toast('receipt', 'Licence bought', 'You can launch flights here now');
      },
      launch(id, el, p) {
        const c = E.byUid(UI.state(), p.uid), f = A().flight(id);
        if (A().launch(UI.state(), c, id, UI.now())) UI.toast('plane', `${f.from} → ${f.to} launching`, `Flying in ${Fmt.time(f.hours * 3600)}`);
      },
      buyfor(arg, el, p) {
        const [size, n] = arg.split(':');
        buyPlanes(E.byUid(UI.state(), p.uid), size, Number(n));
      },
    },
  });
})();
