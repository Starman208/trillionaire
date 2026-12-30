/* =====================================================================
   screens/story.js — NET WORTH CHART AND COMPANY HISTORY
   ---------------------------------------------------------------------
   Chart.card(s,t)   the small chart on the Profile page
   networth          the full-size chart (tap the small one)
   history           everything that happened, newest first
   The share pages (screens/shares.js) use the same chart for prices:
   pass a company's id as `share`, leave it out for your net worth.

   How the chart is drawn: an SVG picture that is 100 × 100 units, which
   the browser stretches to fit. So x = 0…100 is the time range and
   y = 0…100 is top to bottom. The words around it are normal HTML laid
   on top, because stretched text would look squashed.

   Sliding a finger along the line only changes the text above it and
   moves a marker. It never calls UI.render(), which would rebuild the
   chart under your finger.
   The points themselves come from js/story.js.
   ===================================================================== */

const Chart = (() => {
  const E = Economy, HOUR = E.HOUR, DAY = 24 * HOUR;

  const RANGES = [
    { id: 'day',   name: '24h', label: 'last 24 hours', ms: DAY },
    { id: 'week',  name: '7d',  label: 'last 7 days',   ms: 7 * DAY },
    { id: 'month', name: '30d', label: 'last 30 days',  ms: 30 * DAY },
    { id: 'all',   name: 'All', label: 'since you started', ms: Infinity },
  ];
  let range = RANGES[0];        // shared by the small and the big chart
  const setRange = id => { range = RANGES.find(r => r.id === id) || range; };

  /* ---------- Dates ---------- */
  const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  /* ---------- What to draw ---------- */

  // Everything about the chosen range at this moment.
  function view(s, t, share) {
    if (share) return priceView(s, t, share);
    const list = Story.series(s, t), real = Story.realFrom(s);
    const from = Math.max(list[0][0], t - range.ms), to = Math.max(t, from + 1);
    const at = x => Story.worthAt(s, list, x);
    // The line starts exactly at the left edge, then visits every point.
    let pts = [[from, at(from)], ...list.filter(([x]) => x > from)];
    // A brand-new game has one point: draw it as a flat line.
    if (pts.length === 1) pts.push([to, pts[0][1]]);
    // Guessed growth is a curve: add in-between points so it looks like one.
    if (from < real) {
      const end = Math.min(real, to);
      for (let i = 1; i < 60; i++) { const x = from + (end - from) * i / 60; pts.push([x, at(x)]); }
      pts.sort((a, b) => a[0] - b[0]);
    }
    // rough = the starting amount is a guess (the $10K start itself isn't).
    return { pts, at, from, to, real, rough: from < real && from > list[0][0], log: range.id === 'all' };
  }

  // The same for a share price. Prices can be worked out for any moment,
  // so there's nothing to guess; "All" isn't offered here.
  const shareRange = () => (range.id === 'all' ? RANGES[1] : range);
  function priceView(s, t, share) {
    const from = t - shareRange().ms, pts = [];
    const at = x => Shares.price(s, share, x);
    for (let i = 0; i <= 160; i++) { const x = from + (t - from) * i / 160; pts.push([x, at(x)]); }
    return { pts, at, from, to: t, real: -Infinity, rough: false, log: false };
  }
  // Share prices need cents; big amounts don't.
  const cash = (x, share) => (share && Math.abs(x) < 1000 ? '$' + x.toFixed(2) : Fmt.money(x));

  // Tidy steps for the gridlines: 1, 2 or 5 followed by zeros.
  function niceStep(span) {
    const mag = Math.pow(10, Math.floor(Math.log10(span / 4)));
    return [1, 2, 5, 10].map(k => k * mag).find(x => span / x <= 5);
  }
  // Gridline text: "$4.122B" when the lines are close together.
  function gridText(v, step) {
    if (v <= 0) return '$0';
    const k = Math.pow(1000, Math.max(0, Math.floor(Math.log10(v) / 3 + 1e-9)));
    const digits = step ? Math.max(0, Math.ceil(-Math.log10(step / k) - 1e-9)) : 0;
    return '$' + (v / k).toFixed(digits) + Fmt.short(k).replace('1', '');
  }

  /* The up/down scale. Normally evenly spaced. "All" uses a "log" scale:
     each gridline is 10× the one below, so $10K and $10B both show.
     y(w) gives 0 (top) … 100 (bottom). */
  function scale(v) {
    const ws = v.pts.map(p => p[1]), lo = Math.min(...ws), hi = Math.max(...ws);
    if (v.log) {
      const L = w => Math.log10(Math.max(1, w));
      const a = Math.floor(L(lo)), b = Math.max(a + 1, Math.ceil(L(hi)));
      const grid = [];
      for (let k = a; k <= b; k++) grid.push([Math.pow(10, k)]);
      return { y: w => (b - L(w)) / (b - a) * 100, grid };
    }
    const pad = (hi - lo) * 0.08 || Math.max(1, hi * 0.05);
    const a = Math.max(0, lo - pad), b = hi + pad, step = niceStep(b - a), grid = [];
    for (let g = Math.ceil(a / step) * step; g <= b; g += step) grid.push([g, step]);
    return { y: w => (b - w) / (b - a) * 100, grid };
  }

  function draw(s, t, big, share) {
    const v = view(s, t, share), { y, grid } = scale(v);
    const x = at => (at - v.from) / (v.to - v.from) * 100;
    const line = pts => pts.map(([at, w], i) => `${i ? 'L' : 'M'}${x(at).toFixed(2)} ${y(w).toFixed(2)}`).join('');
    const guess = v.pts.filter(p => p[0] <= v.real), known = v.pts.filter(p => p[0] >= v.real);
    const when = at => (v.to - v.from <= 2 * DAY ? clock(at) : day(at));
    return `<div class="chart ${big ? 'big' : ''}" role="img" aria-label="${share ? 'Share price' : 'Net worth'}, ${range.label}" ${share ? `data-share="${share}"` : ''} ${big ? '' : 'data-act="open" data-to="networth"'}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          ${big ? grid.map(([g]) => `<path class="grid" d="M0 ${y(g).toFixed(2)}H100"/>`).join('') : ''}
          <path class="fill" d="${line(v.pts)}L100 100L0 100Z"/>
          ${guess.length > 1 ? `<path class="line guess" d="${line(guess)}"/>` : ''}
          ${known.length > 1 ? `<path class="line" d="${line(known)}"/>` : ''}
        </svg>
        ${big ? grid.map(([g, step]) => `<span class="y" style="top:${y(g).toFixed(2)}%">${gridText(g, step)}</span>`).join('') : ''}
        <i class="cursor" hidden><b></b></i>
      </div>
      <div class="chart-x"><span>${when(v.from)}</span>${big ? `<span>${when((v.from + v.to) / 2)}</span>` : ''}<span>Now</span></div>`;
  }

  /* ---------- The text above the chart ---------- */

  // "+$1.2M (+12%)" over the chosen range.
  function gain(s, t, share) {
    const v = view(s, t, share), a = v.pts[0][1], b = v.at(t), d = b - a;
    const sign = d < 0 ? '−' : '+', pc = a > 0 ? Math.abs(d) / a * 100 : 0;
    const pct = pc < 100 ? pc.toFixed(1) : Fmt.short(pc);
    return { up: d >= 0, text: `${v.rough ? 'About ' : ''}${sign}${cash(Math.abs(d), share)}${a > 0 ? ` (${sign}${pct}%)` : ''}` };
  }
  const label = (s, share) => (share ? shareRange().label : range.ms !== Infinity && UI.now() - s.createdAt < range.ms ? 'since you started' : range.label);

  // Gain line + chart + range buttons. While a finger is on the chart,
  // .chart-read (worth and time under the finger) replaces .chart-gain.
  function block(s, t, big, share) {
    const g = gain(s, t, share), cur = share ? shareRange() : range;
    return `<div class="chart-box">
      <div class="chart-gain"><b class="${g.up ? 'green' : 'red'}" data-live="ch:gain">${g.text}</b> <span class="muted">${label(s, share)}</span></div>
      <div class="chart-read" hidden><b></b> <span class="muted"></span></div>
      ${draw(s, t, big, share)}
      <div class="chart-tabs">${RANGES.filter(r => !share || r.id !== 'all').map(r => `<button class="${r === cur ? 'on' : ''}" data-act="range" data-arg="${r.id}">${r.name}</button>`).join('')}</div>
    </div>`;
  }
  const live = (s, t, share) => ({ 'ch:gain': gain(s, t, share).text });

  /* ---------- Sliding a finger along the line ---------- */
  // CSS (touch-action: pan-y) leaves up/down scrolling to the browser and
  // gives sideways movement to us. If the page starts scrolling instead,
  // we get a "pointercancel".
  let drag = null, moved = false;

  function show(clientX) {
    const r = drag.el.getBoundingClientRect(), f = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    const { v, y } = drag, at = v.from + (v.to - v.from) * f, w = v.at(at), box = drag.el.parentElement;
    const cur = drag.el.querySelector('.cursor'), read = box.querySelector('.chart-read');
    cur.hidden = false;
    cur.style.left = f * 100 + '%';
    cur.firstChild.style.top = y(w) + '%';
    read.hidden = false;
    box.querySelector('.chart-gain').hidden = true;
    read.firstElementChild.textContent = (at < v.real && (f > 0 || v.rough) ? 'About ' : '') + cash(w, drag.share);
    read.lastElementChild.textContent = `${day(at)}, ${clock(at)}`;
  }
  function stop() {
    if (!drag) return;
    const box = drag.el.parentElement;
    drag = null;
    if (!box) return;                      // the screen was redrawn meanwhile
    box.querySelector('.cursor').hidden = true;
    box.querySelector('.chart-read').hidden = true;
    box.querySelector('.chart-gain').hidden = false;
  }
  document.addEventListener('pointerdown', e => {
    moved = false;
    const el = e.target.closest('.chart');
    if (!el || !e.isPrimary) return;
    const share = el.dataset.share, v = view(UI.state(), UI.now(), share);
    drag = { el, share, x: e.clientX, v, y: scale(v).y };
    if (el.classList.contains('big')) show(e.clientX);      // the small one waits: it may be a tap
  });
  document.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    if (Math.abs(e.clientX - drag.x) > 6) moved = true;
    if (moved) show(e.clientX);
  });
  document.addEventListener('pointerup', stop);
  document.addEventListener('pointercancel', stop);
  // Letting go after a slide isn't a tap: don't open the big chart.
  window.addEventListener('click', e => {
    if (moved && e.target.closest('.chart')) e.stopPropagation();
    moved = false;
  }, true);

  return { block, live, setRange, view, clock, day, cash };
})();

