/* =====================================================================
   screens/bank.js — THE BANK'S SCREEN
   ---------------------------------------------------------------------
   Vault (how full, how big), the two interest-rate dials with what
   they'd earn, and the level upgrade.
   ===================================================================== */

(() => {
  const E = Economy, BD = E.D.bank;
  const B = () => E.mechanics.bank;
  const pct = x => x.toFixed(1) + '%';

  // One dial: label, value, − and + buttons.
  const dial = (label, hint, v, which) => `<div class="item">
      <div class="grow"><div class="name">${label}</div><div class="sub">${hint}</div></div>
      <button class="icon-btn" data-act="dial" data-arg="${which}:-1" aria-label="Lower ${label}">${Icon('minus', 18)}</button>
      <div class="num" style="min-width:58px;text-align:center;font-weight:700;font-size:18px">${pct(v)}</div>
      <button class="icon-btn" data-act="dial" data-arg="${which}:1" aria-label="Raise ${label}">${Icon('plus', 18)}</button>
    </div>`;

  CompanyScreens.bank = {
    status(c, t) {
      return `<span>${Icon('layers', 13)} Level ${c.level}/${BD.levels}</span><span>Vault ${Math.floor(B().vaultNow(c, t) / B().cap(c) * 100)}%</span>` +
        (c.busyUntil ? View.timerPill('busy:' + c.uid, (c.busyUntil - t) / 1000) : '');
    },

    render(c, s, t) {
      const v = B().vaultNow(c, t), cap = B().cap(c), pv = B().preview(c, c.dep, c.loan);
      const maxed = B().isMaxed(c);
      return `${View.hero(c, 'Bank', t)}
        ${View.section('Vault')}
        <div class="card">
          <div class="big-money" data-live="bk:vault">${Fmt.money(v)}</div>
          <div class="big-label">of ${Fmt.money(cap)}</div>
          <div class="bar" style="margin-top:12px"><i data-w="bk:w" style="width:${v / cap * 100}%"></i></div>
          <div class="kv" style="padding-bottom:0"><span class="k">Full in</span><span class="v" data-live="bk:full">${fullText(c, t)}</span></div>
        </div>

        ${View.section('Interest rates')}
        <div class="card" style="padding-top:4px;padding-bottom:4px">
          ${dial('Deposit rate', 'Higher fills the vault faster', c.dep, 'dep')}
          ${dial('Loan rate', 'Lower fills the vault faster', c.loan, 'loan')}
        </div>
        <div class="card tight">
          ${View.kv('Your margin', B().gap(c) > 0 ? `<span class="green">${pct(B().gap(c))}</span>` : '<span class="amber">none (deposits ≥ loans)</span>')}
          ${View.kv('Income when the vault is full', `<span class="green">${Fmt.perHr(pv.incomeFull)}</span>`)}
          ${View.kv('Fills from empty in', Fmt.time(pv.fillHours * 3600))}
        </div>
        <p class="hint">A wide margin earns the most but fills the vault slowly. Reversing the rates earns nothing but fills it fast, handy before a merger that needs a big vault.</p>

        ${View.section('Level', `${c.level} of ${BD.levels}`)}
        <div class="card">
          <div class="bar"><i style="width:${c.level / BD.levels * 100}%"></i></div>
          ${maxed ? `<p class="hint" style="margin:10px 0 0">Fully upgraded.</p>`
            : c.busyUntil ? `${View.kv('Upgrading to level ' + (c.level + 1), View.timerPill('bk:busy', (c.busyUntil - t) / 1000))}`
            : `${View.kv('Next vault size', Fmt.money(B().capacity(c.level + 1)))}
               ${View.kv('Takes', Fmt.time(B().upgradeSeconds(c)))}
               <button class="btn primary" style="margin-top:8px" data-act="bkup" data-dis="bk:noup">Upgrade to level ${c.level + 1}
                 <span class="sub">${Fmt.money(B().upgradeCost(c), true)}</span></button>`}
        </div>

        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Earned so far', Fmt.money(c.earned))}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'bk:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const v = B().vaultNow(c, t);
      return {
        'bk:vault': Fmt.money(v), 'bk:w': v / B().cap(c), 'bk:full': fullText(c, t),
        'bk:busy': Fmt.time((c.busyUntil - t) / 1000), 'bk:noup': !B().canUpgrade(s, c), 'bk:tax': Fmt.money(c.taxDebt),
      };
    },
    actions: {
      dial(c, arg) {
        const [which, dir] = arg.split(':'), d = Number(dir) * BD.step;
        B().setRates(c, which === 'dep' ? c.dep + d : c.dep, which === 'loan' ? c.loan + d : c.loan, UI.now());
      },
      bkup(c) {
        if (B().upgrade(UI.state(), c, UI.now())) UI.toast('bank', `Upgrading to level ${c.level + 1}`, `Ready in ${Fmt.time(B().upgradeSeconds(c))}`);
      },
    },
  };

  function fullText(c, t) {
    const at = B().fullAt(c);
    return at === Infinity || at <= t ? 'Full' : Fmt.time((at - t) / 1000);
  }
})();
