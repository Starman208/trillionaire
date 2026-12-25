/* =====================================================================
   screens/goals.js — THE DAILY GOALS CARD
   ---------------------------------------------------------------------
   Draws this week's challenge, today's three goals and, while a world
   event runs, its goal (rules: js/goals.js). The card is on the
   Today tab and shrinks to one line once everything is done; the Stars
   screen has one line that opens it.

     GoalsView.card(s, t)          the card's HTML ('' = no goals yet)
     GoalsView.summary(s, t)       "Daily goals: 2 of 3 done", opens Today
     GoalsView.live(s, t, out)     adds its changing numbers to `out`
     GoalsView.text(goal)          { icon, title } of one goal
     GoalsView.openSwap(i)         the "swap this goal?" sheet
   ===================================================================== */

const GoalsView = (() => {
  const E = Economy, G = E.D.goals;
  const plural = (n, one, many = one + 's') => `${Fmt.count(n)} ${n === 1 ? one : many}`;

  // The words for each goal in KINDS (js/goals.js). n = how many.
  const earn = n => ({ icon: 'coins', title: `Earn ${Fmt.money(n, true)}` });
  const WORDS = {
    earn1: earn, earn2: earn, earn3: earn,
    tax:      n => ({ icon: 'receipt',  title: `Pay ${plural(n, 'tax bill')}` }),
    share:    () => ({ icon: 'bar-chart', title: 'Buy some shares', sub: 'Any company' }),
    upgrade:  n => ({ icon: 'trending-up', title: n === 1 ? 'Start an upgrade' : `Start ${n} upgrades`, sub: 'Shops, factories or banks' }),
    vehicles: n => ({ icon: 'taxi',     title: `Buy or replace ${plural(n, 'vehicle')}`, sub: 'Taxis, vans or trucks' }),
    builds:   n => ({ icon: 'crane',    title: `Sell ${plural(n, 'building')}` }),
    cars:     n => ({ icon: 'key',      title: `Sell ${plural(n, 'used car')}` }),
    projects: n => ({ icon: 'laptop',   title: `Deliver ${plural(n, 'IT project')}` }),
    improve:  () => ({ icon: 'home',    title: 'Improve a property' }),
    open:     () => ({ icon: 'briefcase', title: 'Open a new company' }),
    mine:     () => ({ icon: 'pickaxe', title: 'Open a new mine' }),
    plant:    () => ({ icon: 'zap',     title: 'Build a power plant', sub: 'Any kind' }),
    research: () => ({ icon: 'chip',    title: 'Research smaller chips' }),
    train:    () => ({ icon: 'brain',   title: 'Train a new AI model' }),
    design:   () => ({ icon: 'car',     title: 'Design a new car' }),
    harvest:  n => ({ icon: 'sprout',  title: `Harvest ${plural(n, 'field')}` }),
    menu:     () => ({ icon: 'utensils', title: 'Put a new dish on the menu', sub: 'In your restaurants' }),
    branch:   () => ({ icon: 'store', title: 'Open a restaurant branch' }),
    launch:   n => ({ icon: 'rocket', title: `Launch ${plural(n, 'rocket')}`, sub: 'From your Space agency' }),
    insure:   n => ({ icon: 'shield', title: `Decide about ${plural(n, 'customer')}`, sub: 'In your insurance company' }),
    split:    () => ({ icon: 'train', title: 'Change the split of your trains', sub: 'In your Railway' }),
    robots:   () => ({ icon: 'robot', title: 'Sell some robots', sub: 'In your Robot maker' }),
    robotteam: () => ({ icon: 'robot', title: 'Put a robot team to work', sub: 'From your Robot maker, in another company' }),
    promise:  () => ({ icon: 'box', title: 'Change a delivery promise', sub: 'In your Delivery giant' }),
    checks:   () => ({ icon: 'receipt', title: 'Set the fraud checks', sub: 'In your Payments company' }),
    ride:     () => ({ icon: 'ferris', title: 'Build a ride', sub: 'In your theme park' }),
    freshen:  () => ({ icon: 'refresh', title: 'Refresh a ride', sub: 'In your theme park' }),
    doctors:  n => ({ icon: 'stethoscope', title: `Hire ${plural(n, 'doctor')}` }),
    show:     () => ({ icon: 'tv', title: 'Make a TV show', sub: 'A new season counts too' }),
    tower:    () => ({ icon: 'antenna', title: 'Build a phone tower', sub: 'An upgrade counts too' }),
    mast:     () => ({ icon: 'antenna', title: 'Send out the mobile masts' }),
    trial:    () => ({ icon: 'pill', title: 'Start a drug trial', sub: 'Any phase counts' }),
    charter:  () => ({ icon: 'plane', title: 'Send charter planes for a new group' }),
    frontpage: () => ({ icon: 'cart', title: 'Plan a front page', sub: 'In your Online megastore' }),
    testdrive: () => ({ icon: 'selfdrive', title: 'Start a test drive', sub: 'Driving on for a better grade counts too' }),
    bid:      () => ({ icon: 'film', title: 'Bid on sports or film rights' }),
    brand:    () => ({ icon: 'basket',  title: 'Launch a food brand' }),
  };
  const text = g => WORDS[g.id](g.need);

  // The weekly challenge's words (WEEKLY in js/goals.js).
  const WEEK_WORDS = {
    wgoals: n => ({ icon: 'trophy', title: `Finish ${plural(n, 'daily goal')}` }),
    wearn:  earn,
    wtax:   n => ({ icon: 'receipt', title: `Pay ${plural(n, 'tax bill')}` }),
    wboost: n => ({ icon: 'zap', title: `Use Stars on ${plural(n, 'boost or skip', 'boosts or skips')}`, sub: 'Any boost or time skip' }),
  };
  // The world event goal's words.
  const eventText = g => {
    const e = Events.byId(g.id);
    return { icon: e.icon, title: `During ${e.name}, earn ${Fmt.money(g.need, true)}`, sub: e.about };
  };

  // Is it about money? (An event goal always is; its id is the event's.)
  const kindOf = (g, key) => (key === 'e' ? { on: 'earn' } : key === 'w' ? Goals.WEEKLY[g.id] : Goals.KINDS[g.id]);
  const progress = (g, key) => (kindOf(g, key).on === 'earn' ? `${Fmt.money(g.have, true)} of ${Fmt.money(g.need, true)}` : `${Fmt.count(g.have)} of ${Fmt.count(g.need)}`);
  const left = (s, t) => Fmt.time((s.goals.until - t) / 1000);
  const starTag = n => `<span class="star">${Icon('star', 13)} ${n}</span>`;

  /* One goal line. w = its words, key = its name for the live numbers
     ('0'…'2' today's, 'w' the week's, 'e' the event's), extra = a button. */
  function line(g, w, key, stars, extra = '') {
    const done = g.have >= g.need;
    return `<div class="item goal">
      <div class="badge-ic" style="--c:var(--${done ? 'green' : 'accent'})">${Icon(done ? 'check' : w.icon, 20)}</div>
      <div class="grow">
        <div class="goal-top"><span class="name">${w.title}</span>${starTag(stars)}</div>
        ${done ? '<div class="sub"><span class="green">Done</span></div>'
          : `<div class="sub"><span data-live="goal:n${key}">${progress(g, key)}</span>${w.sub ? `<span>${w.sub}</span>` : ''}</div>
             <div class="bar"><i data-w="goal:w${key}" style="width:${g.have / g.need * 100}%"></i></div>`}
      </div>${done ? '' : extra}
    </div>`;
  }
  const row = (s, g, i, t) => line(g, text(g), i, Goals.stars(i),
    Goals.swapOptions(s, i, t).length ? `<button class="icon-btn" data-act="goalswap" data-arg="${i}" aria-label="Swap this goal">${Icon('refresh', 18)}</button>` : '');

  // This week's challenge (hidden once it's paid).
  function weekCard(s, t) {
    const w = s.week;
    if (!w || !Goals.WEEKLY[w.id] || t >= w.until || w.paid) return '';
    return `<div class="section"><h3>This week</h3><span class="aside"><span data-live="goal:wleft">${Fmt.time((w.until - t) / 1000)}</span> left</span></div>
      <div class="list" style="margin-bottom:14px">${line(w, WEEK_WORDS[w.id](w.need), 'w', G.week.stars)}</div>`;
  }

  const card = (s, t) => weekCard(s, t) + dayCard(s, t);

  // One line for the Stars screen (its button is the 'goals' action there).
  function summary(s, t) {
    const gs = s.goals;
    if (!gs.list.length || t >= gs.until) return '';
    const done = gs.list.filter(g => g.have >= g.need).length;
    return `<button class="card item" data-act="goals"><div class="badge-ic" style="--c:var(--${gs.bonus ? 'green' : 'accent'})">${Icon('checklist', 20)}</div>
      <div class="grow name">Daily goals: ${done} of ${gs.list.length} done</div>${Icon('chevron-right', 18)}</button>`;
  }

  function dayCard(s, t) {
    const gs = s.goals;
    if (!gs.list.length || t >= gs.until) return '';
    const done = gs.list.filter(g => g.have >= g.need).length;
    const clock = `<span data-live="goal:left">${left(s, t)}</span>`;
    const ev = Goals.eventNow(s, t);
    const evLine = ev ? line(ev, eventText(ev), 'e', G.event.stars) : '';
    if (gs.bonus && (!ev || ev.paid)) {
      return `<div class="card tight goals-done"><span class="green">${Icon('check', 18)}</span>
        <span class="grow">Daily goals done</span><span class="muted">New in ${clock}</span></div>`;
    }
    return `<div class="section"><h3>Daily goals</h3><span class="aside">${clock} left</span></div>
      <div class="list">${gs.list.map((g, i) => row(s, g, i, t)).join('')}
        <div class="item goal bonus"><span class="grow">${gs.bonus ? 'All three done' : `Finish all three (${done} of 3)`}</span>${starTag('+' + G.bonus)}</div>
        ${evLine}
      </div>`;
  }

  function live(s, t, out) {
    s.goals.list.forEach((g, i) => { out['goal:n' + i] = progress(g, i); out['goal:w' + i] = g.have / g.need; });
    out['goal:left'] = left(s, t);
    const w = s.week, ev = Goals.eventNow(s, t);
    if (w && w.need) { out['goal:nw'] = progress(w, 'w'); out['goal:ww'] = w.have / w.need; out['goal:wleft'] = Fmt.time((w.until - t) / 1000); }
    if (ev) { out['goal:ne'] = progress(ev, 'e'); out['goal:we'] = ev.have / ev.need; }
    return out;
  }

  function openSwap(i) {
    i = Number(i);
    const g = UI.state().goals.list[i];
    UI.confirm({
      icon: 'refresh', title: 'Swap this goal?', ok: 'Swap it',
      body: `You'll get a different goal instead of “${text(g).title}”. ${g.have ? 'Its progress is lost. ' : ''}You can swap one goal a day.`,
      onOk() {
        const x = Goals.swap(UI.state(), i, UI.now());
        if (x) UI.toast(text(x).icon, 'New goal', text(x).title);
        else UI.toast('alert', 'This goal can\'t be swapped any more', '', true);
      },
    });
  }

  return { card, summary, live, text, eventText, openSwap };
})();
