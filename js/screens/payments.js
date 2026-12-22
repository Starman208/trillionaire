/* =====================================================================
   screens/payments.js — THE PAYMENTS COMPANY'S SCREEN
   Top: two hints and the setting for the fraud checks. Below: who has
   signed up and who is next. The rules are in js/biz/payments.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.payments, P = () => E.mechanics.payments;
  const pct = x => Math.round(x * 100) + '%';
  let shown = '';
  const key = (c, t) => [c.uid, P().round(c, t), c.signed, !!c.until].join();

  const verdict = d => (!d ? '<span class="green">Just right</span>' : d > 0 ? '<span class="amber">Too strict: honest shoppers are refused</span>' : '<span class="amber">Too loose: thieves get through</span>');

  CompanyScreens.payments = {
    status: (c, t) => `<span>${Icon('receipt', 13)} ${P().kept(c, t) < K.todoAt ? 'Checks need setting' : `${c.signed} of ${K.shops.length} signed up`}</span>`,
    render(c, s, t) {
      shown = key(c, t);
      const h = P().hints(c, t), kept = P().kept(c, t), next = P().nextShop(c), all = Array.from({ length: K.most }, (_, i) => i + 1);
      return `${View.hero(c, `Payments company · ${c.signed} of ${K.shops.length} kinds of shop`, t)}
        ${View.section('Fraud checks', `New hints in <span data-live="py:next">${Fmt.time((P().nextRoundAt(c, t) - t) / 1000)}</span>`)}
        <div class="card">
          <div class="sub" style="padding:3px 0">${Icon('shield', 14)} ${K.fraud[h.fraud]}</div>
          <div class="sub" style="padding:3px 0">${Icon('clock', 14)} ${K.hurry[h.hurry]}</div>
          <div style="display:grid;grid-template-columns:repeat(${K.most},1fr);gap:4px;margin:12px 0 6px">${all.map(n => `<button class="btn small ${n === c.strict ? 'primary' : ''}" style="padding:10px 0;min-width:0" data-act="pyset" data-arg="${n}" aria-label="Strictness ${n}">${n}</button>`).join('')}</div>
          <div class="sub" style="display:flex;justify-content:space-between"><span>Loose</span><span>Strict</span></div>
          ${View.kv('Income kept', pct(kept))}
          <p class="hint" style="margin-bottom:0">${verdict(P().off(c, t))}</p>
        </div>
        <p class="hint">In the middle (5) on a usual day. More stolen cards: go stricter. Shoppers in a hurry: go looser.</p>
        ${View.section('Sign up shops', `${c.signed} of ${K.shops.length}`)}
        <div class="list">${K.shops.map((x, i) => {
          const has = i < c.signed, busy = i === c.signed && c.until;
          return `<div class="item"><div class="badge-ic">${Icon(x.icon, 20)}</div>
            <div class="grow"><div class="name">${x.name}</div><div class="sub">${busy ? `<span>Ready in <span data-live="py:until">${Fmt.time((c.until - t) / 1000)}</span></span>`
              : `<span class="green">${Fmt.perHr(x.income, true)}</span>${has ? '' : `<span>${View.hours(x.hours)}</span>`}`}</div></div>
            ${has ? `<span class="green">${Icon('check', 18)}</span>` : busy ? '<span class="pill blue">Connecting</span>'
              : i === c.signed ? `<button class="btn small primary" data-act="pysign" data-dis="py:no">${Fmt.money(next.price, true)}</button>` : `<span class="muted">${Fmt.money(E.up(c, x.price), true)}</span>`}</div>`;
        }).join('')}</div>
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Income with perfect checks', Fmt.perHr(P().full(c)))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'py:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shown && key(c, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
      return { 'py:next': Fmt.time((P().nextRoundAt(c, t) - t) / 1000), 'py:until': Fmt.time(Math.max(0, c.until - t) / 1000),
        'py:no': !!P().shopBlocker(s, c), 'py:tax': Fmt.money(c.taxDebt) };
    },
    actions: {
      pyset(c, n) { P().setStrict(UI.state(), c, Number(n), UI.now()); },
      pysign(c) {
        const x = P().nextShop(c);
        if (P().signUp(UI.state(), c, UI.now())) UI.toast(x.icon, `Connecting ${x.name.toLowerCase()}`, `Ready in ${View.hours(x.hours)}`);
      },
    },
  };
})();
