/* =====================================================================
   screens/power.js — THE POWER COMPANY'S SCREEN
   ---------------------------------------------------------------------
   Top: income this hour, then a chart of today: one column per hour,
   coloured by the kind of plant that delivers it; the empty outline on
   top is demand you can't meet. Tap a column to read that hour.
   Below: your plants (+ the order sheet) and the grid.
   The rules are in js/biz/power.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.power;
  const P = () => E.mechanics.power;
  const mw = x => Fmt.count(Math.round(x)) + ' MW';
  const hh = h => String(h).padStart(2, '0') + ':00';
  let shownHour = 0;       // when the hour on screen ends

  // Today's 24 columns. Heights are a share of the biggest demand.
  function chart(c, t, sel) {
    const day = P().today(c, t), top = Math.max(...day.map(x => x.demand));
    const now = P().clock(t).hour, x = day[sel];
    // Drawn top to bottom, so gas (last in the list) ends up on top.
    const order = [...K.plants].reverse();
    return `<div class="card">
      <div class="re-row"><b>${hh(sel)}${sel === now ? ' (now)' : ''}</b><span class="green" style="font-weight:600">${Fmt.perHr(x.income, true)}</span></div>
      <div class="sub muted" style="font-size:13px;margin-top:2px">${mw(x.served)} of ${mw(x.demand)}${x.short > 0.5 ? ` · <span class="amber">${mw(x.short)} short</span>` : ' · all met'}</div>
      <div class="pw-chart">${day.map((d, h) => `<button class="pw-col ${h === sel ? 'on' : ''}" data-act="pwhour" data-arg="${h}" aria-label="${hh(h)}: ${mw(d.served)} of ${mw(d.demand)}">
          <span class="pw-stack" style="height:${d.demand / top * 100}%">
            ${d.short > 0.5 ? `<i class="pw-short" style="flex-grow:${d.short / d.demand}"></i>` : ''}
            ${order.map(p => (d.out[p.id] > 0.5 ? `<i class="pw-${p.id}" style="flex-grow:${d.out[p.id] / d.demand}"></i>` : '')).join('')}
          </span></button>`).join('')}</div>
      <div class="chart-x" style="margin-top:4px"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      <div class="legend" style="margin-top:12px">
        ${K.plants.map(p => `<div><i class="pw-${p.id}"></i>${p.name}<span class="v">${mw(x.out[p.id])}</span></div>`).join('')}
        ${day.some(d => d.short > 0.5) ? `<div><i class="pw-short"></i>Not met<span class="v">${mw(x.short)}</span></div>` : ''}
      </div></div>`;
  }

  CompanyScreens.power = {
    status(c, t) {
      const x = P().nowOf(c, t);
      return `<span>${Icon('zap', 13)} ${Math.round(x.served / x.demand * 100)}% of demand met</span>`;
    },

    render(c, s, t) {
      const { hour, day } = P().clock(t), next = P().nextGrid(c);
      shownHour = P().nextHour(t);
      const sel = c.uid === picked.uid && picked.hour >= 0 ? picked.hour : hour;
      const wasted = P().today(c, t).reduce((a, x) => a + x.wasted, 0) / 24;
      return `${View.hero(c, `Power company · ${mw(P().gridOf(c))} grid`, t)}
        <div class="card tight">
          ${View.kv('Average over today', `<span class="green">${Fmt.perHr(P().average(c, t), true)}</span>`)}
          ${View.kv('Next hour starts in', Fmt.time((shownHour - t) / 1000), 'pw:next')}
        </div>
        ${View.section('Today', 'Tap an hour')}
        ${chart(c, t, sel)}
        ${wasted > 0.5 ? `<p class="hint">About ${mw(wasted)} goes to waste on average, because nobody needs it at that hour.</p>` : ''}
        ${View.section('Your plants')}
        <div class="list">${K.plants.map(x => {
          const b = c.builds[x.id];
          const now = x.id === 'solar' ? `Sun now ${Math.round(P().sunAt(hour) * 100)}%` : x.id === 'wind' ? `Wind now ${Math.round(P().windAt(c, day, hour) * 100)}%` : x.note;
          return `<div class="item"><div class="badge-ic">${Icon(x.icon, 20)}</div>
            <div class="grow"><div class="name">${x.name}: ${mw(c.plants[x.id])}</div>
              <div class="sub"><span>${now}</span>${b ? `<span>+${mw(b.mw)} in&nbsp;<span data-live="pw:b:${x.id}">${Fmt.time((b.until - t) / 1000)}</span></span>` : ''}</div></div>
            <button class="btn small ${b ? '' : 'primary'}" data-act="pwbuild" data-arg="${x.id}" ${b ? 'disabled' : ''}>${b ? 'Building' : 'Build'}</button></div>`;
        }).join('')}</div>
        <p class="hint">You get ${Fmt.money(K.pay, true)} an hour for each MW you deliver. Gas burns fuel, so you keep ${Math.round((1 - P().plant('gas').fuel) * 100)}% of what it sells. It only runs when the others aren't enough.</p>
        ${View.section('Grid', `Size ${c.step + 1} of ${K.grid.length}`)}
        <div class="card">
          ${next === null ? '<p class="hint" style="margin:0">Your grid is as big as it gets.</p>'
            : `${View.kv('Now', mw(P().gridOf(c)))}${View.kv('Next size', mw(next))}
              ${c.gridUntil ? View.kv('Ready in', View.timerPill('pw:grid', (c.gridUntil - t) / 1000))
                : `${View.kv('Takes', Fmt.time(P().gridHours(c) * 3600))}
                  <button class="btn primary" style="margin-top:8px" data-act="pwgrow" data-dis="pw:ng">Grow the grid <span class="sub">${Fmt.money(P().gridCost(c), true)}</span></button>`}
              <p class="hint" style="margin:10px 0 0">A bigger grid needs more power every hour. It only earns more if your plants can keep up.</p>`}
        </div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Invested', Fmt.money(c.invested))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'pw:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'pw:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // A new hour has started: redraw once.
      if (shownHour && t >= shownHour) { shownHour = 0; setTimeout(() => UI.render()); }
      const out = {
        'pw:next': Fmt.time((P().nextHour(t) - t) / 1000), 'pw:grid': Fmt.time((c.gridUntil - t) / 1000), 'pw:ng': !!P().growBlocker(s, c),
        'pw:earned': Fmt.money(c.earned), 'pw:tax': Fmt.money(c.taxDebt),
      };
      for (const id in c.builds) out['pw:b:' + id] = Fmt.time((c.builds[id].until - t) / 1000);
      return out;
    },

    actions: {
      // Tapping the chosen hour again goes back to "now".
      pwhour(c, h) { picked = picked.uid === c.uid && picked.hour === Number(h) ? { uid: 0, hour: -1 } : { uid: c.uid, hour: Number(h) }; },
      pwbuild(c, id) { openBuild(c, id); },
      pwgrow(c) { if (P().grow(UI.state(), c, UI.now())) UI.toast('zap', 'The grid is growing', `Ready in ${Fmt.time((c.gridUntil - UI.now()) / 1000)}`); },
    },
  };
  let picked = { uid: 0, hour: -1 };          // the hour you tapped (not saved)

  /* ---------- How many megawatts? ---------- */
  function openBuild(c, id) {
    const s = UI.state(), x = P().plant(id);
    const most = () => Math.max(K.unit, Math.min(200000, Math.floor(s.cash / x.price / K.unit) * K.unit));
    // Today's average income with `n` more MW of this plant.
    const gain = n => P().average({ ...c, plants: { ...c.plants, [id]: c.plants[id] + n } }, UI.now()) - P().average(c, UI.now());
    UI.sheet({
      render: p => `<div class="center"><div class="badge-ic lg">${Icon(x.icon, 28)}</div>
          <h2>Build ${x.name.toLowerCase()} plants</h2><p>${x.note}. ${Fmt.money(x.price, true)} per MW.</p></div>
        ${View.numPicker('n', { label: 'Size', value: p.n, min: K.unit, max: most(), step: K.unit, chips: [100, 500, 1000, 5000], maxChip: true, suffix: 'MW' })}
        <div class="card tight">
          ${View.kv('Total price', '', 'pb:cost')}
          ${View.kv('Building takes', '', 'pb:time')}
          ${View.kv('Extra income, on average today', '', 'pb:gain')}
        </div>
        <p>Only power your grid needs counts. If the extra income is small, grow the grid first.</p>
        <button class="btn primary" data-act="go" data-dis="pb:no">Build</button>
        <button class="btn" data-act="close-sheet">Cancel</button>`,
      live: p => ({
        'pb:cost': Fmt.money(P().buildCost(id, p.n)), 'pb:time': Fmt.time(P().buildMinutes(id, p.n) * 60),
        'pb:gain': Fmt.perHr(gain(p.n), true), 'pb:no': !!P().buildBlocker(s, c, id, p.n),
      }),
      actions: {
        go(a, el, p) {
          if (P().build(s, c, id, p.n, UI.now())) UI.toast(x.icon, `Building ${mw(p.n)} of ${x.name.toLowerCase()}`, `Ready in ${Fmt.time(P().buildMinutes(id, p.n) * 60)}`);
          else UI.toast('alert', 'Not enough cash', '', true);
        },
      },
    }, { n: K.unit });
  }
})();
