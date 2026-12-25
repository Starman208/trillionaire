/* =====================================================================
   screens/megastore.js — THE ONLINE MEGASTORE'S SCREEN
   Top: the front page that is on now and the next two; tap "Choose" to
   plan one. Then your departments with their wish lists, and the ones
   you can still open. The rules are in js/biz/megastore.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.megastore, G = () => E.mechanics.megastore;
  let shown = '';          // what the screen looks like now (redraw when it changes)

  const look = c => [c.slot, c.depts.length, c.work ? c.work.id : '', JSON.stringify(c.page)].join();
  const full = x => Math.round(x * 100) + '%';
  const moodPill = mood => (mood === 'hot' ? `<span class="amber">Hot</span>` : mood === 'quiet' ? '<span class="muted">Quiet</span>' : '');
  const TITLES = ['On now', 'Next page', 'The one after'];
  const when = (p, t) => (p.k ? `Starts in ${Fmt.time((p.from - t) / 1000)}` : `Ends in ${Fmt.time((p.to - t) / 1000)}`);

  // One front page: its hot and quiet departments, and who is on it.
  function pageCard(c, p, t) {
    const names = ids => ids.filter(id => G().isOpen(c, id)).map(id => G().dept(id).name).join(', ') || 'None of yours';
    const rows = p.page.map(x => {
      const d = G().dept(x.id), mood = G().moodOf(p, x.id);
      return `<div class="item"><div class="badge-ic">${Icon(d.icon, 18)}</div>
        <div class="grow"><div class="name">${d.name}</div>
          <div class="sub">${x.full ? `<span>Wish list ${full(x.full)} full</span>${moodPill(mood)}` : '<span>Stays on, sells as normal</span>'}</div></div>
        ${x.full ? `<div class="right green">+${Fmt.perHr(G().extra(c, x.id, x.full, mood), true)}</div>` : ''}</div>`;
    }).join('');
    const empty = G().spots(c) - p.page.length, closed = !p.k && G().locked(c).length >= G().spots(c);
    return `<div class="card">
      <div class="kv" style="padding-top:0"><span class="k"><b>${TITLES[p.k]}</b></span><span class="v" data-live="ms:w${p.k}">${when(p, t)}</span></div>
      ${View.kv('Hot', `<span class="amber">${names(p.hot)}</span>`)}
      ${View.kv('Quiet', `<span class="muted">${names(p.quiet)}</span>`)}
      ${rows}
      ${empty > 0 ? `<div class="sub muted" style="padding:8px 0">${empty === 1 ? 'One spot is' : `${empty} spots are`} free</div>` : ''}
      ${closed ? '' : `<button class="btn ${!p.page.some(x => x.full) ? 'primary' : ''}" style="margin-top:8px" data-act="msplan" data-arg="${p.k}">Choose</button>`}</div>`;
  }

  const makersText = d => d.makers.map(id => E.type(id).name).join(' or ');

  CompanyScreens.megastore = {
    status: c => `<span>${Icon('cart', 13)} ${c.depts.length}/${K.depts.length} departments</span>`,

    render(c, s, t) {
      shown = look(c);
      const spots = G().spots(c), rest = K.depts.filter(d => !G().isOpen(c, d.id));
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Online megastore', t)}
        ${View.section('Front page', `${spots} spot${spots === 1 ? '' : 's'}`)}
        ${G().pages(c).map(p => pageCard(c, p, t)).join('')}
        <p class="hint">On the front page people buy what's on their wish list: a full list means ${1 + K.wish} times the sales for ${K.pageHours} hours, then it starts at empty. Nothing planned? The old page stays and sells as normal.${E.working(c) ? ' Your manager fills the spots you leave.' : ''}</p>
        ${View.section('Departments', `${c.depts.length} of ${K.depts.length}`)}
        <div class="list">${K.depts.filter(d => G().isOpen(c, d.id)).map(d => `<div class="item">
          <div class="badge-ic">${Icon(d.icon, 20)}</div>
          <div class="grow"><div class="name">${d.name}</div>
            <div class="sub"><span>Wish list <span data-live="ms:l:${d.id}">${full(G().listOf(c, d.id, t))}</span></span>${c.own.includes(d.id) ? `<span class="green">Own products +${Math.round(K.ownBonus * 100)}%</span>` : ''}</div>
            <div class="bar" style="margin-top:6px"><i data-w="ms:b:${d.id}" style="width:${G().listOf(c, d.id, t) * 100}%"></i></div></div>
          <div class="right">${Fmt.perHr(G().normal(c, d.id), true)}</div></div>`).join('')}</div>
        ${rest.length ? `${View.section('Open a department', c.work ? 'One at a time' : '')}
        <div class="list">${rest.map(d => {
          const busy = c.work && c.work.id === d.id;
          return `<div class="item"><div class="badge-ic">${Icon(d.icon, 20)}</div>
            <div class="grow"><div class="name">${d.name}</div>
              <div class="sub"><span>+${Fmt.perHr(d.perHr, true)}</span><span>${busy ? `Ready in <span data-live="ms:work">${Fmt.time((c.work.until - t) / 1000)}</span>` : View.hours(d.hours)}</span></div>
              <div class="sub">${c.own.includes(d.id) ? '<span class="green">You make these products: +20%</span>' : `<span>+20% if you own: ${makersText(d)}</span>`}</div></div>
            ${busy ? '<span class="pill blue">Building</span>' : `<button class="btn small primary" data-act="msopen" data-arg="${d.id}" data-dis="ms:n:${d.id}">${Fmt.money(G().priceOf(c, d.id), true)}</button>`}</div>`;
        }).join('')}</div>
        <p class="hint">You get a second front page spot with 4 departments, and a third with 7.</p>` : ''}
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'ms:tax')}</div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // A new page, or a department that opened: redraw once.
      if (shown && look(c) !== shown) { shown = ''; setTimeout(() => UI.render()); }
      const out = { 'ms:tax': Fmt.money(c.taxDebt) };
      for (const p of G().pages(c)) out['ms:w' + p.k] = when(p, t);
      if (c.work) out['ms:work'] = Fmt.time((c.work.until - t) / 1000);
      for (const d of K.depts) {
        if (!G().isOpen(c, d.id)) { out['ms:n:' + d.id] = !!G().blocker(s, c, d.id); continue; }
        const x = G().listOf(c, d.id, t);
        out['ms:l:' + d.id] = full(x);
        out['ms:b:' + d.id] = x;
      }
      return out;
    },

    actions: {
      msplan(c, k) { openPlan(c, Number(k)); },
      msopen(c, id) {
        const d = G().dept(id);
        if (G().build(UI.state(), c, id, UI.now())) UI.toast(d.icon, `Building ${d.name}`, `Open in ${Fmt.time((c.work.until - UI.now()) / 1000)}`);
        else UI.toast('alert', c.work ? 'One department at a time' : 'Not enough cash', '', true);
      },
    },
  };

  // The sheet where you pick who goes on page k. p.pick = the ids you ticked.
  function openPlan(c, k) {
    const slot = c.slot + k;                     // a page can start while the sheet is open
    const room = () => G().spots(c) - (k ? 0 : G().locked(c).length);
    UI.sheet({
      render(p, s, t) {
        const page = G().pages(c).find(x => x.slot === slot);
        if (!page) return `<div class="center"><h2>That page is over</h2></div><button class="btn" data-act="close-sheet">Close</button>`;
        // Look at the lists as they are when this page starts, without its own plan.
        const before = page.k ? G().pages(c)[page.k - 1] : page, at = Math.max(t, page.from), taken = page.k ? [] : G().locked(c);
        const list = c.depts.filter(id => !taken.includes(id)).map(id => {
          const f = G().fullAt(before.page, before.since, id, at), mood = G().moodOf(page, id);
          return { id, f, mood, more: G().extra(c, id, f, mood) };
        }).sort((a, b) => b.more - a.more);
        const sum = list.filter(x => p.pick.includes(x.id)).reduce((a, x) => a + x.more, 0);
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('megastore').accent}">${Icon('cart', 28)}</div>
            <h2>${TITLES[page.k]}</h2><p>${page.k ? `Pick up to ${room()}. It runs for ${K.pageHours} hours.` : `Pick up to ${room()}. It has ${Fmt.time((page.to - t) / 1000)} left, and uses up their whole wish list.`}</p></div>
          <div class="list">${list.map(x => `<button class="item" data-act="tick" data-arg="${x.id}" aria-pressed="${p.pick.includes(x.id)}">
            <span class="toggle ${p.pick.includes(x.id) ? 'on' : ''}">${Icon('check', 16)}</span>
            <div class="grow"><div class="name">${G().dept(x.id).name}</div>
              <div class="sub"><span>Wish list ${full(x.f)} full</span>${moodPill(x.mood)}</div></div>
            <div class="right ${x.more ? 'green' : 'muted'}">+${Fmt.perHr(x.more, true)}</div></button>`).join('')}</div>
          <button class="btn primary" style="margin-top:12px" data-act="go" ${p.pick.length || page.k ? '' : 'disabled'}>${p.pick.length ? `Plan it for +${Fmt.perHr(sum, true)}` : 'Leave it unplanned'}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        tick(id, el, p) {
          if (p.pick.includes(id)) p.pick = p.pick.filter(x => x !== id);
          else if (room() === 1) p.pick = [id];
          else if (p.pick.length < room()) p.pick = [...p.pick, id];
          else UI.toast('info', `Only ${room()} spots`, 'Take one off first', true);
          return 'keep';
        },
        go(a, el, p) {
          if (G().plan(UI.state(), c, slot - c.slot, p.pick, UI.now())) { if (p.pick.length) UI.toast('cart', 'Front page planned', p.pick.map(id => G().dept(id).name).join(', ')); }
          else UI.toast('alert', 'That page has changed', 'Try again', true);
        },
      },
    }, { pick: k ? c.plan[k - 1].slice() : [] });
  }
})();
