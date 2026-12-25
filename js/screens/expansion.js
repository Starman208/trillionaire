/* =====================================================================
   screens/expansion.js — EXPANDING A FULLY BUILT COMPANY
   ---------------------------------------------------------------------
   ExpandView.button(c)    the row on a company's page: next step, time
                           left, or "Worldwide" once all three are done
   ExpandView.progress(c)  above "Close company", for the merged ones:
                           what is still missing (others: PathView)
   ExpandView.open(uid)    the sheet with the three steps
   A super merger has one row and one sheet for each company it used up:
   `type` says whose steps you mean. The rules are in js/expansion.js.
   ===================================================================== */

const ExpandView = (() => {
  const E = Economy, N = E.D.expansion.steps.length;
  // Types a super merger uses up: their steps move along instead of waiting.
  const D_SUPER = E.D.mergers.filter(m => m.super).flatMap(m => m.needs.map(r => r.type));
  const left = (c, t, type) => Fmt.time(Math.max(0, Expansion.rec(c, type).until - t) / 1000);

  const button = (c, t) => Expansion.typesOf(c).map(type => row(c, t, type)).join('');
  function row(c, t, type) {
    const both = Expansion.isSuper(c);
    if (!both && !c.expand && !Expansion.isFull(c)) return '';
    const s = UI.state(), n = Expansion.done(c, type), x = Expansion.next(c, type), who = Expansion.holder(s, type), busy = Expansion.busy(c, type);
    const now = n ? Expansion.stepOf(type, n - 1) : null;
    const step = busy ? `Going ${x.name}` : !x ? now.name : `Expand: ${x.name}`, name = both ? `${E.type(type).name} · ${step}` : step;
    const sub = busy ? `<span data-live="ex:left:${type}">${left(c, t, type)}</span>`
      : who && who !== c ? `${who.name} is your expanded one`
      : !x ? `+${Fmt.perHr(Expansion.incomeOf(c, type))} from expanding` : `+${Fmt.perHr(x.income)} for ${Fmt.money(x.price)}`;
    return `<button class="item mgr" data-act="expand-co" data-arg="${c.uid}:${type}">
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

  // arg = "12:shop": the company's number, and whose steps.
  function open(arg) {
    const [uid, type] = String(arg).split(':');
    const s = UI.state(), c = E.byUid(s, Number(uid));
    if (!c) return;
    const both = Expansion.isSuper(c), what = E.type(type).name;
    UI.sheet({
      render() {
        const t = UI.now(), n = Expansion.done(c, type), x = Expansion.next(c, type), why = Expansion.blocker(s, c, t, type);
        const list = Array.from({ length: N }, (_, i) => {
          const y = E.upOf(c, Expansion.stepOf(type, i)), ok = i < n;
          const sub = ok ? 'Done' : i === n && Expansion.busy(c, type) ? `<span data-live="ex:sheet">${left(c, t, type)}</span> left` : `${Fmt.money(y.price)} · takes ${View.hours(y.hours)}`;
          return `<div class="item"><div class="badge-ic" style="${ok ? '--c:var(--green)' : ''}">${Icon(ok ? 'check' : y.icon, 18)}</div>
            <div class="grow"><div class="name">${y.name}</div><div class="sub">${sub}</div></div>
            <div class="right green">+${Fmt.perHr(y.income)}</div></div>`;
        }).join('');
        return `<div class="center">${View.logo(c, 28, 'lg')}<h2>${both ? `${what}: expansion` : 'Expansion'}</h2>
            <p>${c.name} earns a fixed amount more with every step.</p></div>
          <div class="list">${list}</div>
          ${why === 'size' ? `<div class="card tight">${View.kv('<b>Still missing</b>', '')}${rows(c)}</div>` : ''}
          <p class="hint">${both ? `These steps came from the ${what} you merged. A new ${what} can't expand while they are here.` : `Only one company of each type can expand. If a merger uses it up, ${D_SUPER.includes(type) ? 'the steps move into the new company' : 'your next fully built one gets the steps back for free'}.`} Closing it loses them.</p>
          ${x ? `${why && why !== 'cash' ? `<p class="hint" style="text-align:center">${WHY[why]}.</p>` : ''}
            <button class="btn primary" data-act="go" data-dis="ex:no" ${why ? 'disabled' : ''}>Go ${x.name} for ${Fmt.money(x.price)}</button>` : ''}
          <button class="btn" data-act="close-sheet">Close</button>`;
      },
      live(p, s2, t) {
        return { 'ex:no': !!Expansion.blocker(s, c, t, type), ...(Expansion.busy(c, type) ? { 'ex:sheet': left(c, t, type) } : {}) };
      },
      actions: {
        go() {
          const t = UI.now(), x = Expansion.next(c, type), why = Expansion.blocker(s, c, t, type);
          if (Expansion.start(s, c, t, type)) UI.toast(x.icon, `Going ${x.name}`, `Ready in ${left(c, t, type)}`);
          else UI.toast('alert', WHY[why] || 'Not possible now', '', true);
        },
      },
    }, {});
  }

  const live = (c, t) => Object.fromEntries(Expansion.typesOf(c).filter(type => Expansion.busy(c, type)).map(type => ['ex:left:' + type, left(c, t, type)]));

  return { button, progress, open, live };
})();
