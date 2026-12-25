/* =====================================================================
   screens/launches.js — LAUNCH PADS ON THE SPACE AGENCY'S SCREEN
   ---------------------------------------------------------------------
   LaunchView.card     the part above "Next stage": the weather, your
                       customers and one row for each launch pad
   LaunchView.live     its clocks
   LaunchView.actions  its buttons (screens/mergers.js adds all three)
   Plus the booking sheet: rocket, cargo, launch window, chance.
   The rules are in js/biz/launches.js.
   ===================================================================== */

const LaunchView = (() => {
  const E = Economy, K = E.D.launches, HOUR = E.HOUR;
  const L = () => E.mechanics.programme.extra({ type: 'space' });
  const mine = c => c.type === 'space';
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const clock = at => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const left = (at, t) => Fmt.time(Math.max(0, at - t) / 1000);
  const stageName = n => E.D.programmes.space.stages[n - 1];
  const chanceColor = x => (x >= 0.8 ? 'green' : x >= 0.6 ? 'amber' : 'red');

  // What the screen was drawn for. Something else now? Then draw it again.
  let shown = '';
  function key(c, t) {
    const x = c.launch;
    return x ? [c.uid, x.round, x.no, x.flights.length, L().paying(c, t).length, L().waiting(c, t).length, x.pads, ...L().forecast(c, t).map(w => w.at + (w.ok ? '' : '-'))].join() : c.uid + ':' + c.stage;
  }

  // Four tiles, one for each launch window. below(w) = the last line of a tile.
  const tiles = (list, below, pick) => `<div class="sky">${list.map(w => {
    const k = L().sky(w.sky), inside = `<b>${clock(w.at)}</b>${Icon(k.icon, 20)}<span>${below(w, k)}</span>`;
    return pick ? `<button class="${pick === w.at ? 'on' : ''}" data-act="win" data-arg="${w.at}" ${w.ok ? '' : 'disabled'}>${inside}</button>` : `<div>${inside}</div>`;
  }).join('')}</div>`;

  /* ---------- The card ---------- */

  function flightRow(x, t) {
    return `<div class="item"><div class="badge-ic">${Icon('rocket', 20)}</div>
      <div class="grow"><div class="name">${L().rocket(x.rocket).name} rocket</div>
        <div class="sub"><span>${x.load.length === 1 ? L().cargo(x.load[0].cargo).name : plural(x.load.length, 'cargo')}</span><span>${Icon(L().sky(x.sky).icon, 13)} ${Fmt.pct(x.chance)}</span></div></div>
      <div class="right"><span data-live="la:f${x.no}">${left(x.at, t)}</span><div class="sub">to launch</div></div></div>`;
  }

  function card(c, s, t) {
    if (!mine(c)) return '';
    shown = key(c, t);
    if (!c.launch) {
      return `${View.section('Launch pads')}<p class="hint">The stage “${stageName(K.pads[0].stage)}” opens your first launch pad. Then customers pay you to launch their cargo.</p>`;
    }
    const n = L().waiting(c, t).length, pad = L().nextPad(c), auto = L().byManager(c), last = c.launch.last;
    const freeRow = `<div class="item"><div class="badge-ic">${Icon('check', 20)}</div>
      <div class="grow"><div class="name">Launch pad free</div><div class="sub">${auto ? 'Your manager books again when new customers come' : n ? 'Ready for a rocket' : 'Nobody is waiting right now'}</div></div>
      ${n ? `<button class="btn small ${auto ? '' : 'primary'}" data-act="labook">Book</button>` : ''}</div>`;
    const buyRow = !pad ? '' : `<div class="item"><div class="badge-ic">${Icon(L().padForSale(c) ? 'plus' : 'lock', 20)}</div>
      <div class="grow"><div class="name">Launch pad ${L().pads(c) + 1}</div><div class="sub">${L().padForSale(c) ? 'One more launch at the same time' : `After the stage “${stageName(pad.stage)}”`}</div></div>
      ${L().padForSale(c) ? `<button class="btn small primary" data-act="lapad" data-dis="la:no">${Fmt.money(pad.price, true)}</button>` : `<span class="muted">${Fmt.money(pad.price, true)}</span>`}</div>`;
    return `${View.section('Launch pads', `${L().free(c)} of ${L().pads(c)} free`)}
      <div class="card tight">
        ${tiles(L().forecast(c, t), (w, k) => k.name)}
        ${View.kv('Customers waiting', n)}
        ${View.kv('New customers in', left(L().nextRoundAt(c), t), 'la:next')}
        ${View.kv(`Cargo in space (${L().paying(c, t).length})`, `<span class="green">+${Fmt.perHr(L().payPerHr(L().paying(c, t)))}</span>`)}
      </div>
      <div class="list">${c.launch.flights.map(x => flightRow(x, t)).join('')}${freeRow.repeat(Math.max(0, L().free(c)))}${buyRow}</div>
      ${last ? `<p class="hint">Last launch: ${last.ok ? `<span class="green">it worked</span>. ${plural(last.n, 'cargo')}, +${Fmt.perHr(last.pay, true)} for ${K.payHours / 24} days.` : `<span class="red">it failed</span>. The insurance paid ${Fmt.money(last.pay, true)}.`}</p>`
        : `<p class="hint">Customers come every ${K.roundHours} hours and wait for a day. Their cargo pays every hour for ${K.payHours / 24} days once it is in space. Launching is free.</p>`}`;
  }

  function live(c, s, t) {
    if (!mine(c)) return {};
    if (shown && key(c, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
    if (!c.launch) return {};
    const pad = L().nextPad(c), out = { 'la:next': left(L().nextRoundAt(c), t), 'la:no': !pad || s.cash < pad.price };
    for (const x of c.launch.flights) out['la:f' + x.no] = left(x.at, t);
    return out;
  }

  /* ---------- Booking a launch ---------- */

  const WHY = { pad: 'No launch pad is free', rocket: 'Choose another rocket', cargo: 'Choose the cargo again', window: 'Choose another launch window' };

  function openBooking(uid) {
    const at = () => UI.now(), co = () => E.byUid(UI.state(), uid);
    // Fills in what isn't chosen yet, and drops what is no longer possible.
    function tidy(p, c, t) {
      const list = L().waiting(c, t), r = L().rocket(p.rocket), wins = L().forecast(c, t);
      p.ns = p.hand ? p.ns.filter(n => list.some(x => x.n === n)).slice(-r.carries) : list.slice(0, r.carries).map(x => x.n);
      if (!wins.some(w => w.ok && w.at === p.at)) p.at = (wins.find(w => w.ok) || {}).at;
      return { list, r, wins, load: list.filter(x => p.ns.includes(x.n)), win: wins.find(w => w.at === p.at) };
    }
    UI.sheet({
      render(p, s, t) {
        const c = co(), { list, r, wins, load, win } = tidy(p, c, t), chance = win ? r.chance[win.sky] : 0;
        return `<div class="center"><h2>Book a launch</h2><p>Bigger rockets carry more, but need better weather.</p></div>
          <p class="mgr-head">Rocket</p>
          <div class="seg">${L().rockets(c).map(x => `<button class="${x === r ? 'on' : ''}" data-act="rocket" data-arg="${x.id}">${x.name} · ${x.carries === 1 ? '1 cargo' : `up to ${x.carries}`}</button>`).join('')}</div>
          <p class="mgr-head">Cargo (${load.length} of ${r.carries})</p>
          <div class="list">${list.map(x => `<button class="item" data-act="cargo" data-arg="${x.n}">
            <span class="toggle ${p.ns.includes(x.n) ? 'on' : ''}">${Icon('check', 16)}</span>
            <div class="grow"><div class="name">${L().cargo(x.cargo).name}</div><div class="sub">${x.who} · leaves in ${left(x.until, t)}</div></div>
            <div class="right">${Fmt.perHr(x.pay, true)}</div></button>`).join('') || '<div class="item"><div class="sub">Nobody is waiting right now</div></div>'}</div>
          <p class="mgr-head">Launch window</p>
          ${tiles(wins, w => (w.ok ? Fmt.pct(r.chance[w.sky]) : 'Too soon'), p.at || 1)}
          <div class="card tight">
            ${View.kv('Chance it works', `<span class="${chanceColor(chance)}">${Fmt.pct(chance)}</span>`)}
            ${View.kv('If it works', `<span class="green">+${Fmt.perHr(L().payPerHr(load))}</span> for ${K.payHours / 24} days`)}
            ${View.kv('If it fails, insurance pays', Fmt.money(L().insured(load)))}
          </div>
          <button class="btn primary" data-act="go" ${load.length && win ? '' : 'disabled'}>Book this launch</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        // A smaller rocket keeps the cargo that pays best (tidy keeps the last ones, so best payers go last).
        rocket(id, el, p) { p.rocket = id; p.ns = L().waiting(co(), at()).map(x => x.n).filter(n => p.ns.includes(n)).reverse(); return 'keep'; },
        cargo(n, el, p) {
          n = Number(n);
          p.hand = true;
          p.ns = p.ns.includes(n) ? p.ns.filter(x => x !== n) : [...p.ns, n];      // too many? the first one makes room (tidy)
          return 'keep';
        },
        win(x, el, p) { p.at = Number(x); return 'keep'; },
        go(a, el, p) {
          const c = co(), why = L().blocker(c, p.rocket, p.ns, p.at, at());
          if (why) { UI.toast('alert', WHY[why], '', true); return why === 'pad' ? undefined : 'keep'; }
          L().book(c, p.rocket, p.ns, p.at, at());
          UI.toast('rocket', 'Launch booked', `${L().rocket(p.rocket).name} rocket, in ${left(p.at, at())}`);
        },
      },
    }, { rocket: L().rockets(co()).slice(-1)[0].id, ns: [], hand: false, at: 0 });
  }

  const actions = {
    labook: c => openBooking(c.uid),
    lapad(c) {
      if (L().buyPad(UI.state(), c)) UI.toast('rocket', 'New launch pad', 'You can book one more launch at the same time');
      else UI.toast('alert', 'Not enough cash', '', true);
    },
  };

  return { card, live, actions };
})();
