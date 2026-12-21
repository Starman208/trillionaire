/* =====================================================================
   screens/weekly.js — THE SUNDAY NEWSPAPER
   ---------------------------------------------------------------------
   WeeklyView.card(s)   the card on the Business tab
   weekly               the newspaper page, with the last 8 to look back at
   Which facts are in it is decided by js/weekly.js; the words are here.
   ===================================================================== */

const WeeklyView = (() => {
  const E = Economy;
  const date = (at, o) => new Date(at).toLocaleDateString('en-GB', o);
  const short = at => date(at, { day: 'numeric', month: 'short' });
  const money = n => Fmt.money(n, true);

  // How this week compares with the one before: 0.2 = 20% more (null = can't say).
  const growth = x => (x.before > 0 ? x.earned / x.before - 1 : null);

  // Each kind of news has two wordings; the date decides which, so a
  // paper always keeps the same headline.
  function headline(x) {
    const two = (a, b) => (Math.floor(x.at / 6048e5) % 2 ? a : b);
    const n = x.news, g = growth(x), [r0, r1] = x.rank;
    if (n && n.k === 'worth') return two(`Tycoon's fortune passes ${money(n.goal)}`, `${money(n.goal)} and counting: local tycoon can't be stopped`);
    if (n && n.k === 'merge') return two(`Tycoon creates ${n.name}`, `The birth of ${n.name}`);
    if (g !== null && g >= 0.25) return two(`Tycoon's empire earns ${Fmt.pct(g)} more in a week`, `Business is booming: earnings up ${Fmt.pct(g)}`);
    if (r1 < r0 * 0.9) return two(`Tycoon climbs to #${Fmt.count(r1)} in the world`, `Move over: tycoon is now #${Fmt.count(r1)}`);
    if (n && n.k === 'open') return two(`Tycoon opens ${n.name}`, `${n.name} opens its doors`);
    if (x.best) return two(`${x.best.name} is the star of the week`, `Tycoon's secret? ${x.best.name}`);
    return 'A quiet week for our local tycoon';
  }

  function card(s) {
    const x = Weekly.papers(s)[0], fresh = Weekly.unread(s);
    if (!x) return '';
    return `<button class="card item" style="margin:${fresh ? '0 0 14px' : '10px 0 0'}" data-act="open" data-to="weekly">
      <div class="badge-ic" style="--c:var(--${fresh ? 'amber' : 'accent'})">${Icon('news')}</div>
      <div class="grow"><div class="name">The Sunday Tycoon</div><div class="sub">${fresh ? 'Your weekly report is here' : `Weekly report, ${short(x.at)}`}</div></div>
      ${fresh ? '<span class="pill amber">New</span>' : ''}${Icon('chevron-right', 18)}</button>`;
  }

  function page(x) {
    const g = growth(x), [r0, r1] = x.rank;
    const fact = (label, big, sub = '') => `<div class="fact"><div class="k">${label}</div><div class="v">${big}</div>${sub ? `<div class="muted">${sub}</div>` : ''}</div>`;
    const look = x.best && Names.look(x.best);
    return `<div class="card paper">
      <div class="masthead">The Sunday Tycoon</div>
      <div class="dateline">${date(x.at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <h2>${headline(x)}</h2>
      ${fact('Earned this week', Fmt.money(x.earned), g === null ? (x.partial ? `Counted from ${short(x.from)}` : 'Nothing to compare with yet')
        : `<span class="${g >= 0 ? 'green' : 'red'}">${g >= 0 ? '+' : '−'}${Fmt.pct(Math.abs(g))}</span> against last week (${money(x.before)})`)}
      ${x.best ? fact('Best company', `<span class="best"><span class="badge-ic" style="--c:${look.color}">${Icon(look.icon, 18)}</span>${x.best.name}</span>`, `Earned ${money(x.best.earned)}`) : ''}
      ${x.deal ? fact('Biggest deal', x.deal.text, money(x.deal.amount)) : ''}
      ${fact('World rich list', `#${Fmt.count(r1)}`, r1 < r0 ? `<span class="green">Up</span> from #${Fmt.count(r0)}` : r1 > r0 ? `<span class="red">Down</span> from #${Fmt.count(r0)}` : 'Same place as last week')}
    </div>`;
  }

  UI.screen('weekly', {
    title: 'Weekly report',
    render(p, s) {
      Weekly.read(s);                       // opening it takes the "New" card away
      const list = Weekly.papers(s), i = Math.min(p.i || 0, list.length - 1);
      if (!list.length) return `<div class="card empty">${Icon('news', 34)}<div>The first paper comes out on Sunday at 9:00.</div></div>`;
      return `${list.length > 1 ? `<div class="seg">${list.map((x, j) => `<button class="${j === i ? 'on' : ''}" data-act="paper" data-arg="${j}">${short(x.at)}</button>`).join('')}</div>` : ''}
        ${page(list[i])}
        <p class="hint">A new one every Sunday at 9:00. The last ${E.D.weekly.keep} are kept.</p>`;
    },
    actions: { paper(j, el, p) { p.i = Number(j); } },
  });

  return { card, headline };
})();
