/* =====================================================================
   screens/managers.js — HIRING MANAGERS AND SEEING WHAT THEY DO
   ---------------------------------------------------------------------
   ManagerView.button   the "Manager" row at the top of every company
   ManagerView.open     the sheet: what they do, settings, hire / let go
   ManagerView.report   one line per manager for "Welcome back"
   Plus the Managers page (from the Business tab) with the one setting
   they all share: the cash they must leave alone.
   The rules are in js/managers.js.
   ===================================================================== */

const ManagerView = (() => {
  const E = Economy, K = E.D.managers;
  const mech = c => E.type(c.type).mechanic;
  const pct = c => Math.round(Managers.share(c, UI.state()) * 1000) / 10 + '%';
  const less = c => (E.strength(c).manager || 1) * (E.path(c).manager || 1);      // a strength or the Easy path
  const full = c => Math.round(Managers.fullShare(UI.state()) * less(c) * 1000) / 10 + '%';

  /* ---------- Words for each business ----------
       jobs    what they always do (besides paying tax)
       invest  the switch for big, expensive steps
       grow    the "expand" switch: [title, when they do it] */
  const WORDS = {
    leveled:      { invest: ['Start upgrades', 'One after the other, as soon as there is enough cash'] },
    bank:         { invest: ['Start upgrades', 'One after the other, as soon as there is enough cash'] },
    fleet:        { jobs: ['Replaces worn-out vehicles'] },
    construction: { jobs: ['Sells finished buildings', 'Starts the same building again, and buys the materials (7% fee)'] },
    dealership:   { jobs: ['Buys, repairs and lists cars, every 2 hours', 'Skips diagnostics, so earns a bit less per car'],
                    grow: ['Expand the showroom and service bay', 'Whenever one of them is full'] },
    it:           { jobs: ['Repeats finished projects with the same team'],
                    grow: ['Buy more office space', 'Whenever every desk is taken (you still do the hiring)'] },
    oil:          { jobs: ['Signs the next contract once your wells can supply it'] },
    airline:      { jobs: ['Services the planes every 48 hours'] },
    mining:       { jobs: ['Surveys for the mineral you choose', 'Sends free crews to the best-looking site'],
                    grow: ['Hire more crews', 'Whenever every crew is busy'] },
    chips:        { jobs: ['Gives every line a chip', 'Switches when another chip clearly pays more'],
                    grow: ['Buy more production lines', 'The next one, as soon as there is enough cash'] },
    farm:         { jobs: ['Harvests ripe fields and plants the same crop again', 'Sells a crop when its price is above usual'] },
    restaurant:   { jobs: ['Writes the best menu every day, when tastes change'],
                    grow: ['Open branches', 'The next one, as soon as there is enough cash'] },
    insurance:    { jobs: ['Answers every customer who applies', 'Reads clues well, but is sometimes fooled by a tricky case'],
                    grow: ['Insure new things', 'Homes, travel, ships and satellites, as soon as there is enough cash'] },
    railway:      { jobs: ['Splits the trains between passengers and cargo, every day and every night'],
                    grow: ['Build track', 'The next one, as soon as there is enough cash'] },
    delivery:     { jobs: ['Promises the fastest delivery you can keep, every 12 hours'],
                    grow: ['Build warehouses', 'The next one, as soon as there is enough cash'] },
    robots:       { jobs: ['Replaces worn-out robot teams in your other companies', 'Sells robots that are dearer than usual, or before the store overflows'],
                    grow: ['Build production lines', 'The next one, as soon as there is enough cash'] },
    payments:     { jobs: ['Sets the fraud checks every 8 hours'],
                    grow: ['Sign up shops', 'The next kind, as soon as there is enough cash'] },
    themepark:    { jobs: ['Refreshes rides that have lost their novelty', 'Sets the best ticket price every day'],
                    grow: ['Build rides and buy land', 'The next one, as soon as there is enough cash'] },
    hospital:     { jobs: ['Shares the doctors out again whenever the patients change'],
                    grow: ['Hire doctors and open departments', 'As soon as there is enough cash'] },
    tvnet:        { jobs: ['Orders new seasons of shows that get stale', 'Replaces flops and fills empty slots'],
                    grow: ['Buy channels', 'The next one, as soon as there is enough cash'] },
    telecom:      { jobs: ['Sends the mobile masts to the busy squares'],
                    grow: ['Build towers and buy licences', 'Whatever pays back fastest, as soon as there is enough cash'] },
    pharma:       { jobs: ['Starts the next phase of every drug that passes', 'Fills free labs with the drugs that should earn most'],
                    grow: ['Build labs', 'The next one, as soon as there is enough cash'] },
    mediagroup:   { jobs: ['Bids the usual price on rights, the biggest first', 'You still choose the subscription price'],
                    grow: ['Make room for more rights', 'Whenever every room is in use'] },
    resort:       { jobs: ['Sends the charter planes where each new group of travellers pays the most'],
                    grow: ['Build resorts and buy planes', 'The next one, as soon as there is enough cash'] },
    megastore:    { jobs: ['Fills every front page you didn\'t plan: hot departments first, then the fullest wish lists'],
                    grow: ['Open departments', 'The next one, as soon as there is enough cash'] },
    robotaxi:     { jobs: ['Test-drives every city up to grade 3, then takes the licence', 'Tests again before a licence ends'],
                    grow: ['Buy cars for new cities, and better software', 'The next one, as soon as there is enough cash'] },
    foodgiant:    { jobs: ['Puts the brands that fit what shoppers want at eye level'],
                    grow: ['Get listed in more regions', 'The next one, as soon as there is enough cash'] },
    clothing:     { jobs: ['Launches a new collection every 8 hours', 'Uses the analyst\'s tips and guesses the rest, mostly right'] },
    ridehail:     { jobs: ['Runs the right promo in every city where your share slips'],
                    grow: ['Launch new cities', 'The next one, as soon as there is enough cash'] },
    carmaker:     { jobs: ['Replaces a car whose sales fade with a refreshed version', 'Same buyers and price, updated to what they want now. The first car on a line is up to you'],
                    grow: ['Buy more production lines', 'With a first car on each, as soon as there is enough cash'] },
    power:        { grow: ['Build plants and grow the grid', 'Whatever pays back fastest, as soon as there is enough cash'] },
    programme:    { invest: ['Start the next stage', 'One after the other, as soon as there is enough cash'] },
    ailab:        { invest: ['Start training runs', 'The next one, as soon as there is enough cash'],
                    grow: ['Build data centres', 'One after the other, as soon as there is enough cash'] },
  };
  // What was done: one → text for n times.
  const many = (n, one, more) => `${Fmt.count(n)} ${n === 1 ? one : more}`;
  const DID = {
    tax:     n => (n === 1 ? 'paid tax' : `paid tax ${n} times`),
    upgrade: n => `started ${many(n, 'upgrade', 'upgrades')}`,
    replace: n => `replaced ${many(n, 'vehicle', 'vehicles')}`,
    buy:     n => `bought ${many(n, 'vehicle', 'vehicles')}`,
    expand:  n => `ordered ${n} places`,
    desks:   n => `ordered ${n} desks`,
    showroom: n => `expanded the showroom${n > 1 ? ` ${n} times` : ''}`,
    lot:     n => `expanded the car lot${n > 1 ? ` ${n} times` : ''}`,
    bay:     n => `expanded the service bay${n > 1 ? ` ${n} times` : ''}`,
    crew:    n => `hired ${many(n, 'crew', 'crews')}`,
    line:    n => `bought ${many(n, 'production line', 'production lines')}`,
    centre:  n => `started ${many(n, 'data centre', 'data centres')}`,
    sell:    n => `sold ${many(n, 'building', 'buildings')}`,
    build:   n => `started ${many(n, 'building', 'buildings')}`,
    car:     n => `bought ${many(n, 'car', 'cars')}`,
    list:    n => `listed ${many(n, 'car', 'cars')}`,
    repair:  n => `repaired ${many(n, 'car', 'cars')}`,
    repeat:  n => `repeated ${many(n, 'project', 'projects')}`,
    sign:    n => `signed ${many(n, 'contract', 'contracts')}`,
    service: n => (n === 1 ? 'serviced the planes' : `serviced the planes ${n} times`),
    survey:  n => `ordered ${many(n, 'survey', 'surveys')}`,
    mine:    n => `opened ${many(n, 'mine', 'mines')}`,
    switch:  n => `switched ${many(n, 'line', 'lines')}`,
    train:   n => `started ${many(n, 'training run', 'training runs')}`,
    harvest: n => `harvested ${many(n, 'field', 'fields')}`,
    plant:   n => `planted ${many(n, 'field', 'fields')}`,
    sellcrop: n => `sold ${many(n, 'crop', 'crops')}`,
    arrange: n => `rearranged the shelves in ${many(n, 'region', 'regions')}`,
    collection: n => `launched ${many(n, 'collection', 'collections')}`,
    promo:   n => `ran ${many(n, 'promo', 'promos')}`,
    city:    n => `started launching in ${many(n, 'city', 'cities')}`,
    refresh: n => `refreshed ${many(n, 'car', 'cars')}`,
    carline: n => `bought ${many(n, 'production line', 'production lines')}`,
    plants:  n => `ordered ${Fmt.count(n)} MW of plants`,
    grid:    n => `started ${many(n, 'grid expansion', 'grid expansions')}`,
    launch:  n => `booked ${many(n, 'launch', 'launches')}`,
    pad:     n => `bought ${many(n, 'launch pad', 'launch pads')}`,
    stage:   n => `started ${many(n, 'stage', 'stages')}`,
    freshen: n => `refreshed ${many(n, 'ride', 'rides')}`,
    ticket:  n => `changed the ticket price${n > 1 ? ` ${n} times` : ''}`,
    menu:    n => `changed the menu${n > 1 ? ` ${n} times` : ''}`,
    branch:  n => `started building ${many(n, 'branch', 'branches')}`,
    insure:  n => `answered ${many(n, 'customer', 'customers')}`,
    insline: n => `added ${many(n, 'kind', 'kinds')} of insurance`,
    split:   n => `split the trains${n > 1 ? ` ${n} times` : ''}`,
    rail:    n => `started building ${many(n, 'track', 'tracks')}`,
    robotteam: n => `replaced ${many(n, 'robot team', 'robot teams')}`,
    sellrobot: n => `sold robots${n > 1 ? ` ${n} times` : ''}`,
    robotline: n => `started building ${many(n, 'production line', 'production lines')}`,
    promise: n => `changed ${many(n, 'promise', 'promises')}`,
    depot:   n => `started building ${many(n, 'warehouse', 'warehouses')}`,
    checks:  n => `set the fraud checks${n > 1 ? ` ${n} times` : ''}`,
    signup:  n => `signed up ${many(n, 'kind', 'kinds')} of shop`,
    ride:    n => `started ${many(n, 'ride', 'rides')}`,
    land:    n => `bought land${n > 1 ? ` ${n} times` : ''}`,
    shareout: n => `shared out the doctors${n > 1 ? ` ${n} times` : ''}`,
    doctor:  n => `hired ${many(n, 'doctor', 'doctors')}`,
    dept:    n => `opened ${many(n, 'department', 'departments')}`,
    season:  n => `renewed ${many(n, 'show', 'shows')}`,
    show:    n => `made ${many(n, 'new show', 'new shows')}`,
    channel: n => `bought ${many(n, 'channel', 'channels')}`,
    mast:    n => `sent out the mobile masts${n > 1 ? ` ${n} times` : ''}`,
    tower:   n => `started ${many(n, 'tower', 'towers')}`,
    licence: n => `bought ${many(n, 'licence', 'licences')}`,
    phase:   n => `started ${many(n, 'next phase', 'next phases')}`,
    drug:    n => `started ${many(n, 'new drug', 'new drugs')}`,
    lab:     n => `built ${many(n, 'lab', 'labs')}`,
    charter: n => `sent out the charter planes${n > 1 ? ` ${n} times` : ''}`,
    frontpage: n => `filled ${many(n, 'front page', 'front pages')}`,
    aisle:   n => `started ${many(n, 'department', 'departments')}`,
    testdrive: n => `started ${many(n, 'test drive', 'test drives')}`,
    taxilicence: n => `took ${many(n, 'licence', 'licences')}`,
    robocars: n => `bought cars for ${many(n, 'city', 'cities')}`,
    software: n => `bought better software${n > 1 ? ` ${n} times` : ''}`,
    plane:   n => `bought ${many(n, 'charter plane', 'charter planes')}`,
    resort:  n => `started building ${many(n, 'resort', 'resorts')}`,
    bid:     n => `made ${many(n, 'bid', 'bids')}`,
    room:    n => `made room for ${many(n, 'more right', 'more rights')}`,
    done:    () => 'finished everything there was to build',
    region:  n => `started ${many(n, 'region listing', 'region listings')}`,
  };
  const cap = x => x[0].toUpperCase() + x.slice(1);

  // "Waiting for $2M": only while a routine job can't be paid.
  const waiting = c => Managers.has(c) && c.manager.short;

  // Hired before this business had a real job: tax only, until you say so.
  const offerJob = c => Managers.has(c) && Managers.taxOnly(c) && !!(WORDS[mech(c)] || {}).jobs;

  /* ---------- On a company's screen ---------- */
  function button(c) {
    const on = Managers.has(c);
    return `<button class="item mgr" data-act="manager" data-arg="${c.uid}">
      <div class="badge-ic" style="--c:var(--${on ? (waiting(c) ? 'amber' : 'green') : 'accent'})">${Icon('user', 20)}</div>
      <div class="grow"><div class="name">${on ? 'Manager' : 'Hire a manager'}</div>
        <div class="sub">${on ? (waiting(c) ? 'Short of cash' : offerJob(c) ? 'Only pays tax. Tap to give them a real job' : `Working for ${pct(c)} of the income`) : `${Managers.taxOnly(c) ? 'Pays the tax' : 'Does the routine jobs'} for ${pct(c)} of the income`}</div></div>
      ${Icon('chevron-right', 18)}</button>`;
  }

  const toggle = (act, on, title, sub) => `<button class="item" data-act="${act}">
      <span class="toggle ${on ? 'on' : ''}">${Icon('check', 16)}</span>
      <div class="grow"><div class="name">${title}</div><div class="sub">${sub}</div></div></button>`;

  // Fleets: which models may the manager buy?
  function modelList(c, s, m, p) {
    const F = E.mechanics.fleet, k = F.cfg(c);
    const cls = p.cls || (m.models[0] && F.model(c.type, m.models[0]).cls) || k.classes[0].id;
    return `<p class="mgr-head">Models to buy${m.models.length ? `: ${m.models.map(id => F.model(c.type, id).name).join(', ')}` : ''}</p>
      <div class="seg">${k.classes.map(x => `<button data-act="cls" data-arg="${x.id}" class="${x.id === cls ? 'on' : ''}">${x.name}</button>`).join('')}</div>
      <div class="list" style="background:var(--surface-2)">${k.models.filter(x => x.cls === cls).map(x => `<button class="item" data-act="model" data-arg="${x.id}">
        <span class="toggle ${m.models.includes(x.id) ? 'on' : ''}">${Icon('check', 16)}</span>
        <div class="grow"><div class="name">${x.name}</div><div class="sub">${Fmt.perHr(x.incomeHr, true)} each</div></div>
        <div class="right">${Fmt.money(F.priceOf(s, x), true)}</div></button>`).join('')}</div>
      <p class="hint">${m.models.length ? `Free places are filled with ${m.models.length > 1 ? 'these models, in equal numbers' : 'this model'}, and worn-out vehicles of other models are replaced with ${m.models.length > 1 ? 'them' : 'it'}.` : 'Nothing ticked: worn-out vehicles are replaced by the same model, and free places stay empty.'}</p>`;
  }

  // Switching on when everything is built already would only cost money.
  function nothingLeft(c, key) {
    if (Managers.settings(c)[key] || !Managers.finished(c)) return false;
    UI.toast('check', 'Everything is built already', 'There is nothing left for this switch to do');
    return true;
  }

  /* ---------- The manager sheet ---------- */
  function open(uid) {
    UI.sheet({
      render(p, s, t) {
        const c = E.byUid(s, uid), w = WORDS[mech(c)] || {}, m = Managers.settings(c), on = m.on;
        const old = offerJob(c), byswitch = !w.jobs && (mech(c) === 'power' || mech(c) === 'programme');
        const jobs = [...(old ? [] : w.jobs || []), `Pays its tax, ${K.taxHoursEarly} hours before the deadline`];
        return `<div class="center">${View.logo(c, 28, 'lg')}
            <h2>${on ? 'Manager' : 'Hire a manager'}</h2><p>${c.name}. Also works while the game is closed.</p></div>
          <div class="card tight mgr-jobs">${jobs.map(x => `<div>${Icon('check', 16)}<span>${x}</span></div>`).join('')}</div>
          ${waiting(c) ? `<p style="color:var(--amber)">Short of cash: the next job needs ${Fmt.money(c.manager.need, true)}${s.keepCash ? `, including the ${Fmt.money(s.keepCash, true)} managers must leave alone` : ''}.</p>` : ''}
          ${old ? `<div class="card"><b>New: a real job</b><div class="mgr-jobs" style="margin-top:8px">${w.jobs.map(x => `<div>${Icon('plus', 16)}<span>${x}</span></div>`).join('')}</div>
            <p class="hint">Until you switch, this manager only pays tax, for ${pct(c)}.</p>
            <button class="btn primary" data-act="newjob">Give them this job for ${full(c)}</button></div>` : ''}
          ${!old && (w.invest || Managers.canGrow(c)) ? `<div class="list" style="background:var(--surface-2)">
            ${Managers.canBook(c) ? toggle('launches', Managers.books(c), 'Book launches', `Every 8 hours, only with at least an 80% chance${c.launch ? '' : '. Starts with your first launch pad'}`) : ''}
            ${w.invest ? toggle('invest', m.invest, Managers.canBook(c) ? 'Start the next stages' : w.invest[0], w.invest[1] + (Managers.canBook(c) ? '. Also buys launch pads' : '')) : ''}
            ${mech(c) === 'fleet' ? toggle('expand', m.expand, 'Buy more places', m.models.length ? 'Whenever the fleet is full' : 'Choose a model first')
              : w.grow ? toggle('expand', m.expand, w.grow[0], w.grow[1]) : ''}</div>` : ''}
          ${byswitch && Managers.canBook(c) ? `<p class="hint">The manager takes ${full(c)} while one of these is on, and ${Math.round(K.taxOnlyShare * less(c) * 1000) / 10}% while both are off${c.launch ? '' : '. “Book launches” only counts once you have a launch pad'}.</p>` : byswitch ? `<p class="hint">The manager takes ${full(c)} while this is on, and ${Math.round(K.taxOnlyShare * less(c) * 1000) / 10}% while it's off. It goes off by itself once everything is built.</p>` : ''}
          ${mech(c) === 'fleet' ? modelList(c, s, m, p) : ''}
          ${mech(c) === 'mining' ? `<p class="mgr-head">Mineral to look for</p><div class="seg">${E.D.mining.minerals.map(x =>
            `<button data-act="mineral" data-arg="${x.id}" class="${x.id === m.mineral ? 'on' : ''}">${x.name}</button>`).join('')}</div>
            <p class="hint">A survey and a mine cost about ${Fmt.money(E.mechanics.mining.surveyCost(m.mineral) + E.mechanics.mining.digCost(m.mineral), true)}.</p>` : ''}
          <div class="card tight">
            ${View.kv('Share of the income', pct(c))}
            ${on ? View.kv('Paid to the manager', Fmt.money(m.paid), 'mg:paid') + View.kv('Tax paid for you', Fmt.money(m.tax), 'mg:tax') + View.kv('Spent on the company', Fmt.money(m.spent), 'mg:spent')
              : View.kv(c.type === 'robots' ? 'About' : 'Right now that is', Fmt.perHr((c.type === 'robots' ? E.mechanics.robots.average(c) : E.incomePerHr(c, t, s)) * Managers.share(c, s)))}
            ${View.kv('Always keeps at least', Fmt.money(s.keepCash))}
          </div>
          ${on ? '<button class="btn primary" data-act="close-sheet">Done</button><button class="btn danger" data-act="fire">Let the manager go</button>'
            : '<button class="btn primary" data-act="hire">Hire</button><button class="btn" data-act="close-sheet">Cancel</button>'}`;
      },
      live(p, s) {
        const c = E.byUid(s, uid), m = c && c.manager;
        return m ? { 'mg:paid': Fmt.money(m.paid), 'mg:tax': Fmt.money(m.tax), 'mg:spent': Fmt.money(m.spent) } : {};
      },
      actions: {
        hire() {
          const c = E.byUid(UI.state(), uid);
          Managers.hire(c, UI.now());
          UI.toast('user', 'Manager hired', c.name);
        },
        fire() {
          const c = E.byUid(UI.state(), uid);
          Managers.letGo(c);
          UI.toast('user', 'The manager has left', 'Their settings are kept');
        },
        newjob() {
          const c = E.byUid(UI.state(), uid);
          Managers.set(c, { job: true });
          UI.toast('user', 'New job given', c.name);
          return 'keep';
        },
        launches() { const c = E.byUid(UI.state(), uid); Managers.set(c, { launches: !Managers.books(c) }); return 'keep'; },
        invest() { const c = E.byUid(UI.state(), uid); if (nothingLeft(c, 'invest')) return 'keep'; Managers.set(c, { invest: !Managers.settings(c).invest }); return 'keep'; },
        expand() { const c = E.byUid(UI.state(), uid); if (nothingLeft(c, 'expand')) return 'keep'; Managers.set(c, { expand: !Managers.settings(c).expand }); return 'keep'; },
        mineral(id) { Managers.set(E.byUid(UI.state(), uid), { mineral: id }); return 'keep'; },
        cls(id, el, p) { p.cls = id; return 'keep'; },
        model(id, el, p) {
          const c = E.byUid(UI.state(), uid), list = Managers.settings(c).models;
          p.cls = E.mechanics.fleet.model(c.type, id).cls;
          Managers.set(c, { models: list.includes(id) ? list.filter(x => x !== id) : [...list, id] });
          return 'keep';
        },
      },
    });
  }

  /* ---------- "Always keep at least $X" ---------- */
  function openKeep() {
    const s = UI.state();
    // Cash goes up and down, so a day of income counts too.
    const rich = Math.max(s.cash, s.keepCash, E.totalIncomePerHr(s, UI.now()) * 24);
    UI.sheet({
      render: p => `<div class="center"><div class="badge-ic lg">${Icon('lock', 28)}</div>
          <h2>Always keep at least</h2><p>Managers never spend below this, except to pay tax.</p></div>
        ${View.moneyPicker('keep', { label: 'Cash', value: p.keep, rich })}
        ${View.kv('They leave alone', '', 'mk:now')}
        <button class="btn primary" data-act="save">Save</button><button class="btn" data-act="close-sheet">Cancel</button>`,
      live: p => ({ 'mk:now': Fmt.money(p.keep) }),
      actions: { save(a, el, p) { s.keepCash = Math.max(0, p.keep || 0); UI.toast('lock', `Managers keep ${Fmt.money(s.keepCash)}`); } },
    }, { keep: s.keepCash });
  }

  /* ---------- The Managers page ---------- */
  const feesPerHr = (s, t) => s.companies.reduce((a, c) => a + E.incomePerHr(c, t, s) * E.cut(c, s), 0);
  UI.screen('managers', {
    title: 'Managers',
    render(p, s, t) {
      const n = s.companies.filter(Managers.has).length;
      if (!s.companies.length) return `<div class="card empty">${Icon('user', 36)}<div>Open a company first. Then you can hire a manager for it.</div></div>`;
      return `<div class="card tight">
          ${View.kv('Managers', `${n} of ${s.companies.length} companies`)}
          ${View.kv('They take', Fmt.perHr(feesPerHr(s, t)), 'mp:fees')}
        </div>
        <button class="card item mgr" data-act="keep"><div class="badge-ic">${Icon('lock', 20)}</div>
          <div class="grow"><div class="name">Always keep at least ${Fmt.money(s.keepCash)}</div><div class="sub">Managers never spend below this, except on tax</div></div>${Icon('chevron-right', 18)}</button>
        ${View.section('Your companies')}
        <div class="list">${s.companies.map(c => `<button class="item" data-act="manager" data-arg="${c.uid}">${View.logo(c)}
          <div class="grow"><div class="name">${c.name}</div><div class="sub">${Managers.has(c)
            ? (waiting(c) ? '<span class="pill amber">Short of cash</span>' : offerJob(c) ? '<span class="pill blue">New job to give</span>' : '<span class="green">Manager working</span>') : 'No manager'}</div></div>
          <div class="right">${pct(c)}<div class="sub">of income</div></div></button>`).join('')}</div>
        <p class="hint">A manager does the routine jobs, also while you're away. If you check in often, you earn a little more doing them yourself. Their work doesn't count towards daily goals.</p>`;
    },
    live: (p, s, t) => ({ 'mp:fees': Fmt.perHr(feesPerHr(s, t)) }),
    actions: { manager: uid => open(Number(uid)), keep: () => openKeep() },
  });

  /* ---------- "Welcome back" ---------- */
  function report(s, r) {
    const rows = Object.keys(r.managers || {}).map(uid => ({ c: E.byUid(s, Number(uid)), x: r.managers[uid] })).filter(y => y.c);
    if (!rows.length) return '';
    return `<p class="mgr-head">Your managers</p><div class="card tight mgr-report">${rows.map(({ c, x }) => `<div><b>${c.name}</b>
      <span>${cap(Object.keys(x.did).map(k => DID[k](x.did[k])).join(', '))}${x.spent ? `. Spent ${Fmt.money(x.spent, true)}` : ''}</span></div>`).join('')}</div>`;
  }

  return { button, open, report, feesPerHr };
})();
