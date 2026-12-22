/* =====================================================================
   screens/railway.js — THE RAILWAY'S SCREEN
   The map of Europe, the split of the trains (now, and the coming day
   or night), and the tracks. The rules are in js/biz/railway.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.railway, R = () => E.mechanics.railway;
  const pct = x => Math.round(x * 100) + '%';
  const nameOf = x => `${x.a.name} – ${x.b.name}`;
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  let shown = '';
  const key = (c, t) => [c.uid, R().period(t).id, c.tracks.length, c.work.length].join();

  // One half of the day: its news, the split with − and +, and how good it is.
  function splitCard(c, at, title, right) {
    const part = R().period(at).part, x = R().news(c, at), n = c.split[part], d = R().off(c, at);
    const word = !d ? '<span class="green">Just right</span>' : d > 0 ? '<span class="amber">Too many passenger trains</span>' : '<span class="amber">Too many cargo trains</span>';
    return `${View.section(title, right)}
      <div class="card">
        <div class="sub" style="padding:3px 0">${Icon('users', 14)} ${K.travel[x.travel]}</div>
        <div class="sub" style="padding:3px 0">${Icon('box', 14)} ${K.cargo[x.cargo]}</div>
        <div style="display:flex;align-items:center;gap:10px;margin:12px 0 8px">
          <button class="btn small" style="padding:10px 14px" data-act="rwless" data-arg="${part}" aria-label="One passenger train less" ${n ? '' : 'disabled'}>${Icon('minus', 16)}</button>
          <div class="grow center"><b>${n} passenger · ${K.trains - n} cargo</b></div>
          <button class="btn small" style="padding:10px 14px" data-act="rwmore" data-arg="${part}" aria-label="One passenger train more" ${n < K.trains ? '' : 'disabled'}>${Icon('plus', 16)}</button>
        </div>
        ${View.kv('Income kept', pct(R().kept(c, at)))}
        <p class="hint" style="margin-bottom:0">${word}</p>
      </div>`;
  }

  const step = by => (c, part) => { R().setSplit(UI.state(), c, part, c.split[part] + by, UI.now()); };

  CompanyScreens.railway = {
    status: (c, t) => `<span>${Icon('train', 13)} ${R().kept(c, t) < K.todoAt ? 'Trains need a new split' : `${R().joined(c).length} of ${K.cities.length} cities`}</span>`,
    render(c, s, t) {
      shown = key(c, t);
      const js = R().joined(c), next = R().nextPeriodAt(t), day = R().period(t).part === 'day';
      const open = R().reachable(c).sort((x, y) => x.price - y.price), left = K.tracks.length - c.tracks.length - c.work.length - open.length;
      const lines = [...c.work.map(w => ({ ...R().TRACKS[w.i], on: false })), ...c.tracks.map(i => ({ ...R().TRACKS[i], on: true }))];
      return `${View.hero(c, `Railway · ${js.length} of ${K.cities.length} cities`, t)}
        <div class="card">${View.dotMap(K.map, lines, K.cities.map(x => ({ at: x, on: js.includes(x), text: x.name })))}</div>
        ${splitCard(c, t, day ? 'Trains today' : 'Trains tonight', `Until ${day ? K.nightFrom : K.dayFrom}:00, <span data-live="rw:next">${Fmt.time((next - t) / 1000)}</span>`)}
        ${splitCard(c, next, day ? 'Tonight' : 'The coming day', `From ${day ? K.nightFrom : K.dayFrom}:00`)}
        <p class="hint">On a usual day ${K.start.day} of ${K.trains} trains carry passengers, on a usual night ${K.start.night}. The news shifts it by up to 3.</p>
        ${c.work.length ? `${View.section('Being built', `${c.work.length} of ${K.teams} teams`)}
        <div class="list">${c.work.map(w => `<div class="item"><div class="badge-ic">${Icon('train', 20)}</div>
          <div class="grow"><div class="name">${nameOf(R().TRACKS[w.i])}</div></div>
          <div class="right" data-live="rw:w:${w.i}">${Fmt.time((w.endsAt - t) / 1000)}</div></div>`).join('')}</div>` : ''}
        ${View.section('Build track', `${c.tracks.length} of ${K.tracks.length}`)}
        ${open.length ? `<div class="list">${open.map(x => `<div class="item"><div class="badge-ic">${Icon('train', 20)}</div>
          <div class="grow"><div class="name">${nameOf(x)}</div>
            <div class="sub"><span class="green">+${Fmt.perHr(x.income, true)}</span><span>${Fmt.count(x.km)} km</span><span>${View.hours(x.hours)}</span></div></div>
          <button class="btn small primary" data-act="rwbuild" data-arg="${x.i}" data-dis="rw:n:${x.i}">${Fmt.money(x.price, true)}</button></div>`).join('')}</div>`
          : `<p class="hint">${left || c.work.length ? 'Your teams are working on it.' : 'Every track is built.'}</p>`}
        ${left ? `<p class="hint">${plural(left, 'more track')} once you join more cities. ${K.teams} teams can build at the same time.</p>` : ''}
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Income with a perfect split', Fmt.perHr(R().full(c)))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rw:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shown && key(c, t) !== shown) { shown = ''; setTimeout(() => UI.render()); }    // redraw once
      const out = { 'rw:next': Fmt.time((R().nextPeriodAt(t) - t) / 1000), 'rw:tax': Fmt.money(c.taxDebt) };
      for (const w of c.work) out['rw:w:' + w.i] = Fmt.time(Math.max(0, w.endsAt - t) / 1000);
      for (const x of R().reachable(c)) out['rw:n:' + x.i] = !!R().trackBlocker(s, c, x.i);
      return out;
    },
    actions: {
      rwless: step(-1),
      rwmore: step(1),
      rwbuild(c, i) {
        const x = R().TRACKS[i];
        if (R().build(UI.state(), c, Number(i), UI.now())) UI.toast('train', nameOf(x), `Ready in ${View.hours(x.hours)}`);
      },
    },
  };
})();
