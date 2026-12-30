/* =====================================================================
   systems/reputation.js — RULES FOR YOUR REPUTATION
   ---------------------------------------------------------------------
   Three groups have an opinion about you, from 0 to 100 (50 = neutral):
     customers    up to 6% more or less income
     regulators   up to 10% less or more tax, and slower or faster licences
     staff        fewer or more strikes, faster or slower research
   Scores go up with campaigns, charity and settling strikes; down with
   scandals, late tax, missed loans and bankruptcies. Every day they drift
   a little back to 50, so a good name needs upkeep and a bad one heals.
   The closer to 100, the less each good deed adds (and the other way round).

   Saved in s.reputation:
     customers, regulators, staff   the scores
     day       when the next daily change is
     next, n   when the next scandal comes, and how many there were
     now       the scandal waiting for your answer: { id, uid, to } or null
     ads       { customers: time the next campaign is possible, … }
     gift      points already won with charity today
   ===================================================================== */
const Reputation = (() => {
  const E = Economy, K = E.D.reputation, S = K.scandal, HOUR = E.HOUR, DAY = 24 * HOUR;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  const group = id => K.groups.find(x => x.id === id);
  const story = id => K.scandals.find(x => x.id === id);
  const score = (s, id) => (s && s.reputation ? s.reputation[id] : 50);
  const band = x => K.bands.find(b => x >= b.from);
  // −1 (hated) … 0 (neutral) … 1 (loved)
  const lean = (s, id) => (score(s, id) - 50) / 50;

  const income = s => 1 + group('customers').most * lean(s, 'customers');
  const tax = s => 1 - group('regulators').most * lean(s, 'regulators');
  const time = s => 1 - group('staff').most * lean(s, 'staff');          // research
  const strikes = s => 1 - K.strikes * lean(s, 'staff');

  // points for one group, or for all three (who left out).
  function change(s, points, t, who) {
    for (const g of K.groups) {
      if (who && g.id !== who) continue;
      const x = score(s, g.id), room = points > 0 ? Math.min(1, (100 - x) / 50) : Math.min(1, x / 50);
      s.reputation[g.id] = clamp(x + points * room, 0, 100);
    }
  }

  /* ---------- Campaigns ---------- */
  const adCost = (s, id, t) => Sectors.tidy(group(id).ad.hours * Sectors.pace(s, t));
  const adReady = (s, id, t) => (s.reputation.ads[id] || 0) <= t;
  function advertise(s, id, t) {
    const cost = adCost(s, id, t);
    if (!adReady(s, id, t) || s.cash < cost) return false;
    s.cash -= cost;
    E.book(s, 'ads', cost);
    change(s, K.adPoints, t, id);
    s.reputation.ads[id] = t + K.adWait * HOUR;
    return true;
  }
  // The foundation calls this for every gift (js/giving.js).
  function gave(s, amount, t) {
    const p = Math.min(K.charity.max - s.reputation.gift, K.charity.perDay * amount / (24 * Sectors.pace(s, t)));
    if (p <= 0) return;
    s.reputation.gift += p;
    change(s, p, t, 'customers');
    change(s, p, t, 'staff');
  }

  /* ---------- Scandals ---------- */
  const believed = (s, who) => S.believed[0] + S.believed[1] * score(s, who) / 100;
  const ownUpCost = (s, t) => Sectors.tidy(group(story(s.reputation.now.id).who).ad.hours * S.ownUpCost * Sectors.pace(s, t));

  function begin(s, t, report) {
    const r = s.reputation, n = ++r.n, dice = i => E.mix(s.sharesSeed || 0, 8000 + n, i);
    r.next = t + (S.every[0] + (S.every[1] - S.every[0]) * dice(1)) * DAY;
    if (r.now || s.companies.length < S.minCompanies || t - s.createdAt < S.calmDays * DAY) return;
    const c = s.companies[Math.floor(dice(2) * s.companies.length)], sec = Sectors.of(c.type);
    const pool = K.scandals.filter(x => !x.sectors || x.sectors.includes(sec)), x = pool[Math.floor(dice(3) * pool.length)];
    r.now = { id: x.id, uid: c.uid, name: c.name, to: t + S.answerHours * HOUR };
    report.events.push({ icon: 'news', warn: true, text: x.title, sub: `${c.name}. You have a day to answer` });
  }
  // how = 'own' (pay), 'deny' (a gamble) or 'quiet'. Returns { points, caught }, or null.
  function answer(s, how, t) {
    const r = s.reputation;
    if (!r.now) return null;
    const x = story(r.now.id);
    let points = S.quiet, caught = false;
    if (how === 'own') {
      const cost = ownUpCost(s, t);
      if (s.cash < cost) return null;
      s.cash -= cost;
      E.book(s, 'ads', cost);
      points = S.ownUp;
    } else if (how === 'deny') {
      caught = E.mix(s.sharesSeed || 0, 8000 + r.n, 5) >= believed(s, x.who);
      points = caught ? S.caught : 0;
    }
    if (points) change(s, points, t, x.who);
    E.note(s, t, { k: 'scandal', id: x.id, name: r.now.name, how: caught ? 'caught' : how });
    r.now = null;
    return { points, caught };
  }

  function apply(s, t, report) {
    const r = s.reputation;
    if (r.now && r.now.to <= t) {
      const who = group(story(r.now.id).who).name.toLowerCase();
      answer(s, 'quiet', t);
      report.events.push({ icon: 'news', warn: true, text: 'You never answered the scandal', sub: `Your ${who} think less of you` });
    }
    if (r.day && r.day <= t) {
      r.day += DAY;
      r.gift = 0;
      for (const g of K.groups) r[g.id] += (50 - r[g.id]) * K.drift;
      if (s.companies.some(c => E.isFrozen(c, t))) change(s, K.frozen, t, 'regulators');
    }
    if (r.next && r.next <= t) begin(s, t, report);
  }

  E.registerSystem({
    steady: income,
    tax,
    nextEvent: s => Math.min(s.reputation.day || Infinity, s.reputation.next || Infinity, s.reputation.now ? s.reputation.now.to : Infinity),
    apply,
    todo(s, t) {
      const out = [];
      if (s.reputation.now) out.push({ kind: 'scandal', urgent: true });
      const low = K.groups.filter(g => score(s, g.id) < K.worry && adReady(s, g.id, t) && adCost(s, g.id, t) < s.cash * 0.5).sort((a, b) => score(s, a.id) - score(s, b.id))[0];
      if (low) out.push({ kind: 'image', who: low.id });
      return out;
    },
  });
  E.registerExtra({
    start(s, t) {
      const r = s.reputation;
      if (!r.day) r.day = t + DAY;
      if (!r.next) r.next = t + S.every[0] * DAY;
    },
    shift(s, back) {
      const r = s.reputation;
      r.day = back(r.day); r.next = back(r.next);
      if (r.now) r.now.to = back(r.now.to);
      for (const id in r.ads) r.ads[id] = back(r.ads[id]);
    },
  });

  return { group, story, score, band, income, tax, time, strikes, change, adCost, adReady, advertise, gave, believed, ownUpCost, begin, answer };
})();
if (typeof module !== 'undefined') module.exports = Reputation;
