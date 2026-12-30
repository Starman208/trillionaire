/* =====================================================================
   screens/systems/research.js — THE RESEARCH TREE
   One tree per sector (pick it at the top) and the group's own branch.
   The rules are in js/systems/research.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.research, R = Research, G = GroupView;
  const ICONS = { start: 'search', lean: 'sliders', safe: 'shield', build: 'layers', scale: 'trending-up', top: 'crown' };
  const total = Object.keys(K.sectors).length * K.steps.length + K.group.length;
  const doneIn = (s, sec) => R.ofSector(sec).filter(x => R.has(s, x.id)).length;
  const left = (s, id, t) => { const j = R.job(s, id); return j ? Fmt.time(Math.max(0, j.endsAt - t) / 1000) : ''; };
  const long = h => Fmt.time(Math.round(h * 3600));

  G.tile({ to: 'research', icon: 'atom', color: '#9b7bea', name: 'Research', sub: s => (s.research.jobs.length ? `${s.research.jobs.length} running` : `${Object.keys(s.research.done).length} of ${total} done`) });
  G.word('tech', x => { const n = R.node(x.to); return { icon: 'atom', tone: 'accent', go: `${G.go('research')} data-sec="${n.sector}"`, title: 'A lab is free', sub: `${n.name}: ${n.text[0].toLowerCase() + n.text.slice(1)}, for ${Fmt.money(n.price, true)}.` }; });

  function nodeBox(s, x, t) {
    const why = R.blocker(s, x.id), state = why === 'done' ? 'done' : why === 'busy' ? 'busy' : why === 'needs' ? 'locked' : 'open';
    const foot = state === 'done' ? `<span class="green">${Icon('check', 14)} Done</span>` : state === 'busy' ? `<span data-live="rs:${x.id}">${left(s, x.id, t)}</span>`
      : state === 'locked' ? `${Icon('lock', 13)} ${Fmt.money(x.price, true)}` : `<span class="${why === 'cash' ? '' : 'on'}">${Fmt.money(x.price, true)}</span>`;
    return `<button class="node ${state}" data-act="node" data-arg="${x.id}"><span class="ico">${Icon(x.icon || ICONS[x.step], 18)}</span><b>${x.name}</b><span class="muted">${x.text}</span><span class="foot">${foot}</span></button>`;
  }
  // Lines between two rows: [from, to, lit]; columns 0 = left, 1 = middle, 2 = right.
  const wires = list => `<svg class="wires" viewBox="0 0 100 20" preserveAspectRatio="none">${list.map(([a, b, on]) => { const X = [25, 50, 75]; return `<path class="${on ? 'on' : ''}" d="M${X[a]} 0C${X[a]} 12 ${X[b]} 8 ${X[b]} 20"/>`; }).join('')}</svg>`;

  function tree(s, sec, t) {
    const n = id => nodeBox(s, R.node(`${sec}:${id}`), t), on = id => R.has(s, `${sec}:${id}`);
    return `<div class="tree"><div class="one">${n('start')}</div>${wires([[1, 0, on('start')], [1, 2, on('start')]])}
      <div class="two">${n('lean')}${n('safe')}</div>${wires([[0, 0, on('lean')], [0, 2, on('lean')], [2, 2, on('safe')]])}
      <div class="two">${n('build')}${n('scale')}</div>${wires([[0, 1, on('build')], [2, 1, on('scale')]])}<div class="one">${n('top')}</div></div>`;
  }
  const branch = (s, t) => `<div class="tree">${R.ofSector('group').map((x, i) => `${i ? wires([[1, 1, R.has(s, x.needs[0])]]) : ''}<div class="one">${nodeBox(s, x, t)}</div>`).join('')}</div>`;

  UI.screen('research', {
    title: 'Research',
    enter(p, s) { p.sec = p.sec || (R.next(s) || { sector: 'retail' }).sector; },
    render(p, s, t) {
      const sec = Sectors.byId(p.sec), mine = sec ? Sectors.mine(s, p.sec) : s.companies;
      const tabs = [...Sectors.list, { id: 'group', name: 'Whole group' }];
      return `<div class="card tight">${View.kv('Labs', `${R.freeLabs(s)} of ${R.labs(s)} free`)}
          ${s.research.jobs.map(j => View.kv(R.node(j.id).name, `<span data-live="rj:${j.id}">${left(s, j.id, t)}</span>`)).join('')}</div>
        <div class="seg">${tabs.map(x => `<button class="${x.id === p.sec ? 'on' : ''}" data-act="sec" data-arg="${x.id}">${x.name} ${doneIn(s, x.id) ? `${doneIn(s, x.id)}/${R.ofSector(x.id).length}` : ''}</button>`).join('')}</div>
        <p class="hint">${sec ? (mine.length ? `Helps ${mine.length === 1 ? mine[0].name : `your ${mine.length} companies in ${sec.name.toLowerCase()}`}, for good.` : `You own nothing in ${sec.name.toLowerCase()} yet.`) : 'These help everything you do.'}</p>
        ${sec ? tree(s, p.sec, t) : branch(s, t)}
        ${sec ? `<p class="hint">For: ${E.D.businessTypes.filter(x => Sectors.of(x.id) === p.sec).map(x => x.name).join(', ')}.</p>` : ''}`;
    },
    live(p, s, t) {
      const out = {};
      for (const j of s.research.jobs) out['rs:' + j.id] = out['rj:' + j.id] = left(s, j.id, t);
      return out;
    },
    actions: { sec(id, el, p) { p.sec = id; }, node: id => openNode(id) },
  });

  function openNode(id) {
    const x = R.node(id);
    UI.sheet({
      render(p, s, t) {
        const why = R.blocker(s, id), cost = R.rushCost(s, id, t);
        const foot = why === 'done' ? `<p class="green">Finished. It works for good.</p>`
          : why === 'busy' ? `<button class="btn primary" data-act="rush" ${s.stars < cost ? 'disabled' : ''}>Finish now ${View.starCost(cost)}</button>`
          : why === 'needs' ? `<p>First finish ${x.needs.filter(n => !R.has(s, n)).map(n => `<b>${R.node(n).name}</b>`).join(' and ')}.</p>`
          : `${why === 'labs' ? '<p>All your labs are busy.</p>' : ''}<button class="btn primary" data-act="go" data-dis="rn:no">Start for ${Fmt.money(x.price, true)}</button>`;
        return `<div class="center"><div class="badge-ic lg">${Icon(x.icon || ICONS[x.step], 28)}</div><h2>${x.name}</h2><p>${x.text}${x.sector === 'group' ? '' : ` for ${Sectors.byId(x.sector).name.toLowerCase()}`}.</p></div>
          <div class="card tight">${View.kv('Price', Fmt.money(x.price, true))}${why === 'busy' ? View.kv('Ready in', left(s, id, t), 'rn:left') : View.kv('Takes', long(R.hours(s, x)))}</div>
          <div class="center">${foot}</div><button class="btn" data-act="close-sheet">Close</button>`;
      },
      live: (p, s, t) => ({ 'rn:no': !!R.blocker(s, id), 'rn:left': left(s, id, t) }),
      actions: {
        go() { if (R.start(UI.state(), id, UI.now())) UI.toast('atom', `${x.name}: research started`); },
        rush() { if (R.rush(UI.state(), id, UI.now())) UI.toast('clock', 'Finished', ''); },
      },
    });
  }
})();
