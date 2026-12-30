/* =====================================================================
   screens/business.js — THE BUSINESS TAB
   ---------------------------------------------------------------------
   business    the tab's home: total income, buttons, your companies
   start       "Choose a business" grid
   variants    pick a shop/factory size before opening
   company     a company's own screen (hands over to the screen for its
               mechanic: screens/leveled.js or screens/fleet.js)
   taxes       what you owe and when it's due
   Plus the "Business slots" sheet. (To-dos, calls and goals: screens/today.js)
   ===================================================================== */

(() => {
  const E = Economy, D = E.D, HOUR = E.HOUR;

  // Mechanic screens register themselves here (see screens/leveled.js).
  window.CompanyScreens = {};

  /* ---------- Home of the Business tab ---------- */
  // Income for sorting: what the row shows. Companies that earn by selling
  // (their row shows sales) count with their average per hour.
  const sortIncome = (c, s, t) => (E.isFrozen(c, t) ? 0 : View.screenFor(c).rowRight ? E.usualPerHr(c, t, s) : E.incomePerHr(c, t, s));

  // Which companies get a dot. Looking takes some work: once a second is enough.
  let dots = new Set(), lookedAt = 0;
  const lookForDots = (s, t) => { dots = new Set(Todo.uids(s, t)); lookedAt = t; };

  UI.screen('business', {
    title: 'Business',
    big: true,
    // The order is worked out when you open the page (or tap a pill), and
    // kept in p.order. So rows never jump away from under your finger.
    enter(p) { p.order = null; },
    render(p, s, t) {
      const how = Sorting.kindOf(s);
      p.order = p.order || Sorting.order(s, t, how, c => sortIncome(c, s, t));
      lookForDots(s, t);
      const list = s.companies.length
        ? `<div class="list">${Sorting.rows(s, p.order).map(c => View.companyRow(c, t, dots.has(c.uid))).join('')}</div>`
        : `<div class="card empty">${Icon('briefcase', 36)}<div>No companies yet.<br>Start with a shop: you have ${Fmt.money(s.cash)}.</div></div>`;
      return `<div class="card">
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
        ${s.companies.length ? GroupView.card(s, t) : ''}
        <div class="section"><h3>My companies</h3><span class="pills">
          ${s.companies.length ? `<button class="pill blue" data-act="open" data-to="managers">${Icon('user', 12)} Managers</button>` : ''}
          <button class="pill blue" data-act="slots">${Icon('grid', 12)} ${s.companies.length}/${E.slotsTotal(s)} slots</button></span></div>
        ${s.companies.length > 1 ? `<div class="seg">${Sorting.KINDS.map(([id, name]) => `<button class="${id === how ? 'on' : ''}" data-act="sort" data-arg="${id}">${name}</button>`).join('')}</div>` : ''}
        ${list}`;
    },
    live(p, s, t) {
      const out = { 'h:income': Fmt.money(E.totalIncomePerHr(s, t)), 'h:wages': '−' + Fmt.perHr(E.totalCostPerHr(s, t)), 'h:fees': '−' + Fmt.perHr(ManagerView.feesPerHr(s, t)) };
      if (Math.abs(t - lookedAt) >= 1000) lookForDots(s, t);
      for (const c of s.companies) out['todo:' + c.uid] = dots.has(c.uid);
      return View.companyRowLive(s, t, out);
    },
    actions: {
      slots: () => openSlots(),
      sort(how, el, p) { UI.state().settings.companySort = how; p.order = null; },
      boostall: () => View.openBoost(0),       // +10% / +25% for every company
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
          <div class="sub">${soon ? 'Coming soon' : 'From ' + Fmt.money(ty.from)}${Government.needs(s, ty.id) ? ` ${Icon('lock', 12)}` : ''}</div></div>
        </button>`;
      }).join('');
      return `<p class="hint">You have ${E.slotsFree(s)} free slot${E.slotsFree(s) === 1 ? '' : 's'}. You can own the same kind of business more than once.</p>
        <div class="tiles">${tiles}</div>`;
    },
    actions: {
      pick(typeId) {
        const s = UI.state(), ty = E.type(typeId);
        if (Government.needs(s, typeId)) return GovView.open(typeId);      // first the licence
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
    if (typeId === 'restaurant') {
      const k = D.restaurant;
      return {
        text: 'Choose 6 dishes for the menu. Popular dishes bring guests, slow ones keep the kitchen busy, cheap ones leave more profit. Tastes change every day. Later also an ingredient for the Delivery giant.',
        rows: View.kv('Comes with', `1 branch, ${k.dishes.length} dishes to choose from`) + View.kv('Can grow to', `${k.branches.length} branches`),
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
    if (typeId === 'railway') {
      const k = D.railway, first = E.mechanics.railway.TRACKS[0];
      return {
        text: 'Join 16 European cities with track. Split 10 trains between passengers, who travel by day, and cargo, which moves at night; the news shifts it a little. Also an ingredient for the Delivery giant.',
        rows: View.kv('Comes with', `${first.a.name} to ${first.b.name}`) + View.kv('Earns from the start, up to', Fmt.perHr(k.base + first.income)),
      };
    }
    if (typeId === 'insurance') {
      const k = D.insurance;
      return {
        text: 'Six customers apply every 8 hours. Read their clues, then accept them, charge more or refuse. Policies pay for 3 days, but risky customers make claims. Later you can insure homes, travel, ships and satellites. Also an ingredient for the Payments company.',
        rows: View.kv('Comes with', 'Car insurance') + View.kv('A car policy pays about', Fmt.perHr(k.lines[0].pay)),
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
    if (why === 'licence') return GovView.open(typeId);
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
      return Object.assign({ 'c:income': Fmt.perHr(E.incomePerHr(c, t, s)), 'pb:e': Fmt.money(c.earned), 'pb:p': Fmt.pct(E.paidBack(c)) }, ExpandView.live(c, t),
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
      all.supply = arg => SupplierView.open(arg);
      all['expand-co'] = arg => ExpandView.open(arg);
      all['path-co'] = arg => PathView.open(arg);
      all['bots-clear'] = arg => RobotView.clear(arg);
      all['boost-co'] = arg => View.openBoost(Number(arg));
      all['rush-co'] = arg => View.openRush(Number(arg));
      return all;
    },
  });

  /* ---------- Taxes ---------- */
  // What makes every tax bill smaller or bigger, in one sentence.
  function taxHelp(s) {
    const x = E.taxPerk(s), who = [s.perks.holding && 'Holding company perk', HQ.level(s, 'legal') && 'Legal department', E.board(s, 'tax') !== 1 && 'board of directors'].filter(Boolean);
    const pct = Math.round(Math.abs(1 - x) * 100);
    return pct ? ` Your ${who.join(' and ')} then ${who.length > 1 ? 'make' : 'makes'} every bill ${pct}% ${x < 1 ? 'smaller' : 'bigger'}.` : '';
  }

  UI.screen('taxes', {
    title: 'Taxes',
    render(p, s, t) {
      const owing = s.companies.filter(c => c.taxDebt > 0).sort((a, b) => E.taxDueAt(a) - E.taxDueAt(b));
      const rows = owing.map(c => {
        const frozen = E.isFrozen(c, t);
        return `<div class="card tight">
          <div class="item" style="padding:0 0 8px">${View.logo(c)}<div class="grow"><div class="name">${c.name}</div>
            <div class="sub">${frozen ? '<span class="pill red">Not earning</span>' : `Rate ${Fmt.pct(E.taxRate(E.incomePerHr(c, t)) * E.taxPerk(s, c), E.taxPerk(s, c) !== 1 ? 1 : 0)}`}</div></div></div>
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
        <p class="hint">Each company owes tax on what it earns. Pay at least every ${D.taxDeadlineHours} hours. If you don't, a company with unpaid tax stops earning until you pay. A company on the Luxury path has ${D.paths.luxury.taxHours} hours, one on the Easy path ${D.paths.easy.taxHours / 24} days.</p>
        ${owing.length ? View.section('Businesses') + rows : `<div class="card empty">${Icon('check', 32)}<div>All paid up.</div></div>`}
        ${View.section('Tax rates')}
        <div class="card tight">${D.taxRates.map((b, i) => View.kv(
          i === 0 ? `Up to ${Fmt.money(b.upToPerHour, true)}/hr` : b.upToPerHour === Infinity ? `Over ${Fmt.money(D.taxRates[i - 1].upToPerHour, true)}/hr` : `Up to ${Fmt.money(b.upToPerHour, true)}/hr`,
          Fmt.pct(b.rate))).join('')}</div>
        <p class="hint">The rate depends on each company's own hourly income.${taxHelp(s)}</p>`;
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
