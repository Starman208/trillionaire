/* =====================================================================
   screens/goals.js — THE DAILY GOALS CARD
   ---------------------------------------------------------------------
   Draws today's three goals (rules: js/goals.js). The same card is used
   in two places: the Business tab, where it shrinks to one line once
   everything is done, and the Stars screen, where it's always full.

     GoalsView.card(s, t, small)   the card's HTML ('' = no goals yet)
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
    brand:    () => ({ icon: 'basket',  title: 'Launch a food brand' }),
  };
  const text = g => WORDS[g.id](g.need);

  const isEarn = g => Goals.KINDS[g.id].on === 'earn';
  const progress = g => (isEarn(g) ? `${Fmt.money(g.have, true)} of ${Fmt.money(g.need, true)}` : `${Fmt.count(g.have)} of ${Fmt.count(g.need)}`);
  const left = (s, t) => Fmt.time((s.goals.until - t) / 1000);
  const starTag = n => `<span class="star">${Icon('star', 13)} ${n}</span>`;

  function row(s, g, i, t) {
    const w = text(g), done = g.have >= g.need;
    return `<div class="item goal">
      <div class="badge-ic" style="--c:var(--${done ? 'green' : 'accent'})">${Icon(done ? 'check' : w.icon, 20)}</div>
      <div class="grow">
        <div class="goal-top"><span class="name">${w.title}</span>${starTag(Goals.stars(i))}</div>
        ${done ? '<div class="sub"><span class="green">Done</span></div>'
          : `<div class="sub"><span data-live="goal:n${i}">${progress(g)}</span>${w.sub ? `<span>${w.sub}</span>` : ''}</div>
             <div class="bar"><i data-w="goal:w${i}" style="width:${g.have / g.need * 100}%"></i></div>`}
      </div>
      ${!done && Goals.swapOptions(s, i, t).length ? `<button class="icon-btn" data-act="goalswap" data-arg="${i}" aria-label="Swap this goal">${Icon('refresh', 18)}</button>` : ''}
    </div>`;
  }

  function card(s, t, small) {
    const gs = s.goals;
    if (!gs.list.length || t >= gs.until) return '';
    const done = gs.list.filter(g => g.have >= g.need).length;
    const clock = `<span data-live="goal:left">${left(s, t)}</span>`;
    if (small && gs.bonus) {
      return `<div class="card tight goals-done"><span class="green">${Icon('check', 18)}</span>
        <span class="grow">Daily goals done</span><span class="muted">New in ${clock}</span></div>`;
    }
    return `<div class="section"><h3>Daily goals</h3><span class="aside">${clock} left</span></div>
      <div class="list">${gs.list.map((g, i) => row(s, g, i, t)).join('')}
        <div class="item goal bonus"><span class="grow">${gs.bonus ? 'All three done' : `Finish all three (${done} of 3)`}</span>${starTag('+' + G.bonus)}</div>
      </div>`;
  }

  function live(s, t, out) {
    s.goals.list.forEach((g, i) => { out['goal:n' + i] = progress(g); out['goal:w' + i] = g.have / g.need; });
    out['goal:left'] = left(s, t);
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

  return { card, live, text, openSwap };
})();
