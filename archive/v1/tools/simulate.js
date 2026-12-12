/* =====================================================================
   tools/simulate.js — BALANCE TESTER (not part of the game itself)
   ---------------------------------------------------------------------
   Plays the game with a simple robot using the REAL rules in
   js/economy.js and js/data.js, then prints when it reached each
   business, merger and net-worth milestone. Run it after changing
   numbers in data.js to see if the pacing still feels right:

       node tools/simulate.js            (robot checks in every 2 hours,
                                           sleeps 8 hours a night)
       node tools/simulate.js active      (robot never stops playing)
   ===================================================================== */

const E = require('../js/economy.js');
const D = E.D;

const mode = process.argv[2] || 'casual';
const DAYS = +(process.argv[3] || 30);
let now = 0;
const S = E.newGame(now);
const log = [];
const fmt = x => { const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx']; let i = 0; while (x >= 1000 && i < u.length - 1) { x /= 1000; i++; } return '$' + x.toFixed(x < 10 ? 2 : 0) + u[i]; };
const when = ms => { const h = ms / 3.6e6; return h < 48 ? h.toFixed(1) + 'h' : (h / 24).toFixed(1) + 'd'; };

// Every possible action right now with its "payback score" (cost ÷ extra income).
function actions() {
  const out = [];
  for (const b of D.businesses) {
    if (!S.owned[b.id] && E.isUnlocked(S, b.id)) out.push({ cost: b.cost, gain: b.incomePerSec, go: () => E.buy(S, b.id), label: 'buy ' + b.name });
  }
  for (const id in S.owned) {
    const p = E.upgradePlan(S, id, 1);
    if (p && p.levels) out.push({ cost: p.cost, gain: Math.max(p.incomeGain, 1e-9) / (p.milestone ? 1 : 1), go: () => E.upgrade(S, id, 1, now) });
  }
  for (const m of D.mergers) {
    const st = E.mergeStatus(S, m.id);
    if (!st.done && st.allParts && st.gain > st.lose) out.push({ cost: m.fee, gain: st.gain - st.lose, go: () => E.merge(S, m.id, now), label: 'MERGE ' + m.name });
  }
  out.forEach(a => a.score = a.cost / a.gain);
  return out.sort((a, b) => a.score - b.score);
}

const seenNW = new Set();
function spendAll() {
  for (let guard = 0; guard < 5000; guard++) {
    // Always grab a merger or new business as soon as it's affordable,
    // otherwise the best-value affordable upgrade.
    const acts = actions();
    const affordable = acts.filter(a => a.cost <= S.cash);
    const pick = affordable.find(a => a.label) || affordable[0];
    if (!pick) return;
    // Don't blow cash on a poor upgrade if a much better thing is close.
    const best = acts[0];
    if (pick !== best && !pick.label && best.cost - S.cash < E.netPerSec(S) * 600) return;
    pick.go();
    if (pick.label) log.push(`${when(now).padStart(7)}  ${pick.label.padEnd(26)} income ${fmt(E.netPerSec(S) * 3600)}/hr`);
  }
}

const STEP = mode === 'active' ? 60e3 : 2 * 3.6e6;
while (now < DAYS * 86400e3) {
  now += STEP;
  const hourOfDay = (now / 3.6e6) % 24;
  E.advance(S, now);
  if (mode === 'casual' && hourOfDay >= 16) continue; // asleep
  spendAll();
  for (const [t, name] of [[1e6, 'MILLIONAIRE'], [1e9, 'BILLIONAIRE'], [1e12, 'TRILLIONAIRE'], [1e15, 'QUADRILLIONAIRE'], [1e18, 'QUINTILLIONAIRE']]) {
    if (!seenNW.has(t) && E.netWorth(S) >= t) { seenNW.add(t); log.push(`${when(now).padStart(7)}  *** ${name}`); }
  }
}
console.log(`mode: ${mode}\n` + log.join('\n'));
console.log(`after ${DAYS} days: net worth ${fmt(E.netWorth(S))}, income ${fmt(E.netPerSec(S) * 3600)}/hr`);
