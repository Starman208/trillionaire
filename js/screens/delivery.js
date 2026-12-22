/* =====================================================================
   screens/delivery.js — THE DELIVERY GIANT'S SCREEN
   The world map, a card for every place with warehouses (pick the
   promise there), and where to build. The rules are in js/biz/delivery.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.delivery, G = () => E.mechanics.delivery;
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const pct = x => Math.round(x * 100) + '%';
  let shown = '';
  const key = (c, t) => [c.uid, G().round(c, t), Object.values(c.houses).join('.'), c.work.length].join();
  const houses = n => plural(n, 'warehouse');

  const buildButton = (c, p) => (G().houses(c, p.id) + G().coming(c, p.id) >= K.most ? `<span class="green">${Icon('check', 18)}</span>`
    : `<button class="btn small" data-act="dgbuild" data-arg="${p.id}" data-dis="dg:n:${p.id}" aria-label="Build a warehouse in ${p.name}">${Icon('plus', 13)} ${Fmt.money(G().priceOf(p.id, c), true)}</button>`);
  const comingText = (c, p) => { const n = G().coming(c, p.id); return n ? `<span>+${n} being built</span>` : ''; };

  function placeCard(c, p, t) {
    const mine = G().promised(c, p.id), ok = G().keeps(c, p.id, mine, t), can = G().best(c, p.id, t);
    const word = !ok ? '<span class="red">Promise broken</span>' : can > mine ? '<span class="amber">You could be faster</span>' : '<span class="green">Promise kept</span>';
    return `<div class="card">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="grow"><div class="name">${p.name}</div>
          <div class="sub"><span>${houses(G().houses(c, p.id))}</span>${comingText(c, p)}</div></div>${buildButton(c, p)}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 8px">${K.promises.map((x, n) => `<button class="btn small ${n === mine ? 'primary' : ''}" style="min-width:0;padding:8px 2px;flex-direction:column" data-act="dgset" data-arg="${p.id}:${n}">
        <span>${x.name}</span><span style="font-size:11px;opacity:.8">needs ${G().need(c, p.id, n, t)}</span></button>`).join('')}</div>
      <div class="sub" style="display:flex;justify-content:space-between;gap:8px"><span>Orders: ${G().orders(c, p.id, t).name.toLowerCase()}</span>${word}<span>${Fmt.perHr(G().earns(c, p.id, t), true)}</span></div>
    </div>`;
  }

  CompanyScreens.delivery = {
    status: (c, t) => `<span>${Icon('box', 13)} ${G().kept(c, t) < K.todoAt ? 'Promises need a look' : `${G().mine(c).length} of ${K.places.length} places`}</span>`,
    render(c, s, t) {
      shown = key(c, t);
      const mine = G().mine(c), rest = K.places.filter(p => !mine.includes(p)), total = Object.values(c.houses).reduce((a, n) => a + n, 0);
      return `${View.hero(c, `Delivery giant · ${houses(total)}`, t)}
        <div class="card">${View.dotMap(K.map, [], K.places.map(p => ({ at: p, on: mine.includes(p), text: G().houses(c, p.id) ? String(G().houses(c, p.id)) : '' })))}</div>
        ${G().isDecember(c, t) ? `<p class="hint">${Icon('star', 14)} December: 20% more orders everywhere, and gifts pay 25% more.</p>` : ''}
        ${View.section('Your promises', `New orders in <span data-live="dg:next">${Fmt.time((G().nextRoundAt(c, t) - t) / 1000)}</span>`)}
        ${mine.map(p => placeCard(c, p, t)).join('')}
        <p class="hint">Faster pays more: 3-day ${pct(K.promises[0].pay)}, next-day ${pct(K.promises[1].pay)}, same-day 100%. A broken promise pays only ${pct(K.broken)}. The busier it is, the more warehouses a promise needs.</p>
        ${c.work.length ? `${View.section('Being built', `${c.work.length} of ${K.teams} teams`)}
        <div class="list">${c.work.map((w, i) => `<div class="item"><div class="badge-ic">${Icon('box', 20)}</div>
          <div class="grow"><div class="name">${G().place(w.id).name}</div></div>
          <div class="right" data-live="dg:w:${i}">${Fmt.time((w.endsAt - t) / 1000)}</div></div>`).join('')}</div>` : ''}
        ${rest.length ? `${View.section('New places', `${mine.length} of ${K.places.length}`)}
        <div class="list">${rest.map(p => `<div class="item"><div class="badge-ic">${Icon('globe', 20)}</div>
          <div class="grow"><div class="name">${p.name}</div>
            <div class="sub"><span class="green">Up to ${Fmt.perHr(p.size * K.perSize, true)}</span>${comingText(c, p)}</div></div>${buildButton(c, p)}</div>`).join('')}</div>` : ''}
        <p class="hint">A warehouse takes ${View.hours(K.hours)}. At most ${K.most} in one place.</p>
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Income with the best promises', Fmt.perHr(G().bestIncome(c, t)))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'dg:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shown && key(c, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
      const out = { 'dg:next': Fmt.time((G().nextRoundAt(c, t) - t) / 1000), 'dg:tax': Fmt.money(c.taxDebt) };
      c.work.forEach((w, i) => { out['dg:w:' + i] = Fmt.time(Math.max(0, w.endsAt - t) / 1000); });
      for (const p of K.places) out['dg:n:' + p.id] = !!G().buildBlocker(s, c, p.id);
      return out;
    },
    actions: {
      dgset(c, arg) { const [id, n] = arg.split(':'); G().setPromise(UI.state(), c, id, Number(n), UI.now()); },
      dgbuild(c, id) {
        if (G().build(UI.state(), c, id, UI.now())) UI.toast('box', `Building in ${G().place(id).name}`, `Ready in ${View.hours(K.hours)}`);
      },
    },
  };
})();
