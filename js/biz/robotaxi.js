/* =====================================================================
   biz/robotaxi.js — RULES FOR THE ROBOTAXI COMPANY (a super merger)
   ---------------------------------------------------------------------
   Your app with human drivers earns a steady base. Buy cars for a city
   and test-drive there with one of your 3 teams. After every 8-hour test
   you choose: take the licence now, or drive on for a better grade.
   An incident ends the test and costs two grades (never below 1; nobody
   is ever hurt). A licence lasts 10 days, then the city drops to grade 1,
   never to zero. A finished test waits for your answer, and an old
   licence counts until you take the new one.
   Numbers are in data/robotaxi.js.

   The company stores:
     seed     makes its test results different from another company's
     cities   { id: { grade, until, n } }   cities you bought cars for
                grade  1…5, or 0 = no licence yet (earns nothing)
                until  when the licence ends (0 = no licence running)
                n      8-hour tests done there so far
     tests    [{ id, grade, chance, until, over, how }]   one per busy team
                grade  reached so far     chance  to reach the next one
                until  when this test ends (0 = finished, waiting for you)
                over   an incident ended it: you can only take the licence
                how    which incident it was (a number, for the words)
     level    driving software, 0…5

   The result of test number n in a city comes from E.mix, so reopening
   the game or an old backup can never change it.
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.robotaxi, HOUR = E.HOUR, TOP = K.grades.length;

  const city = id => K.cities.find(x => x.id === id);
  const find = (c, id) => c.cities[id];
  const mine = c => K.cities.filter(m => c.cities[m.id]);
  const testOf = (c, id) => c.tests.find(x => x.id === id);
  const freeTeams = c => K.teams - c.tests.length;

  /* ---------- Income ---------- */
  const payOf = grade => (grade ? K.grades[grade - 1].pay : 0);
  const cityIncome = (c, id) => (c.cities[id] ? city(id).perHr * payOf(c.cities[id].grade) : 0);
  const income = c => K.base + mine(c).reduce((a, m) => a + cityIncome(c, m.id), 0);

  /* ---------- Test drives ---------- */

  // The chance to reach a grade in a city, with your software and AI lab.
  function chance(s, c, id, grade) {
    if (grade <= 1) return 1;
    const add = K.streets[city(id).streets].add + c.level * K.software.add + (s.companies.some(x => x.type === 'ailab') ? K.labAdd : 0);
    return Math.max(0, Math.min(1, K.grades[grade - 1].chance + add));
  }
  // The dice for test number n in a city: always the same.
  const roll = (c, id, n, k = 1) => E.mix(c.seed, K.cities.indexOf(city(id)) + 1, n, k);

  function drive(s, c, x, t) {                   // one more 8-hour test
    x.chance = chance(s, c, x.id, x.grade + 1);  // fixed now: what you saw is what you get
    x.until = t + K.testHours * HOUR;
    c.cities[x.id].n++;
    E.did(s, 'testdrive', 1, t);
  }
  // Why can't a test start here? '' = it can.
  const blocker = (c, id) => (!find(c, id) ? 'cars' : testOf(c, id) ? 'busy' : freeTeams(c) <= 0 ? 'teams' : '');
  function begin(s, c, id, t) {
    if (blocker(c, id)) return false;
    const x = { id, grade: 0, chance: 1, until: 0, over: false, how: 0 };
    c.tests.push(x);
    drive(s, c, x, t);
    return true;
  }
  const waits = x => !!x && !x.until;            // finished: your call
  const canGoOn = x => waits(x) && !x.over && x.grade < TOP;
  function driveOn(s, c, id, t) {
    const x = testOf(c, id);
    if (!canGoOn(x)) return false;
    drive(s, c, x, t);
    return true;
  }
  function take(s, c, id, t) {
    const x = testOf(c, id), m = find(c, id);
    if (!waits(x)) return false;
    if (!m.grade) E.note(s, t, { k: 'driverless', city: id, name: c.name });
    m.grade = x.grade;
    m.until = t + K.licenceHours * HOUR;
    c.tests.splice(c.tests.indexOf(x), 1);
    return true;
  }
  // After an incident the result can be worse than the licence that is still
  // running. Then the best answer is to wait: no reason to remind you.
  const canWait = (c, x) => x.over && c.cities[x.id].until > 0 && c.cities[x.id].grade > x.grade;

  // Cities without a test that have no licence, or one that ends soon. (Grade 1
  // that ends stays grade 1, so that one can wait until it's over.)
  const needTest = (c, t, hours = K.soonHours) => mine(c).filter(m => {
    const x = c.cities[m.id];
    return !testOf(c, m.id) && (!x.until || (x.grade > 1 && x.until - t <= hours * HOUR));
  }).map(m => m.id);

  /* ---------- Buying ---------- */
  const carsPrice = (c, id) => E.up(c, city(id).price);
  function buyCars(s, c, id) {
    if (!city(id) || find(c, id) || s.cash < carsPrice(c, id)) return false;
    s.cash -= carsPrice(c, id);
    c.invested += carsPrice(c, id);
    c.cities[id] = { grade: 0, until: 0, n: 0 };
    return true;
  }
  const nextCity = c => K.cities.find(m => !c.cities[m.id]) || null;
  const softPrice = c => E.up(c, K.software.prices[c.level] ?? null);    // null = the best there is
  function buySoftware(s, c) {
    const price = softPrice(c);
    if (price === null || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    c.level++;
    return true;
  }

  /* ---------- The manager's job ----------
     Stops at grade 3, and starts the next test two days before a licence
     ends. A result worse than the licence still running waits for its end. */
  function manage(s, c, t) {
    const n = { test: 0, taken: 0 };
    for (const x of c.tests.filter(waits)) {
      const now = c.cities[x.id];
      if (canGoOn(x) && x.grade < K.manager.grade) { driveOn(s, c, x.id, t); n.test++; }
      else if (!now.until || now.grade <= x.grade) { take(s, c, x.id, t); n.taken++; }
    }
    // Cities that earn the least of what they could come first.
    const lost = id => city(id).perHr * (c.cities[id].until ? 0 : payOf(K.manager.grade) - payOf(c.cities[id].grade));
    for (const id of needTest(c, t, K.manager.leadHours).sort((a, b) => lost(b) - lost(a) || c.cities[a].until - c.cities[b].until)) if (begin(s, c, id, t)) n.test++;
    return n;
  }

  E.register('robotaxi', {
    create: () => ({
      price: E.type('robotaxi').from, baseName: 'Robotaxi company',
      fields: { seed: Math.floor(Math.random() * 1e9), cities: {}, tests: [], level: 0 },
    }),
    incomePerHr: income,
    nextEvent(c, t) {
      let n = Infinity;
      const at = x => { if (x > t && x < n) n = x; };
      for (const x of c.tests) at(x.until);
      // A licence ending, and the moment a manager starts the next test.
      for (const x of Object.values(c.cities)) if (x.until) { at(x.until); at(x.until - K.manager.leadHours * HOUR); }
      return n;
    },
    applyEvents(c, t, report) {
      for (const x of c.tests) {
        if (!x.until || x.until > t) continue;
        const n = c.cities[x.id].n, ok = roll(c, x.id, n) < x.chance, name = city(x.id).name;
        x.until = 0;
        if (ok) x.grade++;
        else {
          x.over = true;
          x.grade = Math.max(1, x.grade - K.incident);
          x.how = Math.floor(roll(c, x.id, n, 2) * K.incidents.length);
        }
        report.events.push(ok ? { job: 'routine', uid: c.uid, icon: 'selfdrive', text: `${name}: the test reached grade ${x.grade}`, sub: x.grade < TOP ? 'Take the licence or drive on?' : 'The best there is. Take the licence' }
          : { job: 'routine', uid: c.uid, icon: 'alert', text: `${name}: an incident ended the test at grade ${x.grade}`, sub: `${K.incidents[x.how]}. Nobody was hurt` });
      }
      for (const id in c.cities) {
        const x = c.cities[id];
        if (!x.until || x.until > t) continue;
        if (x.grade > 1) report.events.push({ job: 'routine', uid: c.uid, icon: 'clock', text: `${city(id).name}: the licence has ended`, sub: 'It drives on at grade 1 until the next one' });
        x.grade = 1;
        x.until = 0;
      }
    },
    value: c => c.invested,
    timers: () => [],                            // Stars can't speed up a test drive
    shift(c, back) {
      for (const x of c.tests) x.until = back(x.until);
      for (const id in c.cities) c.cities[id].until = back(c.cities[id].until);
    },

    // Extra helpers the screens, managers and goals use:
    TOP, city, find, mine, testOf, freeTeams, payOf, cityIncome, chance, blocker, begin, waits, canGoOn, driveOn, take, canWait, needTest,
    carsPrice, buyCars, nextCity, softPrice, buySoftware, manage,
  });
})();
