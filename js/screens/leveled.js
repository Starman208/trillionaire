/* =====================================================================
   screens/leveled.js — A SHOP'S OR FACTORY'S OWN SCREEN
   ---------------------------------------------------------------------
   Shows the level (as dots), the next upgrade with its price, extra
   income and how long it takes, and a countdown while it's running.
   Factories call upgrades "opening new workshops", like the mockup.
   ===================================================================== */

(() => {
  const E = Economy, D = E.D;
  const L = () => E.mechanics.leveled;

  function upgradeCard(c, s, t) {
    const v = L().variant(c), word = D.leveled[c.type].stageWord;
    const factory = c.type === 'factory';

    if (L().isMaxed(c)) {
      return `<div class="card center">${Icon('trophy', 30)}
        <h3 style="margin:8px 0 4px">Fully ${factory ? 'expanded' : 'upgraded'}</h3>
        <div class="muted">${v.name} at ${word.toLowerCase()} ${v.maxLevel}. It also counts toward mergers.</div></div>`;
    }
    if (c.busyUntil) {
      const total = L().upgradeSeconds(v, c.level, s) * 1000;
      return `<div class="card">
        <div class="kv"><span class="k">${factory ? 'Opening workshops' : 'Upgrading'} to ${word.toLowerCase()} ${c.level + 1}</span>
          <span class="v" data-live="lv:left">${Fmt.time((c.busyUntil - t) / 1000)}</span></div>
        <div class="bar" style="margin-top:6px"><i data-w="lv:prog" style="width:${(1 - (c.busyUntil - t) / total) * 100}%"></i></div>
        <p class="hint" style="margin:10px 0 0">Keeps earning at the current ${word.toLowerCase()} until it's done.</p>
      </div>`;
    }
    const p = L().upgradePlan(s, c);
    return `<div class="card">
      ${View.kv(factory ? 'Required investment' : 'Upgrade cost', Fmt.money(p.cost))}
      ${View.kv(factory ? 'Expected profit growth' : 'Extra income', `<span class="green">+${Fmt.perHr(p.gain)}</span>`)}
      ${View.kv('Takes', Fmt.time(p.seconds))}
      ${View.kv('Pays back in', Fmt.time(p.cost / p.gain * 3600))}
      <button class="btn primary" style="margin-top:8px" data-act="upgrade" data-dis="lv:no">
        ${factory ? 'Open new workshops' : `Upgrade to ${word.toLowerCase()} ${c.level + 1}`}</button>
    </div>`;
  }

  CompanyScreens.leveled = {
    // Line under the name on the Business tab: "Level 3/10 · ⏱ 2m 10s"
    status(c, t) {
      const v = L().variant(c), word = D.leveled[c.type].stageWord;
      return `<span>${Icon('layers', 13)} ${word} ${c.level}/${v.maxLevel}</span>` +
        (c.busyUntil ? View.timerPill('busy:' + c.uid, (c.busyUntil - t) / 1000) : '');
    },
    render(c, s, t) {
      const v = L().variant(c), word = D.leveled[c.type].stageWord;
      const dots = Array.from({ length: v.maxLevel }, (_, i) =>
        `<i class="${i < c.level ? 'on' : i === c.level && c.busyUntil ? 'busy' : ''}"></i>`).join('');
      return `${View.hero(c, v.name, t)}
        <div class="card">
          <div class="kv" style="padding-top:0"><span class="k">${word}</span><span class="v">${c.level} of ${v.maxLevel}</span></div>
          <div class="dots">${dots}</div>
        </div>
        ${View.section(c.type === 'factory' ? 'Opening of new workshops' : 'Next upgrade')}
        ${upgradeCard(c, s, t)}
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Earned so far', Fmt.money(c.earned), 'lv:earned')}
          ${View.kv('Money put in', Fmt.money(c.invested))}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'lv:tax')}
          ${View.kv('Income at max ' + word.toLowerCase(), Fmt.perHr(v.incomeMax))}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const v = L().variant(c);
      const out = { 'lv:earned': Fmt.money(c.earned), 'lv:tax': Fmt.money(c.taxDebt) };
      if (c.busyUntil) {
        const total = L().upgradeSeconds(v, c.level, s) * 1000;
        out['lv:left'] = Fmt.time((c.busyUntil - t) / 1000);
        out['lv:prog'] = 1 - (c.busyUntil - t) / total;
      } else if (!L().isMaxed(c)) {
        out['lv:no'] = !L().upgradePlan(s, c).affordable;
      }
      return out;
    },
    actions: {
      upgrade(c) {
        const s = UI.state();
        if (L().upgrade(s, c, UI.now())) UI.toast('clock', 'Upgrade started', `Ready in ${Fmt.time((c.busyUntil - UI.now()) / 1000)}`);
      },
    },
  };
})();
