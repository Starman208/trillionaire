/* =====================================================================
   screens/shares.js — SHARE MARKET, YOUR SHARES, ONE COMPANY
   ---------------------------------------------------------------------
   shares     every company: price now, how it moved in a day, and
              whether that's cheap or expensive for it
   myshares   the shares you own and how they're doing
   share      one company: price chart, dividends, buy and sell
   The way in is the Investing tab (screens/realestate.js). The rules are
   in js/shares.js; the chart is Chart in screens/story.js.
   ===================================================================== */

(() => {
  const E = Economy, D = E.D.shares, SH = Shares, DAY = 24 * E.HOUR;

  const price = (s, id, t) => Chart.cash(SH.price(s, id, t), true);
  // "+3.2%" since this time yesterday
  const change = (s, id, t) => SH.price(s, id, t) / SH.price(s, id, t - DAY) - 1;
  const pct = x => (x < 0 ? '−' : '+') + Math.abs(x * 100).toFixed(1) + '%';
  const signed = x => (x < 0 ? '−' : '+') + Fmt.money(Math.abs(x));
  const tone = x => (x < 0 ? 'red' : 'green');

  const LABELS = { cheap: ['Cheap', 'green'], fair: ['Fair', ''], dear: ['Expensive', 'amber'] };
  const tag = (s, id, t) => { const [name, cls] = LABELS[SH.label(s, id, t)]; return `<span class="pill ${cls}">${name}</span>`; };
  const icon = (c, cls = '') => `<div class="badge-ic ${cls}" style="--c:${c.color}">${Icon(c.icon, cls ? 28 : 22)}</div>`;

  /* ---------- The market ---------- */
  UI.screen('shares', {
    title: 'Share market',
    render(p, s, t) {
      p.f = p.f || 'all';
      const chips = [['all', 'All'], ['cheap', 'Cheap now'], ...Object.entries(D.kinds).map(([id, k]) => [id, k.name])];
      const list = SH.list.filter(c => p.f === 'all' || c.kind === p.f || (p.f === 'cheap' && SH.label(s, c.id, t) === 'cheap'));
      const k = D.kinds[p.f];
      return `<div class="seg">${chips.map(([id, n]) => `<button class="${p.f === id ? 'on' : ''}" data-act="filter" data-arg="${id}">${n}</button>`).join('')}</div>
        ${k ? `<p class="hint">Prices go up to ${k.swing * 100}% above or below normal. Dividends pay back in about ${k.payback} hours.</p>` : ''}
        ${list.length ? `<div class="list">${list.map(c => {
          const d = change(s, c.id, t);
          return `<button class="item" data-act="open" data-to="share" data-id="${c.id}">${icon(c)}
            <div class="grow"><div class="name">${c.name}${SH.own(s, c.id) ? `<span class="green own" aria-label="Owned">${Icon('check', 14)}</span>` : ''}</div><div class="sub"><span>${c.about}</span>${tag(s, c.id, t)}</div></div>
            <div class="right"><span data-live="sp:${c.id}">${price(s, c.id, t)}</span>
              <div class="sub"><span class="${tone(d)}">${pct(d)}</span></div></div></button>`;
        }).join('')}</div>` : `<div class="card empty">${Icon('bar-chart', 34)}<div>Nothing is cheap right now. Prices change over a few days.</div></div>`}
        <p class="hint">The percentage is the change in 24 hours. A green tick means you own some. Cheap and Expensive compare today's price with what's normal for that company. All companies are made up.</p>`;
    },
    live(p, s, t) {
      const out = {};
      for (const c of SH.list) out['sp:' + c.id] = price(s, c.id, t);
      return out;
    },
    actions: { filter: (id, el, p) => { p.f = id; } },
  });

  /* ---------- Your shares ---------- */
  // What your shares of one company have made so far if sold now.
  const standing = (s, id, t) => SH.profit(s, id, SH.own(s, id).n, t);

  UI.screen('myshares', {
    title: 'My shares',
    render(p, s, t) {
      const mine = SH.held(s).sort((a, b) => SH.own(s, b).n * SH.price(s, b, t) - SH.own(s, a).n * SH.price(s, a, t));
      if (!mine.length) {
        return `<div class="card empty">${Icon('bar-chart', 36)}<div>You don't own any shares yet.</div></div>
          <button class="btn primary" data-act="open" data-to="shares">Go to the share market</button>`;
      }
      const all = mine.reduce((a, id) => a + standing(s, id, t), 0);
      return `<div class="card">
          <div class="big-money" data-live="sh:total">${Fmt.money(SH.value(s, t))}</div>
          <div class="big-label">Worth today</div>
          <div style="margin-top:8px">
            ${View.kv('Dividends', `<span class="green">${Fmt.perHr(SH.income(s))}</span>`)}
            ${View.kv('If you sold everything now', `<span class="${tone(all)}" data-live="sh:all">${signed(all)}</span>`)}
            ${View.kv('Dividends collected so far', Fmt.money(s.dividends || 0), 'sh:div')}
          </div></div>
        <div class="list">${mine.map(id => {
          const c = SH.byId(id), x = SH.own(s, id), g = standing(s, id, t);
          return `<button class="item" data-act="open" data-to="share" data-id="${id}">${icon(c)}
            <div class="grow"><div class="name">${c.name}</div><div class="sub"><span>${Fmt.short(x.n)} shares</span>${tag(s, id, t)}</div></div>
            <div class="right"><span data-live="sv:${id}">${Fmt.money(x.n * SH.price(s, id, t), true)}</span>
              <div class="sub"><span class="${tone(g)}" data-live="sg:${id}">${signed(g)}</span></div></div></button>`;
        }).join('')}</div>
        <p class="hint">The small number is the profit or loss if you sold now, fees included. Dividends come on top of it.</p>`;
    },
    live(p, s, t) {
      const mine = SH.held(s), out = { 'sh:total': Fmt.money(SH.value(s, t)), 'sh:div': Fmt.money(s.dividends || 0) };
      let all = 0;
      for (const id of mine) {
        const g = standing(s, id, t);
        all += g;
        out['sv:' + id] = Fmt.money(SH.own(s, id).n * SH.price(s, id, t), true);
        out['sg:' + id] = signed(g);
      }
      out['sh:all'] = signed(all);
      return out;
    },
  });

  /* ---------- One company ---------- */
  UI.screen('share', {
    valid: p => !!SH.byId(p.id),
    title: p => SH.byId(p.id).name,
    render(p, s, t) {
      const c = SH.byId(p.id), k = SH.kind(c), x = SH.own(s, c.id), now = SH.price(s, c.id, t), limit = SH.maxOwn(c.id);
      const g = x ? standing(s, c.id, t) : 0;
      return `<div class="card">
          <div class="re-row"><span class="muted">${c.about}</span><span>${tag(s, c.id, t)} <span class="pill">${k.name}</span></span></div>
          <div class="big-money" style="margin-top:6px" data-live="s:price">${price(s, c.id, t)}</div>
          ${Chart.block(s, t, true, c.id)}
        </div>
        <div class="row2" style="margin-bottom:10px">
          <button class="btn primary" data-act="buy" data-dis="s:nobuy">Buy</button>
          <button class="btn" data-act="sell" ${x ? '' : 'disabled'}>Sell</button>
        </div>
        ${x ? `${View.section('Your shares')}<div class="card tight">
          ${View.kv('You own', `${Fmt.count(x.n)} of ${Fmt.count(limit)}`)}
          ${View.kv('Worth today', Fmt.money(x.n * now), 's:worth')}
          ${View.kv('Dividends', `<span class="green">${Fmt.perHr(x.n * SH.dividend(c.id))}</span>`)}
          ${View.kv('Average price paid', Chart.cash(x.paid / x.n, true))}
          ${View.kv('Profit if sold now', `<span class="${tone(g)}" data-live="s:gain">${signed(g)}</span>`)}
        </div>` : ''}
        ${View.section('About')}<div class="card tight">
          ${View.kv('Normal price', Chart.cash(c.price, true))}
          ${View.kv('Usually between', `${Chart.cash(c.price * (1 - k.swing), true)} and ${Chart.cash(c.price * (1 + k.swing), true)}`)}
          ${View.kv('Dividends pay back in', `${Math.round(now / SH.dividend(c.id))} hours at today's price`)}
          ${View.kv(`Most you can own (${D.maxStake * 100}%)`, `${Fmt.short(limit)} shares`)}
          ${View.kv('Fee to buy or sell', D.fee * 100 + '%')}
        </div>
        <p class="hint">The dividend stays the same when the price moves, so shares bought cheaply pay back sooner. A price that's low comes back within a few days.</p>`;
    },
    live(p, s, t) {
      const x = SH.own(s, p.id), out = { 's:price': price(s, p.id, t), 's:nobuy': SH.maxBuy(s, p.id, t) < 1, ...Chart.live(s, t, p.id) };
      if (x) { out['s:worth'] = Fmt.money(x.n * SH.price(s, p.id, t)); out['s:gain'] = signed(standing(s, p.id, t)); }
      return out;
    },
    actions: {
      range: id => Chart.setRange(id),
      buy: (a, el, p) => trade(p.id, true),
      sell: (a, el, p) => trade(p.id, false),
    },
  });

  /* ---------- Buy or sell: how many? ---------- */
  // The price keeps moving while the sheet is open, so every amount in it
  // is a data-live value.
  function trade(id, buying) {
    const c = SH.byId(id);
    const most = (s, t) => (buying ? SH.maxBuy(s, id, t) : (SH.own(s, id) || { n: 0 }).n);
    UI.sheet({
      render(p, s, t) {
        const max = most(s, t), top = Math.max(1, max);
        p.n = Math.max(1, Math.min(p.n, top));
        // Quick picks: a quarter, half and three quarters of the most.
        const parts = max >= 4 ? [[0.25, '25%'], [0.5, '50%'], [0.75, '75%']].map(([f, name]) => [Math.round(max * f), name]) : [];
        return `<div class="center">${icon(c, 'lg')}<h2>${buying ? 'Buy' : 'Sell'} ${c.name}</h2>
            <p><span data-live="t:price">${price(s, id, t)}</span> a share, ${SH.label(s, id, t) === 'dear' ? 'expensive' : SH.label(s, id, t)} right now</p></div>
          ${View.numPicker('n', { label: 'Shares', value: p.n, min: 1, max: top, chips: parts.map(x => x[0]), fmt: v => (parts.find(x => x[0] === v) || [0, Fmt.short(v)])[1], maxChip: true })}
          <div class="card tight">
            ${View.kv(`Fee (${D.fee * 100}%)`, '', 't:fee')}
            ${View.kv(buying ? 'You pay' : 'You get', '', 't:sum')}
            ${buying ? View.kv('Adds dividends of', '', 't:div') : View.kv('Profit', '', 't:gain')}
          </div>
          <button class="btn primary" data-act="go" data-dis="t:no">${buying ? 'Buy' : 'Sell'}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live(p, s, t) {
        const n = p.n, flat = n * SH.price(s, id, t);
        return {
          't:price': price(s, id, t), 't:fee': Fmt.money(flat * D.fee),
          't:sum': Fmt.money(buying ? SH.buyCost(s, id, n, t) : SH.sellGets(s, id, n, t)),
          't:div': Fmt.perHr(n * SH.dividend(id)),
          't:gain': buying || !SH.own(s, id) ? '' : signed(SH.profit(s, id, n, t)),
          't:no': most(s, t) < 1,
        };
      },
      actions: {
        go(a, el, p) {
          const s = UI.state(), t = UI.now();
          if (buying) {
            const n = SH.buy(s, id, p.n, t);
            if (!n) { UI.toast('alert', 'Not enough cash', '', true); return 'keep'; }
            UI.toast(c.icon, `Bought ${Fmt.count(n)} shares`, `+${Fmt.perHr(n * SH.dividend(id))} dividends`);
          } else {
            const won = SH.profit(s, id, p.n, t), got = SH.sell(s, id, p.n, t);
            UI.toast('coins', `Sold for ${Fmt.money(got)}`, `${won < 0 ? 'Loss' : 'Profit'}: ${signed(won)}`);
          }
        },
      },
    }, { n: Math.max(1, Math.round(most(UI.state(), UI.now()) / 4)) });
  }
})();
