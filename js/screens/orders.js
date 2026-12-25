/* =====================================================================
   screens/orders.js — BIG ORDERS: the card on the Today tab, the sheet
   where you send your companies, and the line on a company's own page.
   Rules: js/orders.js, stories: js/data/orders.js
   ===================================================================== */

const OrderView = (() => {
  const E = Economy, K = E.D.orders;
  const left = (at, t) => Fmt.time((at - t) / 1000);
  const slow = `${Math.round(K.slow * 100)}% less`;

  function card(s, t) {
    const x = Orders.open(s, t);
    if (!x) return '';
    const k = Orders.story(x.id), sent = x.team.filter(m => m.sent).length;
    return `<div class="list" style="margin-bottom:14px"><button class="item" data-act="order">
      <div class="badge-ic" style="--c:var(--green)">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">Big order: ${k.title}</div>
        <div class="sub"><span class="green">Pays ${Fmt.money(Orders.pay(s, x, t), true)}</span><span>${sent} of ${x.team.length} sent</span><span data-live="ord:left">${left(x.until, t)} left</span></div></div>
      ${Icon('chevron-right', 18)}</button></div>`;
  }
  function live(s, t, out) {
    const x = Orders.open(s, t);
    if (x) out['ord:left'] = left(x.until, t) + ' left';
  }
  // Changes when the card should be drawn again (see today.js → pageKey).
  function key(s, t) {
    const x = Orders.open(s, t);
    return x ? x.n + ':' + x.team.filter(m => m.sent).length : '';
  }

  // "Farm A, Taxi B and Shop C"
  const names = list => list.map(x => `<b>${x}</b>`).join(', ').replace(/, (?=[^,]*$)/, ' and ');
  const WHY = { tax: 'Tax is overdue', busy: 'Still at work' };

  function row(s, m, t) {
    const c = E.byUid(s, m.uid);
    if (!c) return '';                      // sent, and closed since
    const why = Orders.blocker(s, m.uid, t);
    return `<div class="item">${View.logo(c)}<div class="grow"><div class="name">${c.name}</div>
        <div class="sub">${m.sent ? '<span class="green">Sent</span>' : why ? `<span class="amber">${WHY[why]}</span>` : `<span>Costs about ${Fmt.money(Orders.workCost(s, c, t), true)}</span>`}</div></div>
      ${m.sent ? `<span class="green">${Icon('check', 18)}</span>` : `<button class="btn small" data-act="send" data-arg="${m.uid}" ${why ? 'disabled' : ''}>Send</button>`}</div>`;
  }

  function open() {
    UI.sheet({
      render(p, s, t) {
        const x = Orders.open(s, t);
        if (!x) return '<div class="center"><h2>This order is gone</h2><p>No harm done. Another one will come.</p></div><button class="btn" data-act="close-sheet">Close</button>';
        const k = Orders.story(x.id), team = x.team.map(m => E.byUid(s, m.uid)).filter(Boolean);
        return `<div class="center"><div class="badge-ic lg" style="--c:var(--green)">${Icon(k.icon, 28)}</div>
            <h2>${k.title}</h2><p>${k.who}: “${k.text.replace('{co}', () => names(team.map(c => c.name)))}”</p></div>
          <div class="card tight">${View.kv('They pay', `<b class="green">${Fmt.money(Orders.pay(s, x, t))}</b>`)}
            ${View.kv('Time left', `<span data-live="os:left">${left(x.until, t)}</span>`)}</div>
          <div class="list" style="background:var(--surface-2)">${x.team.map(m => row(s, m, t)).join('')}</div>
          <p class="hint" style="text-align:center">A company you send earns ${slow} for ${Orders.workHours(s)} hours. You are paid when all of them are sent.</p>
          <button class="btn primary" data-act="all" ${x.team.some(m => !m.sent && !Orders.blocker(s, m.uid, t)) ? '' : 'disabled'}>Send everyone</button>
          <div class="row2" style="margin-top:8px">${x.team.some(m => m.sent) ? '' : '<button class="btn" style="margin:0" data-act="no">No thanks</button>'}
            <button class="btn" style="margin:0" data-act="close-sheet">Decide later</button></div>`;
      },
      live(p, s, t) { const x = Orders.open(s, t); return x ? { 'os:left': left(x.until, t) } : {}; },
      actions: {
        send: uid => sendThem([Number(uid)]),
        all() { const x = Orders.open(UI.state(), UI.now()); return x ? sendThem(x.team.map(m => m.uid)) : 'keep'; },
        no() { if (Orders.decline(UI.state(), UI.now())) UI.toast('check', 'Order declined', 'Another one will come'); },
      },
    });
  }
  function sendThem(uids) {
    const s = UI.state(), t = UI.now();
    let paid = 0;
    for (const uid of uids) { const r = Orders.send(s, uid, t); if (r) paid += r.paid; }
    if (!paid) return 'keep';               // not everyone yet: the sheet stays open
    UI.toast('coins', `+${Fmt.money(paid, true)}`, 'Big order complete');
  }

  // On a company's own page, while it works on an order.
  function line(c) {
    const t = UI.now();
    return Orders.busy(c, t) ? `<div class="perk on" style="text-align:left">${Icon('users', 16)}<span>Working on a big order: earns ${slow} for another ${left(c.orderEnds, t)}</span></div>` : '';
  }

  return { card, live, key, open, line };
})();
