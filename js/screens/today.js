/* =====================================================================
   screens/today.js — THE TODAY TAB
   ---------------------------------------------------------------------
   Everything that wants your attention, on one page: phone calls, big
   orders, the world event, the to-do list, goals, the weekly race, the backup reminder and the Sunday
   newspaper. Most cards are drawn by their own file (CallsView,
   GoalsView, BackupView, WeeklyView); the to-do rows and the event
   banner are drawn here. The number on the tab's icon is Todo.count.
   ===================================================================== */

(() => {
  const E = Economy;

  /* ---------- To-do list ----------
     What needs you now, most urgent first. js/todo.js decides what's on
     it; here each entry becomes a row you can tap. */
  const TODO_SHOWN = 5;
  const plural = (n, one, many = one + 's') => `${Fmt.count(n)} ${n === 1 ? one : many}`;

  // What an empty company needs first (js/todo.js -> EMPTY).
  const IDLE = {
    it: 'It has no staff. Hire people and start a project.', construction: 'Nothing is being built. Start a building.',
    oil: 'No contracts yet. Drill wells and sign the first one.', airline: 'No flights yet. Open a route.',
    fleet: 'It has no vehicles. Buy the first ones.', dealership: 'There are no cars. Buy some to sell.',
  };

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
      case 'menu': return { icon: 'utensils', tone: 'accent', go: toCompany,
        title: 'Tastes have changed', sub: `${c.name}. Another menu would earn more today.` };
      case 'launch': return { icon: 'rocket', tone: 'accent', go: toCompany,
        title: x.n === 1 ? 'A launch pad is free' : `${x.n} launch pads are free`, sub: `${c.name}. ${plural(x.waiting, 'customer')} with cargo waiting.` };
      case 'insure': return { icon: 'shield', tone: 'accent', go: toCompany,
        title: `${plural(x.n, 'customer')} waiting`, sub: `${c.name}. Accept, charge more or refuse.` };
      case 'split': return { icon: 'train', tone: 'accent', go: toCompany,
        title: 'The trains need a new split', sub: `${c.name}. Passengers or cargo? Read the news.` };
      case 'promise': return { icon: 'box', tone: 'accent', go: toCompany,
        title: 'Your delivery promises need a look', sub: `${c.name}. Some are broken, or could be faster.` };
      case 'robots': return { icon: 'robot', tone: 'accent', go: toCompany,
        title: `${plural(x.n, 'robot store is', 'robot stores are')} full`, sub: `${c.name}. Sell some, or put them to work.` };
      case 'teams': return { icon: 'robot', tone: 'accent', go: toCompany,
        title: `${plural(x.n, 'robot team')} worn out`, sub: `${c.name} has robots to replace ${x.n === 1 ? 'it' : 'them'}.` };
      case 'path': return { icon: 'award', tone: 'accent', go: toCompany,
        title: `${c.name} is fully built`, sub: 'Choose a path for it: more income, for free.' };
      case 'expand': { const y = Expansion.next(c, x.type); return { icon: y.icon, tone: 'accent', go: toCompany,
        title: `${Expansion.isSuper(c) ? `${c.name}: ${E.type(x.type).name}` : c.name} can go ${y.name}`, sub: `+${Fmt.perHr(y.income)} for ${Fmt.money(y.price)}.` }; }
      case 'board': return { icon: 'users', tone: 'accent', go: 'data-act="open" data-to="board"',
        title: x.empty ? `${plural(x.empty, 'empty seat')} on your board` : `You can swap ${plural(x.swap, 'director')}`,
        sub: x.empty ? 'Hire a director for the whole empire.' : 'Or keep the board as it is.' };
      case 'checks': return { icon: 'receipt', tone: 'accent', go: toCompany,
        title: 'The fraud checks are off', sub: `${c.name}. Read the hints and set them again.` };
      case 'supply': return { icon: 'link', tone: 'accent', go: toCompany,
        title: `Supply ${E.byUid(UI.state(), x.to).name}`, sub: `${c.name} can do it for free. Extra income for the customer.` };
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
      case 'frontpage': return { icon: 'cart', tone: 'accent', go: toCompany,
        title: 'Plan the front page', sub: `${c.name}. People are waiting to buy: up to +${Fmt.perHr(x.gain, true)}.` };
      case 'testdone': return { icon: 'selfdrive', tone: 'accent', go: toCompany,
        title: x.n === 1 ? 'A test drive is finished: your call' : `${x.n} test drives are finished: your call`,
        sub: `${c.name}, ${E.mechanics.robotaxi.city(x.city).name}. Take the licence or drive on?` };
      case 'licence': { const where = E.mechanics.robotaxi.city(x.city).name; return { icon: 'clock', tone: x.ends ? 'amber' : 'accent', go: toCompany,
        title: x.n > 1 ? `${x.n} cities need a test drive` : x.ends ? 'A licence ends within a day' : `${where} needs a test drive`,
        sub: `${c.name}${x.ends ? `, ${where}. The old one counts until the new one starts.` : '. A test team is free.'}` }; }
      case 'train': return { icon: 'brain', tone: 'accent', go: toCompany,
        title: 'No model in training', sub: `${c.name}. You can afford the next one.` };
      case 'short': return { icon: 'user', tone: 'amber', go: toCompany,
        title: 'A manager is short of cash', sub: `${c.name}. The next job needs ${Fmt.money(x.need, true)}.` };
      case 'idle': return { icon: 'briefcase', tone: 'amber', go: toCompany,
        title: `${c.name} is standing still`, sub: IDLE[E.type(c.type).mechanic] };
      case 'staff': return { icon: 'laptop', tone: 'accent', go: toCompany,
        title: `${plural(x.free, 'person is', 'people are')} free`,
        sub: `${c.name}. ${x.repeat ? `${plural(x.repeat, 'project')} ready to repeat.` : 'Start a project.'}` };
      default: return GroupView.todo(x, s, t);        // the big systems word their own (js/screens/systems/)
    }
  }
  window.TodoView = { text: todoText };          // the bar uses the same words (screens/round.js)

  function todoCard(p, s, t) {
    const all = Todo.list(s, t);
    if (!all.length) return '';
    const shown = p.allTodo ? all : all.slice(0, TODO_SHOWN);
    return `${View.section('To do', all.length)}${RoundView.button(all.length)}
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
    const e = Events.byId(x.id), more = Math.round((E.board(s, 'events') - 1) * 100);
    const about = e.about + (more ? `, ${more}% stronger thanks to your board` : '');
    return `<div class="card tight" style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <span class="${on ? 'green' : 'amber'}">${Icon(e.icon, 22)}</span>
      <div class="grow"><b>${e.name}</b>
        <div class="muted">${on ? `${about} · ends in <span data-live="ev:left">${Fmt.time((x.to - t) / 1000)}</span>`
          : `${about} · starts ${Events.when(x.from, t)}`}</div>${eventGoalLine(s, t)}</div>
      <span class="pill ${on ? 'green' : 'amber'}">${on ? 'On now' : 'Soon'}</span></div>`;
  }

  /* ---------- The page ---------- */
  // A short text that says what's on the page. When it changes by itself
  // (someone rings, a bill comes close), the page is drawn again, once.
  // Looking takes some work, so live() only does it once a second.
  let shown = '', lookedAt = 0;
  const pageKey = (s, t) => [
    Weekly.unread(s), Save.remind(s, t), eventKey(s, t), OrderView.key(s, t), RivalView.key(s),
    ...Calls.waiting(s, t).map(x => x.n),
    ...Todo.list(s, t).map(x => x.kind + (x.uid || '') + (x.to || '') + (x.kind === 'taxdue' ? ':' + x.n : x.kind === 'board' ? `:${x.empty}:${x.swap}` : '')),
  ].join();

  const caughtUp = () => `<div class="card empty">${Icon('check', 36)}<div><b>All caught up</b><br>No calls or orders, and nothing on your to-do list.</div></div>`;

  UI.screen('today', {
    title: 'Today',
    big: true,
    render(p, s, t) {
      shown = pageKey(s, t);
      lookedAt = t;
      const fresh = Weekly.unread(s);
      return (fresh ? WeeklyView.card(s) : '')
        + RivalView.result(s) + CallsView.cards(s, t) + OrderView.card(s, t) + eventBanner(s, t)
        + (Todo.count(s, t) ? todoCard(p, s, t) : caughtUp())
        + GoalsView.card(s, t) + RivalView.card(s, t) + BackupView.card(s, t)
        + (fresh ? '' : WeeklyView.card(s));
    },
    live(p, s, t) {
      if (Math.abs(t - lookedAt) >= 1000) {
        lookedAt = t;
        if (pageKey(s, t) !== shown) setTimeout(() => UI.render());
      }
      const out = {}, soon = Todo.dueSoon(s, t), ev = Events.running(s, t)[0];
      if (soon.length) out['b:due'] = Fmt.time((Math.min(...soon.map(E.taxDueAt)) - t) / 1000);
      if (ev) out['ev:left'] = Fmt.time((ev.to - t) / 1000);
      CallsView.live(s, t, out);
      OrderView.live(s, t, out);
      RivalView.live(s, t, out);
      return GoalsView.live(s, t, out);
    },
    actions: {
      call: n => CallsView.open(Number(n)),
      order: () => OrderView.open(),
      race: () => RivalView.openResult(),
      goalswap: i => GoalsView.openSwap(i),
      wornall: () => openReplaceAll(),
      round: () => RoundView.start(),            // "Go through all 8"
      alltodo(a, el, p) { p.allTodo = !p.allTodo; },
      savefile() { BackupView.saveFile(); },   // the weekly backup reminder
      backuplater() { Save.later(); },
    },
  });
})();
