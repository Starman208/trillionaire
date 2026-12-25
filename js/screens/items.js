/* =====================================================================
   screens/items.js — THE ITEMS TAB
   ---------------------------------------------------------------------
   items     the tab's home: what your things are worth, the places
             where they live (Garage, Hangar, Harbour, Residences, My
             collection, Watch box) and the shops
   shop      one shop, with filter buttons (groups; cars by brand
             too). Tap a model to open the configurator sheet.
   owned     your things of one kind, sorted; tap one to see it or sell
   The rules (prices, buying, selling) are in js/items.js.
   ===================================================================== */

(() => {
  const E = Economy, I = E.D.items;

  // Cheapest model of a list ("Price from …").
  const from = list => Math.min(...list.map(m => m.price));
  // A row of filter buttons; act = the action that remembers the choice.
  const row = (act, names, on) => `<div class="seg">${names.map(n => `<button class="${n === on ? 'on' : ''}" data-act="${act}" data-arg="${n}">${n}</button>`).join('')}</div>`;
  // The big photo. Paintings, watches and tall photos are shown whole, not cropped.
  const wide = (c, m) => Media.photo(m.wiki, c.icon, 'wide' + (c.unique || c.whole || m.whole ? ' art' : ''));

  /* ---------- Items tab home ---------- */
  UI.screen('items', {
    title: 'Items',
    big: true,
    render(p, s) {
      const total = Items.value(s), count = Items.owned(s).length;
      const place = c => {
        const n = Items.owned(s, c.id).length;
        return `<button class="tile" data-act="open" data-to="owned" data-cat="${c.id}">
          <div class="badge-ic" style="--c:${c.color}">${Icon(c.icon)}</div>
          <div><div class="name">${c.place}</div>
          <div class="sub">${c.unique ? `${n}/${c.list.length}` : Fmt.count(n)} · ${Fmt.money(Items.value(s, c.id), true)}</div></div></button>`;
      };
      const shop = c => `<button class="item" data-act="open" data-to="shop" data-cat="${c.id}">
          ${Media.photo(c.list[c.unique ? 0 : c.list.length - 1].wiki, c.icon, 'thumb')}
          <div class="grow"><div class="name">${c.shop}</div><div class="sub">${c.list.length} ${c.word || 'models'} · from ${Fmt.money(Items.basePrice(s, { price: from(c.list) }), true)}</div></div>
          ${Icon('chevron-right', 18)}</button>`;
      return `<div class="card">
          <div class="big-money">${Fmt.money(total)}</div>
          <div class="big-label">${count} item${count === 1 ? '' : 's'} · counts toward your fortune</div>
        </div>
        <p class="hint">Luxury things earn nothing: they're for showing off. They add to your fortune at the price you paid; selling one gives back ${Math.round(I.sellBack * 100)}%.</p>
        ${View.section('Yours')}
        <div class="tiles">${I.cats.map(place).join('')}</div>
        ${View.section('Shops')}
        <div class="list">${I.cats.map(shop).join('')}</div>`;
    },
  });

  /* ---------- A shop ---------- */
  UI.screen('shop', {
    valid: p => !!Items.cat(p.cat),
    title: p => Items.cat(p.cat).shop,
    render(p, s) {
      const c = Items.cat(p.cat);
      p.group = p.group || 'All';
      let list = Items.group(c.id, p.group).sort((a, b) => a.price - b.price);
      let filter = row('group', ['All', ...c.groups.map(g => g.name)], p.group);
      if (c.id === 'car') {
        // A second row for the brand: only brands that are in the chosen group.
        const brands = [...new Set(list.map(m => m.brand))].sort();
        p.brand = p.brand || 'All brands';
        filter += row('brand', ['All brands', ...brands], p.brand);
        if (p.brand !== 'All brands') list = list.filter(m => m.brand === p.brand);
      }
      if (c.unique) {
        p.show = p.show || 'market';
        filter = `<div class="seg"><button class="${p.show === 'market' ? 'on' : ''}" data-act="show" data-arg="market">Market</button>
          <button class="${p.show === 'mine' ? 'on' : ''}" data-act="show" data-arg="mine">My collection (${Items.owned(s, c.id).length})</button></div>${filter}`;
        list = list.filter(m => Items.ownsUnique(s, c.id, m.id) === (p.show === 'mine'));
      }
      const card = m => {
        const mine = Items.taken(s, c.id, m.id), opts = c.options.length;
        return `<div class="card vehicle">
          ${wide(c, m)}
          <div class="name" style="font-weight:600;font-size:17px">${m.name}</div>
          <div class="sub muted">${opts ? `${m.once ? 'One of a kind · price' : 'Price'} from ${Fmt.money(Items.basePrice(s, m))}` : m.by}</div>
          ${opts ? '' : View.kv('Price', Fmt.money(Items.basePrice(s, m)))}
          ${mine ? `<button class="btn" style="margin-top:8px" data-act="open" data-to="owned" data-cat="${c.id}">${Icon('check', 18)} ${c.unique ? 'In your collection' : `Yours: see your ${c.place.toLowerCase()}`}</button>`
            : `<button class="btn primary" style="margin-top:8px" data-act="cfg" data-arg="${m.id}" ${!opts && s.cash < Items.basePrice(s, m) ? 'disabled' : ''}>
                ${opts ? 'Configure' : `Buy for ${Fmt.money(Items.basePrice(s, m), true)}`}</button>`}
        </div>`;
      };
      return `${filter}${list.length ? list.map(card).join('')
        : `<div class="card empty">${Icon(c.icon, 34)}<div>${c.unique && p.show === 'mine' ? 'No paintings here yet. Buy one at the market.' : 'Everything here is sold.'}</div></div>`}`;
    },
    actions: {
      group: (g, el, p) => { p.group = g; p.brand = ''; },
      brand: (b, el, p) => { p.brand = b; },
      show: (v, el, p) => { p.show = v; },
      cfg: (id, el, p) => openConfigurator(p.cat, id),
    },
  });

  /* ---------- Configurator sheet (also "buy this painting?") ---------- */
  function openConfigurator(catId, id) {
    const c = Items.cat(catId), m = Items.model(catId, id);
    UI.sheet({
      render(p, s) {
        const price = Items.price(catId, id, p, s);
        const opts = c.options.map(o => `<div style="font-size:13px;color:var(--muted);margin:6px 2px 0">${o.name}</div>
          <div class="seg">${o.choices.map(([name, pct], i) => `<button class="${(p[o.key] || 0) === i ? 'on' : ''}" data-act="opt" data-arg="${o.key}:${i}">${name}${pct ? ` +${Math.round(pct * 100)}%` : ''}</button>`).join('')}</div>`).join('');
        return `${wide(c, m)}
          <h2 style="margin:0 0 2px">${m.name}</h2>
          <p class="muted" style="margin:0 0 10px">${m.by || m.brand || (m.once ? 'One of a kind' : c.name)}</p>
          ${opts}
          <div class="card tight">
            ${View.kv('Base price', Fmt.money(Items.basePrice(s, m)))}
            ${c.options.map(o => (p[o.key] ? View.kv(`${o.name}: ${o.choices[p[o.key]][0]}`, '+' + Fmt.money(Items.basePrice(s, m) * o.choices[p[o.key]][1])) : '')).join('')}
            ${View.kv('<b>Total</b>', `<b>${Fmt.money(price)}</b>`)}
          </div>
          <button class="btn primary" data-act="buy" ${Items.canBuy(s, catId, id, p) ? '' : 'disabled'}>Buy for ${Fmt.money(price, true)}</button>
          ${s.cash < price ? `<p class="hint" style="text-align:center">You need ${Fmt.money(price - s.cash, true)} more.</p>` : ''}
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        opt(arg, el, p) { const [k, i] = arg.split(':'); p[k] = Number(i); return 'keep'; },
        buy(a, el, p) {
          const x = Items.buy(UI.state(), catId, id, p, UI.now());
          if (!x) { UI.toast('alert', 'Not enough cash', '', true); return 'keep'; }
          UI.toast(c.icon, `${m.name} is yours`, `Added to ${c.place}`);
        },
      },
    }, {});
  }

  /* ---------- Your things of one kind ---------- */
  UI.screen('owned', {
    valid: p => !!Items.cat(p.cat),
    title: p => Items.cat(p.cat).place,
    render(p, s) {
      const c = Items.cat(p.cat);
      p.sort = p.sort || 'dear';
      const sorts = { dear: (a, b) => b.price - a.price, cheap: (a, b) => a.price - b.price, new: (a, b) => b.at - a.at };
      const list = Items.owned(s, c.id).sort(sorts[p.sort]);
      if (!list.length) {
        return `<div class="card empty">${Icon(c.icon, 36)}<div>Nothing here yet.</div></div>
          <button class="btn primary" data-act="open" data-to="shop" data-cat="${c.id}">Go to the ${c.shop.toLowerCase()}</button>`;
      }
      return `<div class="card">
          <div class="big-money">${Fmt.money(Items.value(s, c.id))}</div>
          <div class="big-label">${list.length} ${list.length === 1 ? 'item' : 'items'}${c.unique ? ` of ${c.list.length}` : ''}</div>
        </div>
        <div class="seg">${[['dear', 'Most expensive'], ['cheap', 'Cheapest'], ['new', 'Newest']].map(([k, n]) => `<button class="${p.sort === k ? 'on' : ''}" data-act="sort" data-arg="${k}">${n}</button>`).join('')}</div>
        <div class="list">${list.map(x => {
          const m = Items.model(x.cat, x.id);
          return `<button class="item" data-act="see" data-arg="${x.n}">
            ${Media.photo(m.wiki, c.icon, 'thumb')}
            <div class="grow"><div class="name">${m.name}</div><div class="sub">${m.by || Items.optsText(x) || 'Standard'}</div></div>
            <div class="right">${Fmt.money(x.price, true)}</div></button>`;
        }).join('')}</div>
        <button class="btn" style="margin-top:12px" data-act="open" data-to="shop" data-cat="${c.id}">${Icon('plus', 18)} ${c.shop}</button>`;
    },
    actions: {
      sort: (k, el, p) => { p.sort = k; },
      see(n) {
        const s = UI.state(), x = s.items.find(y => y.n === Number(n));
        if (!x) return;
        const c = Items.cat(x.cat), m = Items.model(x.cat, x.id);
        UI.sheet({
          render: () => `${wide(c, m)}
            <h2 style="margin:0 0 2px">${m.name}</h2>
            <p class="muted" style="margin:0 0 10px">${m.by || Items.optsText(x) || 'Standard'}</p>
            <div class="card tight">${View.kv('Paid', Fmt.money(x.price))}${View.kv('Sells for', Fmt.money(Items.sellPrice(x)))}</div>
            <button class="btn danger" data-act="sell">Sell for ${Fmt.money(Items.sellPrice(x), true)}</button>
            <button class="btn" data-act="close-sheet">Keep it</button>`,
          actions: {
            sell() {
              const got = Items.sell(UI.state(), x.n, UI.now());
              if (got) UI.toast('coins', `Sold ${m.name}`, `+${Fmt.money(got)}`);
            },
          },
        });
      },
    },
  });
})();
