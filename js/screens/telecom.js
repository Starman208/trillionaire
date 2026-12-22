/* =====================================================================
   screens/telecom.js — THE TELECOM COMPANY'S SCREEN
   The map (tap a square to build there), the mobile masts and the
   licences. The rules are in js/biz/telecom.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.telecom, T = () => E.mechanics.telecom;
  const NAME = { sea: 'Sea', country: 'Countryside', town: 'Town', city: 'City' };
  const pct = x => Math.round(x * 100) + '%';
  let shownUntil = 0;      // when the busy squares on screen change

  // On a tower: its signal in a box. Elsewhere: a small dot per signal step.
  function map(c, t) {
    const land = T().mapOf(c.seed), best = T().coverage(c), busy = T().busy(c, t).map(x => x.i);
    return `<div class="tc-map">${land.map((x, i) => {
      const tw = c.towers[i], label = `${NAME[x]}${best[i] ? `, ${best[i]}G` : ''}${tw ? ', tower' : ''}${busy.includes(i) ? ', busy' : ''}`;
      return `<button class="tc-sq ${x} ${best[i] ? 'g' + best[i] : ''} ${busy.includes(i) ? 'busy' : ''}" ${x === 'sea' ? 'disabled' : `data-act="tcsq" data-arg="${i}"`} aria-label="${label}">
        ${tw ? `<b class="${tw.next ? 'wait' : ''}">${tw.next || tw.g}G</b>` : ''}</button>`;
    }).join('')}</div>
    <div class="tc-key">${['city', 'town', 'country', 'sea'].map(x => `<span><i class="tc-sq ${x}"></i>${NAME[x]}</span>`).join('')}
      ${K.signals.map(x => `<span><i class="tc-sq g${x.g}"></i>${x.name}</span>`).join('')}<span><i class="tc-sq busy"></i>Busy</span></div>`;
  }

  CompanyScreens.telecom = {
    status: (c, t) => `<span>${Icon('antenna', 13)} ${pct(T().reached(c))} of people reached</span>`,
    render(c, s, t) {
      shownUntil = T().nextBusyAt(c, t);
      const out = T().mastsOut(c, t), next = T().nextLicence(c), n = T().building(c), mast = K.masts * K.mastBonus;
      return `${View.hero(c, `Telecom · ${T().signal(c.licence).name} licence`, t)}
        ${View.section('Your map', 'Tap a square')}
        <div class="card">${map(c, t)}</div>
        <div class="card tight">
          ${View.kv('People with a signal', pct(T().reached(c)))}
          ${View.kv('Building teams at work', `${n} of ${K.teams}`)}
        </div>
        ${n ? `<div class="list">${Object.keys(c.towers).filter(i => c.towers[i].next).map(i => `<div class="item"><div class="badge-ic">${Icon('antenna', 20)}</div>
          <div class="grow"><div class="name">${c.towers[i].next}G tower</div><div class="sub"><span>${NAME[T().mapOf(c.seed)[i]]}</span></div></div>
          <div class="right" data-live="tc:u:${i}">${Fmt.time((c.towers[i].until - t) / 1000)}</div></div>`).join('')}</div>` : ''}
        ${View.section('Mobile masts', `+${pct(mast)} income`)}
        <div class="card">
          ${T().busy(c, t).map(x => View.kv(x.what, NAME[T().mapOf(c.seed)[x.i]])).join('')}
          ${View.kv(out ? 'They stay for' : 'Busy for', Fmt.time((shownUntil - t) / 1000), 'tc:next')}
          <button class="btn ${out ? '' : 'primary'}" style="margin-top:8px" data-act="tcsend" ${out ? 'disabled' : ''}>${out ? 'Masts are there' : `Send the ${K.masts} masts`}</button>
          <p class="hint" style="margin:10px 0 0">Every ${K.busyHours} hours other squares get busy. Sending the masts is free.</p>
        </div>
        ${View.section('Signals')}
        <div class="list">${K.signals.map(x => `<div class="item"><div class="badge-ic">${Icon('antenna', 20)}</div>
          <div class="grow"><div class="name">${x.name}: pays ${Math.round(x.pay / K.signals[0].pay)}×</div>
            <div class="sub"><span>${{ round: 'Reaches 8 squares around it', cross: 'Reaches 4 squares next to it', none: 'Only its own square' }[x.reach]}</span></div>
            <div class="sub"><span>${Fmt.money(x.price, true)} a tower, ${View.hours(x.hours)}</span></div></div>
          ${c.licence >= x.g ? `<div class="right">${Icon('check', 18)}</div>` : next && x.g === next.g ? `<button class="btn small primary" data-act="tclic" data-dis="tc:nl">Licence ${Fmt.money(next.licence, true)}</button>` : `<div class="right">${Icon('lock', 18)}</div>`}</div>`).join('')}</div>
        <p class="hint">A square pays for its best signal only, so overlap earns nothing. A newer tower keeps the older signals.</p>
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'tc:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shownUntil && t >= shownUntil) { shownUntil = 0; setTimeout(() => UI.render()); }   // new busy squares: redraw once
      const next = T().nextLicence(c), out = { 'tc:next': Fmt.time((T().nextBusyAt(c, t) - t) / 1000), 'tc:tax': Fmt.money(c.taxDebt), 'tc:nl': !next || s.cash < next.licence };
      for (const i in c.towers) if (c.towers[i].next) out['tc:u:' + i] = Fmt.time((c.towers[i].until - t) / 1000);
      return out;
    },
    actions: {
      tcsq(c, i) { openSquare(c, Number(i)); },
      tcsend(c) { if (T().sendMasts(UI.state(), c, UI.now())) UI.toast('antenna', 'The masts are on their way', `+${pct(K.masts * K.mastBonus)} income until the next busy squares`); },
      tclic(c) { const x = T().nextLicence(c); if (T().buyLicence(UI.state(), c, UI.now())) UI.toast('antenna', `You can build ${x.name} towers`); },
    },
  };

  const WHY = { have: 'You have it', licence: 'No licence', busy: 'Being built', teams: 'Teams busy' };
  function openSquare(c, i) {
    const s = UI.state(), land = T().mapOf(c.seed)[i];
    UI.sheet({
      render() {
        const x = c.towers[i], best = T().coverage(c)[i];
        return `<div class="center"><div class="badge-ic lg">${Icon('antenna', 28)}</div><h2>${NAME[land]}</h2>
            <p>${x && x.next ? `A ${x.next}G tower is being built.` : x ? `Your ${x.g}G tower stands here.` : 'No tower here.'} ${best ? `Best signal: ${best}G.` : 'No signal yet.'}</p></div>
          <div class="list" style="background:var(--surface-2)">${K.signals.map(g => {
            const why = WHY[T().buildBlocker(s, c, i, g.g)];
            return `<div class="item"><div class="grow"><div class="name">${g.name} tower</div>
              <div class="sub"><span class="green">+${Fmt.perHr(why === WHY.have || why === WHY.busy ? 0 : T().gain(c, i, g.g), true)}</span><span>${View.hours(g.hours)}</span></div></div>
              <button class="btn small ${why ? '' : 'primary'}" data-act="go" data-arg="${g.g}" ${why ? 'disabled' : `data-dis="tq:n:${g.g}"`}>${why || Fmt.money(g.price, true)}</button></div>`;
          }).join('')}</div>
          <p>The extra income counts towers you are already building.</p>
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live: () => Object.fromEntries(K.signals.map(g => ['tq:n:' + g.g, !!T().buildBlocker(s, c, i, g.g)])),
      actions: {
        go(g) { if (T().build(s, c, i, Number(g), UI.now())) UI.toast('antenna', `Building a ${g}G tower`, `Ready in ${View.hours(T().signal(Number(g)).hours)}`); },
      },
    }, {});
  }
})();
