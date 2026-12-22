/* =====================================================================
   screens/rival.js — THE WEEKLY RIVAL on the Today tab
   ---------------------------------------------------------------------
   RivalView.result(s)   the row when a race is over (opens the sheet
                         where you collect the prize)
   RivalView.card(s, t)  the race that is going on
   Rules: js/rival.js.
   ===================================================================== */

const RivalView = (() => {
  const E = Economy, K = E.D.rival;
  const pct = x => `${x < -0.0005 ? '−' : '+'}${Fmt.pct(Math.abs(x), 1)}`;
  const left = (s, t) => Fmt.time((s.rival.until - t) / 1000);
  const face = (p, big) => TakeoverView.face(p.name, p.color, big);
  // Bars: a full one is the rival's target, or more if you are past it.
  const width = (x, s, me) => Math.max(0, Math.min(1, x / Math.max(s.rival.target, me)));

  function result(s) {
    const x = s.rival.result;
    if (!x) return '';
    const p = Rival.person(x.id);
    return `<div class="list" style="margin-bottom:14px"><button class="item" data-act="race">${face(p)}
      <div class="grow"><div class="name">${x.won ? `You beat ${p.name}` : `${p.name} won the race`}</div>
        <div class="sub">${x.prize ? `<span class="green">Collect ${Fmt.money(x.prize, true)}</span>` : '<span>See how it went</span>'}</div></div>
      ${Icon('chevron-right', 18)}</button></div>`;
  }

  function openResult() {
    UI.sheet({
      render(p, s) {
        const x = s.rival.result;
        if (!x) return '<div class="center"><h2>Nothing to collect</h2></div><button class="btn" data-act="close-sheet">Close</button>';
        const who = Rival.person(x.id);
        return `<div class="center">${face(who, true)}<h2>${x.won ? 'You won the race' : 'Not this time'}</h2>
            <p>${x.won ? `${who.name} didn't see you coming.` : `${who.name} was faster. It costs you nothing, and the next target is easier.`}</p></div>
          <div class="card tight">${View.kv('Your income grew', pct(x.mine))}${View.kv(who.name, pct(x.target))}
            ${x.prize ? View.kv('Prize', `<b class="green">${Fmt.money(x.prize)}</b>`) : ''}</div>
          <button class="btn primary" data-act="collect">${x.prize ? `Collect ${Fmt.money(x.prize, true)}` : 'OK'}</button>`;
      },
      actions: {
        collect() {
          const x = Rival.collect(UI.state());
          if (x && x.prize) UI.toast('trophy', `+${Fmt.money(x.prize, true)}`, 'Race prize');
        },
      },
    });
  }

  function card(s, t) {
    const r = s.rival;
    if (!r.id) return s.companies.length && r.until > t ? `${View.section('Weekly race')}<div class="card tight"><b>A rival is on the way</b>
      <div class="muted">Someone from the rich list challenges you on Monday, in <span data-live="rv:left">${left(s, t)}</span>.</div></div>` : '';
    const p = Rival.person(r.id), me = Rival.mine(s, t), it = Rival.theirs(s, t);
    const bar = (id, label, x, tone) => `<div class="kv" style="margin-top:8px"><span>${label}</span><b data-live="rv:${id}">${pct(x)}</b></div>
      <div class="bar ${tone}"><i data-w="rv:w${id}" style="width:${width(x, s, me) * 100}%"></i></div>`;
    return `${View.section('Weekly race', `<span data-live="rv:left">${left(s, t)}</span> left`)}
      <div class="card">
        <div class="item" style="padding:0">${face(p)}<div class="grow"><div class="name">${p.name}</div>
          <div class="sub">Who grows their income more by Sunday night?</div></div></div>
        ${bar('me', 'You', me, 'green')}${bar('it', p.name, it, 'amber')}
        <p class="hint" style="margin-bottom:0">${p.name.split(' ')[0]} will finish at ${pct(r.target)}. Beat that to win ${K.prizeHours} hours of income. Boosts don't count, and losing costs nothing.</p>
      </div>`;
  }
  function live(s, t, out) {
    const r = s.rival;
    out['rv:left'] = left(s, t);
    if (!r.id) return;
    const me = Rival.mine(s, t), it = Rival.theirs(s, t);
    out['rv:me'] = pct(me); out['rv:it'] = pct(it);
    out['rv:wme'] = width(me, s, me); out['rv:wit'] = width(it, s, me);
  }
  // Changes when the cards should be drawn again (see today.js → pageKey).
  const key = s => [s.rival.id, s.rival.until, s.rival.result ? s.rival.result.at : ''].join(':');

  return { result, openResult, card, live, key };
})();
