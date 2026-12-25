/* =====================================================================
   screens/hq.js — YOUR HEADQUARTERS (Profile → Your legacy)
   First you pick a city; after that: the departments, the trophy lobby
   and the tower. The rules are in js/hq.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.hq;
  const pct = x => Math.round(x * 100) + '%';
  const left = (s, t) => Fmt.time(Math.max(0, s.hq.work.endsAt - t) / 1000);
  const effectText = (d, x) => `${d.text[0].toUpperCase() + d.text.slice(1)} ${pct(x)} ${d.word}`;

  // The six cities as rows with a photo; `here` = where you are now.
  const cityRows = (act, here) => `<div class="list">${K.cities.map(c => `<button class="item" data-act="${act}" data-arg="${c.id}" ${c.id === here ? 'disabled' : ''}>
      ${Media.photo(c.wiki, 'building', 'thumb')}<div class="grow"><div class="name">${c.name}</div>${c.id === here ? '<div class="sub">You are here</div>' : ''}</div>${Icon('chevron-right', 18)}</button>`).join('')}</div>`;

  function deptRow(s, d, t) {
    const n = HQ.level(s, d.id), x = HQ.nextLevel(s, d.id), w = s.hq.work, mine = w && w.dept === d.id;
    return `<div class="item"><div class="badge-ic">${Icon(d.icon, 20)}</div>
      <div class="grow"><div class="name">${d.name}</div>
        <div class="sub"><span>${n ? effectText(d, HQ.effect(s, d.id)) : `Each level: ${d.text} ${pct(d.step)} ${d.word}`}</span></div>
        <div class="sub"><span>Level ${n} of ${K.levels.length}${x && !mine ? `. Next: ${x.hours}h` : ''}</span></div></div>
      ${!x ? `<span class="pill green">Complete</span>`
        : mine ? `<div class="right"><span data-live="hq:left">${left(s, t)}</span><button class="btn small" style="margin-top:6px" data-act="rush" data-dis="hq:norush">Finish ${View.starCost(HQ.rushCost(s, t))}</button></div>`
        : `<button class="btn small primary" data-act="dept" data-arg="${d.id}" data-dis="hq:d:${d.id}">${Fmt.money(x.price, true)}</button>`}</div>`;
  }

  // Your tower as a bar beside the last thing you passed and the next one.
  function towerCard(s) {
    const { passed, next } = HQ.compare(s), h = HQ.height(s);
    const rows = [passed && { ...passed, c: 'green' }, { name: 'Your tower', m: h, you: true }, next && { ...next, c: 'amber' }].filter(Boolean);
    const max = Math.max(...rows.map(x => x.m), 1);
    return `<div class="card">${rows.map(x => `<div style="margin-bottom:10px"><div class="kv" style="padding:0 0 4px"><span class="k">${x.you ? `<b>${x.name}</b>` : x.name}</span><span class="v">${Fmt.count(x.m)} m</span></div>
        <div class="bar ${x.c || ''}"><i style="width:${x.m / max * 100}%"></i></div></div>`).join('')}
      <button class="btn primary" data-act="block" data-dis="hq:noblock">Add ${K.block.storeys} storeys <span class="sub">${Fmt.money(HQ.blockPrice(s), true)}</span></button>
      <p class="hint" style="margin:10px 0 0">Each block is ${K.block.metres} metres and costs twice as much as the last. It earns nothing: it just looks good.</p></div>`;
  }

  function lobbyCard(s) {
    if (!s.hq.lobby) return `<div class="card"><p class="hint" style="margin:0 0 10px">Show off up to ${K.lobby.places} of your cars, paintings, jets and other items.</p>
      <button class="btn primary" data-act="lobby" data-dis="hq:nolobby">Build the lobby <span class="sub">${Fmt.money(K.lobby.price, true)}</span></button></div>`;
    const show = HQ.onShow(s);
    return `${show.map(x => { const m = Items.model(x.cat, x.id), c = Items.cat(x.cat); return `${Media.photo(m.wiki, c.icon, 'wide' + (c.unique || c.whole || m.whole ? ' art' : ''))}<p class="hint" style="margin:-4px 0 12px;text-align:center">${m.name}</p>`; }).join('')}
      <button class="btn" data-act="pick">${show.length ? 'Change what is on show' : 'Choose what to show'}</button>`;
  }

  UI.screen('hq', {
    title: 'Headquarters',
    render(p, s, t) {
      if (!s.hq) return `<p class="hint">One building of your own, in a real city. Add departments that help your whole empire, a lobby for your best items, and as many storeys as you can pay for.</p>
        <p class="hint">It costs ${Fmt.money(K.price, true)} in every city. What you spend counts toward your net worth, but you can't sell it.</p>
        ${View.section('Choose a city')}${cityRows('found')}`;
      const c = HQ.city(s.hq.city);
      return `${Media.photo(c.wiki, 'building', 'wide')}
        <h2 style="margin:0 0 8px">${c.name}</h2>
        ${View.section('Departments', s.hq.work ? 'One job at a time' : '')}
        <div class="list">${K.depts.map(d => deptRow(s, d, t)).join('')}</div>
        <p class="hint">Research counts for upgrades, buildings, new products and research you start from now on. Not for drug trials, AI training, auctions, mines and contracts.</p>
        ${BoardView.row(s)}
        ${View.section('Trophy lobby')}${lobbyCard(s)}
        ${View.section('Tower', `${Fmt.count(s.hq.blocks * K.block.storeys)} storeys`)}${towerCard(s)}
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Spent, counts as net worth', Fmt.money(s.hq.paid))}</div>
        <button class="btn" style="margin-top:10px" data-act="moving">Move to another city <span class="sub">${Fmt.money(HQ.moveCost(s), true)}</span></button>`;
    },
    live(p, s, t) {
      if (!s.hq) return {};
      const out = { 'hq:noblock': s.cash < HQ.blockPrice(s), 'hq:nolobby': s.cash < K.lobby.price };
      for (const d of K.depts) out['hq:d:' + d.id] = !!HQ.blocker(s, d.id);
      if (s.hq.work) { out['hq:left'] = left(s, t); out['hq:norush'] = s.stars < HQ.rushCost(s, t); }
      return out;
    },
    actions: {
      found(id) {                       // not 'open': ui.js uses that to go to a screen
        const s = UI.state(), c = HQ.city(id);
        if (s.cash < K.price) return UI.toast('lock', 'Not enough cash', `A headquarters costs ${Fmt.money(K.price, true)}`, true);
        UI.confirm({ icon: 'building', title: `Build in ${c.name}?`, body: `Your headquarters costs <b>${Fmt.money(K.price, true)}</b>. You can move later, for ${pct(K.moveCost)} of what you've put in.`, ok: 'Build',
          onOk: () => { if (HQ.open(UI.state(), id, UI.now())) UI.toast('building', 'Your headquarters is open', c.name); } });
      },
      dept(id) {
        const x = HQ.nextLevel(UI.state(), id);
        if (HQ.build(UI.state(), id, UI.now())) UI.toast(HQ.dept(id).icon, `${HQ.dept(id).name}: work started`, `Ready in ${x.hours} hours`);
      },
      rush() { if (HQ.rush(UI.state(), UI.now())) UI.toast('clock', 'Finished', ''); },
      lobby() { if (HQ.buyLobby(UI.state())) UI.toast('award', 'The lobby is open', 'Choose what to show'); },
      block() { if (HQ.addBlock(UI.state())) UI.toast('building', `${K.block.storeys} more storeys`, `${Fmt.count(HQ.height(UI.state()))} metres tall now`); },
      pick: openPick,
      moving: openMove,
    },
  });

  function openPick() {
    UI.sheet({
      render(p, s) {
        const on = HQ.onShow(s).map(x => x.n), full = on.length >= K.lobby.places;
        const list = s.items.slice().sort((a, b) => on.includes(b.n) - on.includes(a.n) || b.price - a.price).slice(0, 60);
        return `<div class="center"><h2>On show</h2><p>${on.length} of ${K.lobby.places} places used.</p></div>
          ${list.length ? `<div class="list" style="background:var(--surface-2)">${list.map(x => { const m = Items.model(x.cat, x.id), is = on.includes(x.n);
            return `<button class="item" data-act="item" data-arg="${x.n}" ${full && !is ? 'disabled' : ''}>${Media.photo(m.wiki, Items.cat(x.cat).icon, 'thumb')}
              <div class="grow"><div class="name">${m.name}</div><div class="sub">${Fmt.money(x.price, true)}</div></div>${is ? `<span class="green">${Icon('check', 20)}</span>` : ''}</button>`; }).join('')}</div>`
            : '<p>You own no items yet. Buy some in the Items tab.</p>'}
          <button class="btn primary" data-act="close-sheet">Done</button>`;
      },
      actions: { item(n) { HQ.toggle(UI.state(), Number(n)); return 'keep'; } },
    });
  }
  function openMove() {
    UI.sheet({
      render: (p, s) => `<div class="center"><h2>Move to another city</h2><p>Everything moves with you. It costs ${Fmt.money(HQ.moveCost(s), true)}, ${pct(K.moveCost)} of what you've put in.</p></div>
        ${cityRows('to', s.hq.city)}<button class="btn" data-act="close-sheet">Cancel</button>`,
      actions: {
        to(id) {
          if (HQ.move(UI.state(), id, UI.now())) UI.toast('building', `Moved to ${HQ.city(id).name}`, '');
          else UI.toast('lock', 'Not enough cash', '', true);
        },
      },
    });
  }
})();
