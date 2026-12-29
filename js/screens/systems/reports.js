/* =====================================================================
   screens/systems/reports.js — QUARTERLY REPORTS
   reports   the current quarter, or an older one: three statements
   letter    the yearly letter to shareholders
   The rules are in js/systems/reports.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.reports, R = Reports, G = GroupView;
  const name = n => `Q${R.quarterOf(n)}, year ${R.yearOf(n)}`;
  const m = x => Fmt.money(x, true);
  // Money out: always with a minus. Zero lines are left out.
  const out = (label, x) => (x > 0.5 ? View.kv(label, `<span class="red">−${m(x)}</span>`) : '');
  const inn = (label, x) => (Math.abs(x) > 0.5 ? View.kv(label, m(x)) : '');
  const signed = x => `<span class="${x < 0 ? 'red' : 'green'}">${x < 0 ? '−' : '+'}${m(Math.abs(x))}</span>`;
  const total = (label, x) => View.kv(`<b style="color:var(--text)">${label}</b>`, `<span class="${x < 0 ? 'red' : 'green'}">${m(x)}</span>`);

  G.tile({ to: 'reports', icon: 'bar-chart', color: '#5b8def', name: 'Reports', alert: s => R.unread(s),
    sub: s => (s.reports ? (R.unread(s) ? 'A new report is ready' : `Now in Q${R.quarterOf(s.reports.n + 1)}`) : 'Every 3 days') });
  G.word('report', x => ({ icon: 'bar-chart', tone: 'accent', go: G.go('reports'), title: `Report for Q${R.quarterOf(x.n)} is ready`,
    sub: R.quarterOf(x.n) === K.perYear ? 'With your letter to shareholders.' : 'Profit, cash and what you own.' }));

  // Profit per quarter as bars, oldest on the left. Tap one to open it.
  function bars(list, shown) {
    if (list.length < 2) return '';
    const top = Math.max(...list.map(x => Math.abs(x.profit)), 1);
    return `<div class="card"><div class="qbars">${list.slice().reverse().map(q => `<button data-act="pick" data-arg="${q.n}" class="${q.n === shown ? 'on' : ''}" aria-label="${name(q.n)}">
        <i class="${q.profit < 0 ? 'neg' : ''}" style="height:${Math.max(3, Math.abs(q.profit) / top * 72)}px"></i><span>Q${R.quarterOf(q.n)}</span></button>`).join('')}</div>
      <div class="big-label" style="text-align:center">Profit per quarter</div></div>`;
  }

  function statements(q, now) {
    const c = q.cash, b = q.sheet, owned = b.cash + b.companies + b.property + b.shares + b.hq + b.abroad + b.items, margin = q.sales > 0 ? q.profit / q.sales : 0;
    return `<div class="card"><div class="big-money ${q.profit < 0 ? 'red' : 'green'}">${Fmt.money(q.profit)}</div>
        <div class="big-label">Profit ${now ? 'so far' : 'after tax'}${q.sales > 0 ? `, ${Fmt.pct(margin)} of sales` : ''}</div>
        ${q.best ? `<div style="margin-top:12px">${View.kv('Best company', q.best.name)}${View.kv('It earned', m(q.best.earned))}</div>` : ''}</div>
      ${View.section('Profit and loss')}
      <div class="card tight">${inn('Sales', q.sales)}${out('Cost of those sales', q.sales - q.earned)}${total('Earned by companies', q.earned)}
        ${inn('Rent', q.rent)}${inn('Dividends', q.dividends)}${inn('Countries', q.abroad)}${inn('Prizes', q.prizes)}
        ${q.costs.map(([id, x]) => out(K.costs.find(y => y.id === id).name, x)).join('')}${out('Tax', q.tax)}${total('Profit', q.profit)}</div>
      ${View.section('Cash flow')}
      <div class="card tight">${View.kv('Cash at the start', m(c.start))}${View.kv('From running the group', signed(c.work))}${View.kv('Bought and built, minus sold', signed(c.bought))}
        ${c.loans ? View.kv('Loans, borrowed minus repaid', signed(c.loans)) : ''}${total(now ? 'Cash now' : 'Cash at the end', c.end)}</div>
      ${View.section('Balance sheet')}
      <div class="card tight">${inn('Cash', b.cash)}${inn('Companies', b.companies)}${inn('Countries', b.abroad)}${inn('Real estate', b.property)}${inn('Shares', b.shares)}${inn('Headquarters', b.hq)}${inn('Items', b.items)}
        ${total('Everything you own', owned)}${out('Loans', b.loans)}${out('Tax owed', b.tax)}${total('Yours after debts', owned - b.loans - b.tax)}</div>`;
  }

  UI.screen('reports', {
    title: 'Reports',
    enter(p, s) { if (R.unread(s)) p.n = s.reports.n; R.read(s); },
    render(p, s, t) {
      if (!s.reports) return `<div class="card empty">${Icon('bar-chart', 34)}<div>Your first quarter starts now.</div></div>`;
      const list = s.reports.list, old = list.find(x => x.n === Number(p.n)), q = old || R.make(s, t), before = list.find(x => x.n === q.n - 1), letter = s.reports.letters[0];
      return `<div class="seg"><button class="${old ? '' : 'on'}" data-act="pick" data-arg="0">This quarter</button>${list.map(x => `<button class="${x === old ? 'on' : ''}" data-act="pick" data-arg="${x.n}">${name(x.n)}</button>`).join('')}</div>
        ${old ? '' : `<p class="hint">Q${R.quarterOf(q.n)} of year ${R.yearOf(q.n)} ends in <span data-live="rp:left">${Fmt.time((s.reports.next - t) / 1000)}</span>. The numbers below are from when you opened this page.</p>`}
        ${bars(list, old ? old.n : 0)}
        ${letter ? `<button class="card item" style="margin-bottom:10px" data-act="open" data-to="letter"><div class="badge-ic" style="--c:var(--amber)">${Icon('news')}</div>
          <div class="grow"><div class="name">Letter to shareholders</div><div class="sub">Year ${letter.year}</div></div>${Icon('chevron-right', 18)}</button>` : ''}
        ${statements(q, !old)}
        ${old && before && before.profit > 0 ? `<p class="hint">Profit ${q.profit >= before.profit ? 'rose' : 'fell'} ${Fmt.pct(Math.abs(q.profit / before.profit - 1))} compared with the quarter before.</p>` : ''}
        <p class="hint">A quarter is ${K.days} days and a year is ${K.days * K.perYear}. Every company screen shows what is left after normal costs; here you also see the sales before them.</p>`;
    },
    live: (p, s, t) => (s.reports ? { 'rp:left': Fmt.time(Math.max(0, s.reports.next - t) / 1000) } : {}),
    actions: { pick(n, el, p) { p.n = Number(n); } },
  });

  /* The letter: every sentence is chosen by what really happened. */
  function text(x) {
    const grew = x.worth[0] > 0 ? x.worth[1] / x.worth[0] - 1 : 0, up = x.before > 0 ? x.profit / x.before - 1 : null;
    const times = grew >= 1.5 ? `grew to ${(x.worth[1] / x.worth[0]).toFixed(1)} times what it was` : `${grew >= 0 ? 'grew' : 'shrank'} by ${Fmt.pct(Math.abs(grew))}`;
    const p = [];
    p.push(`${x.profit > 0 ? (grew > 1 ? 'This was a remarkable year.' : grew > 0.2 ? 'This was a good year.' : 'This was a steady year.') : 'This was a hard year, and I will not pretend otherwise.'} Our fortune ${times}, to ${m(x.worth[1])}.`);
    p.push(`We sold for ${m(x.sales)} and ${x.profit >= 0 ? `kept ${m(x.profit)} of it as profit` : `lost ${m(-x.profit)}`} after paying ${m(x.tax)} in tax.${up === null ? '' : up >= 0 ? ` That is ${up >= 1.5 ? `${(up + 1).toFixed(1)} times` : `${Fmt.pct(up)} more than`} the year before.` : ` That is ${Fmt.pct(-up)} less than the year before.`}`);
    if (x.star) p.push(`${x.star} carried us. If you meet anyone who works there, thank them for me.`);
    if (x.count > x.was) p.push(`We ended the year with ${x.count} companies, up from ${x.was}.`);
    else if (x.count < x.was) p.push(`We ended the year with ${x.count} companies instead of ${x.was}. Fewer, but better looked after.`);
    if (x.lost) p.push(`We lost ${x.lost === 1 ? 'a company' : `${x.lost} companies`} to the bank. We borrowed more than we could carry, and that was my mistake.`);
    else if (x.loans > 0) p.push(`We owe the banks ${m(x.loans)}. Our credit rating is ${x.rating}, and I intend to keep every promise we made.`);
    else p.push('We owe the banks nothing. That lets me sleep well.');
    if (x.given > 0) p.push(`We gave away ${m(x.given)}. It is the money I am proudest of.`);
    p.push('Thank you for your trust. There is a lot left to build.');
    return p;
  }
  UI.screen('letter', {
    title: 'Letter',
    render(p, s) {
      const all = s.reports ? s.reports.letters : [], x = all.find(y => y.year === Number(p.year)) || all[0];
      if (!x) return `<div class="card empty">${Icon('news', 34)}<div>Your first letter comes after four quarters.</div></div>`;
      return `${all.length > 1 ? `<div class="seg">${all.map(y => `<button class="${y === x ? 'on' : ''}" data-act="year" data-arg="${y.year}">Year ${y.year}</button>`).join('')}</div>` : ''}
        <div class="card" style="line-height:1.55"><h2 style="margin:0 0 12px;font-size:20px">To our shareholders</h2>${text(x).map(y => `<p>${y}</p>`).join('')}<p class="muted" style="margin-bottom:0">The founder, year ${x.year}</p></div>`;
    },
    actions: { year(y, el, p) { p.year = Number(y); } },
  });
})();
