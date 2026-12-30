/* =====================================================================
   screens/systems/disasters.js — INSURANCE AND WHAT IS GOING WRONG
   DisasterView.line(c) = the banner on a company's own page.
   The rules are in js/systems/disasters.js.
   ===================================================================== */
const DisasterView = (() => {
  const E = Economy, K = E.D.disasters, X = Disasters, G = GroupView;
  const left = (x, t) => Fmt.time(Math.max(0, x.to - t) / 1000);
  const free = x => !!K.covers[x.cover].within;        // the insurer pays for everything
  const pc = x => Fmt.pct(x, 1);
  const insured = s => s.companies.filter(c => Sectors.of(c.type));

  G.tile({ to: 'disasters', icon: 'shield', color: '#5f9ad6', name: 'Insurance', alert: s => s.disasters.list.some(x => x.bill > 0),
    sub: s => { const n = s.disasters.list.length, all = insured(s); return n ? `${n} disaster${n === 1 ? '' : 's'} now` : `${all.filter(c => X.levelOf(s, c.uid)).length} of ${all.length} covered`; } });
  G.word('disaster', (x, s, t) => { const d = X.at(s, x.uid), k = X.kind(d.kind), c = E.byUid(s, x.uid);
    return { icon: k.icon, tone: 'red', go: G.go('disasters'), title: `${k.name} at ${c.name}`, sub: `${k.fix} for ${Fmt.money(d.bill, true)}, or lose about ${Fmt.money(X.lossLeft(s, d, t), true)}.` }; });

  function card(s, x, t) {
    const c = E.byUid(s, x.uid), k = X.kind(x.kind), wait = X.lossLeft(s, x, t);
    return `<div class="card tight"><div class="item" style="padding:0 0 8px"><div class="badge-ic" style="--c:var(--red)">${Icon(k.icon, 20)}</div>
        <div class="grow"><div class="name">${k.name}</div><div class="sub">${c.name} earns ${Fmt.pct(x.lose)} less</div></div></div>
      ${View.kv('Over by itself in', left(x, t), 'dz:' + x.uid)}
      ${x.bill ? `${View.kv('Waiting costs you about', Fmt.money(wait, true), 'dzw:' + x.uid)}
        <button class="btn ${wait > x.bill ? 'primary' : ''}" style="margin-top:8px" data-act="fix" data-arg="${x.uid}" data-dis="dzn:${x.uid}">${k.fix} for ${Fmt.money(x.bill, true)}</button>`
        : free(x) ? '<p class="hint" style="margin:4px 0 0">Your insurer pays for everything.</p>' : ''}</div>`;
  }
  const seg = (uid, level) => `<div class="seg" style="margin:0">${K.covers.map((x, i) => `<button class="${i === level ? 'on' : ''}" data-act="cover" data-arg="${uid}:${i}">${x.name}</button>`).join('')}</div>`;

  UI.screen('disasters', {
    title: 'Insurance',
    render(p, s, t) {
      const list = insured(s), same = list.every(c => X.levelOf(s, c.uid) === X.levelOf(s, list[0].uid)), cost = list.reduce((a, c) => a + E.incomePerHr(c, t, s) * X.premium(s, X.levelOf(s, c.uid)), 0);
      return `${s.disasters.list.map(x => (E.byUid(s, x.uid) ? card(s, x, t) : '')).join('')}
        <div class="card"><div class="big-money">${Fmt.money(cost)}</div><div class="big-label">Insurance per hour</div></div>
        <p class="hint">Fires, strikes, cyberattacks and storms hit each company about once a month, once you own ${K.minCompanies} of them. The cover a company has at that moment counts.</p>
        <div class="card tight">${K.covers.slice(1).map((x, i) => `<div style="padding:8px 0"><b>${x.name}, ${pc(X.premium(s, i + 1))} of income</b><div class="muted" style="font-size:13px;margin-top:2px">${x.text}</div></div>`).join('')}</div>
        ${X.cheaper(s) < 1 ? `<p class="hint green">Your own Insurance company makes cover ${Fmt.pct(1 - K.ownInsurer)} cheaper.</p>` : ''}
        ${list.length ? `${View.section('Every company')}<div class="card tight">${seg(0, same ? X.levelOf(s, list[0].uid) : -1)}<p class="hint" style="margin-bottom:0">New companies start with: ${K.covers[s.disasters.all].name}.</p></div>
        ${View.section('One by one')}${list.map(c => `<div class="card tight"><div class="item" style="padding:0 0 10px">${View.logo(c)}<div class="grow"><div class="name">${c.name}</div><div class="sub">${Fmt.money(E.incomePerHr(c, t, s) * X.premium(s, X.levelOf(s, c.uid)), true)} per hour</div></div></div>${seg(c.uid, X.levelOf(s, c.uid))}</div>`).join('')}` : ''}
        ${s.disasters.hits ? `<div class="card tight">${View.kv('Disasters so far', Fmt.count(s.disasters.hits))}${View.kv('Paid by insurers', Fmt.money(s.disasters.paid, true))}</div>` : ''}`;
    },
    live(p, s, t) {
      const out = {};
      for (const x of s.disasters.list) { out['dz:' + x.uid] = left(x, t); out['dzw:' + x.uid] = Fmt.money(X.lossLeft(s, x, t), true); out['dzn:' + x.uid] = s.cash < x.bill; }
      return out;
    },
    actions: {
      cover(arg) { const [uid, level] = arg.split(':').map(Number); X.setCover(UI.state(), uid, level); },
      fix: uid => fixNow(Number(uid)),
    },
  });
  function fixNow(uid) {
    const s = UI.state(), c = E.byUid(s, uid);
    if (X.fix(s, uid, UI.now())) UI.toast('check', `${c.name} is back to normal`); else UI.toast('alert', 'Not enough cash', '', true);
  }

  function line(c, t) {
    const x = X.at(UI.state(), c.uid);
    if (!x) return '';
    const k = X.kind(x.kind);
    return `<button class="banner red" style="margin-top:10px" ${G.go('disasters')}>${Icon(k.icon)}<div class="grow"><b>${k.name}: earns ${Fmt.pct(x.lose)} less</b>${x.bill ? `${k.fix} for ${Fmt.money(x.bill, true)}, or wait ${left(x, t)}` : free(x) ? 'Your insurer is fixing it' : `Over in ${left(x, t)}`}</div>${Icon('chevron-right')}</button>`;
  }
  return { line };
})();
