/* =====================================================================
   screens/giving.js — THE CHARITABLE FOUNDATION (Profile → Your legacy)
   Lives changed, the four causes and the letters you've had.
   The rules are in js/giving.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.giving, M = K.unit;

  // "1 in 4 people on Earth" (only once it's a number you can picture)
  const share = lives => (lives < K.people / 1000 ? '' : lives >= K.people ? 'As many as there are people on Earth' : `1 in ${Fmt.count(Math.round(K.people / lives))} people on Earth`);

  function causeCard(s, c) {
    const x = Giving.project(s, c.id), done = Giving.state(s, c.id).done;
    return `<div class="card"><div class="item" style="padding:0 0 8px"><div class="badge-ic" style="--c:${c.color}">${Icon(c.icon, 20)}</div>
        <div class="grow"><div class="name">${x ? x.name : c.name}</div><div class="sub"><span>${x ? `${c.name}, project ${x.i + 1} of ${K.projects.length}` : `All ${K.projects.length} projects done`}</span></div></div>
        ${x ? '' : `<span class="pill green">Done</span>`}</div>
      ${x ? `<div class="bar"><i style="width:${x.have / x.cost * 100}%"></i></div>
        <div class="sub muted" style="margin:6px 0 10px;font-size:13px">${Fmt.money(x.have, true)} of ${Fmt.money(x.cost, true)}. Changes ${Fmt.count(x.lives)} lives</div>
        <button class="btn primary" data-act="give" data-arg="${c.id}" data-dis="gv:no">Give</button>` : ''}
      ${done ? `<button class="btn" style="margin-top:8px" data-act="letters" data-arg="${c.id}">Read ${done === 1 ? 'the letter' : `${done} letters`}</button>` : ''}</div>`;
  }

  UI.screen('giving', {
    title: 'Foundation',             // short, so it fits beside the cash counter
    render(p, s, t) {
      if (!Giving.isOpen(s, t)) return `<div class="card empty">${Icon('heart', 34)}<div>Opens when you are worth ${Fmt.money(K.opensAt, true)}.</div></div>
        <p class="hint">Then you can give money to clean water, schools, hospitals and vaccines. It earns nothing. It just does some good.</p>`;
      const g = s.giving, all = Giving.allDone(s);
      return `<div class="card"><div class="big-money">${Fmt.count(g.lives)}</div><div class="big-label">Lives changed</div>
          ${share(g.lives) ? `<p class="hint" style="text-align:center;margin:6px 0 0">${share(g.lives)}</p>` : ''}</div>
        <p class="hint">Money you give is gone: it earns nothing and lowers your net worth. Give as much as you like at a time.</p>
        ${all ? `<div class="card"><b>Every project is done</b><p class="hint">You can keep giving. Every ${Fmt.money(K.perLife)} changes one more life.</p>
          <button class="btn primary" data-act="give" data-arg="" data-dis="gv:no">Give more</button></div>` : ''}
        ${K.causes.map(c => causeCard(s, c)).join('')}
        <div class="card tight">${View.kv('Given so far', Fmt.money(g.given))}</div>`;
    },
    live: (p, s) => ({ 'gv:no': s.cash < M }),
    actions: { give: openGive, letters: openLetters },
  });

  function openGive(id) {
    const c = id && Giving.cause(id), s = UI.state(), x = c && Giving.project(s, id);
    const most = () => Giving.most(s, id || null) / M;
    UI.sheet({
      render: p => `<div class="center"><div class="badge-ic lg" style="--c:${c ? c.color : 'var(--red)'}">${Icon(c ? c.icon : 'heart', 28)}</div>
          <h2>${x ? x.name : 'Give more'}</h2><p>${x ? `${Fmt.money(x.left, true)} to go. Then it changes ${Fmt.count(x.lives)} lives.` : `Every ${Fmt.money(K.perLife)} changes one more life.`}</p></div>
        ${View.numPicker('n', { label: 'Give', value: p.n, min: 1, max: Math.max(1, most()), step: 1, prefix: '$', suffix: 'M', chips: [10, 100, 1000, 10000].filter(n => n < most()), maxChip: true, fmt: n => Fmt.money(n * M, true) })}
        <button class="btn primary" data-act="go" data-dis="gvs:no">Give <span class="sub" data-live="gvs:sum"></span></button>
        <p class="hint" style="text-align:center">You can't get it back.</p>
        <button class="btn" data-act="close-sheet">Cancel</button>`,
      live: p => ({ 'gvs:sum': Fmt.money(p.n * M, true), 'gvs:no': !(p.n >= 1) || p.n > most() }),
      actions: {
        go(a, el, p) {
          const r = Giving.give(s, id || null, Math.floor(p.n) * M, UI.now());
          if (!r) { UI.toast('alert', 'Not possible right now', '', true); return; }
          if (r.finished === null) { UI.toast('heart', 'Thank you', `${Fmt.money(Math.floor(p.n) * M, true)} given`); return; }
          UI.toast(c.icon, `${c.names[r.finished]}: done`, `${Fmt.count(K.projects[r.finished].lives)} lives changed`);
          setTimeout(() => openLetters(id, r.finished));      // once this sheet has closed
        },
      },
    }, { n: Math.min(10, Math.max(1, most())) });
  }

  // Every letter of a cause, newest first; `only` = just the one that came in.
  function openLetters(id, only) {
    const c = Giving.cause(id), n = Giving.state(UI.state(), id).done;
    const list = Number.isInteger(only) ? [only] : Array.from({ length: n }, (_, i) => n - 1 - i);
    UI.sheet({
      render: () => `<div class="center"><div class="badge-ic lg" style="--c:${c.color}">${Icon('heart', 28)}</div><h2>${list.length === 1 ? 'A letter for you' : 'Your letters'}</h2></div>
        ${list.map(i => `<div class="card"><div class="sub muted" style="font-size:13px">${c.names[i]}</div><p style="text-align:left;margin:8px 0">“${c.letters[i][1]}”</p><b>${c.letters[i][0]}</b></div>`).join('')}
        <button class="btn primary" data-act="close-sheet">Close</button>`,
      actions: {},
    });
  }
})();
