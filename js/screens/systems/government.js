/* =====================================================================
   screens/systems/government.js — LICENCES AND TAX LAWS
   GovView.open(type) = the sheet to apply for a licence; "Start a
   business" opens it too. The rules are in js/systems/government.js.
   ===================================================================== */
const GovView = (() => {
  const E = Economy, K = E.D.government, V = Government, G = GroupView;
  const left = (at, t) => Fmt.time(Math.max(0, at - t) / 1000);
  const low = x => x[0].toLowerCase() + x.slice(1);

  G.tile({ to: 'government', icon: 'building', color: '#8b93a7', name: 'Government', alert: s => !!(s.gov && s.gov.bill && !s.gov.bill.effort),
    sub: s => { const g = s.gov; return !g ? 'Licences and laws' : g.bill ? 'A vote is coming' : g.laws.length ? `${g.laws.length} tax law${g.laws.length === 1 ? '' : 's'} in force` : `${Object.keys(g.have).length} of ${K.licences.length} licences`; } });
  G.word('vote', (x, s, t) => { const b = s.gov.bill; return { icon: 'building', tone: b.up ? 'amber' : 'accent', go: G.go('government'), title: `Vote on the ${low(V.lawName(b))}`,
    sub: `${b.up ? 'Costs' : 'Saves'} you about ${Fmt.money(V.stake(s, t), true)} if it passes. Lobbying helps.` }; });

  function billCard(s, t) {
    const b = s.gov.bill, sec = Sectors.byId(b.sector), done = K.efforts.find(x => x.id === b.effort), now = V.chance(s, b.effort);
    return `<div class="card"><div class="item" style="padding:0 0 8px"><div class="badge-ic" style="--c:${sec.color}">${Icon(sec.icon, 20)}</div>
        <div class="grow"><div class="name">${V.lawName(b)}</div><div class="sub">${Fmt.pct(K.change)} ${b.up ? 'more' : 'less'} tax for ${sec.name.toLowerCase()}</div></div><span class="pill ${b.up ? 'amber' : 'green'}">${b.up ? 'Bad for you' : 'Good for you'}</span></div>
      ${View.kv('The vote is in', left(b.at, t), 'gv:vote')}${View.kv(b.up ? 'If it passes, it costs you' : 'If it passes, it saves you', Fmt.money(V.stake(s, t), true))}
      ${View.kv(b.up ? 'Chance it is voted down' : 'Chance it passes', Fmt.pct(now))}${G.gauge(now, now >= 0.5 ? 'green' : 'amber')}
      ${done ? `<p class="hint green" style="margin-bottom:0">You are lobbying ${b.up ? 'against' : 'for'} it.</p>`
        : K.efforts.map((x, i) => `<button class="btn stack ${i ? '' : 'primary'}" style="margin-top:8px" data-act="lobby" data-arg="${i}" data-dis="gvl:${i}">${x.name} for ${Fmt.money(V.effortCost(s, i, t), true)}<span class="sub">Raises your chance to ${Fmt.pct(V.chance(s, x.id))}${i ? ', customers like it less' : ''}</span></button>`).join('')}</div>`;
  }
  function licenceRow(s, x, t) {
    const ty = E.type(x.type), why = V.blocker(s, x.type), j = V.job(s, x.type);
    return `<button class="item" ${why === 'have' ? 'disabled' : `data-act="licence" data-arg="${x.type}"`}>${View.typeIcon(x.type)}<div class="grow"><div class="name">${x.name}</div>
      <div class="sub">${why === 'have' ? `You can open ${V.a(x.type)}` : j ? `Ready in <span data-live="gvj:${x.type}">${left(j.endsAt, t)}</span>` : `${Fmt.money(V.fee(x.type), true)} and ${Fmt.time(V.hours(s, x.type) * 3600)}`}</div></div>
      ${why === 'have' ? `<span class="green">${Icon('check', 18)}</span>` : Icon('chevron-right', 18)}</button>`;
  }

  UI.screen('government', {
    title: 'Government',
    render(p, s, t) {
      const g = s.gov;
      if (!g) return '<div class="card empty"><div>Nothing here yet.</div></div>';
      return `${g.bill ? billCard(s, t) : `<div class="card empty">${Icon('building', 32)}<div>${s.companies.length < K.minCompanies ? `Parliament notices you once you own ${K.minCompanies} companies.` : 'No vote is planned right now.'}</div></div>`}
        ${g.laws.length ? `${View.section('Laws in force')}<div class="list">${g.laws.map(x => { const sec = Sectors.byId(x.sector); return `<div class="item"><div class="badge-ic" style="--c:${sec.color}">${Icon(sec.icon)}</div><div class="grow"><div class="name">${V.lawName(x)}</div>
          <div class="sub">${Fmt.pct(K.change)} ${x.up ? 'more' : 'less'} tax for ${sec.name.toLowerCase()}</div></div><div class="right ${x.up ? 'red' : 'green'}">${left(x.to, t)}</div></div>`; }).join('')}</div>` : ''}
        ${View.section('Licences')}<div class="list">${K.licences.map(x => licenceRow(s, x, t)).join('')}</div>
        <p class="hint">You need a licence before you can open these. You keep it for good. The better regulators think of you, the faster it goes and the better your chances in a vote.</p>
        ${g.won + g.lost ? `<div class="card tight">${View.kv('Votes that went your way', `${g.won} of ${g.won + g.lost}`)}</div>` : ''}`;
    },
    live(p, s, t) {
      const g = s.gov, out = {};
      if (!g) return out;
      if (g.bill) { out['gv:vote'] = left(g.bill.at, t); K.efforts.forEach((x, i) => { out['gvl:' + i] = s.cash < V.effortCost(s, i, t); }); }
      for (const j of g.jobs) out['gvj:' + j.type] = left(j.endsAt, t);
      return out;
    },
    actions: {
      licence: type => open(type),
      lobby(i) { if (V.lobby(UI.state(), Number(i), UI.now())) UI.toast('building', 'Your people are on it'); },
    },
  });

  function open(type) {
    const x = V.licence(type), ty = E.type(type);
    UI.sheet({
      render(p, s, t) {
        const why = V.blocker(s, type), cost = V.rushCost(s, type, t);
        const foot = why === 'have' ? '<p class="green">You have this licence.</p>'
          : why === 'busy' ? `<button class="btn primary" data-act="rush" ${s.stars < cost ? 'disabled' : ''}>Finish now ${View.starCost(cost)}</button>`
          : why === 'trust' ? `<p class="amber">Regulators don't trust you enough. Get their score to ${K.least} first.</p><button class="btn primary" data-act="rep">See your reputation</button>`
          : `<button class="btn primary" data-act="go" data-dis="lc:no">Apply for ${Fmt.money(V.fee(type), true)}</button>`;
        return `<div class="center">${View.typeIcon(type, 28, 'lg')}<h2>${x.name}</h2><p>${x.why} You need it before you can open ${V.a(type)}.</p></div>
          <div class="card tight">${View.kv('Fee, paid once', Fmt.money(V.fee(type)))}${why === 'busy' ? View.kv('Ready in', left(V.job(s, type).endsAt, t), 'lc:left') : View.kv('Takes', Fmt.time(V.hours(s, type) * 3600))}${View.kv(`Then ${V.a(type)} costs`, `from ${Fmt.money(ty.from, true)}`)}</div>
          <div class="center">${foot}</div><button class="btn" data-act="close-sheet">Close</button>`;
      },
      live(p, s, t) { const j = V.job(s, type); return { 'lc:no': !!V.blocker(s, type), 'lc:left': j ? left(j.endsAt, t) : '' }; },
      actions: {
        go() { if (V.apply(UI.state(), type, UI.now())) UI.toast('award', 'Application sent'); },
        rush() { if (V.rush(UI.state(), type, UI.now())) UI.toast('clock', 'Finished', ''); },
        rep() { UI.openIn('business', 'reputation', {}); },
      },
    });
  }
  return { open };
})();
