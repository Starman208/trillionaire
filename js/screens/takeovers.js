/* =====================================================================
   screens/takeovers.js — THE WORLD RICH LIST AND ITS COMPANIES FOR SALE
   ---------------------------------------------------------------------
   richlist           ten made-up people, with you in between (Profile)
   TakeoverView.card  the rich list card on the Profile page
   talk(id)           the sheet where you make an offer
   The rules are in js/takeovers.js.
   ===================================================================== */

const TakeoverView = (() => {
  const E = Economy, K = E.D.takeovers, T = Takeovers;
  const left = (x, t) => Fmt.time((x.backAt - t) / 1000);
  const strength = d => K.strengths[d.strength];
  const typeName = d => E.type(d.type).name;

  // A round picture with someone's initials.
  const face = (name, color, big) => `<div class="badge-ic ${big ? 'lg' : ''}" style="--c:${color};border-radius:50%;font-weight:700">${name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>`;

  function card(s, t, rank) {
    const n = s.takeovers.open ? K.people.filter(p => T.dealOf(s, p.id, t)).length : 0;
    return `<button class="card item" style="margin-bottom:10px" data-act="open" data-to="richlist">
      <div class="badge-ic" style="--c:var(--amber)">${Icon('trophy')}</div>
      <div class="grow"><div class="name">World rich list</div>
        <div class="sub"><span>${rank === 1 ? 'Richer than anyone alive' : `About ${Fmt.count(rank - 1)} people are richer`}</span>${n ? `<span>${n} ${n === 1 ? 'company' : 'companies'} for sale</span>` : ''}</div></div>
      <div class="right" style="font-size:20px;font-weight:700">#${Fmt.count(rank)}</div>${Icon('chevron-right', 18)}
    </button>`;
  }

  /* ---------- The list ---------- */

  let away = 0;               // how many people were away when the list was drawn

  function row(s, t, p, you) {
    const d = T.dealOf(s, p.id, t), x = T.state(s, p.id), rank = Weekly.richRank(p.fortune) + (you > p.fortune ? 1 : 0);
    const what = !s.takeovers.open ? '' : d
      ? `<div class="sub"><span>${typeName(d)}</span><span class="green">${strength(d).name}</span></div><div class="sub"><span>${Math.round(d.size * 100)}% built</span><span>Asks ${Fmt.money(d.price, true)}</span></div>`
      : `<div class="sub"><span>Back in <span data-live="tk:b:${p.id}">${left(x, t)}</span></span></div>`;
    return `<${d ? 'button' : 'div'} class="item" ${d ? `data-act="talk" data-arg="${p.id}"` : ''}>${face(p.name, p.color)}
      <div class="grow"><div class="name">${p.name}</div><div class="sub"><span>#${Fmt.count(rank)}</span><span>${Fmt.money(p.fortune, true)}</span></div>${what}</div>
      ${d ? Icon('chevron-right', 18) : ''}</${d ? 'button' : 'div'}>`;
  }

  UI.screen('richlist', {
    title: 'Rich list',
    render(p, s, t) {
      const nw = E.netWorth(s, t);
      away = K.people.filter(x => !T.dealOf(s, x.id, t)).length;
      const me = `<div class="item" style="background:color-mix(in srgb, var(--accent) 14%, transparent)">${face('You', 'var(--accent)')}
        <div class="grow"><div class="name">You</div><div class="sub"><span>#${Fmt.count(Weekly.richRank(nw))}</span><span data-live="tk:nw">${Fmt.money(nw, true)}</span></div></div></div>`;
      const rows = [...K.people].sort((a, b) => b.fortune - a.fortune).map(x => ({ v: x.fortune, html: row(s, t, x, nw) }));
      const at = rows.findIndex(x => nw > x.v);
      rows.splice(at < 0 ? rows.length : at, 0, { html: me });
      return `<p class="hint">${s.takeovers.open
          ? 'These people each have a company for sale, already partly built, with a strength of its own. Tap one to make an offer.'
          : `Once you are worth ${Fmt.money(K.opensAt, true)}, these people will talk to you about selling a company.`}</p>
        <div class="list">${rows.map(x => x.html).join('')}</div>
        ${s.takeovers.done ? `<div class="card tight" style="margin-top:12px">${View.kv('Companies taken over', Fmt.count(s.takeovers.done))}</div>` : ''}
        <p class="hint">A company you take over needs a free business slot (you have ${E.slotsFree(s)}). Everyone on this list is made up.</p>`;
    },
    live(p, s, t) {
      const out = { 'tk:nw': Fmt.money(E.netWorth(s, t), true) };
      let n = 0;
      for (const x of K.people) if (!T.dealOf(s, x.id, t)) { n++; out['tk:b:' + x.id] = left(T.state(s, x.id), t); }
      if (n !== away) { away = n; setTimeout(() => UI.render()); }      // someone is back: redraw once
      return out;
    },
    actions: { talk },
  });

  /* ---------- Making an offer ---------- */

  const WHY = { slot: ['lock', 'No free business slot', 'Buy one on the Business tab, or close a company'], cash: ['alert', 'Not enough cash', ''] };
  const refuse = why => { UI.toast(...WHY[why], true); return 'keep'; };
  const start = d => Math.min(T.maxPct(d), Math.max(T.minPct(d), 75));

  function bought(c) {
    UI.toast('briefcase', `${c.name} is yours`, K.strengths[c.strength].text);
    UI.openIn('business', 'company', { uid: c.uid });
  }

  function talk(id) {
    const p0 = T.person(id), first = T.dealOf(UI.state(), id, UI.now());
    if (!first) return;
    UI.sheet({
      render(p, s, t) {
        const d = T.dealOf(s, id, t), m = T.mood(p0);
        if (!d) return `<div class="center"><h2>${p0.name} has left</h2></div><button class="btn" data-act="close-sheet">Close</button>`;
        const can = T.canOffer(d), noSlot = E.slotsFree(s) <= 0;
        return `<div class="center">${face(p0.name, p0.color, true)}<h2>${p0.name}</h2><p><b>${m.name}.</b> ${m.text}</p></div>
          <div class="card">
            <div class="item" style="padding:0 0 8px">${View.typeIcon(d.type)}<div class="grow"><div class="name">${typeName(d)}</div><div class="sub"><span>${Math.round(d.size * 100)}% built</span></div></div></div>
            ${View.kv('Income', 'About ' + Fmt.perHr(d.income))}
            ${View.kv('Building it yourself', Fmt.money(d.value, true))}
            ${View.kv('Asking price', `${Fmt.money(d.price, true)}${d.price < d.ask ? ` <span class="muted">(was ${Fmt.money(d.ask, true)})</span>` : ''}`)}
            ${d.last ? View.kv('Your last offer', Fmt.money(T.amount(d, d.last), true)) : ''}
            <div class="perk on">${Icon(strength(d).icon, 16)}<span><b>${strength(d).name}</b> ${strength(d).text}</span></div>
          </div>
          ${E.board(s, 'fees') < 1 ? `<p class="hint" style="text-align:center">Your Deal maker takes ${Math.round((1 - E.board(s, 'fees')) * 100)}% off the price you agree on.</p>` : ''}
          ${noSlot ? '<p class="hint" style="text-align:center">You need a free business slot first.</p>' : ''}
          ${can ? `${View.numPicker('pct', { label: 'Your offer', value: p.pct, min: T.minPct(d), max: T.maxPct(d), suffix: '%' })}
            <button class="btn primary" data-act="offer" data-dis="tks:no">Offer <span data-live="tks:sum"></span></button>
            <p class="hint" style="text-align:center">In % of the first asking price. ${d.left === 1 ? 'This is your last offer.' : `You can make ${d.left} more offers.`}</p>`
          : `<p class="hint" style="text-align:center">“${Fmt.money(d.price, true)} is my final price.”</p>`}
          <button class="btn ${can ? '' : 'primary'}" data-act="accept" data-dis="tks:full">Pay ${Fmt.money(T.pay(s, d.price), true)}</button>
          <div class="row2" style="margin-top:8px"><button class="btn danger" style="margin:0" data-act="walk">End talks</button>
            <button class="btn" style="margin:0" data-act="close-sheet">Decide later</button></div>`;
      },
      live(p, s, t) {
        const d = T.dealOf(s, id, t);
        if (!d) return {};
        const ok = Number.isInteger(p.pct) && p.pct >= T.minPct(d) && p.pct <= T.maxPct(d);
        return { 'tks:sum': ok ? Fmt.money(T.amount(d, p.pct), true) : '', 'tks:no': !ok || !!T.blocker(s, T.amount(d, p.pct)), 'tks:full': !!T.blocker(s, d.price) };
      },
      actions: {
        offer(a, el, p) {
          const s = UI.state(), d = T.dealOf(s, id, UI.now());
          const why = d && T.blocker(s, T.amount(d, p.pct));
          if (why) return refuse(why);
          const r = T.offer(s, id, p.pct, UI.now());
          if (!r) return 'keep';
          if (r.yes) return bought(r.yes);
          if (r.gone) return UI.toast('x', `${p0.name} walked out`, `Back in ${K.backHours} hours`, true);
          UI.toast('briefcase', 'Not enough', `Now asks ${Fmt.money(r.price, true)}`);
          p.pct = start(d);
          return 'keep';
        },
        accept() {
          const s = UI.state(), d = T.dealOf(s, id, UI.now()), why = d && T.blocker(s, d.price);
          if (why) return refuse(why);
          const c = T.accept(s, id, UI.now());
          if (c) bought(c);
        },
        walk() { if (T.walkAway(UI.state(), id, UI.now())) UI.toast('clock', 'Talks ended', `${p0.name} is back in ${K.backHours} hours`); },
      },
    }, { pct: start(first) });
  }

  // On a company's own screen: what its strength is (nothing for the ones you built).
  const line = c => (c.strength ? `<div class="perk on" style="text-align:left">${Icon(K.strengths[c.strength].icon, 16)}<span><b>${K.strengths[c.strength].name}</b> ${K.strengths[c.strength].text}</span></div>` : '');

  return { card, line, talk, face };
})();
