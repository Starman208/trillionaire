/* =====================================================================
   screens/expansion.js — EXPANDING A FULLY BUILT COMPANY
   ---------------------------------------------------------------------
   ExpandView.button(c)    the row on a company's page: next step, time
                           left, or "Worldwide" once all three are done
   ExpandView.progress(c)  above "Close company", for the merged ones:
                           what is still missing (others: PathView)
   ExpandView.open(uid)    the sheet with the three steps
   The rules are in js/expansion.js.
   ===================================================================== */

const ExpandView = (() => {
  const E = Economy, N = E.D.expansion.steps.length;
  const left = (c, t) => Fmt.time(Math.max(0, c.expand.until - t) / 1000);

  function button(c, t) {
    const s = UI.state(), n = Expansion.done(c), x = Expansion.next(c), who = Expansion.holder(s, c.type);
    if (!Expansion.can(c) || (!c.expand && !Expansion.isFull(c))) return '';
    const now = n ? Expansion.stepOf(c.type, n - 1) : null;
    const name = Expansion.busy(c) ? `Going ${x.name}` : !x ? now.name : `Expand: ${x.name}`;
    const sub = Expansion.busy(c) ? `<span data-live="ex:left">${left(c, t)}</span>`
      : who && who !== c ? `${who.name} is your expanded one`
      : !x ? `+${Fmt.perHr(Expansion.income(c))} from expanding` : `+${Fmt.perHr(x.income)} for ${Fmt.money(x.price)}`;
    return `<button class="item mgr" data-act="expand-co" data-arg="${c.uid}">
      <div class="badge-ic" style="--c:var(--green)">${Icon((x || now).icon, 20)}</div>
      <div class="grow"><div class="name">${name}</div><div class="sub">${sub}</div></div>
      ${Icon('chevron-right', 18)}</button>`;
  }

  const rows = c => Expansion.needs(c).map(x => View.kv(x.label, x.ok ? `<span class="green">${Icon('check', 14)}</span>` : `${Fmt.count(x.have)} of ${Fmt.count(x.need)}`)).join('');
  function progress(c) {
    if (!Expansion.can(c) || Paths.can(c) || c.expand || Expansion.isFull(c)) return '';
    return `<div class="card tight">${View.kv('<b>Expansion</b>', 'When fully built')}${rows(c)}
      <p class="hint" style="margin:8px 0">Then it can go National, Continental and Worldwide for extra income.</p></div>`;
  }

  const WHY = {
    size: 'It has to be fully built first', tax: 'Pay its overdue tax first', cash: 'Not enough cash',
    busy: 'One step at a time', other: 'Only one company of each type can expand',
  };

  function open(uid) {
    const s = UI.state(), c = E.byUid(s, Number(uid));
    if (!c) return;
    UI.sheet({
      render() {
        const t = UI.now(), n = Expansion.done(c), x = Expansion.next(c), why = Expansion.blocker(s, c, t);
        const list = Array.from({ length: N }, (_, i) => {
          const y = E.upOf(c, Expansion.stepOf(c.type, i)), ok = i < n;
          const sub = ok ? 'Done' : i === n && Expansion.busy(c) ? `<span data-live="ex:sheet">${left(c, t)}</span> left` : `${Fmt.money(y.price)} · takes ${View.hours(y.hours)}`;
          return `<div class="item"><div class="badge-ic" style="${ok ? '--c:var(--green)' : ''}">${Icon(ok ? 'check' : y.icon, 18)}</div>
            <div class="grow"><div class="name">${y.name}</div><div class="sub">${sub}</div></div>
            <div class="right green">+${Fmt.perHr(y.income)}</div></div>`;
        }).join('');
        return `<div class="center">${View.logo(c, 28, 'lg')}<h2>Expansion</h2>
            <p>${c.name} earns a fixed amount more with every step.</p></div>
          <div class="list">${list}</div>
          ${why === 'size' ? `<div class="card tight">${View.kv('<b>Still missing</b>', '')}${rows(c)}</div>` : ''}
          <p class="hint">Only one company of each type can expand. If a merger uses it up, your next fully built one gets the steps back for free. Closing it loses them.</p>
          ${x ? `${why && why !== 'cash' ? `<p class="hint" style="text-align:center">${WHY[why]}.</p>` : ''}
            <button class="btn primary" data-act="go" data-dis="ex:no" ${why ? 'disabled' : ''}>Go ${x.name} for ${Fmt.money(x.price)}</button>` : ''}
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live(p, s2, t) {
        return { 'ex:no': !!Expansion.blocker(s, c, t), ...(Expansion.busy(c) ? { 'ex:sheet': left(c, t) } : {}) };
      },
      actions: {
        go() {
          const t = UI.now(), x = Expansion.next(c), why = Expansion.blocker(s, c, t);
          if (Expansion.start(s, c, t)) UI.toast(x.icon, `Going ${x.name}`, `Ready in ${left(c, t)}`);
          else UI.toast('alert', WHY[why] || 'Not possible now', '', true);
        },
      },
    }, {});
  }

  const live = (c, t) => (Expansion.busy(c) ? { 'ex:left': left(c, t) } : {});

  return { button, progress, open, live };
})();
