/* =====================================================================
   screens/tvnet.js — THE TV NETWORK'S SCREEN
   One card per channel with its three slots. Tap a slot to renew the
   show or make another one. The rules are in js/biz/tvnet.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.tvnet, V = () => E.mechanics.tvnet;
  const pct = x => Math.round(x * 100) + '%';
  const TONE = { flop: 'red', ok: 'blue', hit: 'green' };
  const pill = r => `<span class="pill ${TONE[r]}">${V().rating(r).name}</span>`;

  function slotRow(c, ch, i, t) {
    const x = ch.slots[i], k = `${ch.id}:${i}`, sh = x.show;
    const making = x.next ? `<div class="sub"><span>${sh && sh.id === x.next.id ? 'New season' : `Making ${x.next.name}`}: <span data-live="tv:u:${k}">${Fmt.time((x.next.until - t) / 1000)}</span></span></div>` : '';
    return `<button class="item" data-act="tvslot" data-arg="${k}"><div class="badge-ic">${Icon(K.slots[i].icon, 20)}</div>
      <div class="grow"><div class="name">${sh ? sh.name : 'Nothing on air'}</div>
        ${sh ? `<div class="sub"><span>${V().kind(sh.kind).name}, ${K.slots[i].name.toLowerCase()}</span><span data-live="tv:v:${k}">${pct(V().fresh(sh, t))} fresh</span></div>
          <div class="bar ${V().isStale(sh, t) ? 'amber' : 'green'}" style="margin-top:6px"><i data-w="tv:w:${k}" style="width:${V().fresh(sh, t) * 100}%"></i></div>`
          : `<div class="sub"><span>${K.slots[i].name}${x.next ? '' : '. Tap to make a show'}</span></div>`}${making}</div>
      <div class="right">${sh ? `<span data-live="tv:i:${k}">${Fmt.perHr(V().slotIncome(c, ch.id, i, t), true)}</span><div style="margin-top:4px">${pill(sh.rating)}</div>` : ''}</div></button>`;
  }

  CompanyScreens.tvnet = {
    status(c, t) {
      const a = V().advice(c, t), n = a.empty.length + a.flops.length + a.stale.length;
      return `<span>${Icon('tv', 13)} ${n ? `${n} ${n === 1 ? 'slot needs' : 'slots need'} you` : `${c.channels.length} ${c.channels.length === 1 ? 'channel' : 'channels'}`}</span>`;
    },
    render(c, s, t) {
      const next = V().nextChannel(c);
      return `${View.hero(c, `TV network · ${c.channels.length} of ${K.channels.length} channels`, t)}
        ${c.channels.map(ch => `${View.section(V().channel(ch.id).name, `up to ${Fmt.perHr(V().channel(ch.id).income, true)} with ordinary shows`)}
          <div class="list">${ch.slots.map((x, i) => slotRow(c, ch, i, t)).join('')}</div>`).join('')}
        <p class="hint">A show slides to ${pct(K.fresh.low)} of its income in ${K.fresh.days} days. The same kind on two channels at the same time earns ${pct(K.same)} less on both.</p>
        ${View.section('Next channel', next ? next.name : '')}
        <div class="card">${next ? `${View.kv('Earns with ordinary shows', Fmt.perHr(next.income, true))}
          <button class="btn primary" style="margin-top:8px" data-act="tvbuy" data-dis="tv:nb">Buy ${next.name} <span class="sub">${Fmt.money(next.price, true)}</span></button>
          <p class="hint" style="margin:10px 0 0">It comes with three empty slots.</p>` : '<p class="hint" style="margin:0">You own every channel.</p>'}</div>
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Spent on shows', Fmt.money(c.showSpent))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'tv:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const next = V().nextChannel(c), out = { 'tv:tax': Fmt.money(c.taxDebt), 'tv:nb': !next || s.cash < next.price };
      for (const { ch, i, x } of V().all(c)) {
        const k = `${ch.id}:${i}`;
        if (x.next) out['tv:u:' + k] = Fmt.time((x.next.until - t) / 1000);
        if (!x.show) continue;
        out['tv:v:' + k] = pct(V().fresh(x.show, t)) + ' fresh';
        out['tv:w:' + k] = V().fresh(x.show, t);
        out['tv:i:' + k] = Fmt.perHr(V().slotIncome(c, ch.id, i, t), true);
      }
      return out;
    },
    actions: {
      tvslot(c, k) { const [id, i] = k.split(':'); openSlot(c, id, Number(i)); },
      tvbuy(c) { const n = V().nextChannel(c); if (V().buyChannel(UI.state(), c, UI.now())) UI.toast('tv', `${n.name} is yours`, 'Now give it some shows'); },
    },
  };

  const WHY = { busy: 'Being made', new: 'Still new' };
  function openSlot(c, id, i) {
    const s = UI.state(), t = () => UI.now(), slot = K.slots[i], x = () => V().find(c, id, i);
    if (x().next) return UI.toast('tv', `${x().next.name} is being made`, `On air in ${Fmt.time((x().next.until - t()) / 1000)}`);
    const cost = V().showCost(id, i);
    UI.sheet({
      render(p) {
        const sh = x().show, why = V().renewBlocker(s, c, id, i, t());
        return `<div class="center"><div class="badge-ic lg">${Icon(slot.icon, 28)}</div>
            <h2>${V().channel(id).name}, ${slot.name.toLowerCase()}</h2><p>${sh ? `Now: ${sh.name}, season ${sh.season} ${pill(sh.rating)}` : 'Nothing on air yet.'}</p></div>
          ${sh ? `<button class="btn primary" data-act="renew" ${WHY[why] ? 'disabled' : 'data-dis="ts:nr"'}>${WHY[why] || `New season <span class="sub">${Fmt.money(V().seasonCost(id, i), true)}</span>`}</button>
            <p>Makes it fresh again. 1 in ${Math.round(1 / K.season.drop)} new seasons does a bit worse than the last.</p>` : ''}
          <h3>${sh ? 'Or replace it' : 'Make a show'}</h3>
          <div class="seg">${K.kinds.map(k => `<button data-act="kind" data-arg="${k.id}" class="${k.id === p.kind ? 'on' : ''}">${k.name}</button>`).join('')}</div>
          <label class="text-box"><span class="k">Name</span>
            <input type="text" data-text="name" maxlength="${K.nameMax}" value="${V().cleanName(p.name)}" placeholder="${V().suggestName(c, p.kind)}" autocomplete="off" enterkeyhint="done"></label>
          <div class="card tight">
            ${View.kv(`${V().kind(p.kind).name} in this slot`, pct(V().kind(p.kind).fit[i]))}
            ${V().sharing(c, id, i, p.kind) < 1 ? View.kv('Same kind on another channel', `<span class="amber">−${pct(1 - V().sharing(c, id, i, p.kind))}</span>`) : ''}
            ${View.kv('Ready in', View.hours(K.makeHours))}
          </div>
          <button class="btn ${sh ? '' : 'primary'}" data-act="make" data-dis="ts:nm">Make this show <span class="sub">${Fmt.money(cost, true)}</span></button>
          <p>${K.ratings.map(r => `${r.name}: ${pct(r.mult)} of the income, chance ${pct(r.chance)}`).join('. ')}. ${sh ? 'The old show stays on air until then.' : ''}</p>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: () => ({ 'ts:nr': !!V().renewBlocker(s, c, id, i, t()), 'ts:nm': s.cash < cost }),
      actions: {
        kind(k, el, p) { p.kind = k; return 'keep'; },
        renew() { if (V().renew(s, c, id, i, t())) UI.toast('tv', 'A new season is being made', `On air in ${View.hours(K.makeHours)}`); },
        make(a, el, p) { if (V().make(s, c, id, i, p.kind, p.name, t())) UI.toast('tv', `Making ${x().next.name}`, `On air in ${View.hours(K.makeHours)}`); },
      },
    }, { kind: V().bestKind(c, id, i), name: '' });
  }
})();
