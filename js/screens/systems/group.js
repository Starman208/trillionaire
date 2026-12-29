/* =====================================================================
   screens/systems/group.js — "RUN THE GROUP"
   ---------------------------------------------------------------------
   One page with a tile for every big system (loans, reports, research…).
   Each system's screen adds itself:
     GroupView.tile({ to, icon, color, name, sub(s,t), alert(s,t) })
     GroupView.word('loan', (x, s, t) => ({ icon, tone, title, sub, go }))
   word = how one of its to-dos reads on the Today tab.
   ===================================================================== */
const GroupView = (() => {
  const tiles = [], words = {};
  const tile = def => { tiles.push(def); };
  const word = (kind, fn) => { words[kind] = fn; };
  const todo = (x, s, t) => (words[x.kind] ? words[x.kind](x, s, t) : { icon: 'info', tone: 'accent', title: 'Something needs a look', sub: '', go: 'data-act="open" data-to="group"' });
  // The attributes that open one of these screens.
  const go = to => `data-act="open" data-to="${to}"`;

  const alerts = (s, t) => tiles.filter(x => x.alert && x.alert(s, t)).length;

  // The row on the Business tab.
  function card(s, t) {
    const n = alerts(s, t);
    return `<button class="card item" style="margin-bottom:10px" ${go('group')}>
      <div class="badge-ic">${Icon('sliders')}</div>
      <div class="grow"><div class="name">Run the group</div><div class="sub">Everything above your companies</div></div>
      ${n ? `<span class="pill amber">${n} to look at</span>` : ''}${Icon('chevron-right', 18)}</button>`;
  }

  UI.screen('group', {
    title: 'Run the group',
    render: (p, s, t) => `<div class="tiles">${tiles.map(x => `<button class="tile" ${go(x.to)}>
        <span class="with-dot" style="width:max-content"><div class="badge-ic" style="--c:${x.color}">${Icon(x.icon)}</div>${x.alert && x.alert(s, t) ? '<i class="todo-dot"></i>' : ''}</span>
        <div><div class="name">${x.name}</div><div class="sub">${x.sub(s, t)}</div></div></button>`).join('')}</div>`,
  });

  // A bar with a marker-free fill: value between 0 and 1.
  const gauge = (x, tone) => `<div class="bar ${tone || ''}" style="margin:12px 0 4px"><i style="width:${Math.max(0, Math.min(1, x)) * 100}%"></i></div>`;
  // "+4%" or "−4%", green when it helps you. down = lower is better (tax).
  function change(m, down) {
    const x = Math.round((m - 1) * 1000) / 10;
    return x ? `<span class="${(x > 0) !== !!down ? 'green' : 'red'}">${x > 0 ? '+' : '−'}${Math.abs(x)}%</span>` : 'No change';
  }

  return { tile, word, todo, go, card, gauge, change };
})();
