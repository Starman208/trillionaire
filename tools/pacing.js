/* =====================================================================
   tools/pacing.js — HOW FAST DOES THE GAME GO WITH THE BIG SYSTEMS?
   ---------------------------------------------------------------------
   The same simple robot as in tools/test.js, but with every system loaded
   (loans, research, disasters…). Run:  jsc tools/pacing.js
   Compare with the old rules: $100K 5.5h, $1M 13.0h, $10M 27.5h.
   ===================================================================== */
const files = [...readFile('index.html').matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1])
  .filter(f => !/js\/(screens|main|ui|icons|format|media)/.test(f));
files.forEach(f => load(f));
const E = Economy, D = E.D, H = E.HOUR, F = E.mechanics.fleet, L = E.mechanics.leveled;
const plays = [];                    // what a player who uses the systems does at every visit
load('tools/plays.js');

function robot(name, play, hours = 96) {
  let s = E.newGame(1e12), marks = {}; s.sharesSeed = 7;
  const goals = [1e5, 1e6, 1e7, 1e8];
  for (let h = 0; h < hours;) {
    h += (h % 24) < 16 ? 0.5 : 8;
    const now = 1e12 + h * H;
    E.advance(s, now); E.payAllTaxes(s, now); play(s, now);
    for (let spent = true; spent;) {
      spent = false;
      for (const c of s.companies) {
        if (c.batches) {
          if (F.replaceAll(s, c, now)) spent = true;
          const n = F.maxBuyable(s, c, c.type === 'taxi' ? 'corolla' : 'transit');
          if (n > 0 && F.buy(s, c, c.type === 'taxi' ? 'corolla' : 'transit', n, now)) spent = true;
          if (F.free(c) === 0 && F.expand(s, c, 0, now)) spent = true;
        } else if (L.upgrade(s, c, now)) spent = true;
      }
      for (const [ty, v] of [['shop', 'local'], ['taxi'], ['shipping'], ['shop', 'small'], ['factory', 'small'], ['shop', 'large'], ['factory', 'large']])
        if (!s.companies.some(c => c.type === ty && (!v || c.variant === v)) && E.startCompany(s, ty, v, now)) spent = true;
      if (E.slotsFree(s) === 0 && s.cash > 3 * (E.nextSlotPrice(s) || Infinity) && E.buySlot(s)) spent = true;
    }
    const nw = E.netWorth(s, now);
    for (const g of goals) if (!marks[g] && nw >= g) marks[g] = h;
  }
  print(name.padEnd(26) + goals.map(g => `$${g / 1e6}M ${marks[g] || '-'}h`).join('  ') + `  after ${hours}h: $${Math.round(E.netWorth(s, 1e12 + hours * H) / 1e6)}M, income $${(E.totalIncomePerHr(s, 1e12 + hours * H) / 1e6).toFixed(1)}M/h`);
  return s;
}
robot('ignores every system', () => {});
for (const [name, play] of plays) robot(name, play);
robot('uses all of them', (s, t) => plays.forEach(x => x[1](s, t)));
