/* =====================================================================
   screens/suppliers.js — SUPPLIERS
   ---------------------------------------------------------------------
   SupplierView.line(c)   on a customer's page: who supplies it
   SupplierView.button(c) on a supplier's page: opens the sheet where
                          you choose its customers
   The rules are in js/suppliers.js.
   ===================================================================== */

const SupplierView = (() => {
  const E = Economy, K = E.D.suppliers, S = Suppliers;
  const pct = x => `+${Math.round(x * 100)}%`;
  // ['Farm', 'Bank', 'Shop'] → "Farm, Bank and Shop"
  const and = list => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);
  const canSupply = c => and(K.supplies[c.type].map(id => E.type(id).name));

  function line(c) {
    const s = UI.state(), from = S.supplierOf(s, c);
    return from ? `<div class="perk on" style="text-align:left">${Icon('link', 16)}<span>Supplied by <b>${from.name}</b>: ${pct(S.bonus(from, c, UI.now()))} income</span></div>` : '';
  }

  function button(c) {
    if (!S.isSupplier(c)) return '';
    const mine = S.customersOf(UI.state(), c);
    return `<button class="item mgr" data-act="supply" data-arg="${c.uid}">
      <div class="badge-ic" style="--c:var(--${mine.length ? 'green' : 'accent'})">${Icon('link', 20)}</div>
      <div class="grow"><div class="name">${mine.length ? `Supplies ${and(mine.map(x => x.name))}` : 'Supply another company'}</div>
        <div class="sub">${mine.length ? `${mine.length} of ${S.most(UI.state())} customers` : `It then earns up to ${pct(K.bigPct)}. Free`}</div></div>
      ${Icon('chevron-right', 18)}</button>`;
  }

  // One company the supplier could supply.
  function row(s, from, to, t) {
    const now = S.supplierOf(s, to), mine = now === from, wait = S.lockedUntil(s, to, t), why = S.blocker(s, from, to, t);
    const sub = mine ? `${pct(S.bonus(from, to, t))} income` : now ? `Supplied by ${now.name}` : `Would earn ${pct(S.bonus(from, to, t))}`;
    const label = mine ? 'Stop' : now ? 'Take over' : 'Supply';
    const off = wait || (!mine && why);
    return `<div class="item">${View.logo(to)}
      <div class="grow"><div class="name">${to.name}</div>
        <div class="sub"><span class="${mine ? 'green' : ''}">${sub}</span>${wait ? `<span>can change in <span data-live="su:${to.uid}">${Fmt.time((wait - t) / 1000)}</span></span>` : ''}</div></div>
      <button class="btn small ${!off && !mine ? 'primary' : ''}" data-act="${mine ? 'stop' : 'go'}" data-arg="${to.uid}" ${off ? 'disabled' : ''}>${!mine && !wait && why === 'full' ? 'Full' : label}</button></div>`;
  }

  function open(uid) {
    const from = () => E.byUid(UI.state(), Number(uid));
    if (!from()) return;
    UI.sheet({
      render(p, s, t) {
        const c = from(), list = S.options(s, c);
        return `<div class="center">${View.logo(c, 28, 'lg')}
            <h2>Supply your companies</h2><p>${S.customersOf(s, c).length} of ${S.most(s)} customers</p></div>
          ${list.length ? `<div class="list" style="background:var(--surface-2)">${list.map(x => row(s, c, x, t)).join('')}</div>`
            : '<div class="card"><p style="margin:0">You don\'t own a company it can supply yet.</p></div>'}
          <p class="hint">Can supply: ${canSupply(c)}. A customer earns ${pct(K.pct)}, or ${pct(K.bigPct)} when its supplier earns at least a tenth of what it does. A link stays for at least a day, and ends if either company is closed or merged.</p>
          <button class="btn" data-act="close-sheet">Done</button>`;
      },
      live(p, s, t) {
        const out = {};
        for (const x of S.options(s, from())) out['su:' + x.uid] = Fmt.time(Math.max(0, S.lockedUntil(s, x, t) - t) / 1000);
        return out;
      },
      actions: {
        go(id) {
          const s = UI.state(), to = E.byUid(s, Number(id));
          if (S.link(s, from(), to, UI.now())) UI.toast('link', `${from().name} supplies ${to.name}`, `${pct(S.bonus(from(), to, UI.now()))} income`);
          return 'keep';
        },
        stop(id) { S.unlink(UI.state(), E.byUid(UI.state(), Number(id)), UI.now()); return 'keep'; },
      },
    }, {});
  }

  return { line, button, open };
})();