(() => {
  const E = Economy, D = E.D;

  /* ---------- Full-size chart ---------- */
  UI.screen('networth', {
    title: 'Net worth',
    render(p, s, t) {
      const v = Chart.view(s, t), ws = v.pts.map(x => x[1]);
      return `<div class="card">
          <div class="big-money" data-live="p:nw">${Fmt.money(E.netWorth(s, t))}</div>
          ${Chart.block(s, t, true)}
        </div>
        <div class="card tight">
          ${View.kv('At the start', (v.rough ? 'About ' : '') + Fmt.money(ws[0]))}
          ${View.kv('Highest', Fmt.money(Math.max(...ws)))}
          ${View.kv('Lowest', Fmt.money(Math.min(...ws)))}
        </div>
        <p class="hint">Slide your finger along the line to see any moment.${v.log ? ' Here each gridline is 10 times the one below, so small beginnings still show.' : ''}</p>
        ${v.from < v.real ? `<p class="hint">The dotted part is a guess. The chart began on ${Chart.day(v.real)}; before that, the game only noted when you reached big amounts.</p>` : ''}`;
    },
    live: (p, s, t) => ({ 'p:nw': Fmt.money(E.netWorth(s, t)), ...Chart.live(s, t) }),
    actions: { range: id => Chart.setRange(id) },
  });

  /* ---------- Company history ---------- */
  const FILTERS = [
    { id: 'all',    name: 'All' },
    { id: 'co',     name: 'Companies',        kinds: ['open', 'close', 'merge', 'takeover', 'car', 'best', 'crop', 'brand', 'branch', 'insline', 'signup', 'rail', 'depot', 'robot', 'path', 'expand', 'ride', 'dept', 'channel', 'signal', 'drug', 'rights', 'resort', 'launch', 'aisle', 'driverless'] },
    { id: 'goal',   name: 'Milestones',       kinds: ['worth', 'badge', 'rival'] },
    { id: 'legacy', name: 'Your legacy',   kinds: ['hq', 'director', 'gift'] },
    { id: 'world', name: 'World events',   kinds: ['event'] },
    { id: 'group', name: 'The group', kinds: ['bankrupt', 'quarter', 'tech', 'disaster', 'scandal', 'licence', 'law', 'country'] },
    { id: 'things', name: 'Investments & items', kinds: ['prop', 'unprop', 'share', 'unshare', 'item', 'unitem'] },
  ];
  // $1 million, $100 billion… (goals are round numbers)
  const words = n => {
    const [k, w] = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']].find(([x]) => n >= x) || [1, ''];
    return `$${n / k} ${w}`;
  };
  const buyers = id => 'For ' + E.mechanics.carmaker.group(id).name.toLowerCase();

  // One log entry → { icon, color, title, sub, right }
  const ROWS = {
    open:  x => ({ icon: E.type(x.type).icon, color: E.type(x.type).accent, title: `Opened ${x.name}` }),
    quarter: x => ({ icon: 'bar-chart', color: 'var(--accent)', title: `Year ${x.year} closed`, sub: 'Letter to shareholders sent', right: Fmt.money(x.profit, true) }),
    tech: x => { const n = Research.node(x.id); return { icon: 'atom', color: n.sector === 'group' ? 'var(--accent)' : Sectors.byId(n.sector).color, title: `Research finished: ${n.name}`, sub: n.text }; },
    disaster: x => { const k = Disasters.kind(x.kind); return { icon: k.icon, color: 'var(--red)', title: `${k.name} at ${x.name}`, sub: E.type(x.type).name }; },
    scandal: x => ({ icon: 'news', color: 'var(--amber)', title: Reputation.story(x.id).title, sub: `${x.name}. ${{ own: 'You owned up', deny: 'You denied it and were believed', caught: 'You denied it and were caught', quiet: 'You said nothing' }[x.how]}` }),
    licence: x => ({ icon: 'award', color: E.type(x.type).accent, title: `Got the ${Government.licence(x.type).name.toLowerCase()}` }),
    law: x => { const k = Sectors.byId(x.sector); return { icon: k.icon, color: k.color, title: `${Government.lawName(x)} passed`, sub: `${Math.round(E.D.government.change * 100)}% ${x.up ? 'more' : 'less'} tax for ${k.name.toLowerCase()}` }; },
    country: x => ({ icon: 'globe', color: 'var(--accent)', title: `Opened in ${Abroad.country(x.id).name}`, sub: Sectors.byId(x.sector).name }),
    bankrupt: x => ({ icon: 'alert', color: 'var(--red)', title: `${x.name} went bankrupt`, sub: `It owed ${Fmt.money(x.owed, true)}` }),
    close: x => ({ icon: 'trash', color: 'var(--red)', title: `Closed ${x.name}`, right: '+' + Fmt.money(x.got, true) }),
    takeover: x => ({ icon: 'briefcase', color: E.type(x.type).accent, title: `Took over ${x.name}`, sub: `From ${x.from} for ${Fmt.money(x.price, true)}` }),
    merge: x => ({ icon: 'merge', color: E.type(x.type).accent, title: `Merged into ${x.name}`, sub: 'Used up ' + x.from.join(', ') }),
    car:   x => ({ icon: 'car', color: E.type('carmaker').accent, title: `First car designed: ${x.name}`, sub: buyers(x.group) }),
    crop:  x => { const k = E.mechanics.farm.crop(x.crop); return { icon: k.icon, color: E.type('farm').accent, title: `First ${k.name.toLowerCase()} harvested`, sub: x.name }; },
    branch: x => ({ icon: 'utensils', color: E.type('restaurant').accent, title: `Branch ${x.n} opened: ${x.place}`, sub: x.name }),
    launch: x => ({ icon: x.first === 'launch' ? 'rocket' : { tourists: 'users', moon: 'moon', mars: 'globe' }[x.first], color: E.type('space').accent, sub: x.name,
      title: { launch: 'First rocket launched', tourists: 'First tourists in space', moon: 'First cargo to the Moon', mars: 'First cargo to Mars' }[x.first] }),
    insline: x => { const l = E.mechanics.insurance.line(x.line); return { icon: l.icon, color: E.type('insurance').accent, title: `Started insuring ${l.name.toLowerCase()}`, sub: x.name }; },
    rail: x => ({ icon: 'train', color: E.type('railway').accent, title: `The railway reached ${E.D.railway.cities.find(y => y.id === x.city).name}`, sub: x.name }),
    depot: x => ({ icon: 'box', color: E.type('delivery').accent, title: `First warehouse in ${E.mechanics.delivery.place(x.place).name}`, sub: x.name }),
    robot: x => { const k = E.mechanics.robots.kind(x.robot); return { icon: k.icon, color: E.type('robots').accent, title: `First line for ${k.name.toLowerCase()}`, sub: x.name }; },
    expand: x => ({ icon: E.D.expansion.steps[x.step].icon, color: E.type(x.type).accent, title: `${x.name} ${x.back ? 'is' : 'went'} ${E.D.expansion.steps[x.step].name}${x.back ? ' again' : ''}`, sub: x.back ? 'It got its expansion back for free' : 'It earns more from now on' }),
    path: x => ({ icon: E.D.paths[x.path].icon, color: E.type(x.type).accent, title: `${x.name} chose the ${E.D.paths[x.path].name} path`, sub: E.D.paths[x.path].text }),
    signup: x => { const k = E.D.payments.shops[x.shop]; return { icon: k.icon, color: E.type('payments').accent, title: `${k.name} signed up`, sub: x.name }; },
    ride:  x => { const k = E.mechanics.themepark.kind(x.ride); return { icon: k.icon, color: E.type('themepark').accent, title: `First ${k.name.toLowerCase()} built`, sub: x.name }; },
    dept:  x => { const d = E.mechanics.hospital.dept(x.dept); return { icon: d.icon, color: E.type('hospital').accent, title: `Opened ${d.name}`, sub: x.name }; },
    channel: x => ({ icon: 'tv', color: E.type('tvnet').accent, title: `Bought the ${E.mechanics.tvnet.channel(x.ch).name} channel`, sub: x.name }),
    signal: x => ({ icon: 'antenna', color: E.type('telecom').accent, title: `Bought the ${x.g}G licence`, sub: x.name }),
    drug: x => ({ icon: 'pill', color: E.type('pharma').accent, title: `${x.name} approved`, sub: `First drug for ${E.mechanics.pharma.area(x.area).name.toLowerCase()}` }),
    rights: x => ({ icon: 'film', color: E.type('mediagroup').accent, title: `Won the rights to ${x.name}`, sub: x.co }),
    resort: x => { const p = E.mechanics.resort.place(x.id); return { icon: E.mechanics.resort.kind(p.kind).icon, color: E.type('resort').accent, title: `Opened a resort in ${p.name}`, sub: x.name }; },
    aisle: x => { const d = E.mechanics.megastore.dept(x.dept); return { icon: d.icon, color: E.type('megastore').accent, title: `Opened ${d.name} online`, sub: x.name }; },
    driverless: x => ({ icon: 'selfdrive', color: E.type('robotaxi').accent, title: `First driverless taxis in ${E.mechanics.robotaxi.city(x.city).name}`, sub: x.name }),
    brand: x => ({ icon: 'basket', color: E.type('foodgiant').accent, title: `New food brand: ${x.name}`, sub: E.mechanics.foodgiant.cat(x.cat).name }),
    dropbrand: x => ({ icon: 'trash', color: 'var(--red)', title: `Discontinued ${x.name}`, right: '+' + Fmt.money(x.got, true) }),
    event: x => { const e = Events.byId(x.id); return { icon: e.icon, color: 'var(--amber)', title: e.name, sub: e.about }; },
    best:  x => ({ icon: 'trophy', color: 'var(--amber)', title: `Best-selling car: ${x.name}`, sub: buyers(x.group), right: Fmt.money(x.sales, true) }),
    worth: x => {
      const b = D.badges.find(y => Story.WORTH_BADGES[y.id] === x.goal);
      return { icon: 'trending-up', color: 'var(--green)', title: `Net worth passed ${words(x.goal)}`, sub: b ? `Badge: ${b.name}` : '' };
    },
    rival: x => ({ icon: 'trophy', color: 'var(--green)', title: `Won the race against ${Rival.person(x.id).name}`, sub: `Income +${Fmt.pct(x.mine, 1)}, theirs +${Fmt.pct(x.target, 1)}` }),
    badge: x => { const b = D.badges.find(y => y.id === x.id); return { icon: b.icon, color: 'var(--amber)', title: `Badge: ${b.name}`, sub: b.desc }; },
    hq: x => { const d = E.D.hq.depts.find(y => y.id === x.what); return { icon: d ? d.icon : 'building', color: 'var(--accent)', title: d ? `${d.name} department complete` : x.what === 'open' ? 'Opened your headquarters' : 'Moved your headquarters', sub: d ? 'Your headquarters' : HQ.city(x.city).name }; },
    director: x => { const d = Board.person(x.id); return { icon: 'users', color: d.color, title: `${d.name} joined the board`, sub: x.old ? `Instead of ${Board.person(x.old).name}` : d.good }; },
    gift: x => { const k = Giving.cause(x.cause); return { icon: k.icon, color: k.color, title: k.names[x.i], sub: `${Fmt.count(E.D.giving.projects[x.i].lives)} lives changed` }; },
    prop:   x => { const m = RealEstate.model(x.id), c = RealEstate.catOf(x.id); return { icon: c.icon, color: c.color, title: `Bought ${m.name}`, sub: m.where, right: Fmt.money(x.price, true) }; },
    unprop: x => { const m = RealEstate.model(x.id), c = RealEstate.catOf(x.id); return { icon: c.icon, color: c.color, title: `Sold ${m.name}`, sub: m.where, right: '+' + Fmt.money(x.got, true) }; },
    share:   x => { const c = Shares.byId(x.id); return { icon: c.icon, color: c.color, title: `First shares in ${c.name}`, sub: c.about, right: Fmt.money(x.price, true) }; },
    unshare: x => { const c = Shares.byId(x.id); return { icon: c.icon, color: c.color, title: `Sold out of ${c.name}`, sub: x.gain >= 0 ? 'At a profit' : 'At a loss', right: (x.gain >= 0 ? '+' : '−') + Fmt.money(Math.abs(x.gain), true) }; },
    item:   x => { const m = Items.model(x.cat, x.id), c = Items.cat(x.cat); return { icon: c.icon, color: c.color, title: `Bought ${m.name}`, sub: m.by, right: Fmt.money(x.price, true) }; },
    unitem: x => { const m = Items.model(x.cat, x.id), c = Items.cat(x.cat); return { icon: c.icon, color: c.color, title: `Sold ${m.name}`, sub: m.by, right: '+' + Fmt.money(x.got, true) }; },
  };

  // "Today", "Yesterday" or "Wed 16 Dec 2026"
  function dayName(at, t) {
    const key = x => new Date(x).toDateString(), y = new Date(t);
    y.setDate(y.getDate() - 1);
    if (key(at) === key(t)) return 'Today';
    if (key(at) === y.toDateString()) return 'Yesterday';
    return new Date(at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  UI.screen('history', {
    title: 'History',          // short, so it fits beside the cash counter
    render(p, s, t) {
      const f = FILTERS.find(x => x.id === p.filter) || FILTERS[0], st = s.story;
      const list = [...st.log, ...(st.best ? [{ k: 'best', ...st.best }] : [])]
        .filter(x => !f.kinds || f.kinds.includes(x.k)).sort((a, b) => a.at - b.at).reverse();
      let html = '', last = '';
      for (const x of list) {
        const d = dayName(x.at, t), r = ROWS[x.k](x);
        if (d !== last) { html += (last ? '</div>' : '') + View.section(d) + '<div class="list">'; last = d; }
        html += `<div class="item story">
          <div class="badge-ic" style="--c:${r.color}">${Icon(r.icon, 20)}</div>
          <div class="grow"><div class="name">${r.title}</div>${r.sub ? `<div class="sub">${r.sub}</div>` : ''}</div>
          <div class="right">${r.right || ''}<div class="sub">${Chart.clock(x.at)}</div></div></div>`;
      }
      if (last) html += '</div>';
      return `<div class="seg">${FILTERS.map(x => `<button class="${x === f ? 'on' : ''}" data-act="filter" data-arg="${x.id}">${x.name}</button>`).join('')}</div>
        ${html || `<div class="card empty">${Icon('clock', 34)}<div>Nothing here yet.</div></div>`}
        ${st.past.length ? `<p class="hint">Your history began on ${Chart.day(Story.realFrom(s))}. Anything closed, sold or merged away before that had no saved date, so it isn't shown.</p>` : ''}`;
    },
    actions: { filter: (id, el, p) => { p.filter = id; } },
  });
})();
