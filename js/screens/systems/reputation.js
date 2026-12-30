/* =====================================================================
   screens/systems/reputation.js — WHAT PEOPLE THINK OF YOU
   Three scores, a campaign for each, and the scandal you must answer.
   The rules are in js/systems/reputation.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.reputation, S = K.scandal, R = Reputation, G = GroupView;
  const wait = (at, t) => Fmt.time(Math.max(0, at - t) / 1000);

  G.tile({ to: 'reputation', icon: 'users', color: '#e0699a', name: 'Reputation', alert: s => !!s.reputation.now,
    sub: s => (s.reputation.now ? 'A scandal needs an answer' : (x => `${x.name}: ${Math.round(R.score(s, x.id))}`)(K.groups.slice().sort((a, b) => R.score(s, a.id) - R.score(s, b.id))[0])) });
  G.word('scandal', (x, s, t) => ({ icon: 'news', tone: 'red', go: G.go('reputation'), title: R.story(s.reputation.now.id).title, sub: `${s.reputation.now.name}. Answer within ${wait(s.reputation.now.to, t)}.` }));
  G.word('image', (x, s, t) => { const g = R.group(x.who); return { icon: g.icon, tone: 'amber', go: G.go('reputation'), title: `${g.name} don't trust you`, sub: `${g.ad.name} for ${Fmt.money(R.adCost(s, x.who, t), true)}.` }; });

  function effects(s, id) {
    if (id === 'customers') return View.kv('Income of every company', G.change(R.income(s)));
    if (id === 'regulators') return View.kv('Your tax bills', G.change(R.tax(s), true));
    return View.kv('Chance of a strike', G.change(R.strikes(s), true)) + View.kv('Time research takes', G.change(R.time(s), true));
  }
  function groupCard(s, g, t) {
    const x = R.score(s, g.id), b = R.band(x), ready = R.adReady(s, g.id, t);
    return `<div class="card tight"><div class="item" style="padding:0"><div class="badge-ic" style="--c:${g.color}">${Icon(g.icon, 20)}</div>
        <div class="grow"><div class="name">${g.name}</div><div class="sub">${Math.round(x)} out of 100</div></div><span class="pill ${b.tone}">${b.name}</span></div>
      ${G.gauge(x / 100, b.tone)}${effects(s, g.id)}
      <button class="btn" style="margin-top:8px" data-act="ad" data-arg="${g.id}" data-dis="ra:${g.id}">${Icon(g.ad.icon, 16)} ${ready ? `${g.ad.name} for ${Fmt.money(R.adCost(s, g.id, t), true)}` : `Again in <span data-live="rw:${g.id}">${wait(s.reputation.ads[g.id], t)}</span>`}</button></div>`;
  }
  function scandalCard(s, t) {
    const n = s.reputation.now, x = R.story(n.id), who = R.group(x.who).name.toLowerCase(), cost = R.ownUpCost(s, t);
    return `<div class="card"><div class="item" style="padding:0 0 8px"><div class="badge-ic" style="--c:var(--red)">${Icon('news', 20)}</div>
        <div class="grow"><div class="name" style="white-space:normal">${x.title}</div><div class="sub">${n.name}</div></div></div>
      <p style="margin:0 0 6px">${x.text}</p>${View.kv('Answer within', wait(n.to, t), 'rs:to')}${View.kv('Who is angry', R.group(x.who).name)}
      <button class="btn primary stack" style="margin-top:10px" data-act="answer" data-arg="own" data-dis="rs:own">Own up and pay ${Fmt.money(cost, true)}<span class="sub">${-S.ownUp} points fewer</span></button>
      <button class="btn stack" style="margin-top:8px" data-act="answer" data-arg="deny">Deny it<span class="sub">${Fmt.pct(R.believed(s, x.who))} chance your ${who} believe you, else ${-S.caught} points fewer</span></button>
      <button class="btn stack" style="margin-top:8px" data-act="answer" data-arg="quiet">Say nothing<span class="sub">${-S.quiet} points fewer</span></button></div>`;
  }

  UI.screen('reputation', {
    title: 'Reputation',
    render: (p, s, t) => `${s.reputation.now ? scandalCard(s, t) : ''}${K.groups.map(g => groupCard(s, g, t)).join('')}
      <p class="hint">50 is neutral. Every day each score moves a little back towards it, so a good name needs upkeep and a bad one heals.</p>
      ${View.section('What moves it')}<div class="card tight">
        ${View.kv('A campaign', `<span class="green">up to +${K.adPoints}</span>`)}${View.kv('Giving through your foundation', `<span class="green">up to +${K.charity.max} a day</span>`)}
        ${View.kv('Settling a strike', '<span class="green">+3 staff</span>')}${View.kv('Waiting a strike out', '<span class="red">−4 staff</span>')}
        ${View.kv('Tax overdue, every day', `<span class="red">−${-K.frozen} regulators</span>`)}${View.kv('A missed loan payment', '<span class="red">−2 for all</span>')}${View.kv('A bankruptcy', '<span class="red">−10 for all</span>')}</div>`,
    live(p, s, t) {
      const out = {};
      for (const g of K.groups) { out['ra:' + g.id] = !R.adReady(s, g.id, t) || s.cash < R.adCost(s, g.id, t); out['rw:' + g.id] = wait(s.reputation.ads[g.id] || 0, t); }
      if (s.reputation.now) { out['rs:to'] = wait(s.reputation.now.to, t); out['rs:own'] = s.cash < R.ownUpCost(s, t); }
      return out;
    },
    actions: {
      ad(id) { if (R.advertise(UI.state(), id, UI.now())) UI.toast(R.group(id).ad.icon, `${R.group(id).name} like you a bit more`); },
      answer(how) {
        const x = R.answer(UI.state(), how, UI.now());
        if (!x) return UI.toast('alert', 'Not enough cash', '', true);
        if (how === 'deny') UI.toast(x.caught ? 'alert' : 'check', x.caught ? 'They found out you lied' : 'They believe you', '', x.caught); else UI.toast('check', how === 'own' ? 'You owned up' : 'You said nothing');
      },
    },
  });
})();
