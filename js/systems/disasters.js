/* =====================================================================
   systems/disasters.js — RULES FOR DISASTERS AND INSURANCE
   ---------------------------------------------------------------------
   Once a day the game rolls the dice. The more companies you have, the
   bigger the chance that one of them is hit. It then earns less until the
   disaster passes by itself, or until you pay to have it fixed.
   Insurance costs a small part of a company's income, always; in return
   the insurer pays (part of) the bill. The cover it had when it was hit
   is the one that counts.
   The dice come from Economy.mix, so opening the game again never changes
   what happens.

   Saved in s.disasters:
     next, n   when the next roll is, and how many there have been
     all       cover for every company that has none of its own (0, 1, 2)
     cover     { uid: 0, 1 or 2 } companies with their own choice
     list      [{ id, uid, kind, from, to, lose, bill, cover }] going on now
     hits, paid   how many there were, and what insurers have paid
   ===================================================================== */
const Disasters = (() => {
  const E = Economy, K = E.D.disasters, HOUR = E.HOUR;

  const kind = id => K.kinds.find(x => x.id === id);
  const levelOf = (s, uid) => (s.disasters.cover[uid] ?? s.disasters.all);
  const coverOf = (s, uid) => K.covers[levelOf(s, uid)];
  const at = (s, uid) => s.disasters.list.find(x => x.uid === uid) || null;

  // The Holding company is in no sector: nothing to burn, nobody to strike.
  const canHit = (s, c, t) => !!Sectors.of(c.type) && !at(s, c.uid) && !E.isFrozen(c, t) && normal(s, c, t) > 0;
  const riskOf = (s, c) => K.risk * (Research.knows(s, c.type, 'safe') ? K.safe.risk : 1);
  const slow = (s, c) => { const x = s.disasters && at(s, c.uid); return x ? 1 - x.lose : 1; };
  // What the company makes in an hour without its disaster.
  const normal = (s, c, t) => E.incomePerHr(c, t, s) / slow(s, c) + E.soldPerHr(c, t);

  // The premium: a part of the income. Cheaper when you own an insurer.
  const cheaper = s => (Sectors.owned(s).has('insurance') ? K.ownInsurer : 1);
  const premium = (s, level) => K.covers[level].part * cheaper(s);
  const share = (s, c) => (s.disasters && Sectors.of(c.type) ? premium(s, levelOf(s, c.uid)) : 0);

  function setCover(s, uid, level) {
    if (!K.covers[level]) return false;
    if (uid) s.disasters.cover[uid] = level;
    else { s.disasters.all = level; s.disasters.cover = {}; }       // everyone the same
    return true;
  }

  function hit(s, c, id, t, report) {
    const k = kind(id), cover = coverOf(s, c.uid), safe = Research.knows(s, c.type, 'safe') ? K.safe.hours : 1;
    const full = Sectors.tidy(k.bill * normal(s, c, t));
    const hours = cover.within ? Math.min(cover.within, k.hours) : k.hours * cover.hours * safe;
    const x = { id: ++s.disasters.hits, uid: c.uid, kind: id, from: t, to: t + hours * HOUR, lose: k.lose, bill: full * cover.bill, cover: levelOf(s, c.uid) };
    s.disasters.list.push(x);
    if (cover.within) s.disasters.paid += full;
    E.note(s, t, { k: 'disaster', kind: id, name: c.name, type: c.type });
    report.events.push({ uid: c.uid, icon: k.icon, warn: !cover.within, text: `${k.name} at ${c.name}`, sub: cover.within ? 'Your insurer is fixing it' : `It earns ${Math.round(k.lose * 100)}% less for now` });
    return x;
  }

  function roll(s, t, report) {
    const d = s.disasters, n = ++d.n, dice = i => E.mix(s.sharesSeed || 0, 7000 + n, i);
    d.next = t + (18 + 12 * dice(1)) * HOUR;
    if (s.companies.length < K.minCompanies || t - s.createdAt < K.calmHours * HOUR) return;
    const list = s.companies.filter(c => canHit(s, c, t)), sum = list.reduce((a, c) => a + riskOf(s, c), 0);
    if (!sum || dice(2) >= Math.min(K.maxRisk, sum)) return;
    // Pick one company: the ones at more risk come up more often.
    let left = dice(3) * sum, c = list[list.length - 1];
    for (const x of list) { left -= riskOf(s, x); if (left < 0) { c = x; break; } }
    const kinds = K.kinds.filter(k => k.sectors.includes(Sectors.of(c.type)));
    // Happy staff strike less often (js/systems/reputation.js).
    const weigh = k => (k.id === 'strike' && typeof Reputation !== 'undefined' ? Reputation.strikes(s) : 1);
    let w = dice(4) * kinds.reduce((a, k) => a + weigh(k), 0), k = kinds[kinds.length - 1];
    for (const x of kinds) { w -= weigh(x); if (w < 0) { k = x; break; } }
    hit(s, c, k.id, t, report);
  }

  // What waiting it out still costs you.
  function lossLeft(s, x, t) {
    const c = E.byUid(s, x.uid);
    return c ? normal(s, c, t) * x.lose * Math.max(0, x.to - t) / HOUR : 0;
  }
  // Pay, and it's over. An insurer with half cover pays the other half.
  function fix(s, uid, t) {
    const x = at(s, uid);
    if (!x || x.to <= t || s.cash < x.bill) return false;
    s.cash -= x.bill;
    E.book(s, 'repairs', x.bill);
    if (K.covers[x.cover].bill < 1) s.disasters.paid += x.bill;
    s.disasters.list = s.disasters.list.filter(y => y !== x);
    if (x.kind === 'strike' && typeof Reputation !== 'undefined') Reputation.change(s, 3, t, 'staff');
    return true;
  }

  function apply(s, t, report) {
    const d = s.disasters;
    for (const x of d.list.filter(y => y.to <= t)) {
      const c = E.byUid(s, x.uid);
      d.list = d.list.filter(y => y !== x);
      if (!c) continue;
      if (x.kind === 'strike' && !K.covers[x.cover].within && typeof Reputation !== 'undefined') Reputation.change(s, -4, t, 'staff');
      report.events.push({ uid: c.uid, icon: 'check', text: `${c.name} is back to normal`, sub: `The ${kind(x.kind).name.toLowerCase()} is over` });
    }
    if (d.next && d.next <= t) roll(s, t, report);
  }

  E.registerSystem({
    slow, share,
    nextEvent: s => s.disasters.list.reduce((a, x) => Math.min(a, x.to), s.disasters.next || Infinity),
    apply,
    // Only when paying is cheaper than waiting.
    todo: (s, t) => s.disasters.list.filter(x => E.byUid(s, x.uid) && x.bill > 0 && s.cash >= x.bill && lossLeft(s, x, t) > x.bill).map(x => ({ kind: 'disaster', urgent: true, uid: x.uid })),
  });
  E.registerExtra({
    start(s, t) { if (!s.disasters.next) s.disasters.next = t + 24 * HOUR; },
    // Forget companies you no longer have.
    update(s) {
      const d = s.disasters;
      if (d.list.some(x => !E.byUid(s, x.uid))) d.list = d.list.filter(x => E.byUid(s, x.uid));
      for (const uid in d.cover) if (!E.byUid(s, Number(uid))) delete d.cover[uid];
    },
    shift(s, back) {
      s.disasters.next = back(s.disasters.next);
      for (const x of s.disasters.list) { x.from = back(x.from); x.to = back(x.to); }
    },
  });

  return { kind, at, levelOf, coverOf, premium, cheaper, setCover, normal, lossLeft, hit, fix };
})();
if (typeof module !== 'undefined') module.exports = Disasters;
