/* =====================================================================
   biz/insurance.js — RULES FOR THE INSURANCE COMPANY
   ---------------------------------------------------------------------
   Every 8 hours 6 customers apply. Read their 3 clues and accept them,
   charge more, or refuse. They wait for a day.
     - Low risk: accept. Charge more and most of them walk away.
     - Normal risk: charge more. Most still sign, and it pays for the claims.
     - High risk: refuse. Their claims cost more than they pay.
   A policy pays every hour for 3 days. In any 8 hours a customer may make
   a claim, which costs money for those 8 hours. All claims together can
   shrink the profit to zero, never below. Numbers are in data/insurance.js.

   Customers and claims come from E.mix (same company, same customer →
   same answer), so only your decisions are saved. The company stores:
     seed      makes its customers different from another company's
     lines     { cars: 0, homes: 4 }  what it insures, and from which round
     work      { id, until } or null  the line being set up
     done      numbers of the customers you have decided about
     policies  [{ n, line, pay, risk, until }]   pay = what they really pay
     last      your latest decisions, newest first (only to show)
     told      "customers are waiting" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.insurance, HOUR = E.HOUR, ROUND = K.roundHours * HOUR;

  const line = id => K.lines.find(l => l.id === id);
  const round = (c, t) => Math.floor((t - c.createdAt) / ROUND);
  const nextRoundAt = (c, t) => c.createdAt + (round(c, t) + 1) * ROUND;

  /* ---------- Customers ---------- */

  const riskOf = points => (points <= -2 ? 'low' : points >= 2 ? 'high' : 'normal');
  // Customer number n: round 0 brings 0…5, round 1 brings 6…11, and so on.
  function customer(c, n) {
    const r = Math.floor(n / K.perRound), dice = i => E.mix(c.seed, n, i), pick = (list, i) => list[Math.floor(dice(i) * list.length)];
    const l = pick(K.lines.filter(x => c.lines[x.id] <= r), 1);
    // One fact from each of three groups: shuffle the groups, take three.
    const groups = l.clues.map((g, i) => ({ g, at: dice(10 + i) })).sort((a, b) => a.at - b.at).slice(0, 3);
    const clues = groups.map((x, i) => pick(x.g, 20 + i));
    return {
      n, line: l.id, name: l.who[(Math.floor(E.mix(c.seed, r, 2) * l.who.length) + n % K.perRound) % l.who.length],   // no namesakes in one round
      clues: clues.map(x => x[1]), points: clues.map(x => x[0]),
      risk: riskOf(clues.reduce((a, x) => a + x[0], 0)),
      pay: Math.round(l.pay * (0.8 + 0.4 * dice(3)) / 1e4) * 1e4,
      leaves: c.createdAt + (r + K.waitRounds) * ROUND,
    };
  }
  // Everyone waiting for an answer, the ones who leave first on top.
  function waiting(c, t) {
    const now = round(c, t), out = [];
    for (let n = Math.max(0, now - K.waitRounds + 1) * K.perRound; n < (now + 1) * K.perRound; n++) if (!c.done.includes(n)) out.push(customer(c, n));
    return out;
  }

  // choice = 'accept' | 'more' | 'refuse'. Returns 'signed', 'left' or 'refused'.
  function decide(s, c, n, choice, t) {
    const x = waiting(c, t).find(y => y.n === n);
    if (!x || !['accept', 'more', 'refuse'].includes(choice)) return false;
    const stays = choice === 'accept' || E.mix(c.seed, n, 4) < K.risks[x.risk].stays;
    const result = choice === 'refuse' ? 'refused' : stays ? 'signed' : 'left';
    c.done.push(n);
    c.told = false;
    if (result === 'signed') c.policies.push({ n, line: x.line, pay: x.pay * (choice === 'more' ? K.more : 1), cost: x.pay * K.claimCost, risk: x.risk, until: t + K.policyHours * HOUR });
    c.last = [{ name: x.name, line: x.line, risk: x.risk, choice, result }, ...c.last].slice(0, 5);
    E.did(s, 'insure', 1, t);
    return result;
  }

  // The right answer, once you know the risk.
  const answerFor = risk => ({ low: 'accept', normal: 'more', high: 'refuse' })[risk];
  /* The manager's guess: counts good and bad clues, but doesn't see that
     some matter twice as much. So "three crashes last year" with two
     harmless facts looks like a normal customer to them. */
  const guess = x => answerFor(riskOf(x.points.reduce((a, p) => a + Math.sign(p), 0)));
  function decideAll(s, c, t) {
    const list = waiting(c, t);
    for (const x of list) decide(s, c, x.n, guess(x), t);
    return list.length;
  }

  /* ---------- Money ---------- */

  // Does this policy have a claim in the round of time t? Never in the
  // round it was signed in.
  function claims(c, p, t) {
    const r = round(c, t);
    return r > round(c, p.until - K.policyHours * HOUR) && E.mix(c.seed, p.n, 1000 + r) < K.risks[p.risk].claim;
  }
  const active = (c, t) => c.policies.filter(p => p.until > t);
  function books(c, t) {
    const list = active(c, t), hit = list.filter(p => claims(c, p, t));
    const pay = list.reduce((a, p) => a + p.pay, 0), cost = hit.reduce((a, p) => a + p.cost, 0);
    return { n: list.length, pay, claims: hit.length, cost, profit: Math.max(0, K.base + pay - cost) };
  }

  /* ---------- New kinds of insurance ---------- */

  const nextLine = c => E.upOf(c, K.lines.find(l => !(l.id in c.lines)));
  function lineBlocker(s, c) {
    if (!nextLine(c)) return 'max';
    if (c.work) return 'busy';
    return s.cash < nextLine(c).price ? 'cash' : '';
  }
  function openLine(s, c, now) {
    if (lineBlocker(s, c)) return false;
    const l = nextLine(c);
    s.cash -= l.price;
    c.invested += l.price;
    c.work = { id: l.id, until: now + E.quick(s, l.hours) * HOUR };
    return true;
  }

  E.register('insurance', {
    create: () => ({
      price: K.price, baseName: 'Insurance company',
      fields: { seed: Math.floor(Math.random() * 1e9), lines: { cars: 0 }, work: null, done: [], policies: [], last: [], told: false },
    }),
    incomePerHr: (c, t) => books(c, t).profit,       // steady inside one round
    nextEvent: (c, t) => Math.min(nextRoundAt(c, t), c.work ? c.work.until : Infinity, ...active(c, t).map(p => p.until)),
    applyEvents(c, t, report, earn, s) {
      c.policies = active(c, t);
      if (c.work && c.work.until <= t) {
        const l = line(c.work.id);
        c.lines[l.id] = round(c, t) + 1;              // from the next round on
        c.work = null;
        report.events.push({ job: 'big', uid: c.uid, icon: l.icon, text: `${c.name} now insures ${l.name.toLowerCase()}`, sub: 'The first customers come next round' });
        E.note(s, t, { k: 'insline', name: c.name, line: l.id });
      }
      const first = (round(c, t) - K.waitRounds + 1) * K.perRound;
      c.done = c.done.filter(n => n >= first);        // forget those who would have left by now
      if (!c.told && waiting(c, t).length > K.perRound) {
        c.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'shield', text: `${c.name}: customers are waiting`, sub: 'They leave after a day' });
      }
    },
    value: c => c.invested,
    timers: c => (c.work ? [{ key: 'line', label: `${line(c.work.id).name} insurance`, endsAt: c.work.until, set: t => { c.work.until = t; } }] : []),
    shift(c, back) { for (const p of c.policies) p.until = back(p.until); if (c.work) c.work.until = back(c.work.until); },   // rounds count from createdAt

    // Extra helpers the screens, managers and goals use:
    line, round, nextRoundAt, riskOf, customer, waiting, decide, answerFor, guess, decideAll, claims, active, books, nextLine, lineBlocker, openLine,
  });
})();
