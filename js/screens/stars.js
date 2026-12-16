/* =====================================================================
   screens/stars.js — STARS (the premium currency)
   ---------------------------------------------------------------------
   Opened from the Stars counter in the top bar (or Profile). Shows your
   Stars, today's goals (drawn by screens/goals.js), boosts that are running, the all-business boost, and every
   milestone ladder with how far along you are.
   ===================================================================== */

(() => {
  const E = Economy, ST = E.D.stars;

  UI.screen('stars', {
    title: 'Stars',
    render(p, s, t) {
      const running = (s.boosts || []).filter(b => b.endsAt > t);
      const name = b => (b.uid ? (E.byUid(s, b.uid) || { name: 'Closed company' }).name : 'Every business');
      const ladders = ST.milestones.map(m => {
        const pr = E.milestoneProgress(s, m, t);
        const fmt = x => (m.money ? Fmt.money(x, true) : Fmt.count(x));
        const share = pr.next ? Math.min(1, pr.value / pr.next[0]) : 1;
        return `<div class="item" style="align-items:flex-start">
          <div class="badge-ic">${Icon(m.icon, 20)}</div>
          <div class="grow">
            <div style="display:flex;justify-content:space-between"><span class="name">${m.name}</span>
              <span class="muted" style="font-size:13px">${pr.done}/${m.steps.length}</span></div>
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
        <p class="hint">Stars come from daily goals and milestones. Spend them on a company's screen to finish a timer right away (${ST.minutesPerStar} min = 1 Star) or to boost its income, or boost every business here.</p>
        ${s.dev ? '<p class="hint">Developer mode: milestones are off and daily goals pay nothing; you start with plenty of Stars.</p>' : ''}

        ${GoalsView.card(s, t)}

        ${View.section('Boosts running', running.length || '')}
        ${running.length ? `<div class="card tight">${running.map((b, i) => View.kv(`+${Math.round(b.pct * 100)}% · ${name(b)}`,
            `<span data-live="st:b${i}">${Fmt.time((b.endsAt - t) / 1000)}</span>`)).join('')}</div>`
          : '<p class="hint">None right now.</p>'}
        <button class="btn primary" data-act="boostall">${Icon('zap', 18)} Boost every business</button>

        ${View.section('Milestones')}
        <div class="list">${ladders}</div>`;
    },
    live(p, s, t) {
      const out = { 'st:n': Fmt.count(s.stars) };
      (s.boosts || []).filter(b => b.endsAt > t).forEach((b, i) => { out['st:b' + i] = Fmt.time((b.endsAt - t) / 1000); });
      return GoalsView.live(s, t, out);
    },
    actions: {
      goalswap: i => GoalsView.openSwap(i),
      boostall() { View.openBoost(0); },
    },
  });
})();
