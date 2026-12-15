/* =====================================================================
   screens/ridehail.js — THE RIDE-HAILING APP'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then one card per city you're live in: your share
   against the rival's, the news clue, and three promo buttons. Below:
   the cities you can still launch. The rules are in js/biz/ridehail.js.
   ===================================================================== */

(() => {
  const E = Economy, R = E.D.ridehail, HOUR = E.HOUR;
  const RH = () => E.mechanics.ridehail;

  // "You 40% · Zoomi 60%"
  const shares = (x, t) => `You ${RH().shareOf(x, t)}% · ${R.rival} ${100 - RH().shareOf(x, t)}%`;

  // One line about what the share is doing (plain text: it updates live).
  function state(x, t) {
    const left = ms => Fmt.time(ms / 1000);
    const ph = RH().phase(x, t);
    if (ph === 'promo') {
      const gain = Math.min(x.promo.gain, R.maxShare - x.share);
      return `${R.promos.find(p => p.id === x.promo.kind).long}: ${gain ? `+${gain} points` : 'holds your share, ends'} in ${left(x.promo.endsAt - t)}`;
    }
    if (ph === 'hold') return `Holding. Starts to slip in ${left(x.holdUntil - t)}`;
    if (ph === 'slip') return `Slipping ${R.slipPerHour} point an hour`;
    return `At its lowest, ${RH().shareOf(x, t)}%. It won't drop further`;
  }

  function cityCard(c, x, t) {
    const m = RH().city(x.id);
    return `<div class="card">
      <div class="item" style="padding:0 0 10px">${Media.photo(m.wiki, 'map-pin', 'thumb')}
        <div class="grow"><div class="name">${m.name}</div><div class="sub" data-live="rh:sh:${x.id}">${shares(x, t)}</div></div>
        <div class="right"><span class="green" data-live="rh:in:${x.id}">${Fmt.money(RH().cityIncome(x, t), true)}</span><div class="sub">per hour</div></div></div>
      <div class="bar"><i data-w="rh:w:${x.id}" style="width:${RH().shareOf(x, t)}%"></i></div>
      <div class="sub muted" style="font-size:13px;margin-top:8px" data-live="rh:st:${x.id}">${state(x, t)}</div>
      ${x.promo ? '' : `<div class="req" style="margin-top:10px">${Icon('info', 16)}<span>${RH().clue(c, x.id, t).text}</span></div>
      <div class="muted" style="font-size:13px;margin:2px 0 8px">Answer with a promo for ${Fmt.money(RH().promoCost(x.id), true)}:</div>
      <div class="row3">${R.promos.map(p => `<button class="btn stack" data-act="rhpromo" data-arg="${x.id}:${p.id}" data-dis="rh:np:${x.id}">${Icon(p.icon, 18)}<span class="sub">${p.name}</span></button>`).join('')}</div>`}
    </div>`;
  }

  CompanyScreens.ridehail = {
    status(c, t) {
      const ready = c.cities.filter(x => !x.promo).length;
      return `<span>${Icon('map-pin', 13)} ${c.cities.length}/${R.cities.length} cities</span>` +
        (ready ? `<span>${ready} ready for a promo</span>` : '');
    },

    render(c, s, t) {
      // Remember which news is on screen, so we can redraw when it changes.
      shownBlock = RH().nextClueAt(c, t);
      const rest = R.cities.filter(m => !RH().find(c, m.id) && !(c.launch && c.launch.id === m.id));
      const going = c.launch && RH().city(c.launch.id);
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Ride-hailing app', t)}
        <div class="card tight">
          ${View.kv('Base income', Fmt.perHr(R.base))}
          ${View.kv('Cities', `${c.cities.length} of ${R.cities.length}`)}
          ${c.cities.length ? View.kv('Fresh news in', Fmt.time((RH().nextClueAt(c, t) - t) / 1000), 'rh:news') : ''}
        </div>
        ${going ? `${View.section('Launching')}<div class="card">
          <div class="item" style="padding:0 0 10px">${Media.photo(going.wiki, 'map-pin', 'thumb')}
            <div class="grow"><div class="name">${going.name}</div><div class="sub">Market ${Fmt.perHr(going.market, true)}</div></div>
            <span class="right" data-live="rh:launch">${Fmt.time((c.launch.until - t) / 1000)}</span></div>
          <div class="bar"><i data-w="rh:lw" style="width:${(1 - (c.launch.until - t) / (going.hours * HOUR)) * 100}%"></i></div></div>` : ''}
        ${c.cities.length ? View.section('Your cities') + c.cities.map(x => cityCard(c, x, t)).join('')
          : going ? '' : `<div class="card empty">${Icon('map-pin', 32)}<div>Not live anywhere yet. Launch your first city below.</div></div>`}
        ${rest.length ? `${View.section('Launch a city', going ? 'One at a time' : '')}
          <div class="list">${rest.map(m => `<div class="item">
            ${Media.photo(m.wiki, 'map-pin', 'thumb')}
            <div class="grow"><div class="name">${m.name}</div><div class="sub">Market ${Fmt.perHr(m.market, true)} · ${m.hours}h</div></div>
            <button class="btn small primary" data-act="rhlaunch" data-arg="${m.id}" data-dis="rh:nl:${m.id}">${Fmt.money(RH().launchCost(m.id), true)}</button></div>`).join('')}</div>`
          : c.cities.length === R.cities.length ? `<div class="card center">${Icon('trophy', 30)}<div style="margin-top:8px">You're live in every city.</div></div>` : ''}
        <p class="hint">You start with ${R.startShare}% of a city. A promo runs ${R.promoHours} hours: the right answer to the news wins ${R.gainRight} points, any other wins ${R.gainWrong}, up to ${R.maxShare}%. Your share then holds for ${R.holdHours} hours before it slips. Reach ${R.maxShare}% once and that city never drops below ${R.wonFloor}%.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Promos run', Fmt.count(c.promos))}
          ${View.kv('Spent on promos', Fmt.money(c.promoSpent))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'rh:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rh:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // New clues arrived while you were looking: redraw the screen once.
      if (c.cities.length && shownBlock && t >= shownBlock) { shownBlock = 0; setTimeout(() => UI.render()); }
      const out = { 'rh:earned': Fmt.money(c.earned), 'rh:tax': Fmt.money(c.taxDebt), 'rh:news': Fmt.time((RH().nextClueAt(c, t) - t) / 1000) };
      if (c.launch) {
        out['rh:launch'] = Fmt.time((c.launch.until - t) / 1000);
        out['rh:lw'] = 1 - (c.launch.until - t) / (RH().city(c.launch.id).hours * HOUR);
      }
      for (const x of c.cities) {
        out['rh:sh:' + x.id] = shares(x, t);
        out['rh:in:' + x.id] = Fmt.money(RH().cityIncome(x, t), true);
        out['rh:w:' + x.id] = RH().shareOf(x, t) / 100;
        out['rh:st:' + x.id] = state(x, t);
        out['rh:np:' + x.id] = !!RH().promoBlocker(s, c, x.id);
      }
      for (const m of R.cities) out['rh:nl:' + m.id] = !!RH().launchBlocker(s, c, m.id);
      return out;
    },

    actions: {
      rhlaunch(c, id) {
        const m = RH().city(id);
        if (RH().launch(UI.state(), c, id, UI.now())) UI.toast('phone', `Launching in ${m.name}`, `Live in ${m.hours}h`);
        else UI.toast('alert', c.launch ? 'One launch at a time' : 'Not enough cash', '', true);
      },
      rhpromo(c, arg) {
        const [id, kind] = arg.split(':');
        const r = RH().promote(UI.state(), c, id, kind, UI.now());
        if (!r) return UI.toast('alert', 'Not enough cash', '', true);
        UI.toast(r.right ? 'check' : 'info', r.right ? 'Just what the city needed' : 'Not quite what the city needed',
          r.gain + RH().find(c, id).share > R.maxShare ? `Up to the ${R.maxShare}% maximum in ${R.promoHours}h` : `+${r.gain} points in ${R.promoHours}h`, !r.right);
      },
    },
  };
  let shownBlock = 0;
})();
