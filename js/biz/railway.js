/* =====================================================================
   biz/railway.js — RULES FOR THE RAILWAY
   ---------------------------------------------------------------------
   Join 16 European cities with track. A track can start from any city
   you have already joined, and pays by the size of its two cities.
   You have 10 trains to split between passengers and cargo. People
   travel by day, goods move at night, and the news shifts it a little:
   the further your split is from the best one, the less you earn.
   Day and night each have their own split, so you can set the night
   before you go to bed. Numbers are in data/railway.js.

   The company stores:
     seed    makes its news different from another railway's
     tracks  the finished tracks, by number in the list (0 = the first)
     work    [{ i, endsAt }]  tracks being built
     split   { day, night }   how many trains carry passengers
     setAt   when you last changed a split (for the daily goal; 0 = never)
     told    "the split is off" was already said
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.railway, HOUR = E.HOUR;

  /* ---------- Day and night ---------- */

  // { part: 'day' or 'night', id: a number that goes up by one every half day }
  function period(t) {
    const d = new Date(t), h = d.getHours(), n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    if (h < K.dayFrom) return { part: 'night', id: n * 2 - 1 };      // still last night
    return h < K.nightFrom ? { part: 'day', id: n * 2 } : { part: 'night', id: n * 2 + 1 };
  }
  // When the next day or night begins.
  function nextPeriodAt(t) {
    const d = new Date(t), h = d.getHours(), at = (day, hour) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + day, hour).getTime();
    return h < K.dayFrom ? at(0, K.dayFrom) : h < K.nightFrom ? at(0, K.nightFrom) : at(1, K.dayFrom);
  }

  // The news as places in the two lists: travel 0…4, cargo 0…2.
  const news = (c, t) => ({ travel: Math.floor(E.mix(c.seed, period(t).id, 1) * K.travel.length), cargo: Math.floor(E.mix(c.seed, period(t).id, 2) * K.cargo.length) });
  // The best number of passenger trains at time t.
  const best = (c, t) => { const x = news(c, t); return K.start[period(t).part] + (x.travel - 2) - (x.cargo - 1); };
  // More than 0 = too many passenger trains, less = too many cargo trains.
  const off = (c, t) => c.split[period(t).part] - best(c, t);
  const kept = (c, t) => K.keep[Math.abs(off(c, t))];

  function setSplit(s, c, part, n, t) {
    if (!(part in c.split) || !Number.isInteger(n) || n < 0 || n > K.trains || n === c.split[part]) return false;
    c.split[part] = n;
    c.told = false;
    if (!setThisPeriod(c, t)) E.did(s, 'split', 1, t);
    c.setAt = t;
    return true;
  }
  const setThisPeriod = (c, t) => c.setAt > 0 && period(c.setAt).id === period(t).id;
  function setBest(c, t) {                         // the manager's job
    if (!off(c, t)) return false;
    c.split[period(t).part] = best(c, t);
    c.told = false;
    return true;
  }

  /* ---------- Cities and tracks ---------- */

  const city = id => K.cities.find(x => x.id === id);
  // Track number i: { i, a, b (its cities), km, price, hours, income }
  const TRACKS = K.tracks.map(([a, b, km], i) => ({ i, a: city(a), b: city(b), km, price: km * K.perKm, hours: Math.ceil(km / K.kmPerHour), income: (city(a).size + city(b).size) * K.perSize }));
  const joined = c => K.cities.filter(x => c.tracks.some(i => TRACKS[i].a === x || TRACKS[i].b === x));
  const full = c => c.tracks.reduce((a, i) => a + TRACKS[i].income, K.base);

  function trackBlocker(s, c, i) {
    const x = TRACKS[i];
    if (!x) return 'none';
    if (c.tracks.includes(i)) return 'have';
    if (c.work.some(w => w.i === i)) return 'busy';
    const js = joined(c);
    if (!js.includes(x.a) && !js.includes(x.b)) return 'far';
    if (c.work.length >= K.teams) return 'teams';
    return s.cash < E.up(c, x.price) ? 'cash' : '';
  }
  function build(s, c, i, now) {
    if (trackBlocker(s, c, i)) return false;
    const x = E.upOf(c, TRACKS[i]);
    s.cash -= x.price;
    c.invested += x.price;
    c.work.push({ i, endsAt: now + E.quick(s, x.hours) * HOUR });
    return true;
  }
  // Tracks you could start from your network (money and teams aside).
  const reachable = c => { const js = joined(c); return TRACKS.filter(x => !c.tracks.includes(x.i) && !c.work.some(w => w.i === x.i) && (js.includes(x.a) || js.includes(x.b))).map(x => E.upOf(c, x)); };
  // What the manager builds next: the one that pays back fastest.
  const nextTrack = c => reachable(c).sort((x, y) => x.price / x.income - y.price / y.income)[0] || null;

  E.register('railway', {
    create: () => ({
      price: K.price, baseName: 'Railway',
      fields: { seed: Math.floor(Math.random() * 1e9), tracks: [0], work: [], split: { ...K.start }, setAt: 0, told: false },
    }),
    incomePerHr: (c, t) => full(c) * kept(c, t),     // steady inside one day or night
    nextEvent: (c, t) => Math.min(nextPeriodAt(t), ...c.work.filter(w => w.endsAt > t).map(w => w.endsAt)),
    applyEvents(c, t, report, earn, s) {
      for (const w of c.work.filter(x => x.endsAt <= t)) {
        const x = TRACKS[w.i], before = joined(c);
        c.work = c.work.filter(y => y !== w);
        c.tracks.push(w.i);
        const fresh = joined(c).find(y => !before.includes(y));
        report.events.push({ job: 'big', uid: c.uid, icon: 'train', text: `${c.name}: ${x.a.name} to ${x.b.name} is open`, sub: fresh ? `${joined(c).length} of ${K.cities.length} cities joined` : 'A second way round' });
        if (fresh) E.note(s, t, { k: 'rail', name: c.name, city: fresh.id });
      }
      if (!c.told && kept(c, t) < K.todoAt) {
        c.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'train', text: `${c.name}: the trains need a new split`, sub: 'Read the news and share them out again' });
      }
    },
    value: c => c.invested,
    timers: c => c.work.map(w => ({ key: 'track-' + w.i, label: `${TRACKS[w.i].a.name} to ${TRACKS[w.i].b.name}`, rate: 'part', endsAt: w.endsAt, set: t => { w.endsAt = t; } })),
    shift(c, back) { for (const w of c.work) w.endsAt = back(w.endsAt); if (c.setAt) c.setAt = back(c.setAt); },

    // Extra helpers the screens, managers, mergers and goals use:
    TRACKS, period, nextPeriodAt, news, best, off, kept, full, setSplit, setThisPeriod, setBest, joined, trackBlocker, build, reachable, nextTrack,
  });
})();
