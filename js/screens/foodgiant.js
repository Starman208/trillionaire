/* =====================================================================
   screens/foodgiant.js — THE FOOD GIANT'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then one card per region: what its shoppers want now
   and the three shelf spots (tap one to choose its brand). Below: the
   regions you can still enter, your brands, and the brand designer.
   The rules are in js/biz/foodgiant.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.foodgiant, HOUR = E.HOUR;
  const G = () => E.mechanics.foodgiant;
  const left = ms => Fmt.time(ms / 1000);

  // Small coloured labels for a brand's tags; the wanted one in green.
  const tagPills = (tags, want) => tags.map(id => `<span class="pill ${id === want ? 'green' : 'blue'}">${Icon(G().tag(id).icon, 12)} ${G().tag(id).name}</span>`).join(' ');
  const about = b => `${G().cat(b.cat).name} · ${G().quality(b.quality).name} · ${G().priceLvl(b.price).name} price`;

  function spotRow(c, x, i, t) {
    const b = x.spots[i] && G().brand(c, x.spots[i]), sp = K.spots[i], w = G().want(c, x.id, t);
    return `<button class="item" data-act="fgspot" data-arg="${x.id}:${i}">
      <div class="badge-ic" style="--c:var(--${i === 0 ? 'amber' : 'muted'})"><b style="font-size:13px">×${sp.mult}</b></div>
      <div class="grow"><div class="name">${b ? b.name : 'Empty'}</div>
        <div class="sub"><span>${sp.name}</span>${b && G().fits(b, w) ? `<span class="green">${Icon('check', 12)} What they want</span>` : ''}</div></div>
      <div class="right">${b ? `<span class="green">${Fmt.money(G().spotIncome(c, b, x.id, i, t), true)}</span><div class="sub">per hour</div>` : `<span class="muted">Place</span>`}</div></button>`;
  }

  function regionCard(c, x, t) {
    const r = G().region(x.id), w = G().want(c, x.id, t);
    return `<div class="card">
      <div class="item" style="padding:0 0 8px"><div class="badge-ic">${Icon('map-pin', 20)}</div>
        <div class="grow"><div class="name">${r.name}</div><div class="sub">Market ×${r.mult} · ${Fmt.perHr(G().regionIncome(c, x, t), true)}</div></div></div>
      <div class="req" style="margin-bottom:6px">${Icon('users', 16)}<span>Shoppers want: ${tagPills([w], w)}</span></div>
      <div class="list" style="background:var(--surface-2)">${K.spots.map((sp, i) => spotRow(c, x, i, t)).join('')}</div>
    </div>`;
  }

  CompanyScreens.foodgiant = {
    status(c, t) {
      const filled = c.regions.reduce((a, x) => a + x.spots.filter(Boolean).length, 0);
      return `<span>${Icon('basket', 13)} ${c.brands.length} brands · ${filled}/${c.regions.length * K.spots.length} spots</span>` +
        (G().canImprove(c, t) ? '<span class="pill amber">Shelves to sort</span>' : '');
    },

    render(c, s, t) {
      shownWants = { uid: c.uid, at: G().nextWantAt(c, t) };
      const rest = K.regions.filter(r => !G().mine(c, r.id) && !(c.entering && c.entering.id === r.id));
      const going = c.entering && G().region(c.entering.id);
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Food giant', t)}
        <div class="card tight">
          ${View.kv('Base income', Fmt.perHr(K.base))}
          ${View.kv('From the shelves', Fmt.perHr(G().shelfIncome(c, t)))}
          ${View.kv('Shoppers change in', left(G().nextWantAt(c, t) - t), 'fg:want')}
        </div>
        ${!c.brands.length ? `<div class="card empty">${Icon('basket', 32)}<div>No brands yet. Create your first one, then put it on the shelves.</div>
          <button class="btn primary" style="margin-top:10px" data-act="fgnew">${Icon('plus', 18)} Create a brand</button></div>` : ''}
        ${View.section('Your regions', `${c.regions.length} of ${K.regions.length}`)}
        ${c.regions.map(x => regionCard(c, x, t)).join('')}
        <p class="hint">Eye level sells ×${K.spots[0].mult}, the middle ×${K.spots[1].mult}, the bottom ×${K.spots[2].mult}. A brand with the tag shoppers want sells ×${K.match}. What they want changes every ${K.wantHours} hours.</p>
        ${going ? `${View.section('Getting listed')}<div class="card">
          <div class="item" style="padding:0 0 10px"><div class="badge-ic">${Icon('map-pin', 20)}</div>
            <div class="grow"><div class="name">${going.name}</div><div class="sub">Market ×${going.mult}</div></div>
            <span class="right" data-live="fg:enter">${left(c.entering.until - t)}</span></div>
          <div class="bar"><i data-w="fg:ew" style="width:${(1 - (c.entering.until - t) / (going.hours * HOUR)) * 100}%"></i></div></div>` : ''}
        ${rest.length ? `${View.section('Get listed in', going ? 'One at a time' : '')}
          <div class="list">${rest.map(r => `<div class="item"><div class="badge-ic">${Icon('map-pin', 20)}</div>
            <div class="grow"><div class="name">${r.name}</div><div class="sub">Market ×${r.mult} · ${r.hours}h</div></div>
            <button class="btn small primary" data-act="fgenter" data-arg="${r.id}" data-dis="fg:ne:${r.id}">${Fmt.money(E.up(c, r.fee), true)}</button></div>`).join('')}</div>` : ''}
        ${View.section('Brands', `${c.brands.length} of ${K.maxBrands}`)}
        ${c.brands.length ? `<div class="list">${c.brands.map(b => `<div class="item"><div class="badge-ic">${Icon('basket', 20)}</div>
            <div class="grow"><div class="name">${b.name}</div><div class="sub">${about(b)}</div>
              <div style="margin-top:5px">${tagPills(G().tagsOf(b))}</div></div>
            <div class="right">×${G().powerOf(b).toFixed(2)}<div class="sub">power</div>
              <button class="btn small" style="margin-top:6px" data-act="fgdrop" data-arg="${b.id}">${Icon('trash', 14)} Drop</button></div></div>`).join('')}</div>` : ''}
        ${c.brands.length && c.brands.length < K.maxBrands ? `<button class="btn" style="margin-top:10px" data-act="fgnew">${Icon('plus', 18)} Create a brand</button>` : ''}
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Spent on brands', Fmt.money(c.brandSpent))}
          ${View.kv('Spent on listings', Fmt.money(c.regionSpent))}
          ${View.money3(c)}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'fg:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // Shoppers changed their minds while you were looking: redraw once.
      if (shownWants && shownWants.uid === c.uid && t >= shownWants.at) { shownWants = null; setTimeout(() => UI.render()); }
      const out = { 'fg:tax': Fmt.money(c.taxDebt), 'fg:want': left(G().nextWantAt(c, t) - t) };
      if (c.entering) {
        out['fg:enter'] = left(c.entering.until - t);
        out['fg:ew'] = 1 - (c.entering.until - t) / (G().region(c.entering.id).hours * HOUR);
      }
      for (const r of K.regions) out['fg:ne:' + r.id] = !!G().enterBlocker(s, c, r.id);
      return out;
    },

    actions: {
      fgenter(c, id) {
        const r = G().region(id);
        if (G().enter(UI.state(), c, id, UI.now())) UI.toast('map-pin', `Getting listed in ${r.name}`, `On the shelves in ${r.hours}h`);
        else UI.toast('alert', c.entering ? 'One region at a time' : 'Not enough cash', '', true);
      },
      fgspot(c, arg) {
        const [id, i] = arg.split(':');
        openSpot(c, id, Number(i));
      },
      fgnew(c) { openDesigner(c); },
      fgdrop(c, id) {
        const b = G().brand(c, Number(id));
        if (!b) return;
        UI.confirm({
          icon: 'trash', title: `Discontinue ${b.name}?`,
          body: `It comes off every shelf and frees its slot. You get ${Fmt.money(G().refundOf(b), true)} back. This can't be undone.`,
          ok: 'Discontinue', danger: true,
          onOk: () => { const got = G().discontinue(UI.state(), c, b.id, UI.now()); UI.toast('trash', `${b.name} discontinued`, '+' + Fmt.money(got, true)); },
        });
      },
    },
  };
  let shownWants = null;

  /* ---------- Choosing a brand for one shelf spot ---------- */
  function openSpot(c, regionId, spot) {
    UI.sheet({
      render(p, s, t) {
        const x = G().mine(c, regionId), r = G().region(regionId), w = G().want(c, regionId, t), now = x.spots[spot];
        const list = c.brands.slice().sort((a, b) => G().spotIncome(c, b, regionId, spot, t) - G().spotIncome(c, a, regionId, spot, t));
        return `<div class="center"><h2>${r.name}: ${K.spots[spot].name.toLowerCase()}</h2>
            <p>Sells ×${K.spots[spot].mult}. Shoppers want ${tagPills([w], w)}</p></div>
          ${list.length ? `<div class="list" style="background:var(--surface-2)">${list.map(b => {
            const at = x.spots.indexOf(b.id);
            return `<button class="item" data-act="put" data-arg="${b.id}">
              <span class="toggle ${now === b.id ? 'on' : ''}">${Icon('check', 16)}</span>
              <div class="grow"><div class="name">${b.name}</div>
                <div class="sub">${at >= 0 && at !== spot ? `Swaps with ${K.spots[at].name.toLowerCase()}` : G().cat(b.cat).name}</div>
                <div style="margin-top:5px">${tagPills(G().tagsOf(b), w)}</div></div>
              <div class="right green">${Fmt.money(G().spotIncome(c, b, regionId, spot, t), true)}<div class="sub">per hour</div></div></button>`;
          }).join('')}</div>` : `<p class="center muted">You have no brands yet.</p>`}
          ${now ? '<button class="btn" data-act="put" data-arg="0">Take it off the shelf</button>' : ''}
          ${c.brands.length < K.maxBrands ? `<button class="btn" data-act="make">${Icon('plus', 18)} Create a brand</button>` : ''}
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        put(id) { G().place(c, regionId, spot, Number(id)); },
        make() { setTimeout(() => openDesigner(c)); },
      },
    });
  }

  /* ---------- The brand designer ---------- */
  function openDesigner(c) {
    const chips = (key, list, p) =>
      `<div class="seg">${list.map(x => `<button class="${p[key] === x.id ? 'on' : ''}" data-act="pick" data-arg="${key}:${x.id}">${x.name}</button>`).join('')}</div>`;
    const label = text => `<div class="muted" style="font-size:13px;margin:8px 2px 0">${text}</div>`;
    UI.sheet({
      render(p, s) {
        const home = K.regions[0];
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('foodgiant').accent}">${Icon('basket', 28)}</div><h2>New food brand</h2></div>
          <label class="text-box"><span class="k">Name</span>
            <input type="text" data-text="name" maxlength="${K.nameMax}" value="${G().cleanName(p.name)}" placeholder="${G().suggestName(c, p.cat)}" autocomplete="off" enterkeyhint="done"></label>
          ${label('Category')}${chips('cat', K.cats, p)}
          ${label('Quality')}${chips('quality', K.qualities, p)}
          ${label('Price')}${chips('price', K.prices, p)}
          <div class="card tight">
            ${View.kv('Tags', tagPills(G().tagsOf(p)))}
            ${View.kv('Power', '×' + G().powerOf(p).toFixed(2))}
            ${View.kv(`At eye level in ${home.name}`, `${Fmt.perHr(K.unit * G().powerOf(p) * K.spots[0].mult, true)}, ×${K.match} when it fits`)}
          </div>
          <p class="hint">Every category sells the same; it picks the tag: snacks and drinks are treats, frozen meals budget, cereal and baby food healthy. A low price adds budget; finest quality at a high price adds premium.</p>
          <button class="btn primary" data-act="go" data-dis="fd:no">Launch for ${Fmt.money(G().brandCost(p), true)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s) => ({ 'fd:no': !!G().brandBlocker(s, c, p) }),
      actions: {
        pick(arg, el, p) { const [k, v] = arg.split(':'); p[k] = v; return 'keep'; },
        go(a, el, p) {
          const b = G().launchBrand(UI.state(), c, p, UI.now());
          if (b) UI.toast('basket', `${b.name} launched`, 'Tap a shelf spot to place it');
          else UI.toast('alert', c.brands.length >= K.maxBrands ? 'No room for more brands' : 'Not enough cash', '', true);
        },
      },
    }, { name: '', cat: 'snacks', quality: 'good', price: 'fair' });
  }
})();
