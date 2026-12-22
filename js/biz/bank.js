/* =====================================================================
   biz/bank.js — RULES FOR THE BANK
   ---------------------------------------------------------------------
   Customers' deposits fill your vault over time; income is the money
   in the vault × the gap between your loan rate and deposit rate.
   Numbers are in data.js → bank (with the explanation).

   The company stores:
     level, busyUntil     like a shop: 35 levels with upgrade timers
     vault, vaultAt       money in the vault at the moment vaultAt
                          (between those moments it grows in a straight
                          line until the vault is full, see vaultNow)
     dep, loan            the two dials (% per year)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const B = E.D.bank, HOUR = E.HOUR;

  // Each level makes the vault the same × bigger, from vault1 to vaultMax.
  const growth = Math.pow(B.vaultMax / B.vault1, 1 / (B.levels - 1));
  const capacity = level => B.vault1 * Math.pow(growth, level - 1);
  const cap = c => capacity(c.level);

  // How the dials work (0 = least, 1 = most for each dial).
  const depShare = c => (c.dep - B.deposit.min) / (B.deposit.max - B.deposit.min);
  const loanCheap = c => (B.loan.max - c.loan) / (B.loan.max - B.loan.min);
  // Money flowing into the vault per hour.
  const fillPerHr = c => cap(c) * B.fillBase * (1 + 4 * depShare(c)) * (1 + 2 * loanCheap(c));
  const gap = c => Math.max(0, c.loan - c.dep);          // your margin, in %
  const earnRate = c => gap(c) / 100 * B.incomeK;        // income per $ in the vault per hour

  // Money in the vault at time t: grows in a straight line, up to full.
  const vaultNow = (c, t) => Math.min(cap(c), c.vault + fillPerHr(c) * (t - c.vaultAt) / HOUR);
  // Write down the current amount (before anything changes the speed).
  function rebase(c, t) { c.vault = vaultNow(c, t); c.vaultAt = t; }
  const fullAt = c => (c.vault >= cap(c) ? Infinity : c.vaultAt + (cap(c) - c.vault) / fillPerHr(c) * HOUR);

  /* ---------- Upgrades (like shops: one at a time, with a timer) ---------- */
  const isMaxed = c => c.level >= B.levels;
  // The share of the new vault you pay grows evenly from upCostShare
  // (level 1 → 2) to upCostShareMax (level 34 → 35).
  const costShare = level => B.upCostShare * Math.pow((B.upCostShareMax || B.upCostShare) / B.upCostShare, (level - 1) / (B.levels - 2));
  const upgradeCost = c => E.up(c, costShare(c.level) * capacity(c.level + 1));
  const upgradeSeconds = (c, s) => E.quick(s, 1) * B.timer1 * Math.pow(B.timerMax / B.timer1, (c.level - 1) / (B.levels - 2));
  const canUpgrade = (s, c) => !isMaxed(c) && !c.busyUntil && s.cash >= upgradeCost(c);
  function upgrade(s, c, now) {
    if (!canUpgrade(s, c)) return false;
    const cost = upgradeCost(c);
    s.cash -= cost;
    c.invested += cost;
    c.busyUntil = now + upgradeSeconds(c, s) * 1000;
    E.did(s, 'upgrade', 1, now);            // for the daily goals
    return true;
  }

  /* ---------- The dials ---------- */
  const snap = x => Math.round(x / B.step) * B.step;
  function setRates(c, dep, loan, now) {
    rebase(c, now);
    c.dep = Math.min(B.deposit.max, Math.max(B.deposit.min, snap(dep)));
    c.loan = Math.min(B.loan.max, Math.max(B.loan.min, snap(loan)));
    c.vaultAt = now;
  }
  // For the screen: what a setting would do (without changing anything).
  function preview(c, dep, loan) {
    const x = { ...c, dep, loan };
    return { incomeFull: cap(x) * earnRate(x), fillHours: cap(x) / fillPerHr(x) };
  }

  E.register('bank', {
    create: (typeId, variantId, now) => ({
      price: B.price,
      baseName: 'Bank',
      fields: { level: 1, busyUntil: 0, vault: 0, vaultAt: now, dep: B.deposit.start, loan: B.loan.start },
    }),
    incomePerHr: (c, t) => vaultNow(c, t) * earnRate(c),
    // The exact income between t0 and t1. The vault grows in a straight
    // line there (nextEvent stops at the moment it gets full), so the
    // average of the start and the end is exact.
    incomeBetween: (c, t0, t1) => (vaultNow(c, t0) + vaultNow(c, t1)) / 2 * earnRate(c) * (t1 - t0) / HOUR,
    nextEvent(c, t) {
      let next = Infinity;
      const f = fullAt(c);
      if (f > t) next = f;
      if (c.busyUntil > t && c.busyUntil < next) next = c.busyUntil;
      return next;
    },
    applyEvents(c, t, report) {
      if (c.busyUntil && c.busyUntil <= t) {
        rebase(c, t);           // with the old size, then grow the vault
        c.level++;
        c.busyUntil = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: 'bank', text: `${c.name} reached level ${c.level}`, sub: 'The vault is bigger' });
      }
    },
    value: c => c.invested,
    // Running timers, for "Finish now" (Stars). See Economy.timers.
    timers: c => (c.busyUntil ? [{ key: 'up', label: `Level ${c.level + 1}`, endsAt: c.busyUntil, set: t => { c.busyUntil = t; } }] : []),
    shift(c, back) {
      c.vaultAt = back(c.vaultAt);
      c.busyUntil = back(c.busyUntil);
    },

    // Extra helpers the screens use:
    capacity, cap, fillPerHr, gap, vaultNow, fullAt, isMaxed, upgradeCost, upgradeSeconds,
    canUpgrade, upgrade, setRates, preview,
  });
})();
