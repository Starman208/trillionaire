/* =====================================================================
   screens/mediagroup.js — THE MEDIA GROUP'S SCREEN
   The subscription price, this round's auctions and the rights you hold.
   The rules are in js/biz/mediagroup.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.mediagroup, G = () => E.mechanics.mediagroup;
  const pct = x => Math.round(x * 100) + '%';
  const left = (until, t) => Fmt.time((until - t) / 1000);
  // 1,250 million → "1.25B people", 80 → "80M people"
  const people = m => (m >= 1000 ? (m / 1000).toFixed(2) + 'B' : Math.round(m) + 'M');
  const interest = id => K.interest.find(x => x.id === id);
  const groupText = k => `${k.name}, fans come and go ${k.group === 'sport' ? 'quickly' : 'slowly'}`;
  let shown = '';                                // which round is on screen

  function offerRow(c, o) {
    const k = G().kind(o.kind), hot = interest(o.interest), b = G().bidOn(c, o.round, o.size), z = G().size(o.size);
    return `<button class="item" data-act="mgbid" data-arg="${o.size}"><div class="badge-ic">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">${o.name}</div>
        <div class="sub"><span>${k.name}, ${z.days} days</span><span>+${people(G().peopleFor(c, o.kind, o.size, G().roundEnd(c, o.round)))} people</span></div>
        ${b ? `<div class="sub"><span class="green">Your bid: ${Fmt.money(b.pay, true)}</span></div>` : ''}</div>
      <div class="right">${Fmt.money(o.usual, true)}<div style="margin-top:4px"><span class="pill ${hot.tone}">${hot.name}</span></div></div></button>`;
  }
  function rightRow(c, x, t) {
    const k = G().kind(x.kind);
    return `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
      <div class="grow"><div class="name">${x.name}</div>
        <div class="sub"><span>${k.name}, ${x.until > t ? `<span data-live="mg2:u:${x.id}">${left(x.until, t)}</span> left` : 'ended, fans are leaving'}</span></div>
        <div class="bar ${x.until > t ? 'green' : 'amber'}" style="margin-top:6px"><i data-w="mg2:w:${x.id}" style="width:${G().share(x, t) * 100}%"></i></div></div>
      <div class="right" data-live="mg2:p:${x.id}">+${people(x.people * G().share(x, t))}</div></div>`;
  }

  CompanyScreens.mediagroup = {
    status: (c, t) => `<span>${Icon('users', 13)} ${people(G().subscribers(c, t))} subscribers</span>`,
    render(c, s, t) {
      const n = G().round(c, t), price = G().roomPrice(c), held = G().held(c, t).length;
      shown = c.uid + ':' + n;
      return `${View.hero(c, `Media group · ${held} of ${c.rooms} rights`, t)}
        <div class="card tight">${View.kv('Subscribers', people(G().subscribers(c, t)), 'mg2:subs')}</div>
        ${View.section('Subscription price')}
        <div class="seg">${K.prices.map(p => `<button data-act="mgprice" data-arg="${p.id}" class="${p.id === c.price ? 'on' : ''}">${p.name}</button>`).join('')}</div>
        <p class="hint">${G().mood(c, t).text}. Income with each price: ${K.prices.map(p => `${p.name.toLowerCase()} ${pct(G().effect(c, p.id, t))}`).join(', ')}.</p>
        ${View.section('Auctions', `<span data-live="mg2:end">${left(G().roundEnd(c, n), t)}</span> left`)}
        <div class="list">${G().offers(c, n).map(o => offerRow(c, o)).join('')}</div>
        <p class="hint">Tap a right to make one secret bid. The price shown is what it usually goes for. If a rival bids more, you get all your money back.</p>
        ${c.last.length ? `${View.section('Last round you joined')}<div class="card tight">${c.last.map(x => View.kv(x.name, x.won ? `<span class="green">Won</span> for ${Fmt.money(x.pay, true)}` : `Rival bid ${Fmt.money(x.rival, true)}`)).join('')}</div>` : ''}
        ${View.section('Your rights', `${held} of ${c.rooms}`)}
        ${c.rights.length ? `<div class="list">${c.rights.map(x => rightRow(c, x, t)).join('')}</div>` : '<p class="hint">Nothing yet. Win an auction to bring in more people.</p>'}
        ${price === null ? '' : `<div class="card"><button class="btn primary" data-act="mgroom" data-dis="mg2:room">Room for one more <span class="sub">${Fmt.money(price, true)}</span></button></div>`}
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Spent on rights', Fmt.money(c.spent))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'mg2:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const n = G().round(c, t);
      // A new round has other rights: draw the screen again, once.
      if (shown !== c.uid + ':' + n) { shown = c.uid + ':' + n; setTimeout(() => UI.render()); }
      const out = { 'mg2:tax': Fmt.money(c.taxDebt), 'mg2:room': s.cash < (G().roomPrice(c) ?? Infinity), 'mg2:end': left(G().roundEnd(c, n), t), 'mg2:subs': people(G().subscribers(c, t)) };
      for (const x of c.rights) {
        out['mg2:u:' + x.id] = left(x.until, t);
        out['mg2:w:' + x.id] = G().share(x, t);
        out['mg2:p:' + x.id] = '+' + people(x.people * G().share(x, t));
      }
      return out;
    },
    actions: {
      mgprice(c, id) { G().setPrice(c, id); },
      mgbid(c, id) { openBid(c, id); },
      mgroom(c) { if (G().buyRoom(UI.state(), c)) UI.toast('film', 'Room for one more', `You can hold ${c.rooms} rights now`); },
    },
  };

  const WHY = { room: 'No room: wait for a right to end', cash: 'Not enough cash' };
  function openBid(c, id) {
    const s = UI.state(), n = G().round(c, UI.now()), o = G().offers(c, n).find(x => x.size === id);
    const k = G().kind(o.kind), z = G().size(id), hot = interest(o.interest), old = G().bidOn(c, n, id);
    const pay = p => o.usual * p.bid / 100, worth = G().worth(c, o);
    const [lo, hi] = hot.rival;
    const late = () => G().round(c, UI.now()) !== n;     // the round ended while the sheet was open
    const why = p => (late() ? 'late' : G().bidBlocker(s, c, id, pay(p), UI.now()));
    UI.sheet({
      render: p => `<div class="center"><div class="badge-ic lg">${Icon(k.icon, 28)}</div><h2>${o.name}</h2><p>${groupText(k)}. <span class="pill ${hot.tone}">${hot.name} interest</span></p></div>
          <div class="card tight">
            ${View.kv('Brings', `${people(G().peopleFor(c, o.kind, id, G().roundEnd(c, n)))} people for ${z.days} days`)}
            ${View.kv('Earns in total, at the normal price', Fmt.money(worth, true))}
            ${View.kv('Usual price', Fmt.money(o.usual, true))}
            ${View.kv('The rival will bid', `${pct(lo)} to ${pct(hi)} of that`)}
          </div>
          ${View.numPicker('bid', { label: 'Your bid', value: p.bid, min: K.bid.min, max: K.bid.max, step: K.bid.step, suffix: '%', chips: [80, 100, 120, 150], fmt: x => x + '%' })}
          <div class="card tight">${View.kv('You pay', Fmt.money(pay(p), true), 'mgs:pay')}</div>
          <button class="btn primary" data-act="go" data-dis="mgs:no">${old ? 'Change my bid' : 'Make this bid'}</button>
          <p data-live="mgs:why"></p>
          ${old ? '<button class="btn danger" data-act="undo">Take my bid back</button>' : ''}
          <button class="btn" data-act="close-sheet">Cancel</button>`,
      live: p => ({ 'mgs:pay': Fmt.money(pay(p), true), 'mgs:no': !!why(p),
        'mgs:why': why(p) === 'late' ? 'This auction has ended' : WHY[why(p)] || `Set aside until the round ends in ${left(G().roundEnd(c, n), UI.now())}` }),
      actions: {
        go(a, el, p) { if (!why(p) && G().bid(s, c, id, pay(p), UI.now())) UI.toast('film', `Bid made on ${o.name}`, 'You hear who won when the round ends'); },
        undo() { if (!late() && G().cancel(s, c, id, UI.now())) UI.toast('film', 'Bid taken back', 'The cash is yours again'); },
      },
    }, { bid: old ? Math.round(old.pay / o.usual * 100) : 100 });
  }
})();
