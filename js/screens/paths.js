/* =====================================================================
   screens/paths.js — CHOOSING A PATH FOR A FULLY BUILT COMPANY
   ---------------------------------------------------------------------
   PathView.line(c)      on a company's page: the path it is on
   PathView.button(c)    the "Choose a path" row once it's fully built
   PathView.progress(c)  above "Close company": what is still missing
   PathView.open(uid)    the sheet with the two paths, then a confirm
   The rules are in js/paths.js.
   ===================================================================== */

const PathView = (() => {
  const E = Economy, K = E.D.paths;

  const line = c => (c.path ? `<div class="perk on" style="text-align:left">${Icon(K[c.path].icon, 16)}<span><b>${K[c.path].name} path</b> ${K[c.path].text}</span></div>` : '');

  const button = c => (c.path || !Paths.isFull(c) ? '' : `<button class="item mgr" data-act="path-co" data-arg="${c.uid}">
      <div class="badge-ic" style="--c:var(--accent)">${Icon('award', 20)}</div>
      <div class="grow"><div class="name">Fully built: choose a path</div><div class="sub">Luxury or Easy. Free, and for good</div></div>
      ${Icon('chevron-right', 18)}</button>`);

  function progress(c) {
    if (c.path || !Paths.can(c) || Paths.isFull(c)) return '';
    return `<div class="card tight">${View.kv('<b>Two paths</b>', 'When fully built')}
      ${Paths.steps(c).map(x => View.kv(x.label, x.ok ? `<span class="green">${Icon('check', 14)}</span>` : `${Fmt.count(x.have)} of ${Fmt.count(x.need)}`)).join('')}
      <p class="hint" style="margin:8px 0">Then you choose for free: Luxury (20% more income) or Easy (8% more, a week to pay tax, a cheaper manager). It can also expand: National, Continental, Worldwide.</p></div>`;
  }

  function open(uid) {
    const c = E.byUid(UI.state(), Number(uid));
    if (!c || c.path) return;
    UI.sheet({
      render() {
        return `<div class="center">${View.logo(c, 28, 'lg')}<h2>Choose a path</h2>
            <p>${c.name} is fully built. It's free, but you can't change it later.</p></div>
          ${['luxury', 'easy'].map(id => `<button class="card item mgr" data-act="pick" data-arg="${id}">
            <div class="badge-ic">${Icon(K[id].icon, 20)}</div>
            <div class="grow"><div class="name">${K[id].name}</div><div class="sub" style="white-space:normal">${K[id].text}</div></div>${Icon('chevron-right', 18)}</button>`).join('')}
          <p class="hint">Normally tax is due every ${E.D.taxDeadlineHours} hours. The path is lost if you use the company up in a merger.</p>
          <button class="btn" data-act="close-sheet">Not now</button>`;
      },
      actions: {
        pick(id) {
          // Wait until this sheet has closed, then ask once more.
          setTimeout(() => UI.confirm({
            icon: K[id].icon, title: `${K[id].name} path?`, body: `${c.name}: ${K[id].text.charAt(0).toLowerCase() + K[id].text.slice(1)}.<br><br><b>You can't change this later.</b>`,
            ok: `Choose ${K[id].name}`,
            onOk: () => {
              if (Paths.choose(UI.state(), c, id, UI.now())) UI.toast(K[id].icon, `${K[id].name} path chosen`, c.name);
              else UI.toast('alert', 'Not possible now', 'Pay its overdue tax first', true);
            },
          }));
        },
      },
    }, {});
  }

  return { line, button, progress, open };
})();
