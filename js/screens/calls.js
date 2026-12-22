/* =====================================================================
   screens/calls.js — PHONE CALLS: the cards on the Business tab and the
   sheet where you answer. Rules: js/calls.js, stories: js/data/office.js
   ===================================================================== */

const CallsView = (() => {
  const E = Economy, K = E.D.calls;
  const left = (x, t) => Fmt.time((x.until - t) / 1000);

  // One row per waiting call (nothing when nobody is waiting).
  function cards(s, t) {
    const list = Calls.waiting(s, t);
    if (!list.length) return '';
    return `<div class="list" style="margin-bottom:14px">${list.map(x => `<button class="item" data-act="call" data-arg="${x.n}">
      <div class="badge-ic" style="--c:var(--green)">${Icon('phone', 20)}</div>
      <div class="grow"><div class="name">${Calls.story(x.id).who} is calling</div>
        <div class="sub"><span>About ${E.byUid(s, x.uid).name}</span><span data-live="call:${x.n}">${left(x, t)} left</span></div></div>
      ${Icon('chevron-right', 18)}</button>`).join('')}</div>`;
  }
  function live(s, t, out) {
    for (const x of Calls.waiting(s, t)) out['call:' + x.n] = left(x, t) + ' left';
  }

  function open(n) {
    const find = (s, t) => Calls.waiting(s, t).find(x => x.n === n);
    UI.sheet({
      render(p, s, t) {
        const x = find(s, t);
        if (!x) return '<div class="center"><h2>They hung up</h2><p>No harm done. Someone else will ring.</p></div><button class="btn" data-act="close-sheet">Close</button>';
        const k = Calls.story(x.id), c = E.byUid(s, x.uid);
        return `<div class="center"><div class="badge-ic lg" style="--c:var(--green)">${Icon(k.icon, 28)}</div>
            <h2>${k.who}</h2><p>“${k.text.replace('{co}', () => `<b>${c.name}</b>`)}”</p></div>
          <button class="btn call-pick" data-act="pick" data-arg="now"><span>${k.now}</span>
            <b class="green">${x.stars ? View.starCost(x.stars) + ' Stars' : Fmt.money(x.cash) + ' now'}</b></button>
          <button class="btn call-pick" data-act="pick" data-arg="later"><span>${k.later}</span>
            <b class="green">+${Math.round((x.pct || K.pct) * 100)}% income for ${K.hours}h</b></button>
          <p class="hint" style="text-align:center">You can only choose one. The call waits another <span data-live="cs:left">${left(x, t)}</span>.</p>
          <button class="btn" data-act="close-sheet">Decide later</button>`;
      },
      live(p, s, t) { const x = find(s, t); return x ? { 'cs:left': left(x, t) } : {}; },
      actions: {
        pick(choice) {
          const s = UI.state(), x = Calls.answer(s, n, choice, UI.now());
          if (!x) return UI.toast('phone', 'They hung up', '', true);
          const name = E.byUid(s, x.uid).name;
          if (choice === 'later') UI.toast('zap', `+${Math.round((x.pct || K.pct) * 100)}% for ${K.hours} hours`, name);
          else if (x.stars) UI.toast('star', `+${x.stars} Stars`, name);
          else UI.toast('coins', `+${Fmt.money(x.cash, true)}`, name);
        },
      },
    });
  }

  return { cards, live, open };
})();
