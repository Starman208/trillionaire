/* =====================================================================
   screens/resort.js — THE RESORT GROUP'S SCREEN
   Top: who is travelling now and what they want. Then your resorts: tap
   one to fill it with planes, tap again to call them back. Below that:
   places to build and planes to buy. The rules are in js/biz/resort.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.resort, R = () => E.mechanics.resort;
  let shownUntil = 0;      // when the travellers on screen leave
  let shownWork = '';      // the building sites on screen

  const planes = n => `${n} plane${n === 1 ? '' : 's'}`;
  const seasonWord = x => (x >= 1.25 ? '<span class="green">High season</span>' : x <= 0.75 ? '<span class="amber">Low season</span>' : '<span>Normal season</span>');
  const sites = c => c.work.map(w => w.id + w.endsAt).join();

  CompanyScreens.resort = {
    status: c => `<span>${Icon('palm', 13)} ${R().open(c).length} resort${R().open(c).length === 1 ? '' : 's'}</span>`,
    render(c, s, t) {
      shownUntil = R().nextGroupAt(c, t);
      shownWork = sites(c);
      const g = R().group(c, t), left = R().waiting(c), price = R().planePrice(c), mine = R().open(c);
      const more = K.places.filter(p => R().step(c, p.id) || R().building(c, p.id));
      return `${View.hero(c, `Resort group · ${mine.length} of ${K.places.length} places`, t)}
        <div class="card">
          <div class="item" style="padding:0 0 8px"><div class="badge-ic">${Icon(R().kind(g.wants).icon, 20)}</div>
            <div class="grow"><div class="name">${g.name}</div><div class="sub">Travelling now</div></div></div>
          ${View.kv('They want', `<span class="green">${R().kind(g.wants).name} · pays double</span>`)}
          ${View.kv('They don\'t want', `<span class="amber">${R().kind(g.not).name} · pays half</span>`)}
          ${View.kv('Next group in', Fmt.time((shownUntil - t) / 1000), 'rs:next')}
          ${View.kv('Planes waiting', `<span class="${left ? 'amber' : ''}">${left} of ${c.planes}</span>`)}
        </div>
        ${View.section('Your resorts', 'Tap to send planes')}
        <div class="list">${mine.map(p => {
          const n = R().flying(c, p.id), room = R().sizeOf(c, p.id);
          return `<button class="item" data-act="rsfly" data-arg="${p.id}">${Media.photo(p.wiki, R().kind(p.kind).icon, 'thumb')}
            <div class="grow"><div class="name">${p.name}</div>
              <div class="sub"><span>${R().kind(p.kind).name}</span>${seasonWord(R().seasonNow(c, p, t))}</div>
              <div class="sub"><span>${n} of ${planes(room)}</span><span class="green">+${Fmt.perHr(R().perPlane(c, p.id, t), true)} each</span></div></div>
            <div class="right">${Fmt.perHr(R().placeIncome(c, p.id, t), true)}</div></button>`;
        }).join('')}</div>
        ${left < c.planes ? '<button class="btn" style="margin-top:10px" data-act="rsback">Call all planes back</button>' : ''}
        <p class="hint">Planes keep flying where you last sent them. Seasons follow the real calendar.</p>
        ${View.section('Charter planes', `${c.planes} of ${K.startPlanes + K.planePrices.length}`)}
        <div class="card">${price === null ? '<p class="hint" style="margin:0">You have every plane you can get.</p>'
          : `<button class="btn primary" data-act="rsplane" data-dis="rs:np">Buy a plane <span class="sub">${Fmt.money(price, true)}</span></button>
             <p class="hint" style="margin:10px 0 0">Your resorts have room for ${planes(R().rooms(c))}.</p>`}</div>
        ${more.length ? `${View.section('Build', `${c.work.length} of ${K.teams} teams busy`)}
        <div class="list">${more.map(p => {
          const w = R().building(c, p.id), x = R().step(c, p.id);
          return `<div class="item">${Media.photo(p.wiki, R().kind(p.kind).icon, 'thumb')}
            <div class="grow"><div class="name">${p.name}</div>
              <div class="sub"><span>${R().kind(p.kind).name} · ${p.where}</span></div>
              <div class="sub">${w ? `<span>Ready in <span data-live="rs:w:${p.id}">${Fmt.time((w.endsAt - t) / 1000)}</span></span>`
                : `<span>${K.sizes[x.size - 1].name} · ${View.hours(x.hours)}</span>`}</div></div>
            ${w ? '<span class="pill blue">Building</span>'
              : `<button class="btn small primary" data-act="rsbuild" data-arg="${p.id}" data-dis="rs:nb:${p.id}">${Fmt.money(x.price, true)}</button>`}</div>`;
        }).join('')}</div>` : ''}
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rs:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      // New travellers, or a resort that is ready: redraw once.
      if (shownUntil && (t >= shownUntil || sites(c) !== shownWork)) { shownUntil = 0; setTimeout(() => UI.render()); }
      const out = { 'rs:next': Fmt.time((R().nextGroupAt(c, t) - t) / 1000), 'rs:tax': Fmt.money(c.taxDebt), 'rs:np': s.cash < R().planePrice(c) };
      for (const p of K.places) out['rs:nb:' + p.id] = !!R().blocker(s, c, p.id);
      for (const w of c.work) out['rs:w:' + w.id] = Fmt.time((w.endsAt - t) / 1000);
      return out;
    },
    actions: {
      // Fill the resort; if it is full (or no plane is waiting), empty it.
      rsfly(c, id) {
        const n = R().flying(c, id), most = R().mostFor(c, id), s = UI.state(), t = UI.now();
        if (most > n) R().send(s, c, id, most, t);
        else if (n) R().send(s, c, id, 0, t);
        else UI.toast('plane', 'No planes waiting', 'Tap a resort they fly to now to call them back', true);
      },
      rsback(c) { R().callBack(c); },
      rsplane(c) { if (R().buyPlane(UI.state(), c)) UI.toast('plane', 'New charter plane', `You have ${c.planes} now`); },
      rsbuild(c, id) {
        const p = R().place(id), x = R().step(c, id);
        if (R().build(UI.state(), c, id, UI.now())) UI.toast('crane', `Building in ${p.name}`, `Room for ${planes(x.size)} when it is done`);
      },
    },
  };
})();
