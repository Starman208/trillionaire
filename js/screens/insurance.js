/* =====================================================================
   screens/insurance.js — THE INSURANCE COMPANY'S SCREEN
   Top: the books (what policies pay, what claims cost). Then the people
   waiting: three clues and three buttons each. After a decision you see
   how risky they really were, so you learn which clues matter.
   The rules are in js/biz/insurance.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.insurance, I = () => E.mechanics.insurance;
  const SHOWN = 6;                       // customers on screen at once
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const customers = n => plural(n, 'customer');
  let shown = '';                        // what the screen was drawn for: round, policies, new line
  const key = (c, t) => [c.uid, I().round(c, t), I().active(c, t).length, Object.keys(c.lines).length, !!c.work].join();

  const RESULT = { signed: 'Signed', left: 'Walked away', refused: 'Refused' };
  const riskPill = r => `<span class="pill ${r === 'low' ? 'green' : r === 'high' ? 'red' : 'amber'}">${K.risks[r].name}</span>`;

  function card(x, t) {
    const l = I().line(x.line);
    return `<div class="card">
      <div class="item" style="padding:0 0 8px"><div class="badge-ic">${Icon(l.icon, 20)}</div>
        <div class="grow"><div class="name">${x.name}</div><div class="sub"><span>${l.name}</span><span>leaves in <span data-live="in:l:${x.n}">${Fmt.time((x.leaves - t) / 1000)}</span></span></div></div>
        <div class="right">${Fmt.perHr(x.pay, true)}</div></div>
      ${x.clues.map(q => `<div class="sub" style="padding:3px 0">• ${q}</div>`).join('')}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn small" style="flex:1" data-act="inaccept" data-arg="${x.n}">Accept</button>
        <button class="btn small" style="flex:1" data-act="inmore" data-arg="${x.n}">+${Math.round((K.more - 1) * 100)}% price</button>
        <button class="btn small" style="flex:1" data-act="inrefuse" data-arg="${x.n}">Refuse</button></div></div>`;
  }

  function answer(c, n, choice) {
    const r = I().decide(UI.state(), c, Number(n), choice, UI.now());
    if (!r) return;
    const x = c.last[0], good = I().answerFor(x.risk) === choice;
    UI.toast(good ? 'check' : 'info', `${x.name}: ${RESULT[r].toLowerCase()}`, `${K.risks[x.risk].name}. ${good ? 'Good call' : `Better: ${{ accept: 'accept', more: 'charge more', refuse: 'refuse' }[I().answerFor(x.risk)]}`}`);
  }

  CompanyScreens.insurance = {
    status(c, t) {
      const n = E.working(c) ? 0 : I().waiting(c, t).length;
      return `<span>${Icon('shield', 13)} ${n ? `${customers(n)} waiting` : plural(I().active(c, t).length, 'policy', 'policies')}</span>`;
    },
    render(c, s, t) {
      shown = key(c, t);
      const b = I().books(c, t), list = I().waiting(c, t), next = I().nextLine(c);
      return `${View.hero(c, `Insurance company · ${plural(b.n, 'policy', 'policies')}`, t)}
        <div class="card tight">
          ${View.kv('Customers pay', Fmt.perHr(b.pay))}
          ${View.kv(b.claims ? `Claims from ${customers(b.claims)}` : 'Claims', `<span class="${b.cost ? 'red' : ''}">${b.cost ? '−' : ''}${Fmt.perHr(b.cost)}</span>`)}
          ${View.kv('The office itself', Fmt.perHr(K.base))}
          ${View.kv('New customers and claims in', Fmt.time((I().nextRoundAt(c, t) - t) / 1000), 'in:next')}
        </div>
        ${View.section('Waiting for an answer', list.length ? customers(list.length) : '')}
        ${list.length ? list.slice(0, SHOWN).map(x => card(x, t)).join('') : `<p class="hint">Nobody right now. ${K.perRound} new customers come every ${K.roundHours} hours, and they wait for a day.</p>`}
        ${list.length > SHOWN ? `<p class="hint">${list.length - SHOWN} more behind them.</p>` : ''}
        <p class="hint">Accept low risks: most walk away if you ask for more. Charge normal risks more. Refuse high risks: their claims cost more than they pay. Some clues say a lot, some say nothing.</p>
        ${c.last.length ? `${View.section('Your latest decisions')}
        <div class="list">${c.last.map(x => `<div class="item"><div class="badge-ic">${Icon(I().line(x.line).icon, 20)}</div>
          <div class="grow"><div class="name">${x.name}</div><div class="sub">${RESULT[x.result]}${x.choice === 'more' && x.result === 'signed' ? ' at a higher price' : ''}</div></div>
          ${riskPill(x.risk)}</div>`).join('')}</div>` : ''}
        ${View.section('What you insure', `${Object.keys(c.lines).length} of ${K.lines.length}`)}
        <div class="list">${K.lines.map(l => {
          const has = l.id in c.lines, busy = c.work && c.work.id === l.id;
          return `<div class="item"><div class="badge-ic">${Icon(l.icon, 20)}</div>
            <div class="grow"><div class="name">${l.name}</div><div class="sub">${busy ? `<span>Ready in <span data-live="in:work">${Fmt.time((c.work.until - t) / 1000)}</span></span>`
              : `<span>about ${Fmt.perHr(l.pay, true)} each</span>${has ? '' : `<span>${View.hours(l.hours)}</span>`}`}</div></div>
            ${has ? `<span class="green">${Icon('check', 18)}</span>` : busy ? '<span class="pill blue">Setting up</span>'
              : next && l.id === next.id ? `<button class="btn small primary" data-act="inline" data-dis="in:no">${Fmt.money(next.price, true)}</button>` : `<span class="muted">${Fmt.money(E.up(c, l.price), true)}</span>`}</div>`;
        }).join('')}</div>
        <p class="hint">A policy runs for ${K.policyHours / 24} days. Claims can take all the profit, but never more than that.</p>
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'in:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shown && key(c, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
      const out = { 'in:next': Fmt.time((I().nextRoundAt(c, t) - t) / 1000), 'in:tax': Fmt.money(c.taxDebt), 'in:no': !!I().lineBlocker(s, c),
        'in:work': c.work ? Fmt.time(Math.max(0, c.work.until - t) / 1000) : '' };
      for (const x of I().waiting(c, t).slice(0, SHOWN)) out['in:l:' + x.n] = Fmt.time((x.leaves - t) / 1000);
      return out;
    },
    actions: {
      inaccept: (c, n) => answer(c, n, 'accept'),
      inmore: (c, n) => answer(c, n, 'more'),
      inrefuse: (c, n) => answer(c, n, 'refuse'),
      inline(c) {
        const l = I().nextLine(c);
        if (I().openLine(UI.state(), c, UI.now())) UI.toast(l.icon, `Setting up: ${l.name.toLowerCase()}`, `Ready in ${View.hours(l.hours)}`);
      },
    },
  };
})();
