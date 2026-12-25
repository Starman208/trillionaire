/* =====================================================================
   screens/stars.js — STARS (the premium currency)
   ---------------------------------------------------------------------
   Opened from the Stars counter in the top bar (or Profile). Shows your
   Stars, the check-in streak, a line that opens today's goals, skip
   time, the Empire boost, boosts that are running, and every milestone
   ladder with how far along you are.
   ===================================================================== */

(() => {
  const E = Economy, ST = E.D.stars;

  // Check-in streak: today's day and pay, and what tomorrow brings.
  function streakCard(s) {
    const k = s.streak || { day: 0 }, day = Math.max(1, k.day);
    return `<div class="card tight" style="display:flex;align-items:center;gap:10px">
      <span class="star">${Icon('flame', 22)}</span>
      <div class="grow"><b>Day ${day} check-in streak</b>
        <div class="muted">Today ${View.starCost(Goals.streakPay(day))} · tomorrow ${View.starCost(Goals.streakPay(day + 1))}. Missing a day drops it back ${E.D.goals.streak.missedDays} days.</div></div>
    </div>`;
  }

  // Empire boost: how much is running, and when the last one ends.
  const empireEnd = (s, t) => Math.max(0, ...E.activeBoosts(s, -1, t).map(b => b.endsAt));
  function empireCard(s, t) {
    const pct = E.empireFor(s, t);
    return `<button class="card item" style="margin-top:14px" data-act="empire">
      <div class="badge-ic" style="--c:var(--amber)">${Icon('zap')}</div>
      <div class="grow"><div class="name">Empire boost</div>
        <div class="sub">${pct ? `+${Math.round(pct * 100)}% · <span data-live="st:emp">${Fmt.time((empireEnd(s, t) - t) / 1000)}</span> left` : 'Companies, rent and dividends'}</div></div>
      ${Icon('chevron-right', 18)}</button>`;
  }

  let boostsShown = 0;      // how many running boosts are on screen

  UI.screen('stars', {
    title: 'Stars',
    render(p, s, t) {
      const running = (s.boosts || []).filter(b => b.endsAt > t);
      boostsShown = running.length;
      const name = b => (b.uid === -1 ? 'Empire (rent and dividends too)'
        : b.uid ? (E.byUid(s, b.uid) || { name: 'Closed company' }).name : 'Every business');
      // Skip time: one button per size; greyed out when you can't afford it
      // or it's more than what's left of today's allowance.
      const left = E.skipLeft(s, t);
      const skipBtn = x => {
        const ok = s.stars >= x.stars && x.hours <= left;
        return `<button class="btn stack ${ok ? 'primary' : ''}" data-act="skip" data-arg="${x.hours}" ${ok ? '' : 'disabled'}>
          <span>+${x.hours}h</span><span class="sub">${View.starCost(x.stars)}</span></button>`;
      };
      const ladders = ST.milestones.map(m => {
        const pr = E.milestoneProgress(s, m, t);
        const fmt = x => (m.money ? Fmt.money(x, true) : Fmt.count(x));
        const share = pr.next ? Math.min(1, pr.value / pr.next[0]) : 1;
        return `<div class="item" style="align-items:flex-start">
          <div class="badge-ic">${Icon(m.icon, 20)}</div>
          <div class="grow">
            <div style="display:flex;justify-content:space-between"><span class="name">${m.name}</span>
              <span class="muted" style="font-size:13px">${/* Within the fixed steps, or a ladder with no endless part that's
                 finished (no "next" then): show "done/total". Past the end of
                 an endless ladder: show the next target instead. */
                pr.done < m.steps.length || !pr.next ? `${Math.min(pr.done, m.steps.length)}/${m.steps.length}` : `Next: ${fmt(pr.next[0])}`}</span></div>
            ${pr.next ? `<div class="sub"><span>${fmt(Math.floor(pr.value))} / ${fmt(pr.next[0])}</span><span class="star">${Icon('star', 12)} ${pr.next[1]}</span></div>
              <div class="bar" style="margin-top:6px"><i style="width:${share * 100}%"></i></div>`
              : `<div class="sub"><span class="green">${Icon('check', 12)} All done</span></div>`}
          </div>
        </div>`;
      }).join('');

      return `<div class="card" style="text-align:center">
          <div class="big-money star" style="display:flex;gap:8px;justify-content:center;align-items:center">${Icon('star', 30)}<span data-live="st:n">${Fmt.count(s.stars)}</span></div>
          <div class="big-label">Stars · ${Fmt.count(s.starsEarned || 0)} earned, ${Fmt.count(s.starsSpent || 0)} spent</div>
        </div>
        ${streakCard(s)}
        <p class="hint">Stars come from your daily check-in, daily and weekly goals, world events and milestones. Spend them on a company's screen to finish a timer right away (1 Star buys ${ST.starMinutes.big} to ${ST.starMinutes.small} minutes: the most for small jobs) or to boost its income, on the Business tab to boost every business, or here to skip time or start an Empire boost.</p>
        ${s.dev ? '<p class="hint">Developer mode: milestones are off and daily goals pay nothing; you start with plenty of Stars.</p>' : ''}

        ${GoalsView.summary(s, t)}

        ${View.section('Skip time')}
        <div class="card">
          <div class="row3">${ST.skips.map(skipBtn).join('')}</div>
          <p class="hint" style="margin-bottom:0">Jumps your whole game ahead, as if you'd been away: income, upgrades, managers and the tax clock all move.
            ${s.dev ? 'No daily limit in developer mode.' : `${left} of ${ST.skipCapHours} hours left today.`}</p>
        </div>

        ${empireCard(s, t)}

        ${View.section('Boosts running', running.length || '')}
        ${running.length ? `<div class="card tight">${running.map((b, i) => View.kv(`+${Math.round(b.pct * 100)}% · ${name(b)}`,
            `<span data-live="st:b${i}">${Fmt.time((b.endsAt - t) / 1000)}</span>`)).join('')}</div>`
          : '<p class="hint">None right now.</p>'}

        ${View.section('Milestones')}
        <div class="list">${ladders}</div>`;
    },
    live(p, s, t) {
      const out = { 'st:n': Fmt.count(s.stars), 'st:emp': Fmt.time((empireEnd(s, t) - t) / 1000) };
      const running = (s.boosts || []).filter(b => b.endsAt > t);
      // A boost just ran out: redraw once.
      if (running.length !== boostsShown) { boostsShown = running.length; setTimeout(() => UI.render()); }
      running.forEach((b, i) => { out['st:b' + i] = Fmt.time((b.endsAt - t) / 1000); });
      return out;
    },
    actions: {
      goals: () => UI.openIn('today', 'today'),
      empire: () => View.openBoost(-1),
      skip(h) {
        const s = UI.state(), hours = Number(h), t = UI.now();
        const go = () => {
          const r = Main.skipStars(hours);
          if (r) UI.toast('clock', `Skipped ${hours}h`, `Earned ${Fmt.money(r.earned)}`);
          else UI.toast('alert', "Can't skip", 'Not enough Stars or hours left today', true);
        };
        // Don't skip into a tax freeze without saying so.
        const late = E.skipFreezes(s, hours, t);
        if (!late.length) return go();
        UI.sheet({
          render: () => `<div class="center"><div class="badge-ic lg" style="--c:var(--red)">${Icon('receipt', 28)}</div>
              <h2>Tax would be overdue</h2>
              <p>${late.length === 1 ? late[0].name + ' stops' : late.length + ' companies stop'} earning during this skip, because tax isn't paid. Pay first to keep the money coming.</p></div>
            <button class="btn primary" data-act="pay">Pay taxes first</button>
            <button class="btn warn" data-act="anyway">Skip anyway</button>
            <button class="btn" data-act="close-sheet">Cancel</button>`,
          actions: {
            pay: () => UI.openIn('profile', 'taxes'),
            anyway: go,
          },
        });
      },
    },
  });
})();
