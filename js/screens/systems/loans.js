/* =====================================================================
   screens/systems/loans.js — LOANS AND YOUR CREDIT RATING
   loans   the rating, your loans, and companies you can borrow against
   The rules are in js/systems/loans.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.loans, G = GroupView;
  const left = (x, t) => Fmt.time(Math.max(0, x.nextAt - t) / 1000);
  const day = r => Fmt.pct(r, 1);

  G.tile({ to: 'loans', icon: 'bank', color: '#3fb67b', name: 'Loans', sub: (s, t) => (Loans.debt(s) ? `${Fmt.money(Loans.debt(s), true)} to pay back` : `Rating ${Loans.rating(s, t)}`),
    alert: s => s.loans.list.some(x => x.misses > 0) });
  G.word('loan', (x, s) => ({ icon: 'bank', tone: x.missed ? 'red' : 'amber', go: G.go('loans'),
    title: x.missed ? 'A loan payment was missed' : 'Not enough cash for a loan',
    sub: `${x.missed ? 'Three in a row means bankruptcy.' : 'It is due soon.'} You need ${Fmt.money(x.need, true)}, you have ${Fmt.money(s.cash, true)}.` }));

  function loanCard(s, x, t) {
    const c = x.uid && E.byUid(s, x.uid);
    return `<div class="card tight">
      <div class="item" style="padding:0 0 8px">${c ? View.logo(c) : `<div class="badge-ic">${Icon('bank')}</div>`}
        <div class="grow"><div class="name">${c ? c.name : 'Group loan'}</div>
          <div class="sub">${c ? '' : `From ${x.name}. `}${x.n} payment${x.n === 1 ? '' : 's'} left</div></div>
        ${x.misses ? `<span class="pill red">${x.misses} missed</span>` : ''}</div>
      ${View.kv('Still to pay back', Fmt.money(x.left + x.late))}
      ${View.kv('Next payment', Fmt.money(Loans.instalment(x)))}
      ${View.kv('Due in', left(x, t), 'ln:' + x.id)}
      ${View.kv('Interest', `${day(x.rate)} a day`)}
      <div class="row2" style="margin-top:8px"><button class="btn small" style="width:100%" data-act="next" data-arg="${x.id}" data-dis="lnn:${x.id}">Pay this one</button>
        <button class="btn small" style="width:100%" data-act="off" data-arg="${x.id}" data-dis="lno:${x.id}">Pay it all off</button></div></div>`;
  }

  UI.screen('loans', {
    title: 'Loans',
    render(p, s, t) {
      const score = Loans.rating(s, t), b = Loans.bandOf(score);
      const can = s.companies.map(c => ({ c, max: Loans.limit(s, c, t) })).filter(x => x.max > 0).sort((a, z) => z.max - a.max);
      return `<div class="card">
          <div style="display:flex;align-items:center"><div class="grow"><div class="big-money">${score}</div><div class="big-label">Credit rating</div></div><span class="pill ${b.tone}">${b.name}</span></div>
          ${G.gauge((score - K.min) / (K.max - K.min), b.tone)}
          ${View.kv('Interest on a new loan', `${day(b.rate)} a day`)}
          ${View.kv('Most per company', `${b.hours} hours of income`)}
          ${Loans.debt(s) ? View.kv('You owe', Fmt.money(Loans.debt(s))) : ''}
          ${Loans.usage(s, t) > K.usage.from ? '<p class="hint amber" style="margin:8px 0 0">You have borrowed a lot, so your rating is lower for now.</p>' : ''}
        </div>
        ${s.loans.list.length ? `${View.section('Your loans')}${s.loans.list.map(x => loanCard(s, x, t)).join('')}` : ''}
        <button class="card item" style="margin-bottom:10px" data-act="auto"><div class="badge-ic">${Icon('refresh')}</div>
          <div class="grow"><div class="name">Pay by itself</div><div class="sub">${s.loans.auto ? 'Payments are taken from your cash on time' : 'You pay every loan by hand'}</div></div>
          <span class="pill ${s.loans.auto ? 'green' : ''}">${s.loans.auto ? 'On' : 'Off'}</span></button>
        ${View.section('Borrow against a company')}
        ${can.length ? `<div class="list">${can.map(({ c, max }) => `<button class="item" data-act="borrow" data-arg="${c.uid}">${View.logo(c)}
            <div class="grow"><div class="name">${c.name}</div><div class="sub">Up to ${Fmt.money(max, true)}</div></div>${Icon('chevron-right', 18)}</button>`).join('')}</div>`
          : `<div class="card empty">${Icon('bank', 32)}<div>${s.companies.length ? 'Nothing to borrow against right now. A company can have one loan at a time.' : 'Open a company first.'}</div></div>`}
        ${View.section('How the rating works')}
        <p class="hint">Paying on time raises it. A missed payment costs ${-K.points.missed} points and a ${Fmt.pct(K.lateFee)} fee. Miss ${K.misses} in a row and the bank sells that company to get its money back. Your last company that earns something is never taken.</p>
        <div class="card tight">${K.bands.map(x => View.kv(`${x.from ? `${x.from} and up` : 'Lower'}: ${x.name}`, `${day(x.rate)} a day, ${x.hours}h`)).join('')}</div>
        ${s.loans.paid || s.loans.missed ? `<div class="card tight">${View.kv('Payments made', Fmt.count(s.loans.paid))}${View.kv('Payments missed', Fmt.count(s.loans.missed))}${s.loans.bankrupt ? View.kv('Bankruptcies', Fmt.count(s.loans.bankrupt)) : ''}</div>` : ''}`;
    },
    live(p, s, t) {
      const out = {};
      for (const x of s.loans.list) {
        out['ln:' + x.id] = left(x, t);
        out['lnn:' + x.id] = s.cash < Loans.instalment(x);
        out['lno:' + x.id] = s.cash < Loans.payoffCost(x, t);
      }
      return out;
    },
    actions: {
      auto() { const l = UI.state().loans; l.auto = !l.auto; },
      next(id) { if (Loans.payNext(UI.state(), Number(id), UI.now())) UI.toast('check', 'Payment made'); },
      off(id) {
        const s = UI.state(), x = s.loans.list.find(y => y.id === Number(id)), cost = Loans.payoffCost(x, UI.now());
        UI.confirm({ icon: 'bank', title: 'Pay off this loan?', body: `You pay <b>${Fmt.money(cost)}</b> now and no more interest after that.`, ok: 'Pay it off',
          onOk: () => { if (Loans.payOff(UI.state(), Number(id), UI.now())) UI.toast('check', 'Loan paid off'); else UI.toast('alert', 'Not enough cash', '', true); } });
      },
      borrow: uid => openBorrow(Number(uid)),
    },
  });

  function openBorrow(uid) {
    const PARTS = [0.25, 0.5, 0.75, 1];
    const sum = p => Math.floor(p.max * p.part);
    UI.sheet({
      render(p, s, t) {
        const c = E.byUid(s, uid), b = Loans.band(s, t), q = Loans.quote(sum(p), p.days, b.rate);
        return `<div class="center">${View.logo(c, 28, 'lg')}<h2>Borrow against ${c.name}</h2>
            <div class="big-money">${Fmt.money(sum(p))}</div></div>
          <div class="seg" style="justify-content:center">${PARTS.map(x => `<button class="${x === p.part ? 'on' : ''}" data-act="part" data-arg="${x}">${x === 1 ? 'Max' : Fmt.pct(x)}</button>`).join('')}</div>
          <div class="seg" style="justify-content:center">${K.terms.map(x => `<button class="${x === p.days ? 'on' : ''}" data-act="days" data-arg="${x}">${x} days</button>`).join('')}</div>
          <div class="card tight">${View.kv('First payment, tomorrow', Fmt.money(q.first))}${View.kv('Interest in total', Fmt.money(q.interest))}${View.kv('This company earns in a day', Fmt.money(E.usualPerHr(c, t, s) * 24))}</div>
          <p class="hint">Payments get a bit smaller every day. If you can't pay ${K.misses} days in a row, you lose this company.</p>
          <button class="btn primary" data-act="go">Borrow ${Fmt.money(sum(p), true)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        part(x, el, p) { p.part = Number(x); return 'keep'; },
        days(x, el, p) { p.days = Number(x); return 'keep'; },
        go(a, el, p) {
          const s = UI.state(), x = Loans.borrow(s, uid, Math.min(sum(p), Loans.limit(s, E.byUid(s, uid), UI.now())), p.days, UI.now());
          if (x) UI.toast('bank', `Borrowed ${Fmt.money(x.sum, true)}`, 'First payment is due tomorrow');
          else UI.toast('alert', 'The bank said no', 'Your limit just changed', true);
        },
      },
    }, { part: 0.5, days: 7, max: Loans.limit(UI.state(), E.byUid(UI.state(), uid), UI.now()) });
  }
})();
