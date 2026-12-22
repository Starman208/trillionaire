/* =====================================================================
   screens/themepark.js — THE THEME PARK'S SCREEN
   Top: ticket price. Then your rides (novelty bar, refresh, take down),
   rides you can build, and land. The rules are in js/biz/themepark.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.themepark, P = () => E.mechanics.themepark;
  const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const pct = x => Math.round(x * 100) + '%';
  let shownDay = 0;        // when the day on screen ends

  const WHY = { max: `You have ${K.maxEach}`, land: 'No room' };
  function rideRow(c, r, t) {
    const k = P().kind(r.kind), busy = !!r.until;
    return `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">${k.name}</div>
        ${busy ? `<div class="sub"><span>${r.fresh ? 'Refreshing' : 'Building'}: <span data-live="tp:u:${r.id}">${Fmt.time((r.until - t) / 1000)}</span></span></div>`
          : `<div class="sub"><span data-live="tp:i:${r.id}">${Fmt.perHr(P().rideIncome(c, r, t), true)}</span><span data-live="tp:v:${r.id}">${pct(P().novelty(r, t))} new</span></div>
        <div class="bar ${P().isTired(r, t) ? 'amber' : 'green'}" style="margin-top:6px"><i data-w="tp:w:${r.id}" style="width:${P().novelty(r, t) * 100}%"></i></div>`}</div>
      <div class="right">${busy ? '' : `<button class="btn small ${P().isTired(r, t) ? 'primary' : ''}" data-act="tprefresh" data-arg="${r.id}" data-dis="tp:nr:${r.id}">Refresh <span class="sub">${Fmt.money(P().refreshCost(r), true)}</span></button>`}
        <button class="btn small" style="margin-top:6px" data-act="tpremove" data-arg="${r.id}" aria-label="Take down ${k.name}">${Icon('trash', 14)}</button></div></div>`;
  }

  CompanyScreens.themepark = {
    status(c, t) {
      const n = P().tired(c, t).length;
      return `<span>${Icon('ferris', 13)} ${n ? `${plural(n, 'ride')} to refresh` : plural(c.rides.length, 'ride')}</span>`;
    },
    render(c, s, t) {
      shownDay = P().nextDay(t);
      const free = P().free(c), tired = P().tired(c, t), land = P().landPrice(c);
      return `${View.hero(c, `Theme park · ${c.plots} plots`, t)}
        ${View.section('Ticket price', P().isWeekend(t) ? 'Weekend' : 'Weekday')}
        <div class="card">
          <div class="seg" style="margin-top:0">${K.tickets.map(x => `<button data-act="tpticket" data-arg="${x.id}" class="${x.id === c.ticket ? 'on' : ''}">${x.name}</button>`).join('')}</div>
          ${View.kv('Income at this price today', pct(P().ticketMult(c.ticket, t)))}
          <p class="hint" style="margin-bottom:0">On weekdays visitors look at the price. At the weekend they come anyway.</p>
        </div>
        ${View.section('Your rides', `${c.plots - free} of ${c.plots} plots used`)}
        ${c.rides.length ? `<div class="list">${c.rides.map(r => rideRow(c, r, t)).join('')}</div>` : '<p class="hint">No rides yet. The park earns nothing until the first one opens.</p>'}
        ${tired.length > 1 ? `<button class="btn primary" style="margin-top:10px" data-act="tpall" data-dis="tp:nall">Refresh ${tired.length} rides <span class="sub">${Fmt.money(tired.reduce((a, r) => a + P().refreshCost(r), 0), true)}</span></button>` : ''}
        <p class="hint">A ride slides to ${pct(K.novelty.low)} of its income in ${K.novelty.days} days. A refresh closes it for ${K.refresh.hours} hours and makes it new again.</p>
        ${View.section('Build a ride', `${plural(free, 'plot')} free`)}
        <div class="list">${K.rides.map(k => {
          const why = WHY[P().buildBlocker(s, c, k.id)];
          return `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
            <div class="grow"><div class="name">${k.name}</div>
              <div class="sub"><span>${plural(k.plots, 'plot')}, ${View.hours(k.hours)}</span><span class="green">${Fmt.perHr(k.income, true)}</span></div></div>
            <button class="btn small ${why ? '' : 'primary'}" data-act="tpbuild" data-arg="${k.id}" ${why ? 'disabled' : `data-dis="tp:nb:${k.id}"`}>${why || Fmt.money(k.price, true)}</button></div>`;
        }).join('')}</div>
        <p class="hint">At most ${K.maxEach} of each ride.</p>
        ${View.section('Land', `${c.plots} plots`)}
        <div class="card">${land === null ? '<p class="hint" style="margin:0">Your park is as big as it gets.</p>'
          : `<button class="btn primary" data-act="tpland" data-dis="tp:nl">Buy ${K.landStep} more plots <span class="sub">${Fmt.money(land, true)}</span></button>`}</div>
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'tp:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shownDay && t >= shownDay) { shownDay = 0; setTimeout(() => UI.render()); }   // a new day: redraw once
      const land = P().landPrice(c);
      const out = { 'tp:tax': Fmt.money(c.taxDebt), 'tp:nl': land === null || s.cash < land,
        'tp:nall': !P().tired(c, t).some(r => s.cash >= P().refreshCost(r)) };
      for (const r of c.rides) {
        if (r.until) { out['tp:u:' + r.id] = Fmt.time((r.until - t) / 1000); continue; }
        out['tp:i:' + r.id] = Fmt.perHr(P().rideIncome(c, r, t), true);
        out['tp:v:' + r.id] = pct(P().novelty(r, t)) + ' new';
        out['tp:w:' + r.id] = P().novelty(r, t);
        out['tp:nr:' + r.id] = !!P().refreshBlocker(s, r, t);
      }
      for (const k of K.rides) out['tp:nb:' + k.id] = !!P().buildBlocker(s, c, k.id);
      return out;
    },
    actions: {
      tpticket(c, id) { P().setTicket(c, id); },
      tpbuild(c, id) {
        const k = P().kind(id);
        if (P().build(UI.state(), c, id, UI.now())) UI.toast(k.icon, `Building: ${k.name.toLowerCase()}`, `Opens in ${View.hours(k.hours)}`);
      },
      tprefresh(c, id) { if (P().refresh(UI.state(), c, id, UI.now())) UI.toast('refresh', 'Refreshing the ride', `Open again in ${K.refresh.hours} hours`); },
      tpall(c) { const n = P().refreshTired(UI.state(), c, UI.now()); if (n) UI.toast('refresh', `Refreshing ${plural(n, 'ride')}`, `Open again in ${K.refresh.hours} hours`); },
      tpland(c) { if (P().buyLand(UI.state(), c)) UI.toast('grid', `Your park now has ${c.plots} plots`); },
      tpremove(c, id) {
        const r = P().ride(c, id);
        if (!r) return;
        const k = P().kind(r.kind);
        UI.confirm({
          icon: 'trash', title: `Take down this ${k.name.toLowerCase()}?`,
          body: `It frees ${plural(k.plots, 'plot')}. You get ${Fmt.money(P().removeBack(r), true)} back. This can't be undone.`,
          ok: 'Take it down', danger: true,
          onOk: () => { const got = P().remove(UI.state(), c, r.id); UI.toast('trash', `${k.name} taken down`, '+' + Fmt.money(got, true)); },
        });
      },
    },
  };
})();
