/* =====================================================================
   screens/business.js — THE BUSINESS TAB
   ---------------------------------------------------------------------
   business    the tab's home: total income, buttons, your companies
   start       "Choose a business" grid
   variants    pick a shop/factory size before opening
   company     a company's own screen (hands over to the screen for its
               mechanic: screens/leveled.js or screens/fleet.js)
   taxes       what you owe and when it's due
   Plus the "Business slots" sheet.
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, HOUR = E.HOUR;

  // Mechanic screens register themselves here (see screens/leveled.js).
  window.CompanyScreens = {};

  /* ---------- To-do list ----------
     What needs you now, most urgent first. js/todo.js decides what's on
     it; here each entry becomes a row you can tap. */
  const TODO_SHOWN = 5;
  const plural = (n, one, many = one + 's') => `${Fmt.count(n)} ${n === 1 ? one : many}`;

  // One entry → { icon, tone, title, sub, go } (go = the button's attributes).
  function todoText(x, s, t) {
    const c = x.uid && E.byUid(s, x.uid);
    const toCompany = `data-act="open" data-to="company" data-uid="${x.uid}"`;
    const toTaxes = 'data-act="open" data-to="taxes"';
    switch (x.kind) {
      case 'taxlate': return { icon: 'alert', tone: 'red', go: toTaxes,
        title: `${plural(x.n, 'company is', 'companies are')} not earning`, sub: 'Tax is overdue. Tap to pay.' };
      case 'strike': return { icon: 'users', tone: 'red', go: toCompany,
        title: `${c.name}: staff stopped`, sub: 'You ran out of cash for wages.' };
      case 'taxdue': return { icon: 'receipt', tone: 'amber', go: toTaxes,
        title: `Tax due in <span data-live="b:due">${Fmt.time((x.at - t) / 1000)}</span>`, sub: `${plural(x.n, 'company', 'companies')} to pay for` };
      case 'worn': return { icon: 'wrench', tone: 'amber', go: 'data-act="wornall"',
        title: `${plural(x.n, 'vehicle')} worn out`, sub: `In ${plural(x.fleets, 'fleet')}. Tap to replace.` };
      case 'cars': return { icon: 'car', tone: 'accent', go: toCompany,
        title: x.fading ? `${plural(x.fading, 'car is', 'cars are')} fading` : `${plural(x.empty, 'production line')} empty`,
        sub: `${c.name}${x.fading && x.empty ? `, and ${plural(x.empty, 'empty line')}` : ''}. Design the next one.` };
      case 'mines': return { icon: 'pickaxe', tone: 'accent', go: toCompany,
        title: `${plural(x.n, 'crew is', 'crews are')} idle`, sub: `${c.name}. ${x.sites ? 'Open a new mine.' : 'Survey for a new site.'}` };
      case 'power': return { icon: 'zap', tone: 'accent', go: toCompany,
        title: 'Demand you can\'t meet', sub: `${c.name}. Up to ${Fmt.count(x.mw)} MW short today.` };
      case 'chips': return { icon: 'chip', tone: 'accent', go: toCompany,
        title: x.empty ? `${plural(x.empty, 'chip line is', 'chip lines are')} standing still` : `${plural(x.low, 'chip line', 'chip lines')} could earn more`,
        sub: `${c.name}. ${x.empty ? 'Choose a chip.' : 'Switch to a chip with a better price.'}` };
      case 'farm': return { icon: 'sprout', tone: x.full ? 'amber' : 'accent', go: toCompany,
        title: x.full ? 'The silo is full' : x.ripe ? `${plural(x.ripe, 'field is', 'fields are')} ripe` : `${plural(x.empty, 'field')} empty`,
        sub: `${c.name}. ${x.full ? 'Sell some crops to harvest again.' : x.ripe ? 'Harvest and replant.' : 'Plant a crop.'}` };
      case 'shelf': return { icon: 'basket', tone: 'accent', go: toCompany,
        title: x.empty ? `${plural(x.empty, 'shelf spot')} empty` : 'Shoppers want something new',
        sub: `${c.name}. ${x.empty ? 'Put your brands on the shelves.' : 'Put the brands that fit at eye level.'}` };
      case 'park': return { icon: 'ferris', tone: 'accent', go: toCompany,
        title: x.empty ? 'A park without rides' : x.tired ? `${plural(x.tired, 'ride is', 'rides are')} losing novelty` : 'A better ticket price today',
        sub: `${c.name}. ${x.empty ? 'Build the first one.' : x.tired ? 'Refresh to earn the full amount.' : `${x.weekend ? 'It is the weekend' : 'It is a weekday'}: change the price.`}` };
      case 'doctors': return { icon: 'stethoscope', tone: 'accent', go: toCompany,
        title: 'Doctors in the wrong place', sub: `${c.name}. Share them out for +${Fmt.perHr(x.gain, true)}.` };
      case 'shows': return { icon: 'tv', tone: 'accent', go: toCompany,
        title: x.empty ? `${plural(x.empty, 'slot')} without a show` : x.flops ? `${plural(x.flops, 'show is a flop', 'shows are flops')}` : `${plural(x.stale, 'show is', 'shows are')} getting stale`,
        sub: `${c.name}. ${x.empty ? 'Make something to watch.' : x.flops ? 'Try something else.' : 'Order a new season or another show.'}` };
      case 'masts': return { icon: 'antenna', tone: 'accent', go: toCompany,
        title: 'Busy squares on the map', sub: `${c.name}. Send the mobile masts.` };
      case 'labs': return { icon: 'pill', tone: 'accent', go: toCompany,
        title: x.ready ? `${plural(x.ready, 'drug is', 'drugs are')} ready for the next phase` : `${plural(x.free, 'lab is', 'labs are')} free`,
        sub: `${c.name}. ${x.ready ? 'Start the next phase.' : 'Start a new drug.'}` };
      case 'charters': return { icon: 'plane', tone: 'accent', go: toCompany,
        title: 'New holidaymakers', sub: `${c.name}. Better routes for your planes earn +${Fmt.perHr(x.gain, true)}.` };
      case 'bids': return { icon: 'film', tone: 'accent', go: toCompany,
        title: 'Rights up for auction', sub: `${c.name}. You have room for more: make a bid.` };
      case 'train': return { icon: 'brain', tone: 'accent', go: toCompany,
        title: 'No model in training', sub: `${c.name}. You can afford the next one.` };
      case 'short': return { icon: 'user', tone: 'amber', go: toCompany,
        title: 'A manager is short of cash', sub: `${c.name}. The next job needs ${Fmt.money(x.need, true)}.` };
      case 'staff': return { icon: 'laptop', tone: 'accent', go: toCompany,
        title: `${plural(x.free, 'person is', 'people are')} free`,
        sub: `${c.name}. ${x.repeat ? `${plural(x.repeat, 'project')} ready to repeat.` : 'Start a project.'}` };
    }
  }
  function todoCard(p, s, t) {
    const all = Todo.list(s, t);
    if (!all.length) return '';
    const shown = p.allTodo ? all : all.slice(0, TODO_SHOWN);
    return `${View.section('To do', all.length)}
      <div class="list">${shown.map(x => {
        const r = todoText(x, s, t);
        return `<button class="item" ${r.go}><div class="badge-ic" style="--c:var(--${r.tone})">${Icon(r.icon, 20)}</div>
          <div class="grow"><div class="name">${r.title}</div><div class="sub">${r.sub}</div></div>${Icon('chevron-right', 18)}</button>`;
      }).join('')}</div>
      ${all.length > TODO_SHOWN ? `<button class="btn small" style="width:100%;margin-top:8px" data-act="alltodo">${p.allTodo ? 'Show fewer' : `Show all ${all.length}`}</button>` : ''}`;
  }

  // Replace worn-out vehicles in every fleet: costs first, then pay.
  function openReplaceAll() {
    UI.sheet({
      render(p, s, t) {
        const F = E.mechanics.fleet, plan = F.replacePlan(s, t);
        if (!plan.count) return `<div class="center"><div class="badge-ic lg">${Icon('check', 28)}</div><h2>Nothing is worn out</h2></div>
          <button class="btn primary" data-act="close-sheet">OK</button>`;
        // Add the groups up per company.
        const rows = new Map();
        for (const { c, b, price, late } of plan.jobs) {
          const r = rows.get(c) || { n: 0, cost: 0, late };
          r.n += b.n; r.cost += b.n * price;
          rows.set(c, r);
        }
        const short = plan.n < plan.count;
        return `<div class="center"><div class="badge-ic lg" style="--c:var(--amber)">${Icon('wrench', 28)}</div>
            <h2>Replace worn-out vehicles</h2><p>Each one is replaced with a new one of the same model.</p></div>
          <div class="card tight">
            ${[...rows].map(([c, r]) => View.kv(`${c.name}: ${plural(r.n, F.cfg(c).vehicleWord)}${r.late ? ' <span class="red">(tax overdue)</span>' : ''}`, Fmt.money(r.cost))).join('')}
            ${View.kv('<b>Total</b>', Fmt.money(plan.total))}
          </div>
          ${short ? `<p>${plan.n ? `You can afford ${Fmt.count(plan.n)} of ${Fmt.count(plan.count)} now. The ones that earn back their price fastest go first.` : `You have ${Fmt.money(s.cash)}, which isn't enough for any of them yet.`}</p>` : ''}
          <button class="btn primary" data-act="go" ${plan.n ? '' : 'disabled'}>Replace ${short && plan.n ? Fmt.count(plan.n) : 'all'} for ${Fmt.money(plan.n ? plan.cost : plan.total, true)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        go() {
          const done = E.mechanics.fleet.replaceEverywhere(UI.state(), UI.now());
          if (done.n) UI.toast('refresh', `${plural(done.n, 'vehicle')} replaced`, Fmt.money(done.cost, true));
          else UI.toast('alert', 'Not enough cash', '', true);
        },
      },
    });
  }

  let soonShown = 0;       // how many "tax due soon" companies are on screen
  let eventShown = '';     // which world event banner is on screen

  let officeShown = '';    // which phone calls and newspaper are on screen
  const officeKey = (s, t) => Calls.waiting(s, t).map(x => x.n).join() + ':' + Weekly.unread(s);

  // World event banner: a heads-up before it starts, then the bonus while it runs.
  function eventKey(s, t) {
    const x = Events.running(s, t)[0] || Events.upcoming(s, t)[0];
    return x ? x.id + (x.from <= t ? ':on' : ':soon') : '';
  }
  // The event's own goal, in one line (it's also on the daily goals card).
  function eventGoalLine(s, t) {
    const g = Goals.eventNow(s, t);
    if (!g) return '';
    return `<div class="muted">${g.have >= g.need ? `<span class="green">Event goal done</span>`
      : `Goal: earn ${Fmt.money(g.need, true)} from it for ${View.starCost(E.D.goals.event.stars)}`}</div>`;
  }
  function eventBanner(s, t) {
    const on = Events.running(s, t)[0], x = on || Events.upcoming(s, t)[0];
    if (!x) return '';
    const e = Events.byId(x.id);
    return `<div class="card tight" style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <span class="${on ? 'green' : 'amber'}">${Icon(e.icon, 22)}</span>
      <div class="grow"><b>${e.name}</b>
        <div class="muted">${on ? `${e.about} · ends in <span data-live="ev:left">${Fmt.time((x.to - t) / 1000)}</span>`
          : `${e.about} · starts ${Events.when(x.from, t)}`}</div>${eventGoalLine(s, t)}</div>
      <span class="pill ${on ? 'green' : 'amber'}">${on ? 'On now' : 'Soon'}</span></div>`;
  }

  /* ---------- Home of the Business tab ---------- */
  UI.screen('business', {
    title: 'Business',
    big: true,
    render(p, s, t) {
      const list = s.companies.length
        ? `<div class="list">${s.companies.map(c => View.companyRow(c, t)).join('')}</div>`
        : `<div class="card empty">${Icon('briefcase', 36)}<div>No companies yet.<br>Start with a shop: you have ${Fmt.money(s.cash)}.</div></div>`;
      soonShown = Todo.dueSoon(s, t).length;
      eventShown = eventKey(s, t);
      remindShown = Save.remind(s, t);
      officeShown = officeKey(s, t);
      const above = CallsView.cards(s, t) + (Weekly.unread(s) ? WeeklyView.card(s) : '') + eventBanner(s, t) + todoCard(p, s, t) + BackupView.card(s, t) + GoalsView.card(s, t, true);
      return `${above}
        <div class="card"${above ? ' style="margin-top:14px"' : ''}>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="grow"><div class="big-money green" data-live="h:income">${Fmt.money(E.totalIncomePerHr(s, t))}</div>
              <div class="big-label">Total income per hour</div></div>
            ${s.companies.length ? `<button class="btn small" data-act="boostall">${Icon('zap', 16)} Boost</button>` : ''}
          </div>
          ${E.totalCostPerHr(s, t) ? `<div class="kv" style="padding-bottom:0"><span class="k">Wages</span><span class="v red" data-live="h:wages">−${Fmt.perHr(E.totalCostPerHr(s, t))}</span></div>` : ''}
          ${ManagerView.feesPerHr(s, t) ? `<div class="kv" style="padding-bottom:0"><span class="k">Managers</span><span class="v red" data-live="h:fees">−${Fmt.perHr(ManagerView.feesPerHr(s, t))}</span></div>` : ''}
        </div>
        <div class="btns">
          <button class="btn primary" data-act="open" data-to="start">${Icon('plus', 18)} Start a business</button>
          <button class="btn" data-act="open" data-to="mergers">${Icon('merge', 18)} Mergers</button>
        </div>
        <div class="section"><h3>My companies</h3><span class="pills">
          ${s.companies.length ? `<button class="pill blue" data-act="open" data-to="managers">${Icon('user', 12)} Managers</button>` : ''}
          <button class="pill blue" data-act="slots">${Icon('grid', 12)} ${s.companies.length}/${E.slotsTotal(s)} slots</button></span></div>
        ${list}
        ${Weekly.unread(s) ? '' : WeeklyView.card(s)}`;
    },
    live(p, s, t) {
      // A bill has just come within 12 hours: redraw the to-do list once.
      const soon = Todo.dueSoon(s, t);
      if (soon.length !== soonShown) { soonShown = soon.length; setTimeout(() => UI.render()); }
      // A world event has been announced, started or ended: redraw once.
      if (eventKey(s, t) !== eventShown) { eventShown = eventKey(s, t); setTimeout(() => UI.render()); }
      // The weekly backup reminder is due: redraw once.
      if (Save.remind(s, t) !== remindShown) { remindShown = !remindShown; setTimeout(() => UI.render()); }
      // Someone rang, hung up, or the Sunday paper is here: redraw once.
      if (officeKey(s, t) !== officeShown) { officeShown = officeKey(s, t); setTimeout(() => UI.render()); }
      const ev = Events.running(s, t)[0];
      const out = { 'h:income': Fmt.money(E.totalIncomePerHr(s, t)), 'h:wages': '−' + Fmt.perHr(E.totalCostPerHr(s, t)), 'h:fees': '−' + Fmt.perHr(ManagerView.feesPerHr(s, t)), 'b:due': Fmt.time((Math.min(...soon.map(E.taxDueAt)) - t) / 1000) };
      if (ev) out['ev:left'] = Fmt.time((ev.to - t) / 1000);
      GoalsView.live(s, t, out);
      CallsView.live(s, t, out);
      return View.companyRowLive(s, t, out);
    },
    actions: {
      call: n => CallsView.open(Number(n)),
      goalswap: i => GoalsView.openSwap(i),
      slots: () => openSlots(),
      boostall: () => View.openBoost(0),       // +10% / +25% for every company
      wornall: () => openReplaceAll(),
      alltodo(a, el, p) { p.allTodo = !p.allTodo; },
      savefile() { BackupView.saveFile(); },   // the weekly backup reminder
      backuplater() { Save.later(); },
    },
  });

  /* ---------- Business slots sheet ---------- */
  function openSlots() {
    UI.sheet({
      render(p, s) {
        const total = E.slotsTotal(s), price = E.nextSlotPrice(s);
        const upcoming = D.slotPrices.slice(s.slotsBought, s.slotsBought + 4)
          .map((pr, i) => View.kv(`Slot ${total + i + 1}`, Fmt.money(pr))).join('');
        return `<div class="center"><div class="badge-ic lg">${Icon('grid', 28)}</div>
            <h2>Business slots</h2>
            <p>Every company takes one slot. You're using ${s.companies.length} of ${total}.</p></div>
          ${price === null ? '<p class="center">You own every slot there is.</p>' : `
          <div class="card tight">${upcoming}</div>
          <button class="btn primary" data-act="buy" data-dis="sl:no">Buy slot ${total + 1} · ${Fmt.money(price)}</button>`}
          <button class="btn" data-act="close-sheet">Done</button>`;
      },
      live: (p, s) => ({ 'sl:no': E.nextSlotPrice(s) === null || s.cash < E.nextSlotPrice(s) }),
      actions: {
        buy: () => {
          const s = UI.state();
          if (E.buySlot(s)) UI.toast('grid', 'New slot unlocked', `You can now own ${E.slotsTotal(s)} companies`);
          return 'keep';
        },
      },
    });
  }
  window.openSlots = openSlots;

  /* ---------- Choose a business ---------- */
  UI.screen('start', {
    title: 'Start a business',
    render(p, s) {
      const tiles = D.businessTypes.filter(ty => !ty.merger).map(ty => {
        const soon = ty.mechanic === 'soon';
        return `<button class="tile" data-act="pick" data-arg="${ty.id}" ${soon ? 'disabled' : ''}>
          ${View.typeIcon(ty.id)}
          <div><div class="name">${ty.name}</div>
          <div class="sub">${soon ? 'Coming soon' : 'From ' + Fmt.money(ty.from)}</div></div>
        </button>`;
      }).join('');
      return `<p class="hint">You have ${E.slotsFree(s)} free slot${E.slotsFree(s) === 1 ? '' : 's'}. You can own the same kind of business more than once.</p>
        <div class="tiles">${tiles}</div>`;
    },
    actions: {
      pick(typeId) {
        const s = UI.state(), ty = E.type(typeId);
        if (E.slotsFree(s) <= 0) return noSlot();
        if (D.leveled[typeId]) return UI.open('variants', { type: typeId });
        openConfirmStart(typeId, null);
      },
    },
  });

  function noSlot() {
    const s = UI.state();
    UI.confirm({
      icon: 'grid', title: 'No free slot',
      body: `All ${E.slotsTotal(s)} company slots are in use. Buy another slot to open a new company.`,
      ok: 'See slots', onOk: () => setTimeout(openSlots),
    });
  }

  /* ---------- Pick a size (Shop / Factory) ---------- */
  UI.screen('variants', {
    title: p => 'Choose a ' + E.type(p.type).name.toLowerCase(),
    render(p, s) {
      const L = E.mechanics.leveled;
      const cards = D.leveled[p.type].variants.map(v => `
        <div class="card">
          <div class="item" style="padding:0 0 10px">${View.typeIcon(p.type)}
            <div class="grow"><div class="name">${v.name}</div>
            <div class="sub">${v.maxLevel} ${D.leveled[p.type].stageWord.toLowerCase()}s</div></div></div>
          ${View.kv('Income at start', `<span class="green">${Fmt.perHr(v.income1)}</span>`)}
          ${View.kv('Income at max', `<span class="green">${Fmt.perHr(v.incomeMax)}</span>`)}
          ${View.kv('Pays for itself in', Fmt.time(v.price / v.income1 * 3600))}
          <button class="btn primary" data-act="buy" data-arg="${v.id}" data-dis="v:${v.id}">Open for ${Fmt.money(v.price)}</button>
        </div>`).join('');
      return cards;
    },
    live(p, s) {
      const out = {};
      D.leveled[p.type].variants.forEach(v => { out['v:' + v.id] = E.canStart(s, p.type, v.id) !== 'ok'; });
      return out;
    },
    actions: { buy: (variantId, el, p) => startNow(p.type, variantId) },
  });

  // What each kind of business says before you open it.
  function intro(typeId) {
    const f = D.fleet[typeId];
    if (f) return {
      text: `Comes with ${f.startCapacity} parking places. Buy ${f.vehicleWord}s to start earning; each one wears out after a while and must be replaced.`,
      rows: View.kv('Places to start', f.startCapacity) + View.kv(`Cheapest ${f.vehicleWord}`, Fmt.money(Math.min(...f.models.map(m => m.price)))),
    };
    if (typeId === 'construction') {
      const h = D.construction.buildings[0];
      return {
        text: 'Buy materials and hire builders, put up buildings, then sell them. Any number can go up at once; bigger buildings unlock as you finish smaller ones.',
        rows: View.kv('First building', `${h.name}, ${h.hours}h`) + View.kv('Sells for', Fmt.money(h.sale)),
      };
    }
    if (typeId === 'dealership') {
      const k = D.dealership;
      return {
        text: 'Buy used cars, inspect their parts, repair what pays off, and sell them from your showroom. Asking prices are based on the worst case, so a car is never worth less than you paid.',
        rows: View.kv('Service bay / showroom', `${k.bay.start} / ${k.showroom.start} cars`) + View.kv('A listed car sells in', `${k.sellMinutes} min`),
      };
    }
    if (typeId === 'it') {
      const k = D.it;
      return {
        text: 'Hire developers, designers, testers and team leads, then put teams on projects that pay when they are done. Wages are paid every hour, busy or not: keep your team working.',
        rows: View.kv('Desks to start', k.seatsStart) + View.kv('First project pays', Fmt.money(k.projects[0].pay)),
      };
    }
    if (typeId === 'bank') {
      const k = D.bank;
      return {
        text: 'Savers fill your vault; you earn on the gap between your loan rate and deposit rate. A wider gap earns more but fills the vault slower.',
        rows: View.kv('Vault at level 1', Fmt.money(k.vault1)) + View.kv('Levels', k.levels),
      };
    }
    if (typeId === 'oil') {
      const k = D.oil;
      return {
        text: 'Drill oil and gas wells, then sign supply contracts one after another. Each contract needs a minimum daily production and, once concluded, pays every hour for good.',
        rows: View.kv('Comes with', '1 gas well') + View.kv('First contract pays', Fmt.perHr(k.contracts.pay1)),
      };
    }
    if (typeId === 'farm') {
      const k = D.farm;
      return {
        text: 'Plant crops in your fields: quick lettuce or slow, valuable grapes. Ripe crops wait for you. Store the harvest in the silo and sell when the price is good. Also an ingredient for the Food giant.',
        rows: View.kv('Comes with', `${k.startFields} fields, a ${k.silo[0]} t silo`) + View.kv('Crops grow in', `${k.crops[0].hours}h to ${k.crops[k.crops.length - 1].hours}h`),
      };
    }
    if (typeId === 'themepark') {
      const k = D.themepark;
      return {
        text: 'Build rides on your land and set the ticket price. Rides earn the most when they are new, so refresh them when visitors get bored. You buy the rides yourself. Also an ingredient for the Resort group.',
        rows: View.kv('Comes with', `${k.startPlots} plots of land`) + View.kv('Cheapest ride', `${k.rides[0].name}, ${Fmt.money(k.rides[0].price, true)}`),
      };
    }
    if (typeId === 'hospital') {
      const k = D.hospital;
      return {
        text: 'Open departments and share your doctors out between them. Patients change every few hours and with the seasons: flu in winter, injuries in summer.',
        rows: View.kv('Comes with', `${k.depts.filter(d => !d.price).length} departments, ${k.startDoctors} doctors`) + View.kv('A busy doctor earns', `${Fmt.perHr(k.depts[0].rate, true)} or more`),
      };
    }
    if (typeId === 'tvnet') {
      const k = D.tvnet;
      return {
        text: 'Put shows on in the morning, evening and night. You only find out if a show is a hit once it airs. Renew the good ones before they go stale and replace the flops.',
        rows: View.kv('Comes with', `1 channel, ${k.startShows.length} shows`) + View.kv('Earns to start', Fmt.perHr(k.channels[0].income, true)),
      };
    }
    if (typeId === 'telecom') {
      const k = D.telecom;
      return {
        text: 'Cover your own map with towers. Newer signals pay more but reach less far. Send mobile masts to busy squares for extra income.',
        rows: View.kv('Comes with', `${k.start.towers} 4G towers`) + View.kv('People reached to start', `about ${Math.round(k.start.share * 100)}%`),
      };
    }
    if (typeId === 'mining') {
      const k = D.mining;
      return {
        text: 'Survey for minerals, choose the best site and send a crew. Every mine runs dry after a few days, so keep finding new ones. Also an ingredient for the Car maker.',
        rows: View.kv('Comes with', `${k.startCrews} crews, 1 open iron mine`) + View.kv('Best mineral earns about', Fmt.perHr(k.minerals[k.minerals.length - 1].perHr)),
      };
    }
    if (typeId === 'power') {
      const k = D.power;
      return {
        text: 'Meet demand that changes every hour, on your own clock. Mix steady nuclear, daytime solar, changing wind, and gas for the evening peak. Also an ingredient for the AI lab.',
        rows: View.kv('Comes with', `${Fmt.count(k.startPlants.gas)} MW of gas plants`) + View.kv('Grid to start', `${Fmt.count(k.grid[0])} MW`),
      };
    }
    if (typeId === 'chips') {
      const k = D.chips;
      return {
        text: 'Choose what each production line makes. Chip prices move every few days, but a line that switches has to learn again. Research smaller chips to earn more. Also an ingredient for the AI lab.',
        rows: View.kv('Comes with', `${k.startLines.length} production lines`) + View.kv('Research steps', k.steps.length - 1),
      };
    }
    if (typeId === 'airline') {
      const k = D.airline;
      return {
        text: 'Buy a licence for a region, buy planes and launch flights between real airports. Each flight earns every hour once launched. Service the fleet every 48 hours or flights stop earning.',
        rows: View.kv('Comes with', '1 small plane') + View.kv('Cheapest licence', Fmt.money(Math.min(...k.regions.map(r => r.licence)))),
      };
    }
    return { text: '', rows: '' };
  }

  function openConfirmStart(typeId, variantId) {
    const ty = E.type(typeId), price = E.startPrice(typeId, variantId), info = intro(typeId);
    UI.sheet({
      render: () => `<div class="center">${View.typeIcon(typeId, 28, 'lg')}
          <h2>${ty.name}</h2><p>${info.text}</p></div>
        <div class="card tight">${View.kv('Price', Fmt.money(price))}${info.rows}</div>
        <button class="btn primary" data-act="go" data-dis="st:no">Open for ${Fmt.money(price)}</button>
        <button class="btn" data-act="close-sheet">Cancel</button>`,
      live: (p, s) => ({ 'st:no': E.canStart(s, typeId, variantId) !== 'ok' }),
      actions: { go: () => startNow(typeId, variantId) },
    });
  }

  function startNow(typeId, variantId) {
    const s = UI.state();
    const why = E.canStart(s, typeId, variantId);
    if (why === 'no-slot') return noSlot();
    const c = E.startCompany(s, typeId, variantId, UI.now());
    if (!c) return UI.toast('alert', 'Not enough cash', '', true);
    UI.toast(E.type(typeId).icon, `${c.name} is open`, 'Welcome to the family');
    // Go straight to the new company's screen.
    UI.openIn('business', 'company', { uid: c.uid });
  }

  /* ---------- A company's own screen ---------- */
  UI.screen('company', {
    valid: (p, s) => !!E.byUid(s, p.uid),
    title: (p, s) => E.byUid(s, p.uid).name,
    render(p, s, t) {
      const c = E.byUid(s, p.uid);
      return CompanyScreens[E.type(c.type).mechanic].render(c, s, t, p);
    },
    live(p, s, t) {
      const c = E.byUid(s, p.uid);
      if (!c) return {};
      return Object.assign({ 'c:income': Fmt.perHr(E.incomePerHr(c, t, s)), 'pb:e': Fmt.money(c.earned), 'pb:p': Fmt.pct(E.paidBack(c)) },
        CompanyScreens[E.type(c.type).mechanic].live(c, s, t, p));
    },
    // A tap is handed to the actions of this company's own mechanic,
    // which receive the company itself as the first argument.
    get actions() {
      const s = UI.state(), all = {};
      for (const m of Object.values(CompanyScreens)) {
        for (const k of Object.keys(m.actions || {})) {
          all[k] = (arg, el, p) => {
            const c = E.byUid(s, p.uid);
            const fn = c && CompanyScreens[E.type(c.type).mechanic].actions[k];
            return fn ? fn(c, arg, el, p) : undefined;
          };
        }
      }
      all['look-co'] = arg => NamesView.open(Number(arg));
      all['close-co'] = arg => View.askClose(Number(arg));
      all['pay-tax-here'] = arg => View.payTaxHere(Number(arg));
      all.manager = arg => ManagerView.open(Number(arg));
      all['boost-co'] = arg => View.openBoost(Number(arg));
      all['rush-co'] = arg => View.openRush(Number(arg));
      return all;
    },
  });

  /* ---------- Taxes ---------- */
  UI.screen('taxes', {
    title: 'Taxes',
    render(p, s, t) {
      const owing = s.companies.filter(c => c.taxDebt > 0).sort((a, b) => E.taxDueAt(a) - E.taxDueAt(b));
      const rows = owing.map(c => {
        const frozen = E.isFrozen(c, t);
        return `<div class="card tight">
          <div class="item" style="padding:0 0 8px">${View.logo(c)}<div class="grow"><div class="name">${c.name}</div>
            <div class="sub">${frozen ? '<span class="pill red">Not earning</span>' : `Rate ${Fmt.pct(E.taxRate(E.incomePerHr(c, t)) * E.taxPerk(s, c), E.taxPerk(s, c) < 1 ? 1 : 0)}`}</div></div></div>
          ${View.kv('To pay', Fmt.money(c.taxDebt), 'tx:' + c.uid)}
          ${View.kv('Payment term', frozen ? '<span class="red">Overdue</span>' : Fmt.time((E.taxDueAt(c) - t) / 1000), frozen ? null : 'td:' + c.uid)}
          <button class="btn small" style="margin-top:6px;width:100%" data-act="pay" data-arg="${c.uid}">Pay ${c.name}</button>
        </div>`;
      }).join('');
      const due = E.closestTaxDue(s);
      return `<div class="card">
          <div class="big-money" data-live="t:debt">${Fmt.money(E.totalTaxDebt(s))}</div>
          <div class="big-label">Tax debt</div>
          <div style="margin-top:12px">${View.kv('Closest payment', due === Infinity ? '—' : Fmt.time((due - t) / 1000), 't:due')}</div>
          <button class="btn primary" style="margin-top:8px" data-act="payall" data-dis="t:none">${Icon('receipt', 18)} Pay all taxes</button>
        </div>
        <p class="hint">Each company owes tax on what it earns. Pay at least every ${D.taxDeadlineHours} hours. If you don't, a company with unpaid tax stops earning until you pay.</p>
        ${owing.length ? View.section('Businesses') + rows : `<div class="card empty">${Icon('check', 32)}<div>All paid up.</div></div>`}
        ${View.section('Tax rates')}
        <div class="card tight">${D.taxRates.map((b, i) => View.kv(
          i === 0 ? `Up to ${Fmt.money(b.upToPerHour, true)}/hr` : b.upToPerHour === Infinity ? `Over ${Fmt.money(D.taxRates[i - 1].upToPerHour, true)}/hr` : `Up to ${Fmt.money(b.upToPerHour, true)}/hr`,
          Fmt.pct(b.rate))).join('')}</div>
        <p class="hint">The rate depends on each company's own hourly income.${E.taxPerk(s) < 1 ? ` Your ${[s.perks.holding ? 'Holding company perk' : '', HQ.level(s, 'legal') ? 'Legal department' : ''].filter(Boolean).join(' and ')} then ${s.perks.holding && HQ.level(s, 'legal') ? 'take' : 'takes'} ${Math.round((1 - E.taxPerk(s)) * 100)}% off every bill.` : ''}</p>`;
    },
    live(p, s, t) {
      const out = { 't:debt': Fmt.money(E.totalTaxDebt(s)), 't:none': E.totalTaxDebt(s) <= 0 };
      const due = E.closestTaxDue(s);
      out['t:due'] = due === Infinity ? '—' : due <= t ? 'Overdue' : Fmt.time((due - t) / 1000);
      for (const c of s.companies) {
        out['tx:' + c.uid] = Fmt.money(c.taxDebt);
        out['td:' + c.uid] = Fmt.time((E.taxDueAt(c) - t) / 1000);
      }
      return out;
    },
    actions: {
      pay: uid => View.payTaxHere(Number(uid)),
      payall() {
        const s = UI.state(), owed = s.companies.filter(c => c.taxDebt > 0).length;
        const paid = E.payAllTaxes(s, UI.now());
        if (paid === owed) UI.toast('receipt', 'All taxes paid', 'The 72-hour clock starts again');
        else if (paid) UI.toast('receipt', `Paid ${paid} of ${owed}`, 'Not enough cash for the rest', true);
        else UI.toast('alert', 'Not enough cash', '', true);
      },
    },
  });
})();
